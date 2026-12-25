# Anidachi Development Environments

This document explains how Anidachi development, staging, and production are separated.
It is the shared reference for the team before testing or releasing changes.

## Source Of Truth

```txt
Primary repo: AniDachi/anidachi-LP
Local checkout placeholder: <repo>
```

Use the primary repo for new product work. In docs, `<repo>` means the folder
where a developer cloned `AniDachi/anidachi-LP`.

## Local Toolchain

The repository uses Node.js `22.23.1` and pnpm `11.2.2`. `.node-version` is the
single source for the exact local and CI Node version; `package.json` rejects
other Node major versions and pnpm versions. `pnpm-workspace.yaml` strictly
validates dependency engines against the Node version actually running.

Install `fnm` once and enable automatic switching in zsh:

```zsh
eval "$(fnm env --use-on-cd --shell zsh)"
```

Then initialize a clone from its root:

```bash
fnm use --install-if-missing
corepack enable
corepack prepare pnpm@11.2.2 --activate
pnpm install --frozen-lockfile
```

Verify `node --version` prints `v22.23.1` and `pnpm --version` prints `11.2.2`
before running builds, tests, or development servers. Do not install project
dependencies under a different Node major and reuse that `node_modules` tree.
In an automated shell that does not source zsh configuration, run commands as
`fnm exec --using="$(cat .node-version)" <command>`.

## Branch Model

```txt
origin/main -> topic -> PR to staging -> staging acceptance -> same topic PR to main
```

- `main` is production.
- `staging` is the shared integration/testing branch.
- Create each task branch from current `origin/main`.
- Open PRs into `staging` first.
- After successful staging verification the author can merge that topic's separate release PR.
- `main` and `staging` are protected. See
  `docs/current-development-state.md` for the current required checks and
  [independent release procedure](independent-releases.md).

## Website Environments

### Production Website

```txt
https://www.anidachi.app
https://anidachi.app
```

Production is the public [OVH website](ovh-production-delivery.md). It has a dedicated database, CRM, secrets and recovery points. The old Vercel and Supabase copies cannot serve current data.

### Staging Website

```txt
https://staging.anidachi.app
```

The shared test site runs on OVH. Use the [OVH delivery guide on staging](https://github.com/AniDachi/anidachi-LP/blob/staging/docs/ovh-staging-delivery.md) for the build, SQL and rollback procedure. The former Vercel Preview aliases are retired.

1. After the PR merges into `staging`, find **Package staging Web** for the current commit. The host pulls the verified image. A successful build alone does not confirm deployment.
2. Check `X-AniDachi-Staging-Commit` and `X-AniDachi-Staging-Release` on `/robots.txt` before and after testing. The first is the deployed commit. The second is the final 64 characters of the matching artifact name. If either changes, repeat the affected checks on the new build.
3. Confirm **Accept a staged feature** covers your current topic. A newer shared build can cover several intact changes. Test your feature there before deciding on your own release PR.

The entry page returns HTTP 200 with a password form until the browser passes the gate. Check for the form, `noindex` and `private, no-store`. After unlock, confirm that the actual page loads. A gate cookie does not sign a user in. Protected API requests without access return 401. The [route and method allowlist](../apps/web/lib/staging-access.ts) defines exceptions for API clients and public assets. Each protected handler still checks its own credentials.

The OVH owner configures `ANIDACHI_STAGING_GATE_ENABLED`, `ANIDACHI_STAGING_GATE_PASSWORD_SHA256`, `ANIDACHI_STAGING_GATE_COOKIE_SECRET` and the optional `ANIDACHI_STAGING_GATE_COOKIE_MAX_AGE_SECONDS`. A successful unlock sets the HttpOnly `anidachi_staging_access` cookie. Developers use the team password manager. Keep the staging password used for automated checks in the branch-restricted GitHub `staging` environment. Never copy the gate, test logins or credentials between environments.

### Data and releases

- Web on OVH uses the staging PostgreSQL database through private PostgREST. New staging CRM submissions use a separate private R2 store. Never load shared CRM data into test forms.
- Before a SQL merge, test the additive migration on empty and upgraded test databases. Agree with the owner on backup, application order and recovery. The host compares the migration ledger and stops on a mismatch. Deploying Web does not apply migrations. Keep `db-staging.yml` disabled.
- Test localized product screens in all seven languages. Staging shows every SEO wave behind the gate and publishes an empty sitemap. Check the current public wave separately in an isolated build with `ANIDACHI_RELEASE_GATE=on`. Compare routes, canonical URLs, hreflang and sitemap entries. The rollout is controlled by [the release map](../apps/web/lib/locale/release.ts).

## API Environments

### Production API

```txt
https://anidachi-api-production.vladislav-gul7.workers.dev
wss://anidachi-api-production.vladislav-gul7.workers.dev
```

### Staging API

```txt
https://anidachi-api-staging.vladislav-gul7.workers.dev
wss://anidachi-api-staging.vladislav-gul7.workers.dev
```

Both Workers use Cloudflare TURN/STUN through `/ice-servers`.

## Extension Builds

There is one extension codebase and two kinds of builds.

### Fast Local Extension Development

Use WXT dev mode while changing overlay, popup, content script, or extension
room behavior:

```bash
pnpm dev:extension
```

For local extension changes against the shared staging website and staging
Worker, use:

```bash
pnpm dev:extension:staging
```

Google can reject WXT's auto-opened browser because `web-ext` launches Chrome
with remote debugging flags. Test Google sign-in and release-like auth behavior
in a normal Chrome profile with the built staging extension described below.

The staging dev command intentionally uses broad host permissions for local
developer speed. It does not change the store-safe staging artifact. To test the
same narrow host permissions used by tester/store builds, run:

```bash
pnpm dev:extension:staging:narrow
```

WXT writes the unpacked development extension to:

```txt
apps/extension/.output/chrome-mv3-dev
```

If WXT does not open Chrome automatically, open `chrome://extensions`, enable
Developer mode, choose "Load unpacked", and select that folder.

WXT launches Chromium with a persistent local profile at:

```txt
apps/extension/.wxt/chrome-data
```

That profile is gitignored and keeps cookies, extension storage, and login state
between dev restarts. UI and popup changes usually hot-reload. For content script
changes, refresh the video page if behavior looks stale. For manifest,
permission, or background/service-worker changes, reload the extension from
`chrome://extensions`.

### Staging Extension

Used for internal testing only. It is loaded manually as an unpacked Chrome extension or
downloaded from the GitHub Actions artifact:

```txt
anidachi-extension-staging
```

Build and validate the local staging artifact with:

```bash
pnpm build:extension:staging
pnpm validate:extension:staging
```

Then open `chrome://extensions` in a normal Chrome profile, enable Developer
mode, choose "Load unpacked", and select `anidachi-extension-staging`. Use this
path for Google sign-in and final staging acceptance; use WXT dev mode for fast
code iteration.

Current staging build environment:

```txt
WXT_WEB_HTTP_BASE=https://staging.anidachi.app
WXT_API_HTTP_BASE=https://anidachi-api-staging.vladislav-gul7.workers.dev
WXT_API_WS_BASE=wss://anidachi-api-staging.vladislav-gul7.workers.dev
```

### Production Extension

Used for public release. Later this should be the Chrome Web Store version.

Expected production build environment:

```txt
WXT_WEB_HTTP_BASE=https://www.anidachi.app
WXT_API_HTTP_BASE=https://anidachi-api-production.vladislav-gul7.workers.dev
WXT_API_WS_BASE=wss://anidachi-api-production.vladislav-gul7.workers.dev
```

## OAuth Redirects

Production OAuth redirect URLs must remain in Google and Discord.

Verify the following callback URLs in the dedicated staging clients before testing login.

```txt
Google:
https://staging.anidachi.app/api/auth/callback/google

Discord:
https://staging.anidachi.app/api/auth/callback/discord
```

Leave the production clients and redirect lists unchanged. Check the extension ID for the channel separately from the web callbacks. See the [environment and secrets matrix](environment-and-secrets-matrix.md).

## Staging Acceptance Checklist

Run the [acceptance checklist](staging-acceptance-checklist.md) before
promoting high-risk work to `main`. The short room/P2P smoke is:

```txt
1. Open `https://staging.anidachi.app`.
2. Enter the shared Anidachi staging password.
3. Sign in with Google or Discord.
4. Open /api/me and confirm user JSON is returned.
5. Sign out and confirm /api/me returns 401.
6. Load the latest anidachi-extension-staging artifact.
7. Sign in through the extension.
8. Open YouTube or Crunchyroll.
9. Create a room.
10. Copy invite.
11. Join from a second Chrome profile or second device.
12. Confirm both participants appear.
13. Confirm P2P video works both directions.
14. Hold V and confirm push-to-talk audio works both directions.
15. Reload one participant and confirm P2P reconnects without creating a new room.
16. Confirm debug logs show P2P `serverSeq` and selected direct/STUN/TURN candidate path.
17. Confirm play, pause, and seek sync.
18. Confirm reactions/chat render.
19. Confirm debug info shows these staging bases:
    WEB: https://staging.anidachi.app
    API: https://anidachi-api-staging.vladislav-gul7.workers.dev
    WS:  wss://anidachi-api-staging.vladislav-gul7.workers.dev
```

If the browser profile has never opened staging before, the extension sign-in flow may
show the password page first. Enter the staging password once, then continue Google or
Discord sign-in. Use the latest verified staging ZIP for the shared site. Reuse its ID and test profile when checking an upgrade.

## Production Release Checklist

After the topic passes isolated CI and live staging acceptance, its author decides when to merge its release PR. Verify the affected production surfaces after that merge. For site changes, check **Confirm production Web**, the two production headers and the changed pages. Keep both former Supabase workflows disabled. Worker delivery and Chrome Web Store publication follow their own release procedures. For a database or cross-plane migration, also follow its documented deployment order and rollback plan.

## P2P Scorecard

Debug exports from the extension panel can be turned into the metrics the
room/P2P SLOs are judged on (see the 2026-06-12 execution plan):

```bash
node scripts/p2p-scorecard.mjs export-host.json export-guest.json
```

It accepts one export per participant (full or compact format) and prints, per
peer: time-to-connected, time-to-first-video, the selected candidate pair
(direct/STUN/TURN), ICE restarts with reasons, offer collisions, and signal
failures; per room: WebSocket opens/closes, pong timeouts, scheduled
reconnects, and signal counts; plus a summary with connect success rate,
median timings, and TURN relay share.

Use it during staging acceptance: export debug logs from both participants
after the checklist run and attach the summary to the plan's Progress Log.
