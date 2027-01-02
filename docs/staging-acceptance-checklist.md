# Staging Acceptance Checklist

Use the common checks for every topic and the relevant sections for each affected area. Follow the [team handoff](independent-releases.md) before the author merges the topic’s own release PR into `main`.

`staging.anidachi.app` is internal tester infrastructure. It must stay
password-gated and noindex.

## Always Check

- [ ] Identify the current topic revision and the shared Web build that contains it.
- [ ] Match both [OVH delivery headers](development-environments.md#staging-website) before and after testing. Record the commit, artifact receipt and workflow URL. Repeat affected checks if the site changes.
- [ ] For changes to files in `scripts/ovh-staging/staging.patch`, verify the adapter on the combined staging tree. For SQL, align the [migration and recovery procedure](development-environments.md#data-and-releases) with the owner before merge.
- [ ] Required CI checks passed.
- [ ] Staging web loads after the staging password.
- [ ] `robots.txt` disallows indexing on staging.
- [ ] An unauthenticated page shows the password form with HTTP 200, `noindex` and `private, no-store`. The sitemap is empty.
- [ ] For SEO, check staged translations and separately verify the current public release wave in an isolated build.
- [ ] No production SEO/marketing page links to `staging.anidachi.app`.

## Site / Auth

- [ ] Google login works on staging.
- [ ] Discord login works on staging.
- [ ] `/api/me` returns the authenticated user after login.
- [ ] Extension connect flow opens `/extension/connect` and returns to the
      extension.
- [ ] A code sent to an approved test mailbox opens the expected profile. Check an existing session after a restart and after refresh.
- [ ] New OAuth redirect URLs, if any, are documented for the staging clients.
- [ ] For billing, verify the Sandbox subscription, entitlement and webhook processing. Use test data and avoid live charges.

## Extension

- [ ] Build the staging artifact with `pnpm build:extension:staging`.
- [ ] Validate with `pnpm validate:extension:staging`.
- [ ] Confirm manifest name is `AniDachi Staging`.
- [ ] Confirm debug info points at staging web/API/WS bases.
- [ ] Confirm permissions are narrow unless using the explicit broad local build.
- [ ] For upgrades, keep a separate existing profile and the same extension ID. Record both versions and ZIP hashes. Check the old client first and then upgrade in place. Use a network-isolated copy for packages with production URLs.
- [ ] Verify the same account, plan, saved progress and preferences after upgrade. Test a mixed-version room, Free host time and the update message on an unsupported client. Verify Push on a consenting test device when relevant. Record simulations separately from delivery.
- [ ] Load the artifact in a clean Chrome profile.
- [ ] Start sign-in from the extension. Click twice while the website cookie
      changes. Check that both clicks reach the same account and create one
      extension session.
- [ ] Sign out before the response arrives. The extension stays signed out,
      and the discarded refresh token cannot be used again.
- [ ] Cancel the dialog and sign in on the website. Verify that the extension
      can still pick up the new session.

## Room / P2P

Minimum for room/P2P changes:

- [ ] Confirm OVH Web routes internal calls to the staging Worker and the Worker calls back to `https://staging.anidachi.app`. Verify an authenticated lifecycle operation without exposing the shared staging secret.
- [ ] Host creates a room from a supported video page.
- [ ] Host can copy invite.
- [ ] Host can invite a direct friend and a personal group.
- [ ] Retrying the same invite or overlapping direct/group targets creates no
      duplicate inbox item or second OS notification.
- [ ] Guest opens invite and joins.
- [ ] Guest is not left on a dead-end page.
- [ ] Both participants see remote Ghost Cam video when enabled.
- [ ] Push-to-talk sends audio to the peer.
- [ ] Playback sync works for play, pause, and seek.
- [ ] Reloading host recovers without ghost participants.
- [ ] Reloading guest recovers without ghost participants.
- [ ] Host can end room.
- [ ] Ending a room produces no `ROOM_END_SYNC_FAILED`, persists `ended` in
      the staging PostgreSQL database, and disconnects the room from the Worker.
- [ ] Ended room cannot be rejoined.

Preferred media profile:

- [ ] Same machine, two clean Chrome profiles.
- [ ] Two separate machines.
- [ ] Different networks if connectivity, TURN, ICE, or reconnect changed.

## Evidence To Attach To PR

- Topic SHA, staging PR and merge SHA, actual served SHA and release receipt.
- **Accept a staged feature** run URL and both topic statuses, `tested-on-staging` and `isolated-release-ci`.
- For extension changes, record `manifest.version`, the diagnostic `WXT_BUILD_ID` and ZIP SHA-256. Verify `version_name` is absent.
- Commands run and pass/fail output summary.
- Screenshots or short recording for UI changes.
- Redacted findings from host and guest for room/P2P changes. Keep raw debug exports private.
- P2P scorecard output when debug exports are available.

## Promotion Rule

Do not promote high-risk room/auth/API/extension work to `main` until the
relevant sections above are checked. Record residual risks in the PR. All tasks require automated staging acceptance for the current revision.
