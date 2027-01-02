# Anidachi Project Architecture And Development

Development and release instructions reviewed on 2027-01-02.

This document describes how the current Anidachi codebase is organized, how the
runtime systems fit together, and how development should move from local changes
to staging and production. It is intentionally operational: it avoids product
pitch language and focuses on what a developer needs to understand before
changing the system.

When the code, deployed behavior, endpoints, release channels, or branch rules
change, update this document in the same PR or in an immediate follow-up PR.

In examples, `<repo>` means the folder where `AniDachi/anidachi-LP` is cloned on a
developer machine. Do not hardcode local absolute paths in documentation.

## Important Documents

Start with the [root reading order](../AGENTS.md#read-first), the
[plan index](superpowers/plans/README.md) and the
[quality gates](development-quality-gates.md). Use
[the team handoff](independent-releases.md) for releases.

Read domain-specific documents when the task touches that area:

- `docs/site-extension-integration-notes.md` for website, auth, room handoff,
  extension login, and database integration.
- `docs/experimental-features.md` for P2P media and experimental extension
  behavior.
- `docs/shared-watch-progress-tracker.md` for the planned watch progress model.
- `docs/netflix-adapter-notes.md` and `docs/netflix-staging-verification.md` for
  the October 8 Netflix candidate, compatibility and pending staging acceptance.
- `docs/prime-video-adapter-notes.md` for the November 16 local Prime Video
  candidate, explicit season-1 anchor and remaining loaded/staging acceptance.
- `apps/web/docs/seo-content-guidelines.md` for SEO/content pages.

Historical execution plans live in `docs/superpowers/plans/`. They explain why
some decisions happened, but they are not current instructions. They may contain
old paths, old endpoints, or stale implementation details.

## Repository

Canonical GitHub repository:

```txt
AniDachi/anidachi-LP
```

This repository is the working monorepo for the website, Chrome extension,
Cloudflare Worker API, shared protocol package, migrations, scripts, and
documentation.

Older local folders from pre-monorepo experiments are legacy context only. New
work should happen in this repository.

## High-Level System

The project has three runtime planes.

```txt
Control plane: apps/web + PostgreSQL
Live plane:    apps/api + Durable Objects + WebSockets
Client plane:  apps/extension inside the user's browser
```

Ownership rules:

- durable users, profiles, subscriptions, persistent rooms, room memberships,
  and watch progress belong to `apps/web` and PostgreSQL;
- live room state, playback synchronization, participant presence, reactions,
  chat, and P2P signaling belong to `apps/api`;
- video-page detection, overlay UI, media capture, player control, keyboard
  shortcuts, and provider adapters belong to `apps/extension`;
- cross-app contracts, event schemas, playback state shapes, and validation
  belong to `packages/protocol`.

The extension does not host, proxy, record, or distribute source video. Each user
watches source video on their own provider page. Anidachi synchronizes playback
state and social events only.

## Monorepo Layout

```txt
apps/
  web/
    Next.js app for anidachi.app, auth, Stripe, room records, invite/join pages,
    PostgreSQL access, landing pages, and SEO pages.

  extension/
    WXT Chrome extension. Injects the overlay into supported video pages,
    detects video/player containers, controls playback sync, renders room UI,
    reactions, chat, Ghost Cam, Push to talk, and Open mic audio.

  api/
    Cloudflare Worker API with Hono, Durable Objects, WebSocket rooms, room token
    verification, playback sync, presence, reactions, chat, and WebRTC signaling.

  demo/
    Local HTML5 video demo page for extension testing.

packages/
  protocol/
    Shared TypeScript and Zod schemas for room events, playback state, sync math,
    and cross-app data contracts.

docs/
  Current architecture, release process, operational state, and historical plans.

scripts/
  Repository-level build and artifact scripts.
```

## Current Stack

Website:

- Next.js 15 App Router
- React 19
- Tailwind CSS 4
- shadcn/ui style components
- Application-owned sessions and PostgreSQL
- Stripe Checkout and webhook integration
- Independent OVH staging and production stacks, each with PostgreSQL, private PostgREST and its own R2 CRM.

Extension:

- WXT
- React
- TypeScript
- Shadow DOM overlay
- provider adapters for video detection/player control
- WebRTC P2P media for Ghost Cam and push-to-talk audio
- Cloudflare TURN fallback through WebRTC ICE servers
- Vitest/happy-dom tests where available

API:

- Cloudflare Workers
- Hono
- Durable Objects
- WebSocket
- `jose` for JWT verification/signing where needed
- Zod schemas from `packages/protocol`

Shared:

- pnpm 11
- Turborepo
- TypeScript
- Biome
- Vitest

## Guest checkout continuation

The October 1 local candidate preserves the selected Plus/Pro plan and billing
period through website OAuth using `/checkout?plan=...&billing=...`. That noindex
page requires the existing session and uses the existing billing offer and
checkout APIs. Eligible trials resume automatically; an unavailable trial needs
explicit paid confirmation, and an existing subscriber goes to billing management.
OAuth errors preserve only validated checkout return targets. No session,
protocol, entitlement or Stripe lifecycle contract changes are introduced.
See [implementation, validation limits and staging acceptance](releases/checkout-sign-in-continuation-2026-10-01.md).

## Environments

Local:

```txt
Web: http://localhost:3003
API: http://127.0.0.1:8787
WS:  ws://127.0.0.1:8787
```

Staging:

```txt
Web: https://staging.anidachi.app
API: https://anidachi-api-staging.vladislav-gul7.workers.dev
WS:  wss://anidachi-api-staging.vladislav-gul7.workers.dev
```

`staging.anidachi.app` is internal tester infrastructure. It must be
password-gated, noindex, excluded from sitemap output, and kept out of production
SEO/marketing surfaces.

Production:

```txt
Web: https://www.anidachi.app
API: https://anidachi-api-production.vladislav-gul7.workers.dev
WS:  wss://anidachi-api-production.vladislav-gul7.workers.dev
```

The Cloudflare Worker URLs currently expose the account subdomain. A custom API
domain is planned later, but these are the active endpoints at the time of this
document.

## Branch Model

Use the [OVH production guide](ovh-production-delivery.md). Confirm a migration with the owner before staging and verify the schema before Web. Keep any history reset separate and preserve user data.

Use this development path:

```txt
origin/main -> topic -> PR to staging -> live tests -> same topic PR to main
```

Branch roles:

- `staging` is the shared integration branch for test builds and tester
  feedback.
- `main` is production.
- Feature branches are temporary branches for one task or one coherent group of
  changes.

Rules:

- Start normal work from `origin/main`. Keep each topic isolated through release.
- Use PRs and **Create a merge commit** for both protected branches. Keep the topic after staging.
- Open PRs into `staging` first.
- Each topic needs its own accepted staging revision before its manual release PR merge. See [the team handoff](independent-releases.md).
- Keep each PR scoped enough to review.
- Update docs in the same PR when behavior, architecture, endpoints, release
  flow, or environment assumptions change.
- Keep generated extension directories and ZIPs out of Git.
- Do not commit secrets.

Typical start:

```bash
cd <repo>
git fetch origin
git switch -c codex/short-task-name origin/main
```

Before a PR, run `pnpm dev:check --base origin/main` and the
[checks for your change](development-quality-gates.md). For documents,
verify links and consistency with live guidance. For Web changes, check
[both OVH adapters](ovh-production-delivery.md#ordinary-web-changes) against
committed HEAD. Each new topic commit needs a new staging PR and acceptance.

## Release Channels

The same extension source code produces separate channels through build
environment variables and build scripts.

```txt
local      -> local development build
staging    -> stable unpacked AniDachi Staging tester artifact
production -> future public Anidachi artifact
```

Build commands:

```bash
pnpm build:extension:staging
WXT_EXTENSION_VERSION="<reviewed-store-version>" \
WXT_BUILD_ID="<full-approved-source-sha>-production-<release-id>" \
WXT_VAPID_PUBLIC_KEY="<production-public-key>" pnpm build:extension:public
```

Channel rules:

- Staging and production are separate identities and artifacts.
- Staging must point to staging web/API/WS endpoints.
- Production must point to production web/API/WS endpoints.
- Staging tester updates should never affect public users.
- Production users should never receive staging endpoints or debug-only
  behavior by accident.

Before loading or distributing an artifact, inspect the generated
`manifest.json` and the extension debug panel:

- staging should show `AniDachi Staging` and a `*-staging-*` build id;
- production should show the approved localized name and a `*-production-*` build id;
- staging/production builds must not include broad `<all_urls>` permissions.

## Website, Auth, And Rooms

The website is the owner of durable account and commercial data.

The [uninstall flow](superpowers/plans/2026-11-04-uninstall-retention-staging.md)
uses `/api/uninstall/offer`, `/checkout`, `/claim` and `/feedback` under that
API prefix. Private SQL authority shares one lifetime discount between first
purchase and next-renewal offers. First purchase uses the shared Checkout
reservation/recovery path; signed `invoice.created` fulfills a reserved renewal
on that invoice only. New issuance gates do not cancel accepted obligations.
The extension registers the channel's `/uninstall` URL without identity data;
feedback and billing policy stay on the website. No room protocol changes are
needed. See the plan and delivery PR for staging validation boundaries.

The existing `/kreatli-email-crm` admin displays saved uninstall feedback through
`/api/kreatli-crm/uninstall-feedback`. Every read requires its existing CRM
session, independently of ordinary website login. The private
`list_uninstall_feedback_v3` RPC adds the linked account's existing display name,
current email and Discord ID to date, reason, comment and an opaque submission ID for stable
cursor pagination (50 rows plus one lookahead). Contact fields are nullable;
anonymous or deleted accounts remain in the inbox without contact details.
Name can be a full name or nickname; no additional OAuth data is collected.
Discord display names are not treated as usernames. The v1/v2 readers remain for
rollback. The [contact display change](kreatli-uninstall-feedback.md) requires
its additive migration before the updated web reader is deployed.
The table remains inaccessible to client roles; only the server can execute the
reader. Feedback is not exported or modified by this inbox. API responses are
private/no-store and retain the internal route's noindex policy.

Current responsibilities:

- User sign-in through Google, Discord or an email code.
- Profiles and sessions in the current environment’s PostgreSQL database.
- plan/subscription state;
- room creation records;
- invite/join pages;
- short-lived room tokens for the extension/Worker flow.

Room creation for the commercial path is auth-only:

1. The extension opens or talks to the website auth flow.
2. The signed-in user creates a room through the website/API path.
3. The website writes durable room data to PostgreSQL.
4. The website issues a short-lived room token.
5. The extension uses that token to join the Worker WebSocket room.
6. The Worker validates the token and derives participant identity from it.

The Worker must not trust client-provided identity for authenticated rooms. The
identity should come from a verified room token.

## Live Room API

The local [Free20 anti-abuse candidate](superpowers/specs/2026-11-03-free20-abuse-design.md)
adds Postgres-owned browser/installation daily scope ledgers alongside account
usage. Web verifies the reused signed cookie and purpose-separated installation
proof; the extension background owns enrollment and the short-lived context.
Only server-verified scopes reach SQL. A changed context on an existing room uses
a serialized DO transfer: stop host spending, settle, append scopes, persist the
effective checkpoint, then resume host admission. Protected room accounting stays
bound after disabling new admission enforcement. This is not a new media path.
The [current state](current-development-state.md) and
[schema-first staging runbook](superpowers/plans/2026-11-03-free20-abuse-staging-runbook.md)
separate the default-off source candidate from hosted delivery and loaded-client
acceptance; no production activation is implied.

The live room API is responsible for fast ephemeral state, not durable business
records.

Current responsibilities:

- WebSocket connect/join/leave;
- room snapshots;
- host-authoritative playback state;
- play/pause/seek sync events;
- participant presence;
- reactions;
- chat messages;
- P2P signaling messages;
- temporary room state inside Durable Objects.

One active room maps to one Durable Object instance. Live playback state should
stay inside the Durable Object and should not be written to Postgres every
second.

## Extension Runtime

The extension runs as a content-script overlay on supported video pages.

Current responsibilities:

- detect YouTube, Crunchyroll and Netflix video players (Netflix is the October 8
  staging candidate; delivered acceptance is tracked separately);
- mount an isolated Shadow DOM overlay into the video/player container;
- keep the overlay visible in fullscreen;
- show the `A` menu and compact room controls;
- create/copy/join room flow through the website/API;
- control local playback when applying host sync;
- render reactions, chat, Ghost Cam, and push-to-talk state;
- capture camera/microphone only for explicit media features;
- expose debug logs/build metadata for testing.

The November 16 Prime Video adapter uses a dedicated MAIN-world SDK bridge and
isolated adapter under `source-adapters/primevideo`. Its persisted source remains
exact `https://www.primevideo.com/detail/<compactGTI>` and requires one verified
open/initiated primary player. Preview/preload, ad, recap, unknown and replacement
states cannot drive remote control or history. Content time uses the provider's
content clock; commands and non-persisting rate changes use its SDK with bounded
confirmation and generation fencing. Same-video, same-URL episode changes still
replace source identity. The regional-address follow-up separates browser route
recognition from persisted identity: regional/locale paths and official Amazon
video aliases are resolved through matching public metadata and the SDK title.
Observed same-origin season links own catalog transport; canonical compactGTIs
own room/history identity. The owner-authorized subdomain follow-up expands
HTTPS matching to the base and subdomains of eight explicit Prime/Amazon domain
families. Separate resource-origin and video-script path patterns retain the
manifest boundary; cross-subdomain catalog requests remain cross-origin and
are rejected. Loaded regional acceptance belongs to the owner;
two-client staging acceptance remains open. See the
[Prime contract and evidence](prime-video-adapter-notes.md).

Prime Task 11 separates observed regional playback links (`primeNavigation`)
from canonical room/history identity. Nullable room/progress fields and a
separate catalog route map retain exact-title routes. Legacy RPC results and
stored JSON remain unchanged; versioned server reads enrich new responses and
history HTTP readers explicitly opt in. This keeps old Web deployments and
strict clients compatible across schema-first delivery and rollback. Invitation launch,
website/popup Resume, unseen catalog episodes and source switches share the
extension resolver. Its account-scoped marketplace choice and bounded
`chrome.storage.session` intent survive full document redirects but establish
neither content identity nor room authority. Unknown regional mappings offer
explicit recovery instead of a guessed URL. The Prime execution plan tracks
ordered staging schema/runtime/artifact delivery and the remaining owner-led
regional and two-client acceptance.

Important UI constraints:

- overlay should stay inside or visually tied to the player;
- fullscreen behavior must be tested separately;
- player controls should not be blocked except when an intentional input/protect
  layer is active;
- camera bubbles and chat should avoid covering provider controls;
- staging/debug UI must not become accidental production behavior.

## Media Architecture

Current default media direction:

```txt
WebRTC P2P first, Cloudflare TURN fallback when direct connectivity fails.
```

Media responsibilities:

- Ghost Cam publishes camera video as small circular bubbles;
- Push to talk publishes microphone audio only while `V` is held;
- Open mic publishes continuously after the user selects that room-scoped mode;
- speaking indicators reflect measured audio activity, not publication intent;
- P2P signaling goes through the Worker WebSocket room;
- STUN/TURN selection is handled by WebRTC ICE negotiation.

TURN is a fallback, not the preferred path. The implementation should prefer
direct peer-to-peer connectivity where possible, but it must still work when NAT
or networks require TURN relay.

Known media risk:

- P2P reconnect and asymmetric join timing can still be fragile.
- New rooms and reload/rejoin behavior need careful testing.
- Do not treat P2P as fully finished until reconnect and failure handling are
  hardened.

Media transport:

- Ghost Cam and push-to-talk audio use WebRTC P2P with Cloudflare TURN fallback.
- Legacy LiveKit runtime code and local infrastructure have been removed.
- Do not reintroduce LiveKit/SFU paths without an explicit product and
  infrastructure decision.

## Watch Progress Direction

Watch progress is durable product data. It should not be modeled as only live
room state.

Current ownership:

- extension detects provider/show/season/episode/movie identity;
- extension reports meaningful progress checkpoints, not every second;
- web API validates and writes progress to PostgreSQL;
- PostgreSQL stores one canonical personal progress row per account and logical
  provider episode, plus the verified solo/shared sessions that supplied it;
- a shared-session browse projection may attach owner-private historical group
  context only when an authenticated group invitation and actual recorded
  participation overlap. It does not create group progress, change personal
  completion, grant another member history access, or infer history from current
  group membership;
- Worker may broadcast live progress inside an active room, but durable progress
  belongs to PostgreSQL.

The Netflix candidate uses provider IDs for series/season/episode identity and a
separate movie key; it never derives a Crunchyroll identity from Netflix metadata.
Its MAIN-world bridge isolates the observed undocumented Netflix player API,
checks route/player/video generations and suspends history/control in unsafe or
unknown phases. The existing background writer, access leases, account generation,
catalog fencing and owner-private library remain authoritative. Default v1 reads
exclude Netflix before counts/pagination; `providerVersion=2` adds Netflix.
Capacity v2 adds Netflix's 200-title bucket while the v1 shape stays exact. See
the [adapter notes](netflix-adapter-notes.md).

The November 16 Prime candidate extends those boundaries additively. Its explicit
`primevideoIdentity` separates movie IDs from episode/season IDs and a confirmed
season-1 compactGTI used as the series anchor. No separate provider series GTI
was observed; missing/conflicting anchor evidence suspends detailed series
capture rather than grouping by name. Catalogs include only observed selected
season entries with verified availability and remain partial. Existing outbox,
owner/account generation, access, lease, catalog and deletion fences apply.
Legacy reconciliation does not admit Prime writes.

Current candidate clients request `providerVersion=3` and `capacityVersion=3`;
these negotiation versions are separate from the history API v3 route version.
Provider filtering precedes counts, pagination and enrichment. V1/v2 shapes and
selection remain exact; v3 adds a separate Prime 200-title bucket. Older response
data missing that bucket is unavailable. Popup streams remain independently
paged and account-scoped. Ordered delivery is additive migration, compatible
Web/Worker, then matching clients, with Prime rows/epochs retained on recovery.
These changes are local and undeployed; the [Prime notes](prime-video-adapter-notes.md)
separate automated/native-provider evidence from pending loaded acceptance.

Watch History v3 is active on staging. The 2026-09-05 Watch drawer browse work
adds bounded server-side search, date,
participant, and owner-private group filtering without changing the progress
authority, room protocol, Worker, capture, or consent policy. Its approved design
and rollout boundary are in
`docs/superpowers/specs/2026-09-05-watch-drawer-browse-design.md` and
`docs/superpowers/plans/2026-09-05-watch-drawer-browse.md`; local evidence is in
`docs/watch-drawer-browse-local-verification.md`. The user-authorized staging
delivery uses database-only PR #268 before runtime PR #269; their release receipts
record matching database, Web and tester-artifact verification. Authenticated
staging acceptance remains distinct from deployment and folder synchronization.
Main and production are outside this rollout.

The 2026-09-06 episode-grid follow-up adds the read-only
`GET /api/watch-history/v3/browse/catalog` contract. Web joins an existing
owner/generation-bound accepted catalog snapshot with at most 50 personal episode
progress rows, exposes all season summaries with separate main/Specials totals,
and fences cursor and final reads against account, catalog and progress changes.
Only an accepted complete catalog in the current region supplies unseen episode
cells. It reuses existing tables and API session verification; the staging gate
allows only its exact extension-bearer GET. No migration or room-event contract
change is required. The user authorized server delivery into staging separately
from the local episode-grid UI; release evidence is recorded in that PR.

### Personal History And Plans MVP Target (2026-09-08)

The [personal-history MVP specification](superpowers/specs/2026-09-08-personal-history-and-plans-mvp-design.md)
and [implementation plan](superpowers/plans/2026-09-08-personal-history-and-plans-mvp.md)
replace the deferred Together shared-group target. The durable result is the
viewer's personal progress from their own eligible playback, combining solo
and rooms. Plus/Pro access belongs to the viewer; Free does not capture or
persist history even with a paid host. Groups stay owner-private invite lists.

Web and PostgreSQL remain durable data and entitlement authority. Reviewed local
implementation uses a personal writer independent of host-created sessions and
a durable access epoch, consent epoch and account-generation fence. The extension
background is the only extension writer; it observes only eligible own-player
playback and retains original authority on bounded queued events. Unified
browse/Resume reuses canonical progress and sticky completion. Downgrade stops
new capture and progress editing without deleting retained server data or
capturing a Free period for later backfill. Free keeps read, Resume and deletion
of saved history.

Recent People comes from bounded Worker evidence of actual overlapping connected
presence, with no title, episode or position. Groups remain private invite lists.
Worker owns frozen host-plan room caps and authoritative usage. Existing v2 rooms
retain independent camera/microphone grants and per-kind revocation. New v3
rooms use [host-managed media seats](superpowers/plans/2026-09-14-host-managed-media-seats.md):
4/6/8 seats, four cameras, and 4/6/15 participants for Free/Plus/Pro. The server
assigns free seats in admission order; only the host subsequently redistributes
them. Revocation clears both grants and capture epochs, preserves incoming
media, and persists a user-bound denial across reconnects in that room. Granting
a seat permits an explicit local device action; it does not itself start capture.

The durable capability lease pins protocol 2 or 3 for the room lifetime. Client
3 reads both versions; client 2 is rejected before active-session claim when
entering a v3 room. The v3 client separates seat state, explicit device intent,
and acknowledged capture authority. First PTT/Open mic use requests its own
microphone grant; release-before-ACK cancels it. Quota, renewal and room ending
retain their existing contracts. Legacy rooms drain under their original version.

The durable singleton policy starts version 1 inactive. New personal writes and
explicit catalog proof already require paid access while inactive. Coordinated
activation closes legacy writers/aliases and unnegotiated room creation;
unsupported versions return update-required rather than silently falling back.
Current cross-plane versions are policyVersion 1, captureVersion 1 and
mediaProtocolVersion 2 (retained rooms) or 3 (new host-managed-seat rooms), with
accessVersion/entitlementsVersion 1. The [v3 delivery record](releases/room-media-seats/2026-09-14-delivery.md)
separates implemented contracts from current deployment and acceptance.

Tasks 1–9 are reviewed and delivered to inactive staging through PR #273/274, runtime
c7fbdb5; external acceptance and activation remain open. The
[verification record](personal-history-and-plans-mvp-verification.md) separates
local SQL/Worker/actual-controller evidence from loaded-provider, physical-media,
Stripe TEST and distributed-network acceptance. The [Task 10 delivery packet](releases/personal-history-mvp/README.md)
orders additive DB prerequisites, compatible inactive Web/Worker, matching
client and separate activation after review and acceptance. Keep data and epochs
on recovery; a03c012 is not post-activation compatibility. No prior accepted v2
deployment exists, so exact compatible recovery/rehearsal remains a gate.
Production/main promotion is a separate decision.

## Local Development

Install dependencies:

```bash
cd <repo>
fnm use --install-if-missing
corepack enable
corepack prepare pnpm@11.2.2 --activate
pnpm install --frozen-lockfile
```

Common commands:

```bash
pnpm dev:web
pnpm dev:api
pnpm dev:extension
pnpm dev:demo
pnpm check
pnpm test
```

Local website:

```bash
pnpm dev:web
```

Local Worker:

```bash
pnpm dev:api
```

Local extension dev build:

```bash
pnpm dev:extension
```

Use the shared staging website and staging Worker from the WXT dev browser:

```bash
pnpm dev:extension:staging
```

For Google sign-in and release-like auth testing, build the staging extension
and load `anidachi-extension-staging` manually in a normal Chrome profile. Use
WXT dev mode for fast code iteration; its automated browser can be rejected by
Google because it runs with remote debugging flags.

Load the dev extension from:

```txt
apps/extension/.output/chrome-mv3-dev
```

The WXT dev browser uses a persistent local Chrome profile at
`apps/extension/.wxt/chrome-data`, so login/cookies survive restarts. Refresh the
video page after content script changes if the page looks stale, and reload the
extension in `chrome://extensions` after manifest, permission, or background
service-worker changes.

Local auth/room testing requires the web app and Worker to share compatible
environment values, especially the JWT secret used for room tokens. Do not guess
production secrets from old plans.

## Testing Expectations

Minimum checks before merging code:

```bash
pnpm check
pnpm test
```

Manual extension checks after relevant changes:

1. Open YouTube with the target extension channel.
2. Open Crunchyroll with the target extension channel.
3. Verify the `A` menu opens and closes.
4. Verify sign-in through the configured web environment.
5. Create a room.
6. Copy invite.
7. Join from another Chrome profile or device.
8. Verify host playback sync.
9. Verify reactions and chat.
10. Verify Ghost Cam and push-to-talk if media code changed.
11. Verify fullscreen overlay behavior.
12. Verify debug panel shows the expected channel/build id.

For site changes, verify the affected route locally and on the [shared OVH deployment](development-environments.md#staging-website). For auth, billing, room or database changes, also verify persistence and callbacks. Coordinate schema changes with the OVH owner before merging.

## Secrets And Environment Values

Keep runtime secrets on the owning host or in provider settings. Keep local development values in ignored files.

Use:

- Separate host-managed runtime secrets for OVH staging and production.
- Cloudflare Worker secrets for Worker runtime secrets;
- The [staging database procedure](development-environments.md#data-and-releases) on OVH and the separate owner-approved [production SQL procedure](ovh-production-delivery.md#when-a-release-needs-the-owner).
- Stripe dashboard for webhook secrets and product/payment configuration;
- local `.env.local` files for development only.

Do not put API secrets, OAuth secrets, service-role keys, Stripe webhook secrets,
TURN credentials, or private URLs into committed documentation.

## Documentation Maintenance

Current documentation should describe the system as it works now. Historical
plans should stay historical.

When adding or changing behavior:

- update `docs/current-development-state.md` if endpoints, branch protection,
  release artifacts, known fragile areas, or runtime assumptions changed;
- update `docs/extension-release-channels.md` if extension channel behavior,
  permissions, endpoints, or store packaging changed;
- update `docs/project-operating-manual.md` if development workflow changed;
- update `docs/architecture.md` if system ownership or stack decisions changed;
- update this document when a new developer would otherwise misunderstand the
  project.

Trust order when docs conflict:

```txt
actual code and deployed behavior
docs/current-development-state.md
docs/project-architecture-and-development.md
docs/project-operating-manual.md
docs/extension-release-channels.md
docs/architecture.md
historical plans
```

If the code and docs disagree, inspect the code and deployed behavior first, then
fix the stale documentation.

## Practical Development Examples

Example: improving the website.

1. Start from `origin/main`.
2. Create a feature branch.
3. Change the relevant `apps/web` files.
4. Run `pnpm check` and relevant tests.
5. Open a PR into `staging`.
6. Review CI, the staging adapter and any migration plan before merging into `staging`.
7. Verify the deployed revision, the affected page and the separate automated acceptance result.
8. The author merges the same topic’s release PR into `main` after acceptance, then verifies the deployed Web receipt and page.

Example: adding an extension feature.

1. Start from `origin/main`.
2. Create a feature branch.
3. Change `apps/extension` and `packages/protocol` if event contracts change.
4. Update `apps/api` if the feature needs realtime room support.
5. Run `pnpm check` and relevant tests.
6. Build the staging extension with `pnpm build:extension:staging`.
7. Test the staging build in Chrome.
8. Open/merge PR into `staging`.
9. Reload the reviewed unpacked staging artifact when testers need the change.
10. Release the same topic PR into `main` after acceptance. Store submission and publication are separate decisions.

Example: changing room or P2P behavior.

1. Read `docs/site-extension-integration-notes.md` and
   `docs/experimental-features.md`.
2. Inspect `apps/api`, `apps/extension`, and `packages/protocol` together.
3. Treat room state, signaling, and media negotiation as one flow.
4. Test with two Chrome profiles or two devices.
5. Test reload/rejoin behavior, not only first join.
6. Update known fragile areas if the behavior is still not fully hardened.
