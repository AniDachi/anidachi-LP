"""Lossless per-source graph updates; never rebuild the historical JSON in NetworkX."""
from collections import defaultdict, deque
from copy import deepcopy
from pathlib import PurePosixPath
import re


def tier(item):
    if item.get("_origin"):
        return item["_origin"]
    # Older manually extracted semantic edges can have L-prefixed locations.
    # A line number alone does not make a document relationship an AST record.
    if PurePosixPath(item.get("source_file") or "").suffix in {".md", ".txt", ".pdf", ".yml"}:
        return "semantic"
    return "ast"


def normalized(value):
    return re.sub("[^a-z0-9]+", "_", value.lower()).strip("_")


def package_reference(node):
    return (tier(node) == "ast" and node.get("file_type") == "concept"
            and PurePosixPath(node.get("source_file") or "").name == "package.json"
            and node.get("label") and node["id"] == "ref_" + normalized(node["label"]))


def resolves_stub(old, node):
    # Only Graphify's unowned, unattributed external placeholders are eligible.
    if not (old.get("external") is True and old.get("type") == "external"
            and old.get("label") == old["id"] and not old.get("source_file")
            and not old.get("module_specifier") and not old.get("rationale")
            and node.get("source_file") and tier(node) == "ast"):
        return False
    if package_reference(node):
        return True
    path = PurePosixPath(node["source_file"])
    stem = normalized(str(path.with_suffix("")))
    return (node.get("file_type") == "code" and node.get("label")
            and ((node["id"] == stem and node["label"] == path.name)
                 or node["id"] == stem + "_" + normalized(node["label"])))


def validate(graph):
    ids = [n["id"] for n in graph["nodes"]]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate node ID")
    known = set(ids)
    for e in graph["links"]:
        if e.get("source") not in known or e.get("target") not in known:
            raise ValueError(f"Dangling edge: {e.get('source')} -> {e.get('target')}")
    for h in graph.get("hyperedges", []):
        if not set(h.get("nodes", [])).issubset(known):
            raise ValueError(f"Dangling hyperedge: {h.get('id')}")


def outline_node(node):
    # Legacy Markdown pages/headings lack node_kind. Some manually annotated
    # concepts have both node_kind=heading and _origin=ast. Keep those intact.
    return (tier(node) == "ast" and node.get("file_type") == "document"
            and node.get("node_kind") in (None, "page", "heading")
            and not node.get("rationale") and not node.get("description"))


def outline_link(edge):
    # Old generated links can point at an ID later taken over by a concept.
    # Ownership belongs to the edge, independently of its current endpoints.
    return (tier(edge) == "ast" and edge.get("relation") == "contains"
            and not edge.get("rationale") and not edge.get("description"))


def merge_graph(base, fresh, ast_sources, semantic_sources, *, deleted=frozenset(),
                outline_sources=frozenset()):
    """Inputs must use canonical, repository-relative source paths.

    Unchanged records, metadata, directions and parallel relationships survive
    byte-for-byte at the JSON-value level. Removed endpoints legitimately retire
    their incoming edges/hyperedges; unknown fresh endpoints are errors.
    """
    base = deepcopy(base)
    # Graphify reads the top-level list first. Older bundles also keep a nested
    # copy; reconcile it instead of leaving retired members hidden in metadata.
    nested = base.get("graph", {})
    if "hyperedges" in nested:
        base.setdefault("hyperedges", deepcopy(nested["hyperedges"]))
        nested["hyperedges"] = deepcopy(base["hyperedges"])
    validate(base)
    fresh = deepcopy(fresh)
    scopes = {"ast": set(ast_sources), "semantic": set(semantic_sources)}
    deleted = set(deleted) - scopes["ast"] - scopes["semantic"]
    semantic_output = {n.get("source_file") for n in fresh.get("nodes", []) if tier(n) == "semantic"}
    if scopes["semantic"] - semantic_output:
        raise ValueError("Missing semantic output for a requested source")

    def changed(item):
        source = item.get("source_file")
        if source in outline_sources and tier(item) == "ast":
            return outline_node(item) or outline_link(item)
        return source in deleted or source in scopes.get(tier(item), set())

    for group in ("nodes", "edges", "hyperedges"):
        for item in fresh.get(group, []):
            if item.get("source_file") and not changed(item):
                raise ValueError(f"Fragment exceeds its source scope: {item['source_file']}")

    # A historical semantic summary may intentionally use the file's AST ID.
    # Preserve both layers rather than overwriting the curated explanation.
    previous = {n["id"]: n for n in base["nodes"]}
    remap = {}
    fresh_ids = {n["id"] for n in fresh.get("nodes", [])}
    by_layer = {(tier(n), n["id"]): n for n in fresh.get("nodes", [])}
    for n in fresh.get("nodes", []):
        old = previous.get(n["id"])
        if old and changed(old):
            old = by_layer.get((tier(old), n["id"]))
        # For new same-source pairs, AST gets the primary ID. On subsequent
        # refreshes retain the choice made in the original bundle.
        if not old and tier(n) == "semantic":
            old = by_layer.get(("ast", n["id"]))
        if not old or tier(old) == tier(n):
            continue
        # A package declaration and a curated import may share an ID even
        # though they come from different files. Both facts remain addressable.
        package = (package_reference(n) and tier(old) == "semantic"
                   and old.get("source_file") and old.get("file_type") == "concept"
                   and old.get("label") == n["label"])
        if package or (n.get("source_file") and old.get("source_file") == n["source_file"]):
            id = n["id"] + "_" + tier(n)
            prior = previous.get(id)
            if id in fresh_ids or (prior and (not changed(prior)
                    or prior.get("source_file") != n["source_file"] or tier(prior) != tier(n))):
                raise ValueError(f"Tier alias collision: {id}")
            remap[(tier(n), n["id"])] = id
            n["id"] = id
    for e in fresh.get("edges", []):
        e["source"] = remap.get((tier(e), e["source"]), e["source"])
        e["target"] = remap.get((tier(e), e["target"]), e["target"])
    for h in fresh.get("hyperedges", []):
        h["nodes"] = [remap.get((tier(h), id), id) for id in h["nodes"]]

    def stable_fields(old, replacement):
        return {**{k: replacement[k] for k in old if k in replacement},
                **{k: v for k, v in replacement.items() if k not in old}}

    incoming = {}
    for n in fresh.get("nodes", []):
        if n["id"] in incoming and incoming[n["id"]] != n:
            raise ValueError(f"Conflicting fresh node: {n['id']}")
        incoming[n["id"]] = n
    nodes = []
    for n in base["nodes"]:
        replacement = incoming.pop(n["id"], None)
        if not changed(n) and not (replacement and resolves_stub(n, replacement)):
            if replacement is not None and replacement != n:
                # Structural extractors may reference an existing external node.
                if replacement.get("source_file"):
                    raise ValueError(f"Foreign node collision: {n['id']}")
            nodes.append(deepcopy(n))
        elif replacement is not None:
            # Keep stable community placement; report is recalculated separately.
            for key in ("community", "community_name"):
                if key in n and key not in replacement:
                    replacement[key] = n[key]
            if n.get("label") == replacement.get("label") and "norm_label" in n:
                replacement.setdefault("norm_label", n["norm_label"])
            nodes.append(stable_fields(n, replacement))
    nodes.extend(incoming.values())
    known = {n["id"] for n in nodes}
    removed = {n["id"] for n in base["nodes"]} - known
    def edge_key(e):
        return (e["source"], e["target"], e.get("relation"), e.get("source_file"), tier(e))
    pending = defaultdict(deque)
    for e in fresh.get("edges", []):
        if e not in pending[edge_key(e)]:
            pending[edge_key(e)].append(e)
    edges = []
    for e in base["links"]:
        if e["source"] in removed or e["target"] in removed:
            continue
        if not changed(e):
            edges.append(deepcopy(e))
        elif pending[edge_key(e)]:
            edges.append(stable_fields(e, pending[edge_key(e)].popleft()))
    # Deduplicate only identical new facts. Pair-based dedup loses provenance,
    # opposite directions and distinct relations between the same two nodes.
    for group in pending.values():
        # An unchanged edge cannot share this key: ownership and tier
        # are part of the key. Each pending queue is already deduplicated.
        edges.extend(group)
    hyperedges = [deepcopy(h) for h in base.get("hyperedges", []) if not changed(h)
                  and not (set(h.get("nodes", [])) & removed)]
    for h in fresh.get("hyperedges", []):
        if h not in hyperedges:
            hyperedges.append(h)
    result = {**deepcopy(base), "nodes": nodes, "links": edges}
    if "hyperedges" in base or hyperedges:
        result["hyperedges"] = hyperedges
    if "hyperedges" in result.get("graph", {}):
        result["graph"]["hyperedges"] = deepcopy(hyperedges)
    validate(result)
    return result
