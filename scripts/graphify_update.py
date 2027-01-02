"""Repository Graphify update: resolved raw AST, lossless historical storage.

Semantic fragments must be produced by the Codex Graphify skill and include
source_hashes. This script never invokes an LLM or reads provider credentials.
"""
import argparse
from collections import Counter, defaultdict
from copy import deepcopy
import hashlib
import json
import os
import subprocess
from pathlib import Path
import tempfile

import networkx as nx
from graphify.build import mint_external_stubs_in_data
from graphify.detect import detect_incremental, save_manifest
from graphify.extract import extract
from graphify.cluster import score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate

from graphify_safe_merge import merge_graph, outline_link, outline_node, tier, validate

SERENA = ".serena/project.yml"


def source_bytes(root, name):
    """Use portable Serena bytes only for an exact Git checkout transformation."""
    raw = (root / name).read_bytes()
    if name != SERENA or not (root / ".git").exists():
        return raw
    git = ["git", "--no-optional-locks"]
    ref = subprocess.run([*git, "rev-parse", "--verify", "--quiet", ":" + name],
                         cwd=root, stdout=subprocess.PIPE)
    if ref.returncode == 1:  # New or unmerged file.
        return raw
    ref.check_returncode()
    oid = ref.stdout.decode().strip()
    portable = subprocess.check_output([*git, "cat-file", "blob", oid], cwd=root)
    if portable == raw:
        return raw
    expanded = subprocess.check_output([*git, "cat-file", "--filters", "--path=" + name, oid], cwd=root)
    # A clean filter alone can discard a real edit. Require the exact expansion.
    return portable if expanded == raw else raw


def serena_fragment(data, previous, *, ast, semantic):
    """Extract and stamp the same bytes without rewriting the user's settings."""
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp).resolve()
        path = root / SERENA
        path.parent.mkdir()
        path.write_bytes(data)
        result = {"nodes": [], "edges": []}
        if ast:
            result = extract([path], root=root, cache_root=root, parallel=False)
            if not result["nodes"] or result.get("failed_files") or result.get("failed_sources"):
                raise ValueError("Incomplete Serena extraction")
        # save_manifest drops other files missing from this temporary root.
        manifest = root / "manifest.json"
        if previous:
            manifest.write_text(json.dumps({SERENA: previous}))
        kind = "both" if ast and semantic else "ast" if ast else "semantic"
        save_manifest({"code": [str(path)]}, str(manifest), kind=kind, root=root)
        return result, read_json(manifest, {})[SERENA]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def relative(root, path):
    return Path(path).resolve().relative_to(root).as_posix()


def read_json(path, default):
    return json.loads(path.read_text()) if path.exists() else default


def normalize_import_modules(ast, root, ast_sources, base):
    # Graphify's rescued JS imports emit module anchors whose source_file is
    # the package specifier, not a file. Keep that identity without pretending
    # to own/re-extract a source outside this batch (or resolving it by guess).
    imported = {e["target"] for e in ast["edges"]
                if e.get("relation") in {"imports", "dynamic_import", "re_exports"}
                and e.get("source_file") in ast_sources}
    previous = {n["id"]: n for n in base["nodes"]}
    for node in ast["nodes"]:
        source = node.get("source_file")
        if not (node.get("type") == "module" and node.get("id") in imported
                and isinstance(source, str) and source and node.get("label") == source):
            continue
        parts = source.split("/")
        bare = (len(parts) == 1 or (len(parts) == 2 and source.startswith("@")))
        if (not bare or source.startswith((".", "/", "\\")) or "\\" in source
                or any(part in {"", ".", ".."} for part in parts)
                or source in ast_sources or (root / source).exists()):
            continue
        old = previous.get(node["id"])
        if old and not (old.get("type") == "module" and not old.get("source_file")
                        and old.get("module_specifier") == source):
            # Even a deleted file's ID can still have unchanged inbound edges.
            # Never let a package adopt them, or guess an old stub's identity.
            raise ValueError(f"Module identity collision: {node['id']} ({source})")
        node["module_specifier"] = source
        node["source_file"] = ""


def render_report(graph, root, detection):
    # Analysis projection only. Never serialize this simple graph over the raw
    # graph: its parallel relationships are deliberately retained in graph.json.
    graph = deepcopy(graph)
    g = nx.Graph()
    by_source = {}
    next_id = max((n.get("community", -1) for n in graph["nodes"]), default=-1) + 1
    for n in graph["nodes"]:
        if "community" in n:
            by_source.setdefault(n.get("source_file"), n["community"])
    for n in graph["nodes"]:
        if "community" not in n:
            sf = n.get("source_file")
            if sf not in by_source:
                by_source[sf] = next_id
                next_id += 1
            n["community"] = by_source[sf]
        g.add_node(n["id"], **{k: v for k, v in n.items() if k != "id"})
    for e in graph["links"]:
        g.add_edge(e["source"], e["target"], **e)
    communities, labels = {}, {}
    for n in graph["nodes"]:
        cid = n["community"]
        communities.setdefault(cid, []).append(n["id"])
        labels.setdefault(cid, n.get("community_name") or n.get("source_file") or "External dependencies")
    for n in graph["nodes"]:
        n.setdefault("community_name", labels[n["community"]])
    report = generate(g, communities, score_all(g, communities), labels,
                      god_nodes(g), surprising_connections(g, communities),
                      {**detection, "total_files": len(by_source)}, {"input": 0, "output": 0},
                      str(root), suggested_questions=suggest_questions(g, communities, labels))
    report = report.replace("- Token cost: 0 input · 0 output", "- Token cost: AST uses no LLM; Codex semantic usage unavailable")
    return ("<!-- Generated by scripts/graphify_update.py. -->\n"
            "Stored graph preserves directed endpoints, parallel facts and existing community IDs.\n"
            f"Stored records: {len(graph['nodes'])} nodes, {len(graph['links'])} links, "
            f"{len(graph.get('hyperedges', []))} hyperedges. "
            "Analysis below uses an undirected simple projection; communities are retained, not reclustered.\n"
            "AST uses no LLM. Codex semantic token usage is unavailable.\n\n" + report)


def pending_outlines(root, detection, graph, manifest, cache_root):
    """Legacy manifests can have current hashes but stale Markdown headings."""
    def signatures(nodes, edges):
        result = defaultdict(Counter)
        positions = {}
        for n in nodes:
            if outline_node(n):
                position = (n["source_file"], n.get("node_kind"), n["label"], n.get("source_location"))
                positions[n["id"]] = position
                result[n["source_file"]][position] += 1
        # IDs may have aliases when a curated record shares a heading's name.
        # Compare the actual parent/child positions, including multiplicity.
        for e in edges:
            if e.get("source_file") in result and outline_link(e):
                key = (positions.get(e["source"]), positions.get(e["target"]), e.get("source_location"))
                result[e["source_file"]][key] += 1
        return result

    indexed = signatures(graph["nodes"], graph["links"])
    names = sorted({relative(root, p) for p in detection["files"].get("document", [])
                    if Path(p).suffix.lower() == ".md"} & indexed.keys())
    if not names:
        return {}, {}
    snapshots = {name: (root / name).read_bytes() for name in names}
    # Both callers use a fresh cache. A previous cached outline can survive a
    # rename or a checkout with the same mtime even with refresh_paths set.
    paths = [root / s for s in names]
    ast = extract(paths, cache_root=cache_root, root=root, parallel=False)
    pages = {n["source_file"] for n in ast["nodes"] if n.get("node_kind") == "page"}
    if pages != set(names) or ast.get("failed_sources") or ast.get("failed_files"):
        raise ValueError("Markdown outline extraction incomplete; existing graph preserved")
    current = signatures(ast["nodes"], ast["edges"])
    pending = {s: data for s, data in snapshots.items() if current[s] != indexed[s]
               or manifest.get(s, {}).get("ast_hash") != hashlib.md5(data).hexdigest()}
    return pending, ast


def refresh_outlines(graph, sources, ast):
    # Rebuild the outline only. The semantic extraction owns document links.
    existing = {n["id"]: n for n in graph["nodes"]}
    remap = {}
    nodes = []
    for node in ast["nodes"]:
        if node.get("source_file") not in sources:
            continue
        if not outline_node(node):
            raise ValueError("Unexpected Markdown outline node")
        old = existing.get(node["id"])
        if old and old.get("source_file") != node["source_file"]:
            raise ValueError(f"Markdown outline ID collision: {node['id']}")
        if old and tier(old) == "ast" and not outline_node(old):
            remap[node["id"]] = node["id"] + "_heading"
            node = {**node, "id": remap[node["id"]]}
        nodes.append(node)
    edges = [{**e, "source": remap.get(e["source"], e["source"]),
              "target": remap.get(e["target"], e["target"])}
             for e in ast["edges"] if e["source_file"] in sources and e["relation"] == "contains"]
    # A second pass gives existing semantic IDs priority over generated headings.
    return merge_graph(graph, {"nodes": nodes, "edges": edges}, set(), set(),
                       outline_sources=sources)


def check(root):
    """Compare actual bytes, even after a checkout that preserved mtimes."""
    out = root / "graphify-out"
    graph = json.loads((out / "graph.json").read_bytes())
    validate(graph)
    if graph.get("graph", {}).get("hyperedges", graph.get("hyperedges", [])) != graph.get("hyperedges", []):
        raise ValueError("Out of sync hyperedges")
    report = (out / "GRAPH_REPORT.md").read_text()
    if (f"Stored records: {len(graph['nodes'])} nodes, {len(graph['links'])} links, "
            f"{len(graph.get('hyperedges', []))} hyperedges.") not in report:
        raise ValueError("Report does not match graph totals")
    manifest = json.loads((out / "manifest.json").read_bytes())
    with tempfile.TemporaryDirectory() as tmp:
        detection = detect_incremental(root, kind="ast", google_workspace=False, cache_root=Path(tmp))
        outlines, _ = pending_outlines(root, detection, graph, manifest, Path(tmp))
    pending = {"ast": list(outlines), "semantic": []}
    for group, files in detection["files"].items():
        layer = "ast" if group == "code" else "semantic"
        for path in files:
            name = relative(root, path)
            expected = hashlib.md5(source_bytes(root, name)).hexdigest()
            if manifest.get(name, {}).get(layer + "_hash") != expected:
                pending[layer].append(name)
    pending["deleted"] = [relative(root, p) for p in detection.get("deleted_files", [])]
    print("Graphify pending: " + ", ".join(f"{kind}={len(items)}" for kind, items in pending.items()))
    for kind, items in pending.items():
        for path in sorted(items)[:10]:
            print(f"  {kind}: {path}")
    return any(pending.values())


def source_commit(root):
    if not (root / ".git").exists():
        return None
    def git(*args):
        return subprocess.check_output(["git", "--no-optional-locks", *args], cwd=root, text=True).strip()
    if git("status", "--porcelain", "--", ".", ":(exclude)graphify-out"):
        return None
    commit = git("rev-parse", "HEAD")
    if (root / SERENA).is_file():
        # A clean filter may hide a real worktree edit from git status.
        tracked = subprocess.run(["git", "cat-file", "blob", commit + ":" + SERENA],
                                 cwd=root, capture_output=True)
        if tracked.returncode or tracked.stdout != source_bytes(root, SERENA):
            return None
    return commit


def update(root, semantic_path=None, ast_sources_path=None):
    out = root / "graphify-out"
    out.mkdir(exist_ok=True)
    paths = [out / name for name in ("graph.json", "manifest.json", "GRAPH_REPORT.md")]
    originals = {p: p.read_bytes() if p.exists() else None for p in paths}
    base = read_json(paths[0], {"nodes": [], "links": [], "directed": False, "multigraph": False})
    previous = json.loads(originals[out / "manifest.json"] or b"{}")
    with tempfile.TemporaryDirectory() as tmp:
        detection = detect_incremental(root, kind="ast", google_workspace=False, cache_root=Path(tmp))
        outlines, structure = pending_outlines(root, detection, base, previous, Path(tmp))
    code_paths = [Path(p) for p in detection["new_files"].get("code", [])]
    # The detector sees working-tree bytes, which can differ in both directions
    # from the portable input. Reconcile the one filtered file before extraction.
    config = root / SERENA
    if config in map(Path, detection["files"].get("code", [])):
        code_paths = [p for p in code_paths if p != config]
        if hashlib.md5(source_bytes(root, SERENA)).hexdigest() != previous.get(SERENA, {}).get("ast_hash"):
            code_paths.append(config)
    if ast_sources_path:
        # Explicit repair/re-extraction scope; never fake or erase manifest rows.
        allowed = {relative(root, p) for p in detection["files"].get("code", [])}
        requested = {relative(root, root / p) for p in read_json(ast_sources_path, [])}
        if requested - allowed:
            raise ValueError("Requested AST source is outside the detected code corpus")
        code_paths = sorted(set(code_paths) | {root / p for p in requested})
    ast_sources = {relative(root, p) for p in code_paths}
    deleted = {relative(root, p) for p in detection.get("deleted_files", [])}
    snapshots = {name: source_bytes(root, name) for name in ast_sources}
    snapshots.update(outlines)
    hashes = {source: hashlib.sha256(data).hexdigest() for source, data in snapshots.items()}
    fresh = {"nodes": [], "edges": [], "hyperedges": []}
    semantic_sources = set()
    if semantic_path:
        semantic = read_json(semantic_path, {})
        supplied = semantic.get("source_hashes", {})
        if not supplied:
            raise ValueError("Semantic fragment must include source_hashes")
        for source, expected in supplied.items():
            path = (root / source).resolve()
            source = relative(root, path)
            data = source_bytes(root, source)
            if hashlib.sha256(data).hexdigest() != expected:
                raise ValueError(f"Stale semantic fragment: {source}")
            if source in snapshots and data != snapshots[source]:
                raise ValueError(f"Source changed during extraction: {source}")
            semantic_sources.add(source)
            hashes[source] = expected
            snapshots[source] = data
        for key in fresh:
            for original in semantic.get(key, []):
                item = dict(original)
                item["source_file"] = relative(root, root / item["source_file"])
                item["_origin"] = "semantic"
                fresh[key].append(item)
    if not ast_sources and not semantic_sources and not deleted and not outlines:
        print("Graphify: no code changes; graph, report and manifest unchanged.")
        return
    serena_entry = None
    if SERENA in snapshots:
        code_paths = [p for p in code_paths if p != config]
        fragment, serena_entry = serena_fragment(
            snapshots[SERENA], previous.get(SERENA),
            ast=SERENA in ast_sources, semantic=SERENA in semantic_sources)
        for key in ("nodes", "edges"):
            fresh[key].extend({**item, "_origin": "ast"} for item in fragment[key])
    if code_paths:
        context = [n for n in base["nodes"] if tier(n) == "ast"]
        ast = extract(code_paths, cache_root=root, root=root,
                      resolution_context_nodes=context)
        if ast.get("failed_files") or ast.get("failed_sources"):
            raise ValueError("AST extraction incomplete; existing graph preserved")
        normalize_import_modules(ast, root, ast_sources, base)
        # extract() resolves cross-file imports itself. Keep its raw records:
        # even a fresh DiGraph collapses parallel relations/provenance.
        known = {n["id"] for n in base["nodes"]}
        declared = {n["id"] for n in ast["nodes"]}
        stubs = {"nodes": ast["nodes"] + [{"id": id} for id in known - declared],
                 "edges": ast["edges"]}
        start = len(stubs["nodes"])
        mint_external_stubs_in_data(stubs)
        for attrs in ast["nodes"] + stubs["nodes"][start:]:
            id = attrs["id"]
            sf = attrs.get("source_file")
            if sf and sf not in ast_sources:
                if id in known:
                    continue
                raise ValueError(f"Unresolved cross-source AST node: {id} ({sf})")
            fresh["nodes"].append({"id": id, **attrs, "_origin": "ast"})
        fresh["edges"].extend({**e, "_origin": "ast"} for e in ast["edges"])
    candidate = merge_graph(base, fresh, ast_sources, semantic_sources, deleted=deleted)
    if outlines:
        candidate = refresh_outlines(candidate, set(outlines), structure)
        ast_sources.update(outlines)
    commit = source_commit(root)
    if commit:
        candidate["built_at_commit"] = commit
    else:
        candidate.pop("built_at_commit", None)
    report = render_report(candidate, root, detection)
    # Recheck sources and all three artifacts before committing a bundle.
    for source, expected in hashes.items():
        if hashlib.sha256(source_bytes(root, source)).hexdigest() != expected:
            raise ValueError(f"Source changed during extraction: {source}")
    with tempfile.TemporaryDirectory(prefix=".update-", dir=out) as tmp:
        tmp = Path(tmp)
        manifest = tmp / "manifest.json"
        if originals[paths[1]] is not None:
            manifest.write_bytes(originals[paths[1]])
        if ast_sources - {SERENA}:
            save_manifest({"code": [str(root / s) for s in sorted(ast_sources - {SERENA})]},
                          str(manifest), kind="ast", root=root)
        # Graphify clears semantic_hash when ast_hash changes. Restore only
        # previously verified semantic stamps for these exact original bytes.
        preserve = {s for s, data in outlines.items() if previous.get(s, {}).get("semantic_hash")
                    == hashlib.md5(data).hexdigest()}
        documents = (semantic_sources | preserve) - {SERENA}
        if documents:
            save_manifest({"document": [str(root / s) for s in sorted(documents)]},
                          str(manifest), kind="semantic", root=root)
        if deleted or serena_entry:
            data = read_json(manifest, {})
            if serena_entry:
                data[SERENA] = serena_entry
            for source in deleted:
                data.pop(source, None)
            manifest.write_text(json.dumps(data, indent=2) + "\n")
        if not manifest.exists():
            manifest.write_text("{}\n")
        staged_manifest = read_json(manifest, {})
        for kind, sources in (("ast", ast_sources), ("semantic", semantic_sources | preserve)):
            for source in sources:
                expected = hashlib.md5(snapshots[source]).hexdigest()
                if staged_manifest.get(source, {}).get(kind + "_hash") != expected:
                    raise ValueError(f"Source hash changed during manifest staging: {source}")
        (tmp / "graph.json").write_text(json.dumps(candidate, indent=2, ensure_ascii=False) + "\n")
        (tmp / "GRAPH_REPORT.md").write_text(report)
        for p in paths:
            current = p.read_bytes() if p.exists() else None
            if current != originals[p]:
                raise ValueError(f"Concurrent graph change: {p.name}")
        for source, expected in hashes.items():
            if hashlib.sha256(source_bytes(root, source)).hexdigest() != expected:
                raise ValueError(f"Source changed before graph publication: {source}")
        # Keep a recoverable bundle even if the process is interrupted mid-write.
        backup = Path(tempfile.mkdtemp(prefix=".backup-", dir=out))
        for p, contents in originals.items():
            if contents is not None:
                (backup / p.name).write_bytes(contents)
        replaced = []
        try:
            for p in paths:
                os.replace(tmp / p.name, p)
                replaced.append(p)
        except BaseException:
            for p in replaced:
                if originals[p] is None:
                    p.unlink(missing_ok=True)
                else:
                    p.write_bytes(originals[p])
            raise
    print(f"Graphify: updated {len(ast_sources)} AST and {len(semantic_sources)} semantic sources; "
          f"{len(candidate['nodes'])} nodes, {len(candidate['links'])} links. Backup: {backup.name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--semantic", type=Path)
    parser.add_argument("--ast-sources", type=Path, help="JSON list of detected code paths to re-extract")
    args = parser.parse_args()
    root = Path.cwd().resolve()
    if args.check:
        if args.semantic or args.ast_sources:
            parser.error("--check cannot publish sources")
        raise SystemExit(int(check(root)))
    lock = root / "graphify-out" / ".update.lock"
    lock.parent.mkdir(exist_ok=True)
    with lock.open("a") as handle:
        # Supported developer hosts are macOS/Linux. Serializes competing updates.
        import fcntl
        fcntl.flock(handle, fcntl.LOCK_EX)
        update(root, args.semantic, args.ast_sources)
