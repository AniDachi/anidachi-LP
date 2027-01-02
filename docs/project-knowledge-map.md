# Project Knowledge Map

This document explains how to build and use the Graphify map for Anidachi. It is
the project knowledge graph for agents and developers.

## Current Status

Graphify is an official development aid for Anidachi. The repo provides pnpm
scripts for common commands and commits a small set of team graph artifacts so
every agent starts with the same project map.

Current policy:

- commit `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md` when
  present, and `graphify-out/manifest.json`;
- do not commit `graphify-out/cost.json`, HTML exports, scoped scratch graphs,
  cache files, Obsidian/wiki exports, converted sidecars, or local memory files;
- curated conclusions should still be documented in human docs when they affect
  decisions;
- Graphify is not a required CI check.

If `graphify-out/graph.json` exists, agents should query it before broad
architecture reads.

The [safe update guide](graphify-safe-updates.md) describes the repository
adapter. It preserves curated relationships and publishes the graph,
report and manifest together. Use [Serena](serena-codex-setup.md) to check
definitions and references in the active checkout.

## Why Use It

Use Graphify before cross-plane changes where normal file search is not enough:

- extension auth and website auth handoff;
- room creation, join, connect, and end flow;
- Worker Durable Object room state;
- P2P signaling and WebRTC media;
- staging/main release automation;
- env/secret ownership.

## Output Policy

Commit:

- `graphify-out/graph.json`
- `graphify-out/GRAPH_REPORT.md` when generated
- `graphify-out/manifest.json`

Keep local:

- `graphify-out/cache/`
- `graphify-out/cost.json`
- `graphify-out/*.html`
- `graphify-out/scopes/`
- `graphify-out/memory/`
- `graphify-out/obsidian/`
- `graphify-out/wiki/`
- `graphify-out/converted/`
- full AST/semantic cache files.

Any future exception must first update this explicit allowlist and the matching
repository rules; a one-off generated cache must never be committed implicitly.

If a generated report uncovers a real architecture insight, summarize it in the
relevant plan or architecture doc instead of relying only on generated output.

## Recommended Setup Per Machine

Graphify should be installed outside the repo, preferably with `uv tool` or
`pipx`. The CLI command is `graphify`.

Check the local install:

```bash
uv tool install 'graphifyy[sql]==0.9.130'
graphify --version
```

For Codex, enable subagents once per machine:

```toml
[features]
multi_agent = true
```

This belongs in `~/.codex/config.toml`. Restart Codex after changing it.

Install the merge driver once per clone and keep git hooks disabled by default:

```bash
pnpm graph:hook:uninstall
pnpm graph:hook:status
pnpm graph:merge-driver:install
```

The repository already contains the Codex skill. Keep project hooks off
by default. The Git driver guards all three team files. If both sides
changed them, reconcile the sources and regenerate a verified bundle using
[the merge procedure](graphify-safe-updates.md#local-verification-and-git-merges).
Never combine divergent JSON artifacts by union.

## Baseline Graph

Use the checked-in graph as a starting point. Run `pnpm graph:check-update`
to check the report, endpoints and source hashes. Review pending paths before
refreshing. `pnpm graph:baseline` is a code-only alias for the adapter.

Keep experiments with a different extractor or independent corpus in a
disposable checkout. Preserve the reviewed graph in the working repository.

## Keeping The Graph Current

Use manual updates as the default:

1. Before broad architecture, auth, room, P2P, Worker, CI, or release-flow work,
   query the existing graph:

```bash
pnpm graph:query "Trace room token flow from web to Worker WebSocket join."
```

2. After meaningful code-only changes, refresh the code graph:

```bash
pnpm graph:update:code
```

3. For docs/semantic changes in Codex, use the Codex-hosted extraction path:

```txt
$graphify . --update
```

Use Codex subagents for complete semantic extraction. Supply the verified
fragment with source hashes to the [adapter](graphify-safe-updates.md).
It handles pending code in the same update. The adapter retains existing
communities for its report. Direct CLI updates can lose curated relationships.

The optional local regression test requires the installed Graphify CLI and runs
only in isolated temporary directories, never against the repository graph:

```bash
fnm exec --using="$(cat .node-version)" node --test scripts/graphify-code-update.test.mjs
```

It is not part of `pnpm test`, so CI does not acquire a Graphify dependency.

Watcher and git hooks are local opt-ins only:

```bash
pnpm graph:watch
pnpm graph:hook:install
```

Check whether Graphify thinks a manual update is pending:

```bash
pnpm graph:check-update
```

Do not fully re-extract on every small change. After an upgrade, first check
the installed skill/references, corpus exclusions, freshness, and graph health.
Refresh code with the current extractor and use the incremental semantic pass
for changed documents. Reserve full semantic extraction for major refactors or
evidence that unchanged semantic content needs rebuilding.

## Pull Request Rule

For room/P2P/auth/Worker/CI/release-flow PRs, include a short note in the PR:

```txt
Graphify:
- graph updated: yes/no
- queries used:
  - ...
- source files manually verified:
  - ...
```

Graphify is navigation help, not proof. Important claims still need source,
tests, and staging verification.

## Useful Queries

After a graph exists:

```bash
pnpm graph:query "How does extension auth connect apps/web and apps/extension?"
pnpm graph:query "Trace room token flow from room creation to Worker WebSocket join."
pnpm graph:query "Which files connect P2P signaling, room-client, and Durable Objects?"
pnpm graph:query "What release workflow paths affect staging and main?"
```

Use query results as navigation help, not as proof. Verify important claims
against source files before editing.

## Additional P2P Queries

For room and P2P work, start with queries such as these.

```bash
pnpm graph:query "Trace P2P signaling from extension to Durable Object and back."
pnpm graph:query "Which files affect sourceGeneration, roomGeneration, and stale event drops?"
pnpm graph:query "Which files affect Durable Object WebSocket hibernation and room alarms?"
pnpm graph:query "Which files affect quota metering between web, Worker, and extension?"
```

Record the useful results in the P2P plan or PR, not in `graphify-out/`.
