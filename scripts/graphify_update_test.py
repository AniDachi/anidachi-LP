import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import graphify_update as updater


class UpdateTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        cwd = Path.cwd()
        os.chdir(self.root)
        self.addCleanup(os.chdir, cwd)
        out = self.root / "graphify-out"
        out.mkdir()
        (out / "graph.json").write_text(json.dumps({"nodes": [], "links": []}))
        (out / "manifest.json").write_text("{}")
        (out / "GRAPH_REPORT.md").write_text("Original report")
        self.before = {p: p.read_bytes() for p in out.iterdir()}

    def serena_fixture(self):
        def git(*args):
            return subprocess.check_output(["git", "-c", "core.hooksPath=/dev/null", *args])

        git("init", "-q")
        config = self.root / ".serena/project.yml"
        config.parent.mkdir()
        config.write_text("project_name: example\nread_only: true\nlanguage_servers:\n"
                          "  - typescript\nencoding: utf-8\nfixed_tools: []\n")
        source = self.root / "example.ts"
        source.write_text("export const example = 1;\n")
        git("add", ".serena/project.yml", "example.ts")
        git("-c", "user.name=Test", "-c", "user.email=test@localhost", "-c", "commit.gpgsign=false",
            "commit", "-qm", "Portable configuration")
        (self.root / ".git/info/attributes").write_text(".serena/project.yml filter=serena-test\n")
        git("config", "filter.serena-test.smudge", "echo 'agent_interface: tools' && cat")
        git("config", "filter.serena-test.clean", "sed '/^agent_interface:/d'")
        original = config.read_bytes()
        config.write_bytes(git("cat-file", "--filters", ":.serena/project.yml"))
        self.assertNotEqual(config.read_bytes(), original)
        git("add", ".serena/project.yml")
        self.assertEqual(git("show", ":.serena/project.yml"), original)
        return config, original

    def test_filtered_serena_uses_portable_bytes_without_touching_checkout(self):
        config, original = self.serena_fixture()
        local = config.read_bytes()
        updater.update(self.root)
        out = self.root / "graphify-out"
        manifest = json.loads((out / "manifest.json").read_text())
        self.assertEqual(manifest[".serena/project.yml"]["ast_hash"], hashlib.md5(original).hexdigest())
        self.assertIn("example.ts", manifest)
        graph = json.loads((out / "graph.json").read_text())
        labels = {n["label"] for n in graph["nodes"] if n.get("source_file") == ".serena/project.yml"}
        self.assertIn("read_only", labels)
        self.assertNotIn("agent_interface", labels)
        self.assertFalse(updater.check(self.root))
        before = {p: p.read_bytes() for p in self.before}
        updater.update(self.root)
        self.assertEqual(config.read_bytes(), local)
        config.write_bytes(original)
        self.assertFalse(updater.check(self.root))
        updater.update(self.root)
        self.assertEqual(before, {p: p.read_bytes() for p in self.before})

    def test_serena_edit_even_on_filtered_line_is_detected(self):
        config, original = self.serena_fixture()
        updater.update(self.root)
        config.write_bytes(config.read_bytes().replace(b": tools", b": other"))
        self.assertTrue(updater.check(self.root))
        updater.update(self.root)
        self.assertFalse(updater.check(self.root))
        graph = json.loads((self.root / "graphify-out/graph.json").read_text())
        self.assertIn("agent_interface", {n["label"] for n in graph["nodes"]})
        self.assertNotIn("built_at_commit", graph)
        config.write_bytes(original)
        self.assertTrue(updater.check(self.root))

    def test_filtered_serena_cannot_stamp_an_edit_during_publication(self):
        config, _ = self.serena_fixture()
        save = updater.save_manifest

        def edit_after_save(*args, **kwargs):
            save(*args, **kwargs)
            config.write_bytes(config.read_bytes().replace(b"true", b"false"))

        with patch.object(updater, "save_manifest", side_effect=edit_after_save):
            with self.assertRaisesRegex(ValueError, "Source changed"):
                updater.update(self.root)
        self.assertEqual(self.before, {p: p.read_bytes() for p in self.before})

    def test_filtered_serena_fragment_requires_portable_hash_and_keeps_other_rows(self):
        config, original = self.serena_fixture()
        out = self.root / "graphify-out"
        name = ".serena/project.yml"
        fragment = self.root / "fragment.json"
        data = {"source_hashes": {name: updater.digest(config)},
                "nodes": [{"id": "serena_note", "file_type": "concept", "source_file": name,
                           "label": "Read-only navigation"}]}
        fragment.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError, "Stale semantic fragment"):
            updater.update(self.root, semantic_path=fragment)
        data["source_hashes"][name] = hashlib.sha256(original).hexdigest()
        fragment.write_text(json.dumps(data))
        updater.update(self.root, semantic_path=fragment)
        manifest = json.loads((out / "manifest.json").read_text())
        self.assertIn("example.ts", manifest)
        for key in ("ast_hash", "semantic_hash"):
            self.assertEqual(manifest[name][key], hashlib.md5(original).hexdigest())

    def markdown_fixture(self):
        doc = self.root / "guide.md"
        doc.write_text("# Guide\n\n## Current release\n")
        out = self.root / "graphify-out"
        common = {"source_file": "guide.md", "_origin": "ast"}
        page = dict(common, file_type="document", id="guide", label="guide.md", source_location="L1")
        old = dict(page, id="guide_auto_merge", label="Auto merge", source_location="L3")
        note = dict(common, file_type="concept", id="guide_notes", node_kind="heading",
                    label="Release rationale", rationale="Keep the release branch")
        semantic = dict(common, _origin="semantic", file_type="concept",
                        id="guide_current_release", label="Reviewed release procedure")
        links = [dict(common, source="guide", target=old["id"], relation="contains"),
                 dict(common, source="guide", target=note["id"], relation="references")]
        (out / "graph.json").write_text(json.dumps({"nodes": [page, old, note, semantic], "links": links}))
        (out / "manifest.json").write_text(json.dumps({"guide.md": {
            "semantic_hash": hashlib.md5(doc.read_bytes()).hexdigest(), "ast_hash": "obsolete"}}))
        (out / "GRAPH_REPORT.md").write_text("Stored records: 4 nodes, 2 links, 0 hyperedges.")
        return doc, out

    def test_markdown_detects_stale_outline_even_with_current_semantics(self):
        doc, out = self.markdown_fixture()
        self.assertTrue(updater.check(self.root))
        updater.update(self.root)
        self.assertFalse(updater.check(self.root))
        graph = json.loads((out / "graph.json").read_text())
        nodes = {n["id"]: n for n in graph["nodes"]}
        self.assertNotIn("guide_auto_merge", nodes)
        self.assertEqual(nodes["guide_current_release"]["_origin"], "semantic")
        self.assertEqual(nodes["guide_current_release_ast"]["source_location"], "L3")
        self.assertEqual(nodes["guide_notes"]["rationale"], "Keep the release branch")
        self.assertEqual({(e["relation"], e["target"]) for e in graph["links"]},
                         {("contains", "guide_guide"), ("contains", "guide_current_release_ast"),
                          ("references", "guide_notes")})
        before = {p: p.read_bytes() for p in self.before}
        updater.update(self.root)
        self.assertEqual(before, {p: p.read_bytes() for p in self.before})

    def test_markdown_same_hash_stale_lines_and_annotated_heading_survive_repair(self):
        doc, out = self.markdown_fixture()
        doc.write_text("# Guide\n\n## Notes\n\n## Current release\n")
        path = out / "graph.json"
        graph = json.loads(path.read_text())
        graph["links"].append({"source": "guide_notes", "target": "guide", "relation": "cites",
                               "source_file": "another.md", "_origin": "semantic"})
        graph["hyperedges"] = [{"id": "shared", "nodes": ["guide", "guide_notes", "guide_current_release"],
                                "source_file": "another.md", "_origin": "semantic"}]
        path.write_text(json.dumps(graph))
        updater.update(self.root)
        data = json.loads(path.read_text())
        nodes = {n["id"]: n for n in data["nodes"]}
        self.assertEqual(nodes["guide_notes_heading"]["source_location"], "L3")
        self.assertEqual(nodes["guide_notes"]["rationale"], "Keep the release branch")
        self.assertIn(graph["links"][-1], data["links"])
        self.assertEqual(data["hyperedges"], graph["hyperedges"])
        nodes["guide_current_release_ast"]["source_location"] = "L42"
        path.write_text(json.dumps(data))
        md5 = hashlib.md5(doc.read_bytes()).hexdigest()
        (out / "manifest.json").write_text(json.dumps({"guide.md": {"semantic_hash": md5, "ast_hash": md5}}))
        self.assertTrue(updater.check(self.root))
        updater.update(self.root)
        self.assertFalse(updater.check(self.root))
        self.assertNotIn("L42", path.read_text())

    def test_markdown_detects_stale_containment_even_when_all_headings_match(self):
        doc, out = self.markdown_fixture()
        doc.write_text("# Guide\n\n## Notes\n")
        updater.update(self.root)
        path = out / "graph.json"
        data = json.loads(path.read_text())
        link = next(e for e in data["links"] if e["target"] == "guide_notes_heading")
        data["links"].append(dict(link, target="guide_notes", source_location="L17"))
        data["links"].append(dict(link, target="guide_notes", _origin="semantic"))
        link["source_location"] = "L23"
        path.write_text(json.dumps(data))
        (out / "GRAPH_REPORT.md").write_text(
            f"Stored records: {len(data['nodes'])} nodes, {len(data['links'])} links, 0 hyperedges.")
        md5 = hashlib.md5(doc.read_bytes()).hexdigest()
        (out / "manifest.json").write_text(json.dumps({"guide.md": {"semantic_hash": md5, "ast_hash": md5}}))
        self.assertTrue(updater.check(self.root))
        updater.update(self.root)
        self.assertFalse(updater.check(self.root))
        repaired = json.loads(path.read_text())
        self.assertIn(data["links"][-1], repaired["links"])
        self.assertIn(next(e for e in data["links"] if e["relation"] == "references"), repaired["links"])
        self.assertEqual([e["source_location"] for e in repaired["links"]
                          if e["relation"] == "contains" and e["_origin"] == "ast"
                          and e["target"].startswith("guide_notes")], ["L3"])

    def test_markdown_outline_cannot_certify_semantics_and_replaces_renamed_headings(self):
        doc, out = self.markdown_fixture()
        doc.write_text("# Guide\n\n## Staging\n")
        updater.update(self.root)
        self.assertTrue(updater.check(self.root))
        manifest = json.loads((out / "manifest.json").read_text())["guide.md"]
        self.assertEqual(manifest["ast_hash"], hashlib.md5(doc.read_bytes()).hexdigest())
        self.assertNotEqual(manifest["ast_hash"], manifest["semantic_hash"])
        doc.write_text("# Guide\n\n## Topic release\n")
        fragment = out / "fragment.json"
        fragment.write_text(json.dumps({"source_hashes": {"guide.md": updater.digest(doc)},
            "nodes": [{"source_file": "guide.md", "file_type": "concept",
                       "id": "guide_topic", "label": "Accepted topic"}]}))
        updater.update(self.root, semantic_path=fragment)
        self.assertFalse(updater.check(self.root))
        ids = {n["id"] for n in json.loads((out / "graph.json").read_text())["nodes"]}
        self.assertTrue({"guide_topic", "guide_topic_release", "guide_notes"} <= ids)
        self.assertFalse({"guide_staging", "guide_auto_merge", "guide_current_release"} & ids)

    def test_missing_markdown_page_fails_before_publication(self):
        self.markdown_fixture()
        before = {p: p.read_bytes() for p in self.before}
        with patch.object(updater, "extract", return_value={"nodes": [], "edges": []}):
            with self.assertRaisesRegex(ValueError, "Markdown"):
                updater.update(self.root)
        self.assertEqual(before, {p: p.read_bytes() for p in self.before})

    def test_check_verifies_bytes_and_missing_sources_without_publishing(self):
        source = self.root / "code.ts"
        source.write_text("export const a = 1;\n")
        updater.update(self.root)
        before = {p: p.read_bytes() for p in self.before}
        self.assertFalse(updater.check(self.root))
        mtime = source.stat().st_mtime_ns
        source.write_text("export const a = 2;\n")
        os.utime(source, ns=(mtime, mtime))
        self.assertTrue(updater.check(self.root))
        source.write_text("export const a = 1;\n")
        doc = self.root / "policy.md"
        doc.write_text("# New policy")
        self.assertTrue(updater.check(self.root))
        doc.unlink()
        source.unlink()
        self.assertTrue(updater.check(self.root))
        self.assertEqual(before, {p: p.read_bytes() for p in self.before})

    def test_fresh_parallel_relations_and_provenance_survive_publication(self):
        for name in ("a.ts", "b.ts"):
            (self.root / name).write_text("export const value = 1;\n")
        ast = {
            "nodes": [{"id": id, "label": id, "source_file": id + ".ts", "file_type": "code", "_origin": "ast"} for id in ("a", "b")],
            "edges": [{"source": "a", "target": "b", "relation": relation, "source_file": "a.ts", "source_location": location, "_origin": "ast"}
                      for relation, location in [("calls", "L2"), ("references", "L3"), ("calls", "L4")]],
            "failed_sources": [],
            "extracted_sources": [str(self.root / name) for name in ("a.ts", "b.ts")],
        }
        with patch.object(updater, "extract", return_value=ast):
            updater.update(self.root)
        graph = json.loads((self.root / "graphify-out/graph.json").read_text())
        self.assertEqual({(e["relation"], e["source_location"]) for e in graph["links"]},
                         {("calls", "L2"), ("references", "L3"), ("calls", "L4")})

    def test_source_changed_during_manifest_staging_cannot_be_certified(self):
        source = self.root / "a.ts"
        source.write_text("export const original = 1;\n")
        save = updater.save_manifest

        def edit_then_save(*args, **kwargs):
            source.write_text("export const changed = 2;\n")
            return save(*args, **kwargs)

        with patch.object(updater, "save_manifest", side_effect=edit_then_save):
            with self.assertRaisesRegex(ValueError, "changed|hash|stale"):
                updater.update(self.root)
        for p, contents in self.before.items():
            self.assertEqual(p.read_bytes(), contents)

    def test_explicit_repair_scope_reextracts_unchanged_code_and_rejects_foreign_files(self):
        (self.root / "a.ts").write_text("export const value = 1;\n")
        updater.update(self.root)
        scope = self.root / "scope.json"
        scope.write_text('["a.ts"]')
        with patch.object(updater, "extract", wraps=updater.extract) as extract:
            updater.update(self.root, ast_sources_path=scope)
            self.assertIn(self.root / "a.ts", extract.call_args.args[0])
        scope.write_text('["../outside.ts"]')
        with self.assertRaises(ValueError):
            updater.update(self.root, ast_sources_path=scope)

    def test_dynamic_package_imports_publish_without_claiming_package_names_are_files(self):
        (self.root / "a.ts").write_text(
            'export async function load() { return import("@anidachi/protocol"); }\n'
        )
        (self.root / "b.ts").write_text(
            'export async function load() { await import("@anidachi/protocol"); return import("wxt"); }\n'
        )
        updater.update(self.root)
        out = self.root / "graphify-out"
        graph = json.loads((out / "graph.json").read_text())
        modules = {n.get("module_specifier"): n for n in graph["nodes"] if n.get("type") == "module"}
        self.assertEqual(set(modules), {"@anidachi/protocol", "wxt"})
        for specifier, node in modules.items():
            self.assertEqual(node["label"], specifier)
            self.assertEqual(node["source_file"], "")
        protocol_importers = {e["source_file"] for e in graph["links"]
                              if e["target"] == modules["@anidachi/protocol"]["id"]}
        self.assertEqual(protocol_importers, {"a.ts", "b.ts"})
        manifest = json.loads((out / "manifest.json").read_text())
        self.assertEqual(set(manifest), {"a.ts", "b.ts"})
        first = {p: p.read_bytes() for p in self.before}
        updater.update(self.root)
        for p, contents in first.items():
            self.assertEqual(p.read_bytes(), contents)
        (self.root / "c.ts").write_text('export const load = () => import("@anidachi/protocol");\n')
        updater.update(self.root)
        refreshed = json.loads((out / "graph.json").read_text())
        self.assertEqual(sum(n.get("module_specifier") == "@anidachi/protocol" for n in refreshed["nodes"]), 1)
        self.assertEqual({e["source_file"] for e in refreshed["links"]
                          if e["target"] == modules["@anidachi/protocol"]["id"]},
                         {"a.ts", "b.ts", "c.ts"})

    def test_incremental_packages_with_colliding_ids_cannot_reuse_another_module(self):
        (self.root / "a.ts").write_text('export const load = () => import("foo-bar");\n')
        updater.update(self.root)
        before = {p: p.read_bytes() for p in self.before}
        (self.root / "b.ts").write_text('export const load = () => import("foo_bar");\n')
        with self.assertRaisesRegex(ValueError, "Module identity collision"):
            updater.update(self.root)
        for p, contents in before.items():
            self.assertEqual(p.read_bytes(), contents)

    def test_imported_package_cannot_replace_deleted_file_and_rebind_its_old_edges(self):
        (self.root / "foo-bar.ts").write_text("export const value = 1;\n")
        (self.root / "a.ts").write_text('import { value } from "./foo-bar";\nexport const copy = value;\n')
        updater.update(self.root)
        before = {p: p.read_bytes() for p in self.before}
        (self.root / "foo-bar.ts").unlink()
        (self.root / "b.ts").write_text('export const load = () => import("foo-bar");\n')
        with self.assertRaisesRegex(ValueError, "Module identity collision"):
            updater.update(self.root)
        for p, contents in before.items():
            self.assertEqual(p.read_bytes(), contents)

    def test_import_module_marker_cannot_claim_an_unchanged_real_source(self):
        (self.root / "a.ts").write_text("export const a = 1;\n")
        (self.root / "b.ts").write_text("export const b = 1;\n")
        updater.update(self.root)
        before = {p: p.read_bytes() for p in self.before}
        (self.root / "a.ts").write_text("export const a = 2;\n")
        ast = {
            "nodes": [
                {"id": "a", "label": "a.ts", "source_file": "a.ts", "file_type": "code"},
                {"id": "foreign", "label": "b.ts", "source_file": "b.ts", "file_type": "code", "type": "module"},
            ],
            "edges": [{"source": "a", "target": "foreign", "relation": "dynamic_import", "source_file": "a.ts"}],
        }
        with patch.object(updater, "extract", return_value=ast):
            with self.assertRaisesRegex(ValueError, "Unresolved cross-source AST node"):
                updater.update(self.root)
        for p, contents in before.items():
            self.assertEqual(p.read_bytes(), contents)

    def test_unattributed_module_without_an_import_still_blocks_publication(self):
        (self.root / "a.ts").write_text("export const a = 1;\n")
        ast = {
            "nodes": [
                {"id": "a", "label": "a.ts", "source_file": "a.ts", "file_type": "code"},
                {"id": "foreign", "label": "other", "source_file": "other", "file_type": "code", "type": "module"},
            ],
            "edges": [{"source": "a", "target": "foreign", "relation": "calls", "source_file": "a.ts"}],
        }
        with patch.object(updater, "extract", return_value=ast):
            with self.assertRaisesRegex(ValueError, "Unresolved cross-source AST node"):
                updater.update(self.root)
        for p, contents in self.before.items():
            self.assertEqual(p.read_bytes(), contents)


if __name__ == "__main__":
    unittest.main()
