# Handoff For AI Working On AniDachi Site Pages

For an AniDachi website or SEO task, work in `apps/web`. Start with
[AGENTS.md](../AGENTS.md), follow its reading order, then check
[Web instructions](../apps/web/AGENTS.md) and the
[SEO guidelines](../apps/web/docs/seo-content-guidelines.md). Reuse existing
layouts. Check scope with the author before changing another app, auth,
billing, the room protocol or a deployment workflow.

## Branch Model

Use the [team release guide](independent-releases.en.md) for every task,
including pages and documentation. Inspect the checkout before switching.
Keep other contributors' work intact. For a new task in a clean checkout:

```bash
git status --short --branch
git fetch origin
git switch -c codex/site-pages origin/main
```

Pick a unique topic name. For an existing task, resume its own branch.
Use the Node and pnpm setup in the root guide. Do not push directly to
`staging` or `main`. Keep the topic through release.

## Checks To Run

Review the [quality gates](development-quality-gates.md). For a Web change,
run the relevant local checks and repeat both OVH checks on committed HEAD.

```bash
pnpm dev:check --base origin/main
pnpm --filter @anidachi/web check
pnpm --filter @anidachi/web test
python3 -IB scripts/ovh-staging/build.py --check
python3 -IB scripts/ovh-production/package.py --check
```

Inspect the affected layout, links, translations and metadata. Coordinate SQL
and changes to patched inputs with the owner before integration. Leave secrets,
private exports and generated artifacts out of commits and PR evidence.

## How Site Changes Reach Main

1. Open the authorized topic PR into `staging`. After CI, the author uses
   **Create a merge commit**. Keep the branch. Check that the
   [deployed staging build](ovh-staging-delivery.md) contains the entire change.
2. Test the affected page on [shared staging](https://staging.anidachi.app).
   Keep it password-gated, noindex, out of the sitemap and absent from
   production marketing. Verify the commit and release headers before and
   after testing. Repeat the affected checks if the build changes.
3. **Accept a staged feature** runs isolated CI and checks the shared site.
   Wait for the whole run and both statuses on the topic SHA,
   `tested-on-staging` and `isolated-release-ci`. Automation opens or updates
   the release PR from that same branch into `main`. The author decides when
   to merge it with **Create a merge commit**. An assistant needs explicit
   release instructions.
4. If `main` moves, merge the refreshed `origin/main` into the topic.
   Every new commit needs a fresh staging PR and acceptance.
5. After release, follow [OVH production delivery](ovh-production-delivery.md).
   Check the actual commit and receipt on www and inspect the changed page.

## What To Tell The User After Work

Report the topic and commit, changed pages, checks and outstanding risks.
Include PR and workflow links when available. Distinguish local verification,
staging acceptance and confirmed delivery. Record only evidence you observed.
