# Anidachi Extension Release Channels

Release flow reviewed on 2027-01-02. Dated examples retain their original scope.

This document describes the current Chrome extension release setup. Treat it as the
source of truth for the current implementation, not as a permanent product contract.
If build scripts, domains, or backend routing change, update this document in the
same PR.

## Website redesign compatibility, 2026-09-16

Historical snapshot. The public site now directs visitors to the Chrome Web
Store. Keep test ZIPs separate from the public installation flow.

The approved website candidate preserves the complete production extension from
main `4b4ff88380d0a64e5216d2770d360440d3f8852b`, including build commands and
artifact validation. It excludes the proposed website-presence content script
and permanent ZIP-update note. The website provides installation help and ZIP
access without detecting installation; no new extension version is required for
that website behavior. Existing AniDachi host permissions remain needed for
auth/API access and do not imply a website-presence content script.

The keys and IDs below remain unchanged. This repair does not publish a new ZIP
or promote staging to production; downloadable artifact publication is a separate
acceptance step in the [repair plan](superpowers/plans/2026-09-15-staging-release-repair-plan.md).

## Channels

Anidachi uses three extension channels.

| Channel | Extension name | Main purpose | Web app | API/WS |
| --- | --- | --- | --- | --- |
| `local` | `AniDachi Local MVP` | Local development and broad site experiments | `http://localhost:3003` by default | `http://127.0.0.1:8787` / `ws://127.0.0.1:8787` by default |
| `staging` | `AniDachi Staging` | Stable unpacked artifact for founders/testers | `https://staging.anidachi.app` | `https://anidachi-api-staging.vladislav-gul7.workers.dev` / `wss://anidachi-api-staging.vladislav-gul7.workers.dev` |
| `production` | `__MSG_extensionName__` (localized Store name) | Production ZIP for owner testing and the approved store identity | `https://www.anidachi.app` | `https://anidachi-api-production.vladislav-gul7.workers.dev` / `wss://anidachi-api-production.vladislav-gul7.workers.dev` |

The channel is selected with `WXT_EXTENSION_CHANNEL`. The production short name
remains `AniDachi`. The October 19 rename changes package metadata only; the
[release runbook](releases/integrated-release-2026-10-17.md) records the 0.1.4
replacement archive. Preparing it does not upload or publish it.

An explicitly configured value outside `local`, `staging`, or `production`
fails the build. Release scripts force their named channel: caller environment
cannot turn the staging script into production or the public script into local.
Those scripts also force the channel's canonical web, API, and WebSocket
endpoints and narrow-permission mode; inherited endpoint or broad-permission
variables cannot alter a release artifact.

Channel sources:

- `local`: WXT dev or unpacked local build; broad permissions are allowed for
  development experiments; web defaults to localhost.
- `staging`: unpacked artifact from the `staging` branch; narrow permissions
  only; web is `https://staging.anidachi.app`.
- `production`: artifact from the `main` branch; narrow permissions
  only; web is `https://www.anidachi.app`. The owner supplied the existing store
  item's public key on 2026-09-13 and authorized using that identity for production.

All channels have separate stable Chromium identities derived from
repository-controlled public manifest keys:

| Channel | Exact extension ID | Auth callback origin |
| --- | --- | --- |
| `local` | `nkinhhgigcflmfhilmcakbkongcpkfnl` | `https://nkinhhgigcflmfhilmcakbkongcpkfnl.chromiumapp.org` |
| `staging` | `ndkfphbchhfephdodcpehdcoclojagje` | `https://ndkfphbchhfephdodcpehdcoclojagje.chromiumapp.org` |
| `production` | `gpkolofebdhfpapbbgdkdkmlmjfidgmn` | `https://gpkolofebdhfpapbbgdkdkmlmjfidgmn.chromiumapp.org` |

The manifest `key` contains public material only. Never create, persist, or
commit a corresponding private key. Each web environment sets the
single `ANIDACHI_EXTENSION_CLIENT_ID` variable to its exact matching ID. Only
the exact `/auth` and `/logout` paths are accepted; suffix wildcards and
cross-channel IDs are forbidden.

The production ID belongs to the owner's existing store item formerly named
`Anidachi Staging`; it is different from the current unpacked staging ID above.
The production ZIP embeds that item's public key. Its website environment needs
`ANIDACHI_EXTENSION_CLIENT_ID=gpkolofebdhfpapbbgdkdkmlmjfidgmn`, followed by a
production deployment. The existing exact callback, PKCE and one-time-code
checks remain unchanged. A missing or mismatched configuration still rejects login.

First deliver the production ZIP for owner testing. Store renaming, a new package
submission and public download/sales launch are later delivery steps, not effects
of committing the key. Unpacked updates and the eventual store installation are
manual; matching IDs do not turn an unpacked install into store auto-updates.

The staging web URL is internal tester infrastructure. It may appear in staging
extension builds, OAuth callback allowlists, and internal docs, but it must stay
password-gated, noindex, excluded from sitemap output, and absent from production
SEO/marketing pages.

## Release Permissions

The local development build intentionally keeps broad access because it is used to
test generic HTML5 video detection on arbitrary sites.

The staging and production release builds are intentionally scoped to supported
watch surfaces and Anidachi infrastructure:

- YouTube
- YouTube embeds / `youtube-nocookie`
- Crunchyroll
- Netflix at exactly `https://www.netflix.com/*` (October 8 candidate)
- Prime Video at exactly `https://www.primevideo.com/*` (November 16 candidate)
- the channel web app host
- the configured Cloudflare Workers API host for the channel

Do not ship `http://*/*`, `https://*/*`, or `file:///*` in release builds unless
the product decision is explicit.

`pnpm validate:extension:staging` and
`pnpm validate:extension:production` compare the complete host-permission and
content-script match sets without depending on order. Missing and extra values
both fail validation.

The logo's `web_accessible_resources` entry uses the same supported video
origins in narrow builds; unrelated sites cannot request it. The validator also
rejects additional resources, extension IDs, or broad logo match patterns.
The explicit local-broad build retains its separate development-only behavior.

The Netflix MAIN bridge uses the same exact Netflix match to survive SPA route
changes. Runtime overlay/history admission still requires a canonical
`https://www.netflix.com/watch/<numeric-id>` page and matching primary content;
browse previews never become recording sources. No optional permission prompt or
broad host permission is added. Candidate source matching does not establish
Store publication or loaded-artifact acceptance. See
[Netflix adapter notes](netflix-adapter-notes.md) and
[staging verification](netflix-staging-verification.md) for the source/artifact
identity and acceptance gates.

The Prime Video candidate uses only this exact Prime host, including its
top-frame MAIN bridge; Amazon regional domains and wildcard Amazon permissions
are not included. Runtime admission requires a verified primary movie/episode
on a canonical `/detail/<compactGTI>` source. Staging delivery is authorized,
but the permission entry and successful build do not establish loaded-artifact
acceptance or authorize production publication. Complete the remaining staging
checks in the [Prime Video plan](superpowers/plans/2026-11-16-prime-video-adapter.md)
before claiming accepted support.

Every extension entrypoint imports `src/zod-csp.ts` before shared protocol
schemas. It sets Zod's `jitless` option to avoid dynamic compilation and even the
Function capability probe under MV3 CSP. Validation schemas and Worker/web Zod
configuration are unchanged; no `unsafe-eval` permission is added.

### Local default-on history candidate, October 1, 2026

The local `codex/extension-welcome-history` candidate replaces the earlier
explicit-choice prompt with a welcome in Watch and a Settings switch. The
October 2 local follow-up shows it on every opening until Got it is clicked.
Only that button saves an installation-local acknowledgement. Existing automatic
seen flags are not migrated into acknowledgements, so upgraded installations see
the notice again. Switching tabs, opening Settings and scrolling never acknowledge
it. Recording does not depend on opening or dismissing it.

A missing account/browser recording preference now defaults to enabled. Existing
explicit off choices are preserved; malformed or unreadable preferences remain
off. Signed-in ownership, current Plus/Pro (including trial) access, lease and
session fences, and the separate YouTube opt-in still apply before capture,
catalog discovery, and progress dispatch. Disabling recording stops new work
without deleting saved history; previously dispatched requests can finish.
Website manual edits, history reading and Resume are unchanged.

This is a local candidate, not a deployed or Store-published change. The local
privacy page describes it, but the public privacy policy and Chrome Web Store
listing must match the data practices before public release. The older compliance
release record remains historical. No permissions or API contracts change.

## Build Commands

Generate the stable staging unpacked artifact:

```bash
pnpm build:extension:staging
pnpm validate:extension:staging
```

For an explicit local testing artifact with broad page access, use only:

```bash
pnpm build:extension:staging:local-broad
```

That command passes the script's dedicated `--broad` mode. It is not a narrow
staging release artifact, writes only to the separate local-broad paths below,
and must not be promoted or uploaded.

Outputs:

- `anidachi-extension-staging/`
- `anidachi-extension-staging.zip`
- `artifacts/anidachi-extension-staging-<git-sha>.zip`

Local-broad outputs:

- `anidachi-extension-staging-local-broad/`
- `anidachi-extension-staging-local-broad.zip`
- `artifacts/anidachi-extension-staging-local-broad-<git-sha>.zip`

Generate the production extension artifact:

```bash
WXT_EXTENSION_VERSION="<reviewed-store-version>" \
WXT_BUILD_ID="<full-approved-source-sha>-production-<release-id>" \
WXT_VAPID_PUBLIC_KEY="<production-public-key>" pnpm build:extension:public
pnpm validate:extension:production
```

The production VAPID public key must match the production web app's
`ANIDACHI_VAPID_PUBLIC_KEY`. Keep `ANIDACHI_VAPID_PRIVATE_KEY` server-only in
the OVH production host settings. GitHub Actions reads the public key from the
`WXT_VAPID_PUBLIC_KEY` variable in the `production` environment and refuses to
build the `main` artifact when that variable is missing. Staging uses its own
key and remains isolated from production subscriptions.

The local builder and CI also require an explicit `WXT_EXTENSION_VERSION` for
production; package/CI fallback `0.1.0` is not a release decision. Check the Store
dashboard's highest uploaded version before selecting a larger version, and
verify the final manifest and ZIP hash. Build-test fixtures are never release
artifacts. Staging retains its existing version default. These October 2 safeguards
are local until their PR is delivered.

The release manifest includes Chrome's `notifications` permission. This lets
the default-on invitation preference register a Web Push subscription after
sign-in without hiding a second activation step in extension settings. Turning
the preference off revokes the local subscription while durable Inbox data and
the action badge continue to work.

Outputs:

- `anidachi-extension-public/`
- `anidachi-extension-public.zip`
- `anidachi-extension-experiment/`
- `anidachi-extension-experiment.zip`

The build scripts verify that the committed extension PNG icons match the source
logo without modifying the source tree. After changing
`apps/extension/public/Anidachi_logo.png`, regenerate and commit the icons before
building:

```bash
pnpm build:extension:icons
pnpm check:extension:icons
```

Use broad staging permissions only for local development experiments:

```bash
pnpm build:extension:staging:local-broad
```

Do not distribute the broad staging build as a tester or release artifact.

## Promotion Flow

1. Start from the latest `origin/main` on one task branch. Develop with the local WXT build.
2. Check the extension, build and validate the staging artifact, then open a PR into `staging`.
3. Keep the branch after the merge commit. Identify the staging ZIP for the accepted change.
4. Test that exact artifact against staging Web and API. Record the version, hash and results.
5. Follow the [team handoff](independent-releases.md). The author merges the same topic's PR into `main` after acceptance. Repeat staging for every new commit.
6. Prepare and validate the exact production artifact with the existing approved
   Store identity. Upload, publication and server activation are distinct gates.
   For the paid-hosting transition follow the
   [production preparation procedure](releases/paid-hosting-trial/production-preparation-2026-10-02.md);
   a single release PR alone cannot verify an ordered schema/Web/Worker rollout.

The following historical packaging exceptions apply only to the named transitions.
For the owner-approved October 2 paid-hosting transition, the production Store review ZIP can come from accepted, frozen
staging source while current production keeps serving old clients. Record
its exact source/version/hash and verify current-server compatibility;
Store publication and production promotion remain separate explicit gates.
Use the preparation procedure above for this transition, rather than
deploying main solely to create a review ZIP.

The owner authorized the same narrow sequence for Free20 on November 6:
accepted frozen staging may supply **0.1.5** for Store review while production
remains unchanged. The highest uploaded version was confirmed as 0.1.4. Follow
the [Free20 runbook](releases/free20/production-preparation-2026-11-06.md), including
old-server compatibility, schema-before-web-before-Worker delivery and deferred
Store publication. This does not authorize LIVE configuration or production
activation before approval, or replace the exact reviewed ZIP with a later build.

## Important Invariant

Staging and production must not share runtime endpoints accidentally.

Before distributing an artifact, inspect `manifest.json` and the debug panel build id:

- Chrome shows the full name for its channel above, followed by the selected release
  version. `version_name` is omitted so internal build identifiers
  cannot crowd out the extension name.
- Diagnostics retain the full `WXT_BUILD_ID`: `*-staging-*` for staging and
  `*-production-*` for production.

Pre-upload checklist:

- `manifest.name` matches the channel.
- Every release `manifest.key` derives the exact channel ID above.
- Production web auth is configured for its exact ID on the deployed environment.
- `manifest.version_name` is absent. The diagnostic build ID contains the current
  git SHA, channel name, and CI run number or build timestamp; the artifact
  validator checks its channel in the background bundle.
- `host_permissions` does not contain `http://*/*`, `https://*/*`, `file:///*`,
  or `<all_urls>`.
- `content_scripts.matches` does not contain broad patterns.
- Web/API hosts match the channel.
- The production build uses the public half of the production VAPID key pair;
  the corresponding private key exists only in the production web environment.
- `alarms` is present for daily notification recovery and `notifications` is a
  required manifest permission for default-on invite alerts. The Popup setting
  controls the local subscription rather than requesting another permission.
- `minimum_chrome_version` is at least 121 for extension Web Push support.
- Icons exist at 16, 32, 48, and 128 px.
- The zip root contains `manifest.json` at the top level.

## Tester Instructions

Share staging access details out of band; do not commit them to git.

Current instruction shape:

```txt
Install Anidachi Staging, then open a full YouTube watch page, Crunchyroll episode, or Netflix movie/episode watch page. Netflix requires the matching candidate artifact and the acceptance checks in the Netflix staging verification record. Click the small "A" bubble on the video, sign in through the staging site with Google/Discord. If asked for access, use the provided tester code. Click Create room, Copy invite, and open it in another Chrome profile/device. Controls: A opens menu; Sync now resyncs; keys 1-6 send emoji; hold V for push-to-talk; Alt/Option+C opens text chat; Ghost Cam toggles camera.
```

## Trial installation proof (October 15, 2026 candidate)

`externally_connectable.matches` contains only the configured channel website;
production uses `https://www.anidachi.app/*`, staging uses
`https://staging.anidachi.app/*`. `ids: []` denies other extensions. The runtime
checks the exact sender origin, rejects subframes/extension senders, validates a
bounded v1 request and signs only the purpose-prefixed trial challenge. Local
storage retains the installation key across sign-out; it is neither synced nor
included in diagnostics. No new Chrome permissions or provider content scripts.
The website uses its existing approved extension client ID, never a user-supplied
ID. Old/missing extensions keep the account + cookie path. This is an abuse
signal, not hardware attestation. No production/Store release is authorized.
