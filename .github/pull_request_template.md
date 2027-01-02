## Goal

What does this PR change, and why?

- Topic branch and full commit SHA (based on the latest `origin/main`):
- PR target and links to related PRs:

## Changed Areas

- [ ] Web / site
- [ ] API / Worker / Durable Objects
- [ ] Extension
- [ ] Shared protocol
- [ ] CI / deployment
- [ ] Docs / process
- [ ] Other:

## Affected Planes

- [ ] Durable product state (`apps/web` / PostgreSQL / Stripe)
- [ ] Live room state (`apps/api` / Durable Objects / WebSockets)
- [ ] Browser runtime (`apps/extension`)
- [ ] Shared contracts (`packages/protocol`)
- [ ] No cross-plane behavior change

## Risk Class

- [ ] Low - docs or isolated non-runtime change
- [ ] Medium - user-visible behavior or one runtime surface
- [ ] High - auth, payments, extension, Worker, protocol, room/P2P, deploy, or env/secrets

## Quality Gate

- Gate profile from `docs/development-quality-gates.md`:
- `pnpm dev:check --base origin/main` recommendations:
- For Web changes, both OVH adapter results and the committed SHA checked:
- Manual checks required for the affected areas, or reason none apply:

## Verification

Commands run:

```bash

```

Results / notes:

```txt

```

## Staging and release

<!-- For the first PR, mark future steps pending. Fill in actual results after
the staging merge. Keep this branch for its own release PR. Use Create a
merge commit both times. Any new topic commit needs a fresh staging PR. -->

- Staging PR and merge SHA:
- Accept a staged feature run and topic SHA checked:
- Shared staging URL, served commit and release receipt before and after tests:
- Feature checks and remaining risks:
- Extension artifact, manifest version, diagnostic build ID, ZIP SHA-256 and Worker smoke, if affected:
- SQL, backup and recovery coordination, if applicable:
- Same topic → main PR and author’s release decision:
- `tested-on-staging` and `isolated-release-ci` on current topic SHA:

## Docs and Graphify

- Updated guidance or reason for no documentation changes:
- Graphify queries and source files checked:
- Code only (`pnpm graph:update:code`), semantic inputs (`$graphify . --update` with the repository adapter), or reason for no refresh:
- `pnpm graph:check-update` result and any pending sources:

## Security / Env Impact

- [ ] No new secrets or env vars
- [ ] New or changed env vars are documented
- [ ] OAuth redirect allowlists unchanged or documented
- [ ] No secret values are committed or logged

## AI Contribution Notes

- Agent/tool used:
- Docs/plans read:
- Human/manual checks still needed:

## Rollback

How do we safely revert or roll back if this breaks staging/production?
