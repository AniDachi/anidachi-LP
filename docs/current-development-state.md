# Current Development State

Start with [AGENTS.md](../AGENTS.md) and the [plan index](superpowers/plans/README.md).
Use the [team release guide](independent-releases.md) for the current branch
and acceptance rules. Dated entries describe their own revisions. Verify the
deployed commit and receipt before relying on an older rollout note.

## Production on OVH, December 25, 2026 UTC

The public website and the private test site use separate OVH stacks. Use [production delivery](ovh-production-delivery.md) and the [team guide](independent-releases.en.md). The protected release merge starts packaging. Confirm the served revision and receipt before reporting delivery. SQL needs a separate owner-reviewed operation. Keep both Supabase workflows disabled. Prior Vercel deployments and the old database are historical and cannot receive current writes.

## Shared staging on OVH, December 23, 2026

Use [shared staging](development-environments.md#staging-website) for integration and the [acceptance checklist](staging-acceptance-checklist.md) for the affected flows. Web and PostgreSQL now run on OVH. The staging Worker stays in Cloudflare. The staging CRM uses separate private storage. Vercel Preview and Supabase staging instructions in earlier entries describe past deployments. Keep the old staging migration workflow disabled.

Start each task from `origin/main`. After its staging PR, check the deployed commit and receipt, exercise the feature and confirm isolated CI for that revision. The author decides when to release the same topic. Production rollout, Store distribution and publication of new SEO waves remain separate decisions.

## Website localization candidate — December 9, 2026

The [website language plan](superpowers/plans/2026-12-09-website-localization.md) covers Brazilian public pages, shared account and invitation screens, language handoff and rollout order. This candidate targets staging.

## HBO Max staging candidate — November 21, 2026

The HBO Max candidate adds on-demand movies and episodes to rooms, catalog browsing and watch history. Movie catalog and playable IDs are distinct. The staging acceptance uses two signed-in profiles. See the [HBO Max adapter notes](hbomax-adapter.md).

## YouTube rooms in the catalog — November 21, 2026

The YouTube staging candidate keeps admitted participants connected to the same room and call on Home, search, feeds, playlists and channels. Host playback of a new on-demand video brings the guest to that video. A browsing guest can use **Back to video** to return to the current one. See [YouTube adapter notes](youtube-adapter-notes.md) for supported surfaces.

## Crunchyroll rooms in the catalog — November 20, 2026

On staging, a confirmed Crunchyroll room keeps its chat and call when a
participant browses the streaming catalog. Starting another episode brings
browsing guests to that episode. Guests can also select **Back to video** from
the Play tab on the capsule while the host's player is open. Both paths keep
the guest's site language. The room uses the existing Crunchyroll playback and
watch-history adapters. Two signed-in Crunchyroll profiles remain the live
acceptance step before release.

## Netflix rooms in the catalog — November 20, 2026

The November 24 staging candidate adds Netflix, Prime Video, HBO Max, Crunchyroll and YouTube to the extension's Room tab. Prime catalog rooms retain the host's marketplace for invitations. Hosts can create a room before choosing a title. A guest can join in the catalog through either a copied link or Inbox.

The Netflix staging candidate keeps a confirmed room and its call when a participant
returns to the catalog. Participants browse independently until the host starts
playback. The guest then opens the host's exact watch ID. Device consent is requested
in the current tab. Live two-profile acceptance is required before release.
A guest browsing Netflix can also select **Back to video** beside the room pill
when the host has a player open, including while paused. It returns to the same
room and episode. The action disappears when the host returns to the catalog.

## Prime rooms in the catalog — November 19, 2026

The current Prime candidate keeps a confirmed room open when its player closes,
including at the end of a title. The room pill moves to the catalog. Participants
can browse independently, keep talking and return to synchronized playback when
the host plays a title. This supersedes the November 18 close-as-departure rule
for confirmed Prime rooms. The explicit room controls still end or leave the room.
See the [provider behavior](prime-video-adapter-notes.md#rooms-in-the-prime-catalog)
and [acceptance scenarios](superpowers/plans/2026-11-16-prime-video-adapter.md#rooms-in-the-prime-catalog).

## Prime definitive natural close — November 18, 2026

Loaded `8876fbf4` confirmed the reported Amazon ASIN, exact room invite launch,
aligned playback/seek and ten known episodes in website history. A native episode
end then closed Prime while leaving the room alive. Owner reaffirmed that a
definitively closed player should leave/end the room; only episode/season
transitions preserve it. Automatic reopening candidate PR574 was closed unmerged.

Candidate `codex/prime-natural-player-close`, based on staging `a646ef58`, pairs Prime's
completed-timeline Close with trusted native media unload and reuses exact-session
departure. It adds no polling or provider-setting changes. Loaded acceptance is
pending; the available accounts do not establish different-market playback.
See [active plan](superpowers/plans/2026-11-16-prime-video-adapter.md#task-24-definitive-natural-close-leaves-the-room).

## Amazon SPA identity — November 18, 2026

`codex/prime-amazon-readiness` fixes the reproduced metadata wait on Amazon's
Love in Disguise after storefront navigation: marketing and page ASINs differ.
Current page/SDK agreement now permits playback metadata while exact episode
and launch guards remain. Single-season catalog loading and transient Prime
intro/status handling are corrected in the same extension-only candidate.
The original paused player passes a read-only candidate inspection without
reload; final loaded-artifact/two-account acceptance is still a separate gate.
See [provider notes](prime-video-adapter-notes.md#amazon-spa-identity-and-intro-recovery).

## Prime player close — November 17, 2026

Owner-approved candidate `codex/prime-player-close-room` makes explicit native
player close leave the room: host ends it, guest leaves individually. In-player
episode/season changes, autoplay and reload keep their existing continuity.
The extension uses trusted close intent plus confirmed SDK state and existing
exact-session departure retries. No backend, schema, permissions or production
change. See [provider notes](prime-video-adapter-notes.md#intentional-player-close).
Loaded-artifact acceptance follows the owner's update of the reviewed build;
automated results do not establish cross-region playback.

## Prime two-account acceptance corrections — November 17, 2026

Testing the loaded staging artifact with two accounts reproduced a guest reload
stuck on `Joining room`, plus ad-inclusive duration in the capsule. Candidate
`codex/prime-room-reload-fix`, based on staging `0f84123f`, keeps consumed
invitations blocked while allowing the matching saved account/tab room
session to reconnect through fresh server admission. Unrelated saved sessions
no longer produce a permanent pending join. Capsule time and duration now use
the same content timeline. See [provider notes](prime-video-adapter-notes.md#two-account-acceptance-and-reload-correction).
Loaded-artifact acceptance of this correction remains separate from the tests;
both available Prime players reported US, so different-region acceptance is
still unverified. No backend, permissions or production change is included.

## Prime direct-episode readiness — November 17, 2026

`codex/prime-metadata-readiness`, based on staging `29fafc86`, fixes indefinite
metadata waiting when Prime gives an episode page its parent-season canonical
URL. The verified episode/season relationship now admits this normal provider
shape without relaxing foreign-source, membership or playback checks. A real
Rings of Power S3 E2 metadata probe confirms the parser fix; loaded-artifact
acceptance remains separate. See
[provider notes](prime-video-adapter-notes.md#direct-episode-links-and-parent-season-canonical).

## Direct Prime launch correction — November 17, 2026

`codex/prime-direct-launch`, based on staging `9f294b07`, removes the
unsolicited marketplace picker. Invitations and Resume open their supplied
verified episode URL directly; Amazon handles regional redirects. Existing
recipient preferences no longer alter the destination. Pending room/Resume
recovery and exact episode/account checks remain in force. See
[provider notes](prime-video-adapter-notes.md#direct-prime-launch-correction--november-17-2026).

## Prime player readiness follow-up — November 17, 2026

Based on staging `d765b69f`, `codex/prime-player-readiness` separates confirmed
primary-player presence from verified episode metadata. The capsule can mount
while metadata is pending; room creation/join, playback commands and history
remain gated by the verified source. Initial pending UI also waits for launch
recovery before restoring a saved room. A room-only handoff is no longer consumed
by the personal Resume reader. See
[provider notes](prime-video-adapter-notes.md#player-presence-and-source-readiness).
Final loaded-artifact and independent-account acceptance remain separate.

## Prime title identity follow-up — November 17, 2026

Based on staging `ae767836`, `codex/prime-title-identity` fixes Gilmore Girls
S2 E1 detection with the current loaded artifact. The page and SDK use different
spacing in the same episode title. Display-label equality no longer rejects
otherwise verified identity; GTI, route, type, season, ordinal and membership
guards remain. SPA inspection also avoids reparsing irrelevant initial HTML.
Candidate MAIN verification restored the capsule on the original paused player.
See [provider notes](prime-video-adapter-notes.md#display-labels-are-not-playback-identity).

## Prime native SPA metadata follow-up — November 17, 2026

Based on staging `bd333006`, `codex/prime-spa-metadata` fixes the reproduced
Supernatural → Home → Grimm failure: Prime retains initial hydration/canonical
HTML after native navigation, while the visible page and SDK already show Grimm.
The MAIN adapter and catalog now read the committed current page context, with
the existing identity/availability checks. Live candidate-bridge verification
restored the capsule on the failing tab without reload. Permissions and backend
are unchanged; final packaged-artifact and broader regional acceptance are
separate from that source-level check. See the
[provider notes](prime-video-adapter-notes.md#native-spa-metadata-and-missing-capsule-on-grimm).

## Prime capsule detection follow-up

Based on delivered staging `1443ae27`, `codex/prime-capsule-detection` closes a
confirmed Back/Forward-cache lifecycle gap and exercises delayed player mount
on all eight existing Prime/Amazon domain families, including subdomains and
regional/language routes. Permissions, shared contracts and backend remain
unchanged. See the [provider notes](prime-video-adapter-notes.md#capsule-detection-and-cached-page-return).
Authenticated regional/two-account acceptance remains owner-led.

## Prime Video staging baseline and launch follow-up: November 16, 2026

Merged staging [PR #557](https://github.com/AniDachi/anidachi-LP/pull/557),
`2bbf955d66e6825fe376128356cbb4aeef98bd69`, delivers reviewed Prime source
contracts, additive SQL/server admission, the MAIN-world player adapter and
popup/website history presentation. Scope is exact HTTPS `www.primevideo.com`
detail URLs. Series history uses the verified season-1 compactGTI as an explicit
anchor. The baseline emits partial catalogs; the Task 8 follow-up described
below adds verified full-series loading. Current clients explicitly request provider and
capacity version 3, with a separate Prime 200-title bucket and exact v1/v2
compatibility. Legacy `amazon`, pricing and shared media policy are unchanged.

Local protocol/API/web/extension, room harness, disposable SQL and Worker runtime
evidence is recorded in the [provider notes](prime-video-adapter-notes.md).
Native Prime research observed content-clock behavior through ads and episode
replacement; it did not exercise the loaded extension. The narrow staging
artifact built at `66ce7f85` passed validation, including the Prime MAIN script
and bundled logo. Whole-branch source review passed at `16aea5dd` without
critical or important findings. The owner subsequently loaded the artifact:
the actual MAIN bridge confirmed episode identity, pause, transient 1.25 rate,
seek and restoration. Graphify's
safe refresh stopped on an inherited `ref_clsx` ownership collision before
publication; the curated graph is unchanged. Loaded movie/ads,
fullscreen/chat/resume and two-client room/history acceptance are still open.

Compatible staging Web/Worker and the additive migration are delivered. Actual
loaded extension room creation and authenticated saved episode history passed;
the former `Invalid room source (400)` is resolved. Resume reached the exact
saved episode but landed on Prime's detail/Resume screen. Delivered staging
[PR #559](https://github.com/AniDachi/anidachi-LP/pull/559) at `2a93c598` adds `autoplay=1` to initial room invitation
launch and shared website/popup Resume navigation while retaining canonical
identity, bounded intent and room exclusion. Actual website Resume now opens the
primary player automatically. Delivered staging
[PR #560](https://github.com/AniDachi/anidachi-LP/pull/560) at `def49ed8`
fixes cancellation before Prime's first SDK snapshot and captures initial
room/Resume data before the provider clears the fragment. Controller receipts
confirm website Resume restored `625.824822` seconds and an invitation opened
previously unwatched episode 5 and joined automatically. These are same-account
checks; two independent accounts/devices for synchronization remain open.

Delivered staging [PR #561](https://github.com/AniDachi/anidachi-LP/pull/561)
at `465f79a9` fixes a separate native Create room failure: Prime can keep a
season URL in the address bar while playing an episode. Overlay creation reads
the current adapter descriptor's source URL and fingerprint together after
identity/session preparation. A Prime binding without a descriptor returns a
retryable loading message; ordinary descriptor-less adapters retain the URL
fallback. Source validation is unchanged. Regression tests cover the reported
Fallout season/episode pair, native episode replacement during preparation and
both fallback cases. Build, staging CI and loaded Fallout S1 E4 creation passed;
the persisted room source matched the playing episode and the test room was
ended. The tested extension candidate has the same tree as the staging merge.
The [ordered procedure](prime-video-adapter-notes.md#ordered-delivery-and-rollback)
records the bounded schema-first exception; final deployment receipts belong in
the feature PR and controller report. Preserve Prime rows and epochs on rollback.
Production promotion, Store publication and public support announcements remain
outside this authorization. See the
[execution plan](superpowers/plans/2026-11-16-prime-video-adapter.md).

Task 8 on `codex/prime-history-catalog` addresses history showing only saved
episodes. It adds bounded same-origin season metadata loading with strict
series/episode identity, completeness and cancellation checks. Complete
snapshots use the existing editor/server contract; personal progress remains
separate. Live read-only Upload evidence covers four seasons and 29 episodes.
No SQL migration or Worker behavior change is needed. The candidate passed
independent review, extension checks and narrow artifact validation. Live
acceptance caught an empty ATF placeholder rejected before the real BTF episode
list was read; the reviewed correction retains strict validation of declared
list/count/pagination evidence. Shape-faithful tests cover the real current page
and all four seasons. Loaded acceptance and delivery receipts are tracked in
[PR #562](https://github.com/AniDachi/anidachi-LP/pull/562); see also the
[provider notes](prime-video-adapter-notes.md#full-series-catalog-follow-up-evidence).

Task 9 on `codex/prime-regional-routes`, based on delivered staging `61d814d7`,
addresses a confirmed missing overlay on SOR at `/region/na/detail/` and the
owner's broader regional-address request. Browser recognition is being separated
from canonical room/history identity, with exact official Prime marketplace
hosts and verified ASIN/full-GTI mappings. Live SOR evidence also has an empty
season roster despite a verified season-1 self record and episode membership;
that can support current-episode progress, but cannot prove a complete series
catalog. The observed Amazon movie page uses an ASIN key and a distinct public
canonical alias. Sanitized fixtures preserve both actual shapes. Extension checks
and independent review passed after correcting stale deferred-alias launches and
order-dependent malformed mappings. Chrome then rejected the first artifact's
resource match paths; the reviewed correction separates resource origins from
content routes and tests rejection of invalid manifests. Corrected narrow build
and validation passed at `90caab1d`. The owner chose to perform browser acceptance
personally; it is still pending. CI and delivery receipts belong to
[PR #563](https://github.com/AniDachi/anidachi-LP/pull/563). Server schemas,
production and other chats are outside this follow-up.

The owner's subsequent Task 10 request expands those eight Prime/Amazon domain
families to HTTPS base domains and subdomains, including ordinary numeric,
hyphenated and nested DNS labels. Browser admission and manifest matching are
updated together in the same PR #563. Extension check and the local 3,165-test
suite passed; review, artifact and final CI receipts are tracked in that PR.
Resource matches retain Chrome's
origin-only `/*` constraint; Amazon injection retains video/share routes.
Verified SDK identity, canonical persisted URLs and exact same-origin catalog
transport remain authoritative. Other providers and server schemas are outside
this amendment; the owner still owns browser acceptance.

Task 11 is the owner-authorized Amazon launch-continuity follow-up in the same
PR #563. Diagnosis found that observed exact Amazon episode links are discarded
before room/history persistence, and launch consumers use the canonical
primevideo.com URL. The candidate preserves canonical identity while carrying
bounded observed navigation hints, selecting the recipient's marketplace with
explicit recovery when no route is known, and retaining intent through full
redirects. It includes additive nullable storage, versioned server reads with
unchanged legacy RPC/stored JSON shapes, explicit history-read opt-in, a Prime
invitation launch step and a shared extension resolver. Independent source/fix
reviews, 771 SQL assertions and frozen legacy Web/protocol replay passed.
Delivery and artifact receipts are tracked in
[PR #563](https://github.com/AniDachi/anidachi-LP/pull/563); the existing `49f86b06`
artifact does not include this follow-up. Owner-led regional/two-account
acceptance remains open. See the provider notes and active plan for scope.

## Free20 production launch: November 7, 2026

The owner authorized the production cutover after reporting Store approval of
**0.1.5**. Technical rollout is complete: PR #524 delivered accepted staging
`b0f2befc608d4fee00051ca00524efb707800219`; promotion PR #471 merged as main
`940bc8b01a03982326c643a4b4ab92ec73fa9dc6`. Production Web is READY at
`dpl_9sBQJ2NMeWzfnPRz2CBVdUoCSMem`; the manually gated Worker serves version
`ad430c1c-a43b-47c7-82c2-e8e56bcf22f4` at 100% from that exact main SHA.

The ten reviewed original-version migrations were applied before main promotion.
Production now has 93 migrations; 91 relevant function definitions and privileges
match staging. After compatible runtime and LIVE configuration verification, the
guarded SQL switch advanced policy revision 3 to **4**: Free20 and abuse enabled,
new trials disabled. The public offer confirmed `daily_free20` / `trialAvailable:
false` at `2026-11-07T11:29:22.815922Z`. Original activation, existing manual/trial
rights and subscription records were preserved; their before/after digests match.

LIVE annual sale prices now use separate products at unchanged amounts; old annual
IDs remain recognition aliases for existing subscriptions. The two technical
uninstall coupon templates and private cancellation flow share the **same single
lifetime 40% allowance per account**, monthly only. The owner explicitly approved
the renewal template; it does not grant a second discount. All three LIVE issuance
gates are enabled. The existing webhook gained `invoice.created` without changing
its URL, secret or pinned version. No customer purchase, cancellation or discount
claim was executed during deployment.

Canonical-origin verification found and fixed a production configuration mismatch:
`NEXT_PUBLIC_SITE_URL=https://www.anidachi.app` is now Production-only, while
Preview and the exact staging override retain their original scopes. Canonical
web and approved-extension requests now reach authentication (401 without login),
and foreign origins remain rejected (403). Pricing displays the monthly default,
20 daily minutes and correct room limits; the authenticated uninstall page loads
the eligible offer and survey. Final deployment error/fatal log counts were empty
in the inspected 30-minute window. These are scoped deployment/UI observations,
not proof of a real production payment or two-user room.

The approved ZIP is unchanged: source `d702613bc39ea99613166a5edc9cb13270117f93`,
SHA256 `358757aa77168fb515fd3df7be28f60d677b2536dffc45536f88b84c2aef33a3`.
All 493 recorded build inputs, 15 ZIP entries and ten migration hashes still match.
Production build metadata is 0.1.5, but CI output must not replace that approved ZIP.
**Store publication remains the owner's action and is not verified complete.**
Loaded 0.1.5/old-client, real Free/paid/guest room, quota/UTC-reset and LIVE purchase
acceptance remain separate open checkpoints. See the [launch receipt and remaining
checklist](releases/free20/production-preparation-2026-11-06.md#production-launch-receipt-november-7-2026).

## Historical preflight before production authorization: November 7, 2026

The owner reports Chrome Web Store approval of **0.1.5**. This is an owner report,
not an independent Store dashboard/publication check. The final frozen candidate
is staging PR #523 at `d702613bc39ea99613166a5edc9cb13270117f93`, ZIP SHA256
`358757aa77168fb515fd3df7be28f60d677b2536dffc45536f88b84c2aef33a3`; it replaced
the November 6 candidate. Preserve this exact approved artifact. The owner has
authorized the next preparation block and its staging delivery; production
promotion, LIVE mutations and Store publication remain separate.

Fresh readback: production web is still READY at main `9da93cd9891b6155051fc550957635c089fc8f3a`;
production Worker remains `3ea773eb-f258-4713-a314-9abeb4012f49`, with accounting
off/absent. Production has 83 migrations versus staging's 93; the ten pending
files match the frozen receipt. SQL production revision 3 still has trials enabled
and no Free20 policy columns. Staging revision 5 has Free20/abuse enabled and
trials disabled; its web serves `d702613b`, Worker `8a293e3a-5986-4380-8fad-e972878bfcc2`.

After owner reauthorization, AniDachi LIVE `acct_1RlmiCAGc1Bd58Cj` is accessible.
Read-only inventory confirms Plus/Pro prices, but annual/monthly prices still share
products; new once-only 40% coupons and native retention configuration are absent,
and the existing webhook lacks `invoice.created`. The concrete preparation work
and exact provider IDs are in the launch runbook; no LIVE object was changed.

The main/staging YouTube conflict is resolved locally using approved Free20 copy.
The resulting web/extension/protocol/workflow trees exactly match staging `d702613b`:
main's SEO content was already retained, and the merge reconciles its ancestry.
The production accounting flag is now prepared in Wrangler source, with the
existing exact-main-SHA manual deployment gate intact. Staging delivery of this
preparation is pending. Promotion PR #471 remains open with auto-merge off.
The pre-reconciliation final-tree comparison was 514 files, not the earlier
preparation-base 504 count. The approved ZIP and all 493 recorded build inputs
remain unchanged.
The production build variable is still 0.1.4 and must become 0.1.5 at authorized
launch; do not substitute a rebuilt artifact for the approved ZIP.

Use the refreshed [launch checklist](releases/free20/production-preparation-2026-11-06.md#remaining-launch-checklist)
and [preparation completion record](superpowers/plans/2026-11-06-free20-store-release-preparation.md).
Schema-first deployment, compatible web, manually gated Worker, final SQL switch,
production acceptance and owner publication remain pending. No production/LIVE
write or Store publication is authorized or performed by this preparation.

## Store uninstall rollout compatibility: November 7, 2026

The owner chose compatibility before launch: no early production website/backfill.
The 0.1.5 candidate keeps Chrome's optional uninstall URL empty until the same
website explicitly supports the approved page. Public versioned metadata at
`GET /api/extension/uninstall-capability` ships with `/uninstall` and its APIs after
their schema. It does not grant discounts or change any account/room entitlement.
The extension sends no account/cookie/installation identity, accepts no redirects
or server-supplied URL, and has a five-second deadline. An hourly cached background
refresh and browser startup enable the page without reinstall. Explicit absence
clears it; transient failures preserve a previously verified registration.

This is identical for users and Store reviewers, and is disclosed in the
[release runbook](releases/free20/production-preparation-2026-11-06.md). The only
staging gate exception is anonymous capability GET; page and customer APIs remain
password-protected/noindex. The new candidate must supersede the November 6 ZIP
with its own source/build/hash receipt. Main promotion, production activation,
LIVE changes and Store upload/publication still require their separate launch steps.

## Free20 Store candidate preparation: November 6, 2026

The owner authorized the remaining release preparation and a production-channel
review ZIP from accepted, frozen staging, while production stays unchanged until
Store approval and an explicit launch decision. The highest uploaded version is
owner-confirmed **0.1.4**; the candidate is **0.1.5**. This supersedes the narrower
November 5 ZIP restriction below, not the main/LIVE/Store publication boundaries.
Use the [execution plan](superpowers/plans/2026-11-06-free20-store-release-preparation.md)
and [cutover runbook](releases/free20/production-preparation-2026-11-06.md).

Preparation starts at staging `dc988034df904157cf0bbb9e29bbfe9d41e82a04` (#521),
after the website, invitation/friends, compact welcome and homepage demo work.
Main remains `9da93cd9891b6155051fc550957635c089fc8f3a`. The full tree diff is 504
files and ten migrations. Provider reads confirm 93 staging versus 83 production
migrations, Free20/abuse enabled only on staging, and the unchanged production
Worker. Final delivery/build SHAs and hashes belong in the preparation PR and
artifact receipt; the base SHA is not a claim about a later build.

Release audit found TEST-only retention gates in the otherwise complete staging
flow. The preparation makes uninstall/cancellation issuance, restoration, invoice
fulfillment, billing display and the actual Cancel entry point mode-aware, with
strict object/owner checks and independent exact `_LIVE` opt-ins. LIVE remains
off; accepted obligations continue when new issuance is disabled. No pricing,
lifetime-discount rule, paid subscription or billing-period restriction changes.
The available Stripe connectors expose only Sandbox; LIVE catalog/webhook proof
is still required before enabling production offers.

New extension compatibility also needed a bounded old-server read: current main
lacks `/api/me/hosting-status`. Generic 404 now requires a valid authenticated,
same-owner legacy entitlements contract; new web's opt-in capability marker and a
same-login support latch prevent downgrade after Free20 support is confirmed.
No error grants quota or skips server admission. The compact welcome's obsolete
privacy claim was removed without changing recording preferences or collection.

Preparation evidence: web 1,774 passed with six existing skips; extension 2,861
passed plus the later focused concurrency regression; API 329, protocol 285,
Worker runtime 182, room harness 39/39, and all-plane type checks passed. A fresh
isolated SQL fixture passed 2,190 assertions across 57 suites after current
post-October-31 migrations. These counts are separate suites, not a combined
number of production scenarios. Independent review found and fixed the LIVE
Cancel entry gate and a concurrent compatibility-response downgrade.
Authenticated loaded-artifact, two-user, actual Store update and LIVE purchase
acceptance remain separate; do not infer them from this automated evidence.

## Free20 release preparation: November 5, 2026

The owner requested an updated plan and careful preparation for a production
extension ZIP, with the next work discussed before release actions. After the
site audit, the owner approved a first local homepage/pricing clarity fix, then
approved delivering that completed block to staging through a PR.
This does not authorize a production/LIVE change, production ZIP build or
Store upload/publication.

The [master plan](superpowers/plans/2026-10-30-daily-free20-transition.md),
[product rules](superpowers/specs/2026-10-30-daily-free20-design.md) and
[handoff](superpowers/plans/2026-10-30-daily-free20-handoff.md) now distinguish
implemented staging features from remaining release verification. Free20,
anti-abuse, live paid transition, warning/exhaustion screens, monthly pricing,
uninstall/cancellation offers and the feedback inbox are implemented; they are
not new development tasks. The latest rule is one lifetime 40% allowance shared
by the new offers, including eligible former subscribers, without blocking
billing-period changes. Earlier independent-campaign and default-off entries
below are dated history, not the current product contract.

Readback: staging `dc0eeb0458cde8232df22577a8964a093990fe65` (#514), READY Vercel
`dpl_J3zD6iuENS1LGq3ncBJCgQWYFkrc` on the staging alias, and successful CI
`42042530777`. Staging SQL revision 5 has Free20 and anti-abuse enabled and trials
disabled, with the original activation timestamp preserved. Production alias
still serves `dpl_6FTnPJHmRWPZ4hX9LLZRuF9VaBke` from main
`9da93cd9891b6155051fc550957635c089fc8f3a`.

The website audit found that expiring personal billing offers also erased public
Free20 plan details. The local fix retains the last confirmed public catalog
through offer expiry, focus refresh and account replacement, while checkout still
requires fresh owner/price authority. A newly confirmed hosting mode replaces the
catalog; legacy 30-minute promises still expire at their server deadline.

Homepage and pricing copy now use shorter English explanations: 20 minutes/day,
four people including the host, four cameras/mics, free guests and personal-history
access. Metering, UTC reset and renewal instructions stay in separate FAQ answers;
the first six homepage questions cover the core product choices. Monthly remains
the default, with explicit yearly selection and full annual charges unchanged.

Local evidence: 50 focused pricing/copy checks, web typecheck, and the full web
suite (1758 passed, six existing skips). Actual Next pages were inspected through
a read-only synthetic-offer preview at desktop 1280×720 and mobile 390×844,
including monthly/yearly, Free/subscriber actions and FAQ interactions. This is
not an authenticated checkout. The delivery PR records the exact merged SHA,
CI result and hosted staging verification separately. No server, database,
extension, environment or pricing-policy change is included.

Welcome, Help and Privacy copy remain separate follow-up findings. The full
candidate audit and production-gap inventory are still pending. Runtime checks,
owner acceptance, current Store version and an exact production artifact remain
distinct evidence. The release diff includes more than Free20; do not infer its
scope from the most recent PR alone.

## Uninstall feedback inbox: November 5, 2026

The owner selected `/kreatli-email-crm` as the inbox for existing uninstall
responses. Its **Uninstall feedback** tab reads the saved date, reason and
optional comment, newest first, in pages of 50. Refresh reloads the first page;
load failures preserve already loaded responses and offer retry. An expired CRM
session clears the displayed responses and asks for CRM login again.

`/api/kreatli-crm/uninstall-feedback` checks the existing CRM session before
reading or parsing pagination. The additive migration `20261105142000` exposes
only a bounded, service-role-only SQL projection; ordinary website login and
anonymous clients cannot read it or the underlying table. Account identifiers
and anti-abuse hashes are excluded. No new credentials, public feed, exports or
response mutations are introduced. The survey remains voluntary; `(optional)`
appears only beside **Add a note**, not beside its question heading.

Delivered schema-first to staging through [PR #514](https://github.com/AniDachi/anidachi-LP/pull/514). The PR records exact checks,
deployed SHA and hosted evidence; local fixture views do not establish
owner-authenticated staging acceptance. Reverting the web change hides the
inbox without deleting responses or changing feedback submission and billing.

## Monthly cancellation offer: November 5, 2026

The owner approved a native Stripe cancellation offer: **40% off one monthly
renewal**, using the same **one lifetime discount per account** as `/uninstall`.
Annual conversion remains available and receives no reduction from this coupon.
The [design](superpowers/specs/2026-11-05-cancellation-retention-design.md) and
[delivery plan](superpowers/plans/2026-11-05-cancellation-retention.md) record scope,
provider evidence and the schema/catalog/runtime activation order. The delivery
PR records the deployed commit, completed gates and exact staging activation;
owner acceptance remains separate before production promotion.

A short-lived private reservation serializes native and uninstall offers before
a coupon is created. Opening or declining the offer does not consume the lifetime
allowance; verified Stripe redemption does. Expired unused reservations release
only after authoritative provider evidence. TEST customers with a test clock also
require that clock to be ready and past the redemption deadline. Provider errors
retain uncertainty without blocking ordinary subscription cancellation.

The offer is attached to the owner-checked **Cancel** action from AniDachi billing
into Stripe. Generic Stripe management sessions retain normal cancellation but
have no global retention coupon. New annual sales use separate products at the
same prices; legacy annual IDs remain recognized and existing subscriptions are
not repriced. A stale monthly cancellation tab can still redeem after annual
conversion; this consumes the allowance while the annual price stays unchanged.
The account page must show that actual price and monthly-only applicability.

Local integration evidence: 1732 web tests passed with six existing skips, web
typecheck, 49 new plus 33 existing SQL checks, and five concurrent SQL scenarios.
A subsequent review fix preserved annual availability during a provider outage
for a verified pending native offer, without promising a discounted amount; all
162 affected checks and typecheck passed. Other campaigns and unknown ownership
still fail closed. These are scoped runs, not counts to add together. Disposable Stripe TEST proof confirmed paid
Plus invoices 799 -> 479 -> 799 cents, Pro 1499 -> 899 -> 1499, ordinary declining
without redemption, expired cached-offer rejection, and separate-product annual
conversion with zero coupon reduction. Native provider proof is distinct from
owner-authenticated hosted account acceptance. No extension, Worker, protocol,
production or Store release is part of this change. The eventual PR/receipt
records final CI, deployed SHA and activation; main requires separate
accepted promotion.

## Returning subscribers: uninstall offer correction, November 5, 2026

Approved by the owner for staging delivery on November 5 after local review.
The delivery PR records the deployed commit and hosted checks; full hosted flow
acceptance remains with the owner before any production promotion.
The owner clarified that former subscribers without a current subscription may
use an unused lifetime 40% allowance for the first month of a new monthly Plus/Pro
subscription. Ordinary paid history no longer excludes them. Both offer reads
and promotion provisioning use this rule; shared purchase authority still blocks
active access and pending changes. Existing first-month grants require a verified
binding and customer-bound promotion: unused resumes, redeemed/inactive does not
offer another discount, missing or inconsistent evidence fails closed.
The real page describes a new subscription rather than a first-ever purchase.
The existing shared SQL lifetime constraint and one-redemption Stripe restriction
remain unchanged. No migration, coupon replacement or extension change is needed.
The local scenario gallery uses real web components with isolated fixture APIs;
it is visual evidence, not Stripe, authenticated staging or production acceptance.

## Uninstall offers and feedback, November 4, 2026

The owner authorized the real `/uninstall` flow for staging after reviewing the
local design. The [implementation plan](superpowers/plans/2026-11-04-uninstall-retention-staging.md)
records the latest rule: **one lifetime 40% discount per account**, shared between
the first paid monthly Plus/Pro purchase and one next monthly renewal of an
existing paid subscription. Separate Stripe coupons do not grant separate rights.
No new trial, yearly offer, stacked discount, immediate renewal charge or second
subscription is introduced. ANIHUNT40 and Free20 accounting are unchanged.

The server owns eligibility, actual prices, account identity and immutable
reservations. First purchase reuses the existing Checkout recovery authority;
retention binds the exact renewal invoice before applying an invoice-only coupon.
Duplicate/lost responses reconcile the same operation. Saved offers are checked
against current subscription conditions on return; changed or unconfirmed terms
cannot appear as a successful future discount. Optional feedback is private,
bounded, idempotent and rate-limited. Extension removal opens the channel URL
without identifying query parameters; visiting the page is not proof of removal.

Delivery requires the additive migration `20261104133355`, the compatible signed
`invoice.created` receiver, then explicit TEST campaign gates scoped only to
Preview branch `staging`. Disabling new offers retains fulfillment of accepted
renewals. Rollback must preserve those obligations and their durable records.
The delivery PR records the deployed SHA, webhook/configuration readback and the
matching extension artifact. Main, LIVE Stripe and Store release need a separate
accepted promotion.

Local backend evidence includes web typecheck, 1602 passing tests with six skips,
focused restored-claim regressions, 33 SQL assertions and actual SQL concurrency.
Real Sandbox proof verified both discounted first invoices, both exact discounted
renewals, following full-price invoices, same-operation replay and isolation of
manual/annual-proration invoices. These checks do not replace owner login,
hosted Checkout and loaded-extension acceptance. Evidence is under ignored
`artifacts/uninstall-retention-20261104/`; the PR records later UI/delivery checks.

## Free20 exhausted-host screen, November 4, 2026

The owner approved the [exhausted-host screen](superpowers/plans/2026-11-01-free20-overlay-design-staging.md#november-4-agreed-exhausted-host-screen-local-candidate)
and its delivery through a PR into `staging`, followed by refreshing the existing
unpacked extension folder. The screen shows `Daily limit reached`, a highlighted
local renewal date/time and the channel pricing action, without a zero timer or
reset countdown. The renewal instant remains server-owned; presentation uses
the device timezone and existing monotonic clock. Unknown renewal retains retry
and requires fresh server allowance before creation. Paid, guest and legacy
flows retain their existing rules.

The local candidate passed 2788 extension tests, typecheck, narrow staging build
validation and source-component visual inspection. The delivery PR records
independent review, CI, the accepted staging SHA and final artifact identity;
local evidence is under ignored `artifacts/free20-limit-screen-20261104/`.
Loaded Chrome and two-participant acceptance remain distinct from these checks.
This is extension presentation only: no SQL, Worker, protocol, policy flag,
production or Store change. Rollback restores the prior verified extension or
reverts the UI commit and rebuilds.

## Free20 anti-abuse staging activation, November 4, 2026

The owner authorized enabling the delivered protection after testers reported
fresh allowances when switching accounts in one browser. At
`2026-11-03T17:24:37.315292Z` (November 4 locally), staging SQL policy advanced
from revision 4 to 5 with `free20_abuse_enabled=true`. Base Free20 remains enabled,
trials remain disabled, and the original activation and other policy flags were
preserved. The previously active unprotected room ended through its normal
lifecycle; the guarded transaction and independent readback found zero
unprotected nonterminal Free20 rooms. No account, grant or usage was reset.

Web `ANIDACHI_FREE20_ABUSE_ENABLED=true` is scoped only to Preview branch
`staging`. During preflight the enabled endpoint rejected even the intended
origin. The existing sensitive `NEXT_PUBLIC_SITE_URL` value could not be read;
it was explicitly set to the documented `https://staging.anidachi.app` in that
same branch scope. Fresh READY deployment `dpl_32QuwjzMUj5HJHEaec3sF8owhQge`,
from reviewed staging source `74ae3484938baa62385466e10496acebfdd08337`, serves
the staging alias. Site and approved extension origins now reach authentication
and reject an intentionally invalid bearer with 401 `UNAUTHORIZED`; an unrelated
origin receives 403 `FREE20_CONTEXT_ORIGIN_INVALID`. No request used user tokens.

[Staging smoke 41684000582](https://github.com/AniDachi/anidachi-LP/actions/runs/41684000582)
and direct Worker smoke passed. Worker remains `f39a67e5-8a95-4e47-8916-cea88b720361`
at 100%; no Worker flag, secret or new migration was added. The same ZIP and both
unpacked folders were rechecked against all 13 files of delivered build
`03efd89983ff06cbba1651f63e073f5f21b06fe1-staging-246`; no replacement is needed
for this configuration activation. The owner reloads/tests Chrome himself.

Main remains `9da93cd9`, production Web `dpl_6FTnPJHmRWPZ4hX9LLZRuF9VaBke`
and production Worker `3ea773eb-f258-4713-a314-9abeb4012f49` are unchanged.
PR471 remains open without auto-merge. Ignored activation evidence is under
`artifacts/free20-abuse-activation-20261104/`; the
[runbook](superpowers/plans/2026-11-03-free20-abuse-staging-runbook.md#authorized-activation-receipt-november-4-2026)
records the sequence and rollback. Enabled authenticated A/B browser use,
two-participant spending, browser cookie-policy behavior, paid purchase during
spending and live UTC rollover still require acceptance. Gate activation and
unauthenticated probes are not evidence that those scenarios passed.

## Free20 shared-browser/installation staging delivery, November 3, 2026

The owner-approved [anti-abuse design](superpowers/specs/2026-11-03-free20-abuse-design.md)
is implemented through Tasks 1–5 on `codex/free20-abuse-adaptation`, with final
candidate source `c367453c5d15aacf2ee447b10e0aed2907cdf7c7` and completed local
review/readiness evidence. [PR502](https://github.com/AniDachi/anidachi-LP/pull/502)
merged to `staging` as `03efd89983ff06cbba1651f63e073f5f21b06fe1` after the
schema-first workflow from frozen feature head `8a4e479c`. Compatible Web,
Worker and the matching staging extension were delivered with the new anti-abuse
protection disabled. That historical delivery snapshot is superseded by the
November 4 activation receipt above; existing daily Free20 remained enabled.
The [implementation plan](superpowers/plans/2026-11-03-free20-abuse-adaptation.md)
records completed local and hosted delivery evidence and outstanding acceptance; the
[delivery runbook](superpowers/plans/2026-11-03-free20-abuse-staging-runbook.md)
requires schema before compatible runtime, matching extension and SQL activation.

The effective daily allowance is the smallest remainder of the account, signed
browser and proved installation, each capped at 1200 seconds per UTC day. Changing
accounts or replacing one marker cannot restore spent time; a replacement inherits
the greatest known account/paired/bound-scope consumption. A fresh account after
resetting both markers remains a known design limit. No IP linking, fingerprinting,
new secret or permission is added. Historical trial eligibility remains separate.

Postgres owns scoped usage, exclusive unsettled reservations and cumulative delta
settlement. A new context on an existing room requires the DO to stop host spending,
settle the old interval, attach scopes and durably install the effective checkpoint
before host admission resumes. Original bindings survive reconnect, paid upgrade,
gate disable and unknown settlement until durable terminal completion. Paid/trial/
manual precedence, guest entry, room links, capacities and media controls retain
their contracts. For new free hosting, missing proof or blocked cookies yields
retryable unavailable;
the existing silent auth flow supplies no equivalent first-party enrollment fallback.

Local evidence includes a fresh full-file migration replay (109/109 abuse assertions,
users 0, cron off, no network), eight actual SQL race groups, protocol/Web/API checks,
workerd transfer cases and 2759 passing extension tests. Earlier full suite counts
are overlapping snapshots, not totals to add. Local real-WebRTC passed legacy 26/26
and all four-participant v3 scenarios, with 12/12 decoded first-frame samples
(p95 1931.8 ms), using the actual source engine, local Worker, isolated Chromium and
fake media without external TURN. These are not hosted or physical-network results.
The final 13-file narrow candidate `artifacts/free20-abuse-20261103/candidate-c367453c/`
validated, with exact identity in `final-candidate-receipt.json`; that preparation
did not replace the stable folder. The later CI artifact delivery is recorded
below. Build output includes ineffective dynamic imports
and oversized-chunk warnings, whose baseline ancestry was not independently verified.

Whole-branch review at `78ae94a9` found no Critical/Important issue and parked one
P3 about test fault boundaries. The test-only CI lint correction `df8c047e` was
independently approved with 45/45 focused tests and full Web lint/check; `c367453c`
restores Graphify header-import resolution. These corrections change no product
behavior. CI [41635669181](https://github.com/AniDachi/anidachi-LP/actions/runs/41635669181),
[E2E Rooms 41635669420](https://github.com/AniDachi/anidachi-LP/actions/runs/41635669420),
[P2P 41635669076](https://github.com/AniDachi/anidachi-LP/actions/runs/41635669076)
and Vercel preview succeeded; the full Worker runtime now has a passing 182-case
run. Graphify completed 62 changed AST sources and nine semantic sources, plus
one unchanged protocol dependency for header resolution; `graph/validation-final.json`
records preservation and hash validation. These receipts precede this final docs
update; they do not claim its commit has already been reviewed or tested by CI.

The authorized delivery applied migration `20261103120000` through workflow
[41640338430](https://github.com/AniDachi/anidachi-LP/actions/runs/41640338430).
Hosted comparison matched all 30 function definitions/signatures/ACLs, three
private tables, default-false columns and the cleanup job. Policy revision 4,
original activation and trial flags were preserved; SQL `free20_abuse_enabled`
is false and Web `ANIDACHI_FREE20_ABUSE_ENABLED` is absent. No protected rooms
or bindings existed at the post-migration check.

Web READY `dpl_GgJ8Gdzf1afeeFBaAS6VVdWBVKzY` serves `staging.anidachi.app`
from `03efd899`; Worker version `f39a67e5-8a95-4e47-8916-cea88b720361` serves
100% of staging after workflow
[41640597041](https://github.com/AniDachi/anidachi-LP/actions/runs/41640597041).
[CI 41640597001](https://github.com/AniDachi/anidachi-LP/actions/runs/41640597001),
[extension build 41640597196](https://github.com/AniDachi/anidachi-LP/actions/runs/41640597196),
[staging smoke 41641051077](https://github.com/AniDachi/anidachi-LP/actions/runs/41641051077)
and the Worker smoke passed. Web probes meet the staging access gate; the new
Worker transfer route rejects an unauthenticated call. These checks do not
exercise authenticated enrollment or transfer.

Artifact `13231299833`, build ID
`03efd89983ff06cbba1651f63e073f5f21b06fe1-staging-246`, replaced both known
unpacked folders, including the owner's
`/Users/vladyslavhulyi/anidachi-LP-monorepo/anidachi-extension-staging`.
The different previous local builds were backed up separately; all 13 delivered
file hashes now match the validated CI artifact. Stable extension identity and
narrow permissions are unchanged. Delivery evidence and backups are under
`artifacts/free20-abuse-staging-delivery-20261103/`; the implementation ledger
is archived under `artifacts/free20-abuse-20261103/sdd-record/`.

The owner reloads Chrome himself. At delivery, room re-inventory, exact staging
Web/SQL activation and enabled acceptance remained ahead. Actual Chrome
cookie-policy behavior, A/B switching, two-participant spending, purchase during
spending and live UTC rollover remain pending. No account/grant/usage reset,
production promotion or Store release is part of this delivery. Main remains
`9da93cd9`; production Web and Worker remain on their prior deployments.
Successful delivery does not establish production readiness.

## Free20 capsule notice and paid refresh correction, November 3, 2026

The owner approved transferring the refined local notice into the real staging
extension, together with investigation of renewed paid-plan UI flicker. The
[overlay plan](superpowers/plans/2026-11-01-free20-overlay-design-staging.md#november-3-capsule-notice-and-paid-refresh)
records the bounded implementation and delivery gates. The 300-second warning
uses the existing server claim and authoritative room clock. Its strip emerges
from beneath the actual capsule, displaying remaining time and View plans.
Only a host's confirmed Free20 quota-ended event produces Room closed / Daily
limit reached; it does not force the controls panel open or end a room locally.

Source and both local artifact folders contained the previous lifecycle fixes;
their absence from staging was not reproduced. A distinct same-login credential
rotation did reproduce loss of fresh paid metadata and temporary quota loading
elements. Account display continuity now uses the logical login while a separate
credential epoch retires pending reads. Original expiry, UTC, room/settlement and
account replacement fences remain. The approved Creating room label is included.

Local extension tests/typecheck and isolated source-component browser inspection
are recorded in the delivery PR, along with independent review, required CI,
staging build validation and exact unpacked-folder receipt. They do not prove
that Chrome loaded the folder or replace authenticated two-participant, purchase,
mixed-client and UTC-reset acceptance. No server accounting, protocol, flags,
permissions, main, production or Store changes are included.

## Accepted Free20 overlay lifecycle corrections, November 2, 2026

The owner tested the successive local staging-channel builds and authorized
merging their accumulated corrections into `staging`. The
[overlay plan](superpowers/plans/2026-11-01-free20-overlay-design-staging.md#november-2-accepted-local-lifecycle-corrections)
records the final behavior: fresh time/plan continuity on tab/window return,
intentional hover after creation, paid presentation without quota placeholders,
guest entry without personal hosting controls, and a ready-data transition after
guest departure. Room-session initialization errors remain owner-scoped even
when a later identity refresh clears ordinary auth messages.

Local verification includes 2666 extension tests, typecheck, narrow staging
artifact validation, isolated source-browser scenarios and independent review.
The owner reported that the delivered UI now works normally. The staging PR
records final CI/merge and rebuilt-folder evidence; that delivery is not a
production promotion or a substitute for outstanding two-participant, purchase,
mixed-client and UTC-reset acceptance. Server accounting, policy flags, shared
protocol, permissions and media grants are unchanged by these corrections.

## Free20 staging delivery and controlled activation, November 1, 2026

The owner authorized completing the necessary staging transition and rehearsal:
retire new trials, finish current entry screens, add supported-client admission
and the once-per-day warning, then enable and test Free20 on staging. Production,
main, Store publication, LIVE Stripe and discount campaigns remain separate.
The [active readiness plan](superpowers/plans/2026-11-01-free20-staging-readiness.md)
defines the cross-plane contracts, delivery gates and rollback limits.

Readiness implementation was independently reviewed and merged through
[PR490](https://github.com/AniDachi/anidachi-LP/pull/490) at staging commit
`86873422a8e890a1329c35cdf0d2c2e838a55b9c`. Its schema-first workflow
`41305002458` succeeded from the frozen feature head before runtime merge;
89 migration versions and all 14 checked function bodies/signatures match the
repository, including historical wrappers. Exact runtime deployments, extension
artifact and the later conditional SQL cutover are tracked by that PR's
execution receipts. Source configuration is not proof that SQL is enabled.
The [activation runbook](superpowers/plans/2026-11-01-free20-staging-activation-runbook.md)
keeps compatible runtime flags first and the policy update last.

The owner selected one warning at **300 seconds** remaining, beside the capsule,
with View plans and dismiss. It must not pause/dim video or move camera/microphone
controls. Final visual refinement continues on the enabled staging system.
Accepted trial/payment operations, original expiry/renewal terms, current paid
and manual access, usage and pinned room capacities remain intact.

The dormant trial-retirement guard is committed at `2997ddb6` and independently
approved: 463 SQL assertions, five real concurrency scenario groups, Web check
and 1457 passing Web tests with six preexisting external-artifact skips. This is
implementation evidence, not hosted activation. The initial November1 pre-cutover
inventory had policy revision3, Free20=false/trials=true and both runtime opt-ins
absent; this is a historical baseline, not the current activation receipt.
Warning server `6a28f9e0` and client `2a0090f0` plus room-sequence correction
`7ce01f48` were independently reviewed before their PR490 delivery.
Server evidence: protocol281, Web1470/six existing skips, SQL211/five concurrency
groups. Client evidence:2581 full-suite tests, then45 focused fix tests/check.
Supported-host admission `14997bf6` is independently approved: new marked-room
hosts require the explicit Free20 client header, including rooms upgraded to
paid time. Old guests, unmarked paid/trial/manual rooms and existing sockets
retain their behavior. Final locked create authority covers paid expiry between
preflight and admission. Protocol283, Web1486/six existing skips, API325,
extension2588 plus61 focused bridge tests, SQL539/eight new concurrency groups
and room harness39 pass.

Entry-screen candidate `f78d3a1b`, with fixes `3e25376a` and `17274faf`, is
independently reviewed. Pricing has an explicit policy mode; onboarding reuses
the current account status; billing and explicit install welcome show current
owner-bound availability. Unknown status never fabricates allowance or revives
a new trial. Legacy canHost/1800 policy, original active-trial terms, paid caps,
history rights and camera/microphone behavior remain intact. Welcome retires
expiry work on departure, offers explicit retry after expiry and bounds local
pending UI to ten seconds without claiming to abort Next's network request.
The [presentation design](superpowers/specs/2026-11-01-free20-presentation-design.md)
records the website's observable owner/lifecycle/expiry boundary, including
unobservable same-owner relogin. Web1502/six existing skips and extension2590
pass; later fixes pass29 focused tests, all three reviewer probes and Web check.

Public-copy alignment was reviewed and included in the same PR490 delivery:
107 pages and 10 shared sources preserve third-party facts and existing trial
terms. The final reviewed artifact, hosted configuration and enabled acceptance
are separate Task6 gates; do not treat source or this authorization as a release.
The owner chose to inspect the interface himself after the unpacked-folder
update. Validated artifact delivery precedes controlled staging enablement;
Chrome Reload and visible acceptance follow and remain production gates.
The owner currently has no second participant. Available solo
checks may proceed, but joint metering/pause/warning, upgrade while spending
and loaded mixed-client acceptance remain explicitly pending. A solo Sandbox
checkout, if a suitable normally authenticated test account is available,
cannot substitute for those joint scenarios.

## Free20 purchase delivery candidate, November 1, 2026

The owner approved connecting confirmed subscription synchronization to the still
active Free20 room. The [bounded delivery plan](superpowers/plans/2026-11-01-free20-purchase-delivery.md)
adds an atomic SQL refresh outbox after the existing final subscription/trial
commit, a targeted post-commit delivery, and independent retry recovery. The
Worker receives only an owner/room/generation/revision-bound request to revalidate
current authority; the command carries no paid grant or allowance.

The existing serialized accounting transition retains pending ACKs, UTC and quota
fences. It preserves link, participants and original seats/media caps. Completed
revisions survive eviction; stale replies cannot consume a newer queued revision.
Confirmed terminal targets can retire; late payment never revives a room.

The existing exact server flag selects the new v4 billing commit; while off, Web
retains v2/v3. Additive SQL must be present before activation. A distinct two-minute
Worker cron retries the outbox using existing internal service authorization.
Staging config contains only that trigger; its invitations stay on Supabase Cron.
The existing production notification trigger is preserved in source configuration.
No flag, price, renewal rule, trial-start policy or production deployment changes
are part of this candidate. The PR carries exact tests, review and staging receipt.
Real Sandbox purchase, enabled-flow acceptance, trial retirement, old-client
transition and final interface work remain separate activation/release gates.

## Free20 extension time wiring, November 1, 2026

PR486 follow-up: same-user token refresh cleared the live timer and fenced out
new time events on the still-open connection. The approved correction adds a
stable local logical login ID while retaining credential freshness for HTTP.
Ordinary refresh preserves the room timer; real logout or login replacement
retires the previous room synchronously. Scope and regression requirements are
in the [time-wiring plan](superpowers/plans/2026-11-01-free20-live-time.md#token-refresh-correction).
The correction does not activate Free20.

The owner approved the next bounded block: authoritative time before a room,
during a room and after quota exhaustion, with staging delivery and an updated
unpacked extension. The [implementation plan](superpowers/plans/2026-11-01-free20-live-time.md)
keeps commercial activation, new-trial retirement, payment push delivery and
warning decisions outside this block.

The candidate uses the separate account hosting-status read for idle state and
negotiated `HOSTING_TIME` events for live rooms. The event carries bounded
freshness and owner/room/generation/sequence fences. Socket opt-in survives
hibernation; a separate durable display sequence is saved before sending.
Presence, authority and UTC changes update the display; playback frames do not.
Unlimited display provenance uses an opt-in internal HTTP header and a separate
metadata row, preserving the previous strict accounting checkpoint and stored
accounting shape. Missing provenance produces unknown display, not new rights.

The accepted overlay layout remains the baseline. Exact local verification,
staging deployment and installed-artifact receipts belong in the PR; source
presence is not loaded-browser acceptance. Free20 flags remain off until the
remaining trial, purchase, compatibility and enabled-flow gates are complete.

## Intermediate extension overlay design, November 1, 2026

The owner authorized transferring the accepted Free20 mockup into a staging
extension for continued design iteration. See the bounded
[overlay delivery plan](superpowers/plans/2026-11-01-free20-overlay-design-staging.md).
The candidate adds account/plan links, scoped clipboard feedback, icon-only sync
motion with honest `Sync sent` feedback, and the accepted finite-time action row.
Camera/microphone stay in their existing dock. Existing server-authoritative
legacy quota data supplies finite time; unknown, paid and guest states do not
receive a fabricated zero or a new 1200-second allowance.

This design delivery was not Free20 activation or final design acceptance. The
next time-wiring block is recorded above; cessation of new trials, purchase
delivery and enabled end-to-end testing remain separate. Server gates, main,
production and Store are unchanged. The
staging PR and local artifact receipt carry delivery/verification evidence;
source presence alone does not prove a browser has loaded that artifact.

## Free20 disabled server candidate, October 31, 2026

The owner-approved daily Free20 migration is tracked in the
[active transition plan](superpowers/plans/2026-10-30-daily-free20-transition.md)
and [contract/evidence record](daily-free20-contract.md). Blocks1A/2A/2B/3A
reached staging through PRs476–479; block4A reached staging through PR480
(`5bc4b215`). Graphify repair PR481 followed at `c4a4750c`. Block5A reached
staging through PR482; PR483 (`ec46a6c0`) maps unavailable room authority to503
in both create and connect handlers.

Block5A prepares default-off SQL/Web/Worker admission and renewal. The additive
`hosting_commercial_policy.free20_enabled` defaults false; existing rooms retain
null `hosting_time_mode`. New daily rooms pin `daily_free20`, and Worker admission
uses that durable mode instead of inferring it from a Free media plan. Web and
Worker still require exact `ANIDACHI_FREE20_ACCOUNTING_ENABLED=true`; neither
runtime flag nor the SQL switch is enabled by deployment. SQL serializes account
admission, keeps the active-room assignment through settlement, and rechecks
1200-second UTC usage. Confirmed paid time can continue a pinned Free-capacity
room; terminal deadlines and ended rooms are never revived.

The separately approved block5B prepares `GET /api/me/hosting-status` for later
website/extension consumers, with a required expected-owner header and a new
strict versioned contract. Existing me/entitlements/room-quota responses remain
unchanged. The gated SQL projection returns the current paid/trial/manual source,
UTC reset and active assignment. Idle/guest Free reads committed account usage;
an active Free host reads its actual finite DO meter and then rechecks account
identity/assignment. Unknown, pending or expired authority produces503, never a
successful zero/null allowance. These on-demand reads do not settle room usage,
reserve minutes, add polling or issue room tokens. Both server and SQL gates stay
off; UI, live room snapshot events, trial-start changes and purchase delivery are
separate work. See the contract record for consistency, request bounds and rollback.

Local evidence and the exact staging delivery receipt belong in this block's PR.
Checkout/event delivery, actual Sandbox purchase, stopping new trial offers,
public account/quota/time UI and old Store acceptance remain open. This is not
activation-ready; setting the flags alone is not an approved launch. Production,
main and Store are outside this block; older launch permissions below are historical.

## Authorized production launch, October 19, 2026

The owner confirmed Store 0.1.4 is approved and waiting for manual publication,
then authorized the ordered production launch. This supersedes the historical
preparation-only boundaries below; Store publication remains the owner's step.
PR #450 delivered the frozen package record to staging. Schema-only PR #451
merged at `bb84825a`; production migration workflow `39263149172` succeeded.
Production now has all 79 migrations through `20261018223354`. The 34 existing
subscriptions, 22 account-trial records and 35 Checkout reservations match their
pre-migration hashes. Policy revision 2, its activation timestamp and existing
trials remain unchanged; cardless starts and abuse enforcement remain false.
Trial-event environment is now production, with analytics delivery still off.

A forward deletion guard is being staged before cardless activation. It blocks
manual deletion of pending marker claims until evidence-backed recovery settles
the activation, retaining unknown Stripe outcomes and consumed abuse history.
Compatible Web/Worker delivery and post-deploy acceptance are still pending.
The owner will test Store 0.1.2 after deployment; that compatibility gate is open,
not waived. Fresh LIVE catalog/webhook/Portal checks and Sandbox saved-card
renewal acceptance are recorded in the [launch runbook](releases/integrated-release-2026-10-17.md).

## Store listing rename, October 19, 2026

The owner approved `AniDachi: Watch Together, Synced Watch Party` as the production
manifest name. `short_name` remains `AniDachi`; staging/local names, stable IDs,
permissions, endpoints, assets and runtime behavior remain unchanged. Package
source `b49bbab0` adds only the name and matching validation to staging `32ad5ab0`.
The new 0.1.4 channel ZIPs supersede the earlier 0.1.3 archives; the owner screenshot
shows 0.1.3 as draft and 0.1.2 published. Exact hashes and unchanged launch gates
are in the [runbook](releases/integrated-release-2026-10-17.md). No Store upload,
main promotion or production mutation occurred. The audit below is the earlier
0.1.3 checkpoint; its no-upload observation is superseded by the screenshot.

## Store review package audit, October 19, 2026

The new 0.1.3 channel ZIPs freeze current staging `32ad5ab0`, including the latest
popup welcome from #447 and all accepted extension runtime changes. The owner
confirmed 0.1.3 has not been uploaded. Extension typecheck and 2,439 tests pass;
current staging CI, Rooms/P2P E2E and smoke passed. #448/#449 billing screens and
renewal guards are now deployed on staging; production remains `a8aee464`.

The owner reported anti-abuse works. This does not manufacture separate evidence
for cookie-only denial, new saved-card Sandbox flows or actual Store upgrades.
Production still needs ten ordered additive migrations before the compatible Web
and Worker launch. After saved-card operations exist, rollback must retain their
new provenance/reconciliation guards. Exact artifact hashes, live read-only
checks, fixture results and remaining acceptance gates are recorded in the
[coordinated launch runbook](releases/integrated-release-2026-10-17.md).
No production mutation or Store publication is authorized by this preparation.

## Trial renewal clarity candidate, October 19, 2026

The isolated `codex/trial-renewal-clarity` candidate replaces per-selection renewal
reservations with one owner-bound, read-only price/card preview. Confirmation still
checks live Stripe terms, explicit consent and the original trial deadline. A saved
card can be reused only with fresh consent and verified same-subscription provenance.
Migration `20261018223354` prevents a new quote from superseding consented setup and
adds service-only saved-card consent. Apply the additive migration before the web
candidate; it does not change trial eligibility or require an extension rebuild.
Local web and disposable database verification are recorded in the
[implementation record](superpowers/plans/2026-10-19-trial-renewal-clarity.md).
This is not evidence of a staging deployment or production acceptance.

## Mobile installation handoff, October 18, 2026

The accepted mobile install panel opens only after an Install action. Marketing,
Free-plan, account and active trial/paid welcome entry points share the same panel;
desktop and modified clicks retain their original destinations. The panel links to
the canonical Chrome Web Store listing and offers native sharing, clipboard copy,
or a selectable fallback URL. Shared links retain only validated installation
context on the current environment. No account, trial, payment or extension
contract changes are included, and the existing Store ZIP does not need rebuilding.

Local browser and web checks passed; staging delivery is authorized, while real
phone Add to Desktop acceptance and production promotion remain separate.
See the [delivery record](releases/mobile-install-panel-2026-10-18.md) for scope,
verification, the Graphify tooling limitation and rollback.

## Trial flow stability, October 17, 2026

The [stability follow-up](superpowers/plans/2026-10-17-trial-flow-stability.md)
separates presentation from freshness and authorization. Same-owner pricing,
subscription cards and extension badges remain visible during ordinary revalidation.
Initial unknown actions use a neutral loader; confirmed owner changes and explicit
server admission denials retire stale data. Pending reads are coalesced only within
the current owner/session and departure epoch. Sent billing operations keep their
locks and request IDs across blur/backgrounding, then verify the owner before a
deferred redirect. Actual trial/quote expiry remains independent of display TTL.

Account-eligible extension entries open Plus/monthly trial confirmation directly;
known used accounts go to ordinary plans. Onboarding unknown actions now use a
compact loader. Follow-up #444 removes the remaining Continue with Plus paths
left after #438: initial errors/incomplete terms offer a real retry, unresolved
identity stays neutral and confirmed signed-out users sign in to the selected
Plus confirmation. The same-owner verified offer persists during revalidation.
The hosting notice follows the same unknown-versus-confirmed rule; a confirmed
card-required server retains ordinary pricing navigation.
The website checks its HttpOnly browser cookie and optional installation proof
before showing trial terms. A used marker produces explicit paid terms; outages
remain retryable. Final atomic reservation, anti-abuse and Stripe lifecycle are
unchanged. Checkout reuses a proof only for its same owner-bound operation and
unchanged offer/departure, for at most 60 seconds. Context and offer have separate
20/minute buckets after additive migration `20261017130802` (staging PR #436).

Query-selected pricing uses a small Suspense boundary to avoid painting yearly
prices for monthly links without making public pages dynamic. Notification reads
coalesce focus bursts and queue a fresh read for a mutation that overlaps a read.
No Worker/provider/media changes, permissions, secrets, price or renewal changes.
This delivery is staging-only; updated 0.1.3 channel ZIPs supersede the earlier
candidate, while production promotion and real-account acceptance stay separate.

## Netflix website launch copy, October 17, 2026

The approved website follow-up presents Netflix as supported alongside Crunchyroll
and YouTube for the coordinated 0.1.3 release. It removes stale coming-soon and
unsupported claims from public copy, FAQ/HowTo structured data, search/social
metadata, comparison tables, account help and the privacy provider list. Netflix
is removed from the future-platform logo strip; the remaining logos stay centered.
Published URLs, canonical/www behavior, high-traffic homepage title/H1, pricing,
authorization and the frozen extension ZIP are unchanged.

This copy is prepared for staging and the later coordinated launch, not an early
production claim. Netflix ad-plan acceptance and Store listing/privacy declarations
remain separate launch checks. See the [website-copy receipt](releases/netflix-website-copy-2026-10-17.md)
and [integrated launch runbook](releases/integrated-release-2026-10-17.md).

## Integrated release package refresh, October 18, 2026

The owner authorized preparing a production-channel review ZIP with the accepted
onboarding enabled, followed by deferred Store publication and a separately
authorized production launch after approval. `codex/integrated-release-candidate`
starts from staging `847e9d16`. The overlay mount, document-start keyboard guard
and background claim now use the same behavior in every channel. The existing
installation-local seen key and sender validation are preserved. No production
server, database policy or Store publication is changed by this preparation.

The integrated release plan remains the acceptance checklist; actual fresh-account
abuse acceptance, two-client provider checks and Store update permission handling
must not be inferred from passing unit tests. Exact source/artifact identities and
remaining gates belong to the release receipt and the
[coordinated launch runbook](releases/integrated-release-2026-10-17.md). Production
read-only October 18 preflight confirms hosting is already active from October 3,
with nine pending additive migrations, including `20261017130802` rate buckets;
the old hosting cutover must not be replayed.

The refreshed 0.1.3 Store review ZIP freezes runtime `9b99ba0e` from #444 and includes
website presence / welcome routing from #440 plus the already approved onboarding,
trial stability, provider and request optimizations. Subscription screens #441/#442
are Web-only. Both channel artifact identities and exact CI/deployment evidence
are in the runbook; the production ZIP's 2,438 tests and offline Chrome fixtures
pass. Both channel ZIPs were rebuilt after #444; the older October 18 archives
are superseded. Seven packaged offer states per channel and the existing
onboarding/return fixtures pass without real account or payment operations. Two requested test accounts were reset only in staging/Sandbox; the owner
will run the fresh-account anti-abuse flow later. Actual Store update, combined
provider acceptance and LIVE Stripe preflight remain open. Production is unchanged.

## Player input and camera-state candidate, October 17, 2026

The [four-finding repair plan](superpowers/plans/2026-10-17-netflix-input-media-fixes.md)
adds stable document-start routing for room hotkeys, releases held push-to-talk
when opening chat, preserves Enter activation on native player controls, and
restores reported camera state from the matching v2/v3 media grant after Worker
hibernation. It preserves YouTube/Crunchyroll paths, legacy rooms, open-mic choice,
onboarding priority, protocol shapes and request-cost optimizations.

This is a staging-only candidate. Exact tests, CI, Worker deployment and extension
artifact identity belong to its PR. Loaded-artifact and two-client acceptance
remain distinct from local integration/runtime tests; production and Store are
not part of this delivery.

## Trial offer preflight candidate, October 16, 2026

The approved follow-up checks account authority plus the signed browser and optional
installation markers before displaying a cardless trial CTA. A consumed marker
shows ordinary priced purchase; pending markers or failures show retry. The existing
atomic activation reservation remains authoritative. Preflight never starts a trial
or creates Stripe state. Current subscriptions and same-operation recovery take priority.

Pricing and checkout share a bounded preflight without periodic offer polling.
The October 17 stability follow-up above supersedes the original display-expiry
and neutral View plans entry behavior. Checkout retains a compact accessible
initial loader; the final atomic marker check remains authoritative.

See the [design](superpowers/specs/2026-10-16-trial-offer-preflight-design.md) and
[plan](superpowers/plans/2026-10-16-trial-offer-preflight.md). This is candidate
behavior, not production acceptance. Delivery is two ordered staging PRs: additive
DB first via the normal staging migration workflow, then runtime. No feature-ref
release, new secret, permission, price or entitlement change. The actual release
receipt and remaining real-account acceptance belong in the PR/controller report.

## Cardless trial abuse protection candidate, October 15, 2026

The approved candidate adds account + signed browser-cookie checks and an optional
extension installation-key proof. Web verifies the proof; PostgreSQL reserves
marker hashes atomically with a new trial activation. Verified creation consumes
them; unknown Stripe outcomes remain reserved. Existing trials and recovery retain
their original identity. Missing/old extensions use the cookie-only path.

New routes: POST `/api/billing/trial/context`; additive proof on trial start.
The extension permits external messages only from its exact channel website.
A marker rejection shows View plans; a short-lived account/browser-bound receipt
makes the website offer ordinary purchase with explicit price confirmation.
No price, automatic renewal, room or Worker entitlement change is introduced.
Consumed hashes expire after 365 days with daily bounded PostgreSQL cleanup.

Database `trial_abuse_enforced` is initially false for a compatible staged rollout;
when enabled it rejects new reservations from older unguarded servers. Existing
activation recovery remains valid. See the [design](superpowers/specs/2026-10-15-cardless-trial-abuse-design.md)
and [plan](superpowers/plans/2026-10-15-cardless-trial-abuse.md). This paragraph
records implemented candidate behavior, not deployment or production acceptance.

## Player onboarding staging candidate, October 14, 2026

The owner accepted the final six-step local practice tour and authorized its
selective staging delivery. `codex/onboarding-staging-oct14` starts from staging
`7140b9d4`, preserving PR419–421 request/camera work, PR422 drawer and hosting
notices, and PR423 room-end feedback. It imports only the teaching components,
claim/keyboard integration and icon exports. No Web, Worker, protocol, permissions,
billing, environment or dependency change is included.

A ready personal video plays for two seconds before the once-per-installation tour
pauses it. The existing drawer rehearses create/invite/chat/media/settings without
real room, invite, message, capture or preference writes. Let’s watch rolls the
existing logo across a 1.2-second wipe, with a short reduced-motion fade instead,
then resumes only the same foreground video if it was previously playing. Skip,
Escape and lifecycle interruptions retain their cleanup and ownership checks.

This is a staging candidate, not loaded-extension or production acceptance. The
[onboarding plan](superpowers/plans/2026-10-10-player-onboarding-local.md) records
behavior, local evidence, packaging and reset instructions. The exact PR, merged
SHA and immutable artifact receipt belong in the delivery report. At that October 14 checkpoint all three production guards were disabled.
The October 17 release preparation above enables them; deployment/publication
remain separate gates.

## Request-cost follow-up candidate, October 14, 2026

PR #419 delivered the first request-cost fixes to staging `de27cc98`.
The approved follow-up on `codex/vercel-request-followup` removes a duplicate
startup history validation, separates transient profile lookup errors from
invalid tokens, joins only equivalent in-flight account probes using a durable
session revision, and persists a backoff deadline for terminal room delivery.
This section describes candidate behavior, not deployment or browser acceptance.

No completed authorization cache or extended history lease is introduced. Cached
identity remains suitable for display during temporary errors; privileged actions
require fresh validation. Logout/account replacement fences late responses.
Terminal retries retain frozen usage and pending sources, respect Retry-After,
and never reopen a closed room or acknowledge unconfirmed persistence.

The [follow-up plan](superpowers/plans/2026-10-14-vercel-request-followup.md)
records tests and delivery gates. Source-specific failed-request reconciliation,
actual loaded-extension acceptance, measured production savings and the integrated
UI/onboarding/Netflix/trial release remain separate gates. No production or Store
publication, schema/env/price/permission change is included.

## Cardless trial staging delivery, October 11, 2026

[PR #410](https://github.com/AniDachi/anidachi-LP/pull/410) merged as
`2471411b7bede05a5564679988fee7725df93d17`. The Schedule-based 72-hour trial,
account authority, explicit renewal consent/setup/cancellation, recovery,
website states and verified funnel are deployed to staging with new starts off.
All five additive migrations applied. A before/after fingerprint comparison
preserved all 17 subscription rows, nine legacy trial rows, the empty manual-grant
set and existing paid-hosting/trial policy fields. Production is untouched.

Independent final review accepted runtime `4b6a8027`; Graphify was refreshed in
`32250893`. Staging Web is READY on the merge SHA; protected-site smoke and the
staging extension build/validation passed. The existing paid account Billing
page was inspected without payment actions. The local extension redesign folder
remains separate. Local proof includes fourteen real Stripe Sandbox Schedule
cases, 258 SQL assertions and four DB concurrency scenarios.

The authenticated staging analytics probe returned 503 while the scheduler was
disabled and its queue empty. The follow-up candidate identifies the environment
by the Vercel target plus exact Git branch, instead of the public SEO origin.
Its focused tests (12), full web suite (1095 passed, six existing skips),
TypeScript and changed-file lint passed. Hosted success remains unproven at this
source checkpoint. The exact follow-up delivery and probe receipt belong in its
PR description/controller report rather than a docs-only deployment loop.

New starts and analytics delivery remain disabled. Fresh OAuth/trial/setup,
actual AniDachi-project event delivery, loaded current/old extension behavior,
72-hour room expiry and owner acceptance remain open. See
[acceptance evidence](superpowers/plans/2026-10-11-cardless-trial-acceptance.md) and
[rollout/recovery runbook](releases/cardless-trial/staging-runbook.md). Production
requires separate authorization and an isolated billing promotion diff.

## Netflix staging candidate, October 8, 2026

The approved `codex/netflix-platform-staging` candidate adds Netflix movies and
series to canonical room sources, personal history, the extension adapter and
popup/site library. Tasks 1–4 are implemented and locally reviewed through
`fc7bb3e8`; final integration adds lifecycle coverage, staging target protection
and launch guidance. This checkpoint describes candidate source, not deployed
Netflix support. Earlier dated sections below retain their historical context.

Legacy all-provider history reads and capacity remain version 1 with only
Crunchyroll/YouTube. New consumers explicitly request `providerVersion=2` and
`capacityVersion=2`; an explicit Netflix provider filter opts into Netflix reads.
Netflix capacity is 200 titles, with no pricing or entitlement change. Recording
still requires the viewer's existing paid/trial access and history authority.

Local SQL, protocol, Web/Worker, extension and room-harness evidence is recorded
in [Netflix staging verification](netflix-staging-verification.md). The exact
delivered revisions, protected-site smoke and immutable final artifact receipt
will be recorded in the feature PR description and controller release report;
the verification document preserves the state at this source checkpoint without
requiring a docs-only deployment loop. Loaded-extension movie/series/history acceptance,
native episode replacement, two-client room sync and real ad-plan behavior remain
pending. The browser's current Free/empty staging account cannot prove recording.
No main promotion, production migration/deploy, Store publication or entitlement
change is authorized. See [adapter contracts and limitations](netflix-adapter-notes.md)
and the [approved plan](superpowers/plans/2026-10-08-netflix-staging.md).

## Release safeguards delivered to staging, October 2, 2026

[PR #397](https://github.com/AniDachi/anidachi-LP/pull/397) merged at 12:28:38 UTC
as `e5cf589a2863f303471266b5062404842f80d77c`. This delivery supersedes the
local/pending checkpoints below. Staging Web is READY on that exact source;
Worker delivery and direct health smoke passed. Required CI, extension build,
room/P2P checks and the protected-site smoke are green. The standing promotion
PR #376 remains open without auto-merge; main remains `a5a0134e`.

The frozen staging ZIP was downloaded from GitHub run `37006905630` and validated
locally: build ID `e5cf589a2863f303471266b5062404842f80d77c-staging-196`, staging
identity/endpoints and narrow permissions. It contains the explicit Got it
acknowledgement and the previously staged extension changes. Paid subscription
preservation, confirmed trial offers and explicit production delivery/version gates
are included in the source. No production/Stripe/Store action or activation was
performed in this delivery block.

Loaded-extension acknowledgement and the remaining real open-room/payment-loss
acceptance still belong to the owner. The production Store ZIP is a separate next
step after compatibility, production public-key and release-version verification.
See the [delivery receipt and exact artifact hash](releases/paid-hosting-trial/staging-release-2026-10-02.md).

## Stripe preparation and 3DS verification, October 2, 2026

The separately authorized Stripe block is complete: LIVE Plus $76.70/year and
Pro $143.90/year prices and a non-default yearly confirmation Portal are prepared.
The existing LIVE webhook now also subscribes to
`invoice.payment_action_required`; its other six events, URL, status and API
version are unchanged. A fresh before/after comparison preserved all 17 LIVE
subscription objects, including all five active subscriptions. The current
production handler skips the added event; the compatible handler still requires
the separately authorized Web deployment.

A new isolated Sandbox annual trial verified actual 3DS cancellation and success
in Stripe's hosted invoice UI. Real webhooks produced Free/no hosting before
payment and Plus/hosting/history access after payment of the same $76.70 invoice.
All ten relevant events were processed; four lease-contended deliveries were
successfully resent after QA cancellation without reviving access. The QA
subscription is canceled. This does not replace Checkout/OAuth UI, real open-room
payment-loss or LIVE invoice acceptance.

The owner explicitly excluded a separate conversion path for the old $8/month
Crunchyroll Fan subscription. Preserve it; no migration or automatic annual
conversion is planned. Production env, site/server deployment, main/Store release
and trial activation were not performed. See the
[LIVE catalog receipt](releases/paid-hosting-trial/live-annual-setup-2026-10-02.md)
and [3DS/webhook receipt](releases/paid-hosting-trial/stripe-3ds-readiness-2026-10-02.md).

## October 2 release candidate and Sandbox lifecycle verification

The owner authorized delivery of the remaining local release safeguards and
welcome acknowledgement to staging. That candidate was reviewed from
`codex/production-release-guards` against staging `3998250d` and delivered as
`e5cf589a` in PR #397; see the delivery receipt above. Production/main remains
`a5a0134e`.

Real AniDachi Sandbox webhooks verified failed first trial payment, automatic
recovery, exhausted retries, and failed/recovered ordinary monthly renewal against
staging. All five disposable QA subscriptions were stopped. The historical clock
and database-time limits and room runtime evidence are recorded in
[the billing verification receipt](releases/paid-hosting-trial/billing-recovery-2026-10-02.md).
The later 3DS result is above; real open-room UI acceptance remains separate.

Owner decision: keep the current public website/production serving existing
clients during Store review; do not implement the abandoned pre-Store public-copy
rewrite. Prepare the production Store ZIP from an accepted frozen source without
triggering main/deployment, then perform the separately authorized launch after
approval/publication. Existing subscriptions retain their identifiers, price,
interval, renewal and cancellation settings. The revised [release order](releases/paid-hosting-trial/production-preparation-2026-10-02.md#ordered-production-delivery)
supersedes the earlier bridge-first ordering below.

## Production release safeguards prepared locally, October 2, 2026

The local `codex/production-release-guards` work continues from welcome commit
`89eb1deb`. The owner requires existing purchased subscriptions to retain their
price, plan, interval and renewal/cancellation settings. No production, LIVE
Stripe, main promotion, Store publication or activation is part of this block.

Pricing retains static prices and usable buttons, with a neutral plan choice
until the server confirms trial availability. Existing subscribers reach
management. Production Worker delivery is changed locally to an explicit manual
dispatch acknowledging the exact commit after schema/compatible Web verification;
staging remains automatic. Production package builders require an explicit Store
version instead of falling back to `0.1.0`.

At this local checkpoint these controls are not deployed. LIVE
setup/reconciliation, matching push key, Store/privacy preparation and the exact
production ZIP remain open. The owner has since rejected a separate pre-Store
public-content rewrite; follow the release order at the top of this document. Old Worker rollback is not automatically safe
even before T because ordinary terminal intents already require compatible
recovery. See the [preservation and delivery procedure](releases/paid-hosting-trial/production-preparation-2026-10-02.md)
and [local implementation plan](superpowers/plans/2026-10-02-production-release-guards.md).

## Welcome acknowledgement follow-up, October 2, 2026

The local follow-up to staging PR #396 keeps the Watch welcome visible until
Got it is clicked. Popup reopening, Watch/People/Inbox navigation, scrolling and
Settings do not acknowledge it. A separate installation-local acknowledgement
key replaces the automatic seen flag; existing installations see the notice again
because the old flag cannot distinguish viewing from clicking Got it. Recording
preferences and paid/trial eligibility are unchanged. Read failures still show the
informational notice; a failed acknowledgement save does not block the popup and
allows it to reappear on the next opening. This follow-up is local pending staging
and owner acceptance on the rebuilt unpacked artifact.

## Extension welcome and history preference prepared locally, October 1, 2026

The local `codex/extension-welcome-history` candidate starts from staging
`73df5668`. Watch initially had a compact introduction shown once per installation.
The October 2 follow-up above supersedes this automatic seen behavior.
It explains hosting with Plus/Pro, free joining, and saved account history;
Settings opens the existing settings panel and Got it only dismisses the notice.
A restored scroll position cannot mark an offscreen welcome as seen.

Missing account/browser history preferences default to enabled. Existing explicit
off choices remain off, unreadable data stays off, and actual recording retains
signed-in ownership, paid/trial access, lease/session checks and YouTube's separate
opt-in. Settings can stop recording without deleting saved history. No server,
protocol, permissions, billing, staging/main or Store changes are part of this
local task. The subsequent local Settings polish uses one dedicated panel and
shared switches for recording, YouTube history and invitation notifications.
It keeps arrivals unread while Inbox is hidden, preserves content scroll when
Settings closes or the popup reopens, and removes the welcome heading's dot.
The updated unpacked staging folder is for owner review; real browser/user
acceptance remains outstanding.
The local Watch history follow-up separates YouTube and Crunchyroll browsing:
20 titles per platform initially, then 20 more through a button inside that
platform's expanded list. Server search/date filters cover the entire saved
history before pagination; provider counts are full filtered totals. Loaded depth
is retained independently per provider/query, account and generation, including
popup reopening and retry after partial-cache failures. A shared authority failure
hides both streams and pending rows until validated network recovery; canceled
loads cannot block a later Load more action. Recording, quotas and server contracts
are unchanged. Regression checks and a local component preview cover pagination
and finding an unloaded title; the owner still needs to Reload the unpacked
staging extension and accept the behavior against their actual history.

The local Crunchyroll composer follow-up keeps native player controls hidden while
opening, typing and closing/sending a message. After Send/Enter/Escape, the input
and hit shield disappear but the visual guard stays until the next player gesture.
Focus/hover generated by removing the input and AniDachi reaction/PTT shortcuts do
not release it; the first real player click/key remains untouched. The early
keyboard guard consumes the release of a submitted Enter, avoids IME/repeat
submission and cleans up its listeners/timer. No playback, room/P2P, Worker or
permission contract changes are included. Extension typecheck and all 2,144 tests
pass. The owner subsequently confirmed the Crunchyroll behavior works as intended;
normal/fullscreen coverage was not separately enumerated in that confirmation.
See [composer interaction notes](crunchyroll-adapter-notes.md#message-composer-interaction-local-candidate-october-1-2026).

The subsequent local YouTube follow-up applies the same composer guard to native
controls, progress, gradients, tooltips and the central control animation. These
selectors live in the YouTube provider folder and are included by the content
entrypoint. Video, captions, buffering/errors and ad UI remain outside the rule;
controls are not suppressed in `ad-showing` mode. Layout measurement follows the
composer marker so hidden chrome does not leave a stale reserved area. Typecheck
and all 2,150 extension tests pass. Current YouTube DOM was inspected read-only;
owner acceptance in normal, theater and fullscreen mode is still pending on the
updated local unpacked staging artifact. See [YouTube composer notes](youtube-adapter-notes.md#message-composer-interaction-local-candidate-october-1-2026).

The local composer-dismiss follow-up adds a visible Close button and closes an
empty/whitespace-only input on Enter without sending. Close and the existing
Alt+C toggle discard a draft in normal/fullscreen modes, keeping the native-player
quiet guard. Enter on a focused composer button activates that button, preventing
accidental draft submission from Close. Escape outside fullscreen closes without
sending and its key release is consumed even after the input unmounts. IME
confirmation and repeated keys retain their protections. Chrome owns fullscreen
Escape; overriding it requires Keyboard Lock permission, which this task does not
request. Use Close/Alt+C (or empty Enter) to stay fullscreen. No permissions,
server/room protocol or player-fullscreen ownership changes are included. Focused
regression tests cover the real overlay in closed Shadow DOM; loaded-provider
acceptance still belongs to the owner after Reload. See the
[Chrome permission boundary](https://developer.chrome.com/blog/keyboard-lock-pointer-lock-permission).

Before publication, deploy matching privacy text and align Store disclosures.
See [release-channel behavior](extension-release-channels.md#local-default-on-history-candidate-october-1-2026).

## Guest checkout continuation prepared locally, October 1, 2026

The local `codex/site-next-pass` candidate continues a guest's selected Plus/Pro
monthly/yearly trial after Google/Discord sign-in. The new noindex `/checkout`
page checks the current account and price, requires explicit paid confirmation
when a trial is unavailable, and routes existing subscriptions to management.
Validated checkout choices survive provider cancellation and recoverable OAuth
errors. The existing server payment and auth contracts are preserved.

Focused tests, website typecheck, scoped lint and the full website suite
(963 passing, 6 existing skips) pass; the contextual signed-out login screen was
checked locally. Real OAuth → Stripe Sandbox acceptance remains for the owner
on a later authorized staging delivery. No staging/main, secrets, Stripe or
schema changes were made. See [scope, evidence and acceptance](releases/checkout-sign-in-continuation-2026-10-01.md).

## Room runtime test and graph integrity delivered to staging, October 1, 2026

[PR #393](https://github.com/AniDachi/anidachi-LP/pull/393) merged into staging
at 09:42:18 UTC as `b42ae31b`. This supersedes the local checkpoint below.
Vercel `dpl_3CDAmMbiRgjyCR4HWZa7jr118HAv` was verified READY on
**https://staging.anidachi.app** for that exact commit. The automatic Worker
deployment succeeded as version `1f93f027-ebc1-4566-9f1f-07296a99b5f8`;
the merge changed tests/tooling/docs, not production room implementation.

Rooms and P2P checks, post-deploy site smoke and direct staging Worker smoke
passed. The refreshed graph covers 231 code sources and 39 full documents,
with no dangling endpoints or lost records from untouched sources. A no-op
refresh preserves all three graph artifacts byte-for-byte.

Main stays at `a5a0134e`; promotion PR #376 has no auto-merge. Stripe, extension
artifacts, database schema and environment configuration are unchanged. See
[the staging delivery evidence](releases/room-tests-and-graph-integrity-2026-10-01.md#staging-delivery).

## Room runtime test and graph integrity corrected locally, October 1, 2026

On `codex/room-terminal-recovery`, the intermittent terminal-cleanup test is
corrected without changing room production code. The overdue alarm could execute
automatically before the manual test helper, so the helper did not await that
cleanup. Both retry sites now reserve delivery for the helper and assert it ran;
strict 410, durable closure, wake recovery and single Web acknowledgement remain.
The corrected case passed 50 repetitions; API runtime 96/96, units 252/252 and
typecheck passed.

The Graphify integrity exception is resolved locally with a source-scoped raw
merge, complete-document Codex semantic extraction and checked source hashes.
Historical filename concepts and parallel relationships survive; stale inputs
fail before publication. Fifteen Python regressions, two disposable integration
tests and independent review cover the updater. The report uses a documented
analysis projection, not a fresh global clustering or media-corpus audit.

This is local work from staging `969a7f44`, not a deployment. Worker runtime,
main/production, site design, Stripe and environment settings are unchanged.
See [diagnosis, evidence and verification scope](releases/room-tests-and-graph-integrity-2026-10-01.md)
and [the safe Graphify update workflow](graphify-safe-updates.md).

## Website copy consistency delivered to staging, October 1, 2026

[PR #391](https://github.com/AniDachi/anidachi-LP/pull/391) delivered the website
copy audit corrections at 08:04:23 UTC as `92a409aa` (implementation `2e90cf5c`).
Vercel `dpl_2CfJHuvV4wAHXPsJgJtY4CqK6HJj` is READY and serves
**https://staging.anidachi.app**. Post-deploy smoke, CI, P2P and representative
browser copy checks passed. E2E Rooms passed on its second attempt; the first
repeated the known terminal-cleanup 409/410 failure without changes to Worker
or its tests. That instability is recorded, not fixed by this site patch.

Main remains `a5a0134e`; promotion PR #376 has no auto-merge. Worker, extension,
Stripe configuration, DB schema and environment settings are unchanged. Graphify
is unchanged under the existing integrity exception. See the
[delivery evidence and verification limits](releases/website-copy-consistency-2026-10-01.md#staging-delivery--october-1-2026).
The local preparation checkpoint below is superseded by this staging delivery.

## Website copy consistency completed locally, October 1, 2026

The owner approved fixing outdated Free-hosting/30-minute promises, current async
claims, missing annual/trial terms and misleading first-use instructions across
the website. Work is based on staging `34c4af98`; shared marketing copy,
account/install instructions, articles, comparisons, FAQ/HowTo and metadata now
follow the activated paid-hosting model. Web typecheck, 942 passing tests
(6 existing skips), production build, the targeted scan of all 353 generated
HTML files and independent review passed. Representative local browser checks
include desktop and mobile rendering. Public URLs, runtime access rules and
legacy compatibility code are preserved. Graphify is unchanged under its merge
integrity exception. This is not a staging or production delivery. See the
[scope, progress and verification](releases/website-copy-consistency-2026-10-01.md).

## Watch Library filter fix delivered to staging, October 1, 2026

[PR #389](https://github.com/AniDachi/anidachi-LP/pull/389) merged at 03:10:39 UTC
as `c8f2be59` (implementation `249616d8`). Vercel deployment
`dpl_4CbwWAFV4S8jugnRKvArxPpbkEWQ` is READY on **https://staging.anidachi.app**.
The post-deploy [smoke](https://github.com/AniDachi/anidachi-LP/actions/runs/36809500751)
passed after READY. Authenticated browser checks found all expected Crunchyroll
results and a paginated YouTube list without errors.

Crunchyroll previously drained four pages of the mixed-platform library in about
9.4 seconds. It now uses one personal browse request: 2.336 seconds on the first
selection, 2.438 seconds after switching back from YouTube (2.236 seconds).
Capacity was read once, not again for each platform. These are individual
Resource Timing measurements, not p95 or full navigation timings. Owner/manual
acceptance and the remaining account-page latency are still open.

The optional provider query is backward compatible; owner/generation/access
checks and dirty-editor guards remain. Web tests (942 passed, 6 existing skips),
protocol tests (204), affected extension tests (153), all consumer typechecks,
web lint, independent review and PR CI passed. Graphify remains unchanged under
the documented integrity exception.

Vercel staging is in `sfo1`; its database is in `ap-southeast-1`. Production's
database is in `us-west-1`, so a staging-specific region strategy and comparison
are needed before changing placement. Regions, main/production, SQL and Stripe
configuration are unchanged. See the [findings, rollout evidence and remaining work](superpowers/plans/2026-10-01-account-loading-performance.md).

## Account loading optimization delivered to staging, October 1, 2026

[PR #387](https://github.com/AniDachi/anidachi-LP/pull/387) delivered the account
loading changes at 02:16:10 UTC as `d395642d` (implementation `30d2d292`). Vercel
`dpl_EeugDHPoJVzSas3HEZkcbYcPvKEj` is READY and serves **https://staging.anidachi.app**.
The post-deploy [staging smoke](https://github.com/AniDachi/anidachi-LP/actions/runs/36805237951)
passed; direct checks also confirm the password gate, noindex and empty sitemap.
Staging push CI and Rooms/P2P E2E passed. A separate main-promotion CI attempt
failed one unchanged Worker cleanup test (409 instead of 410); the plan records
this inconsistency rather than claiming every run passed.

Friends/groups and notifications render independently, explicit navigation starts
reads alongside the route, direct-document snapshots preserve billing authority,
subscription focus refresh keeps valid display data, session refresh is shared
while in flight, and history reads retain fresh authority fences. Web typecheck,
896 passing tests (6 existing skips), production build and independent review
passed before delivery. Graphify refresh was rejected by its integrity check;
tracked artifacts remain unchanged under the documented exception.

Authenticated latency comparison and owner acceptance are still pending. Main
remains `a5a0134e`, promotion PR #376 has no auto-merge, and Worker, extension,
Stripe configuration and database schema are unchanged by this patch. See the
[implementation, delivery evidence and remaining checks](superpowers/plans/2026-10-01-account-loading-performance.md).

## Website and annual billing delivered to staging, September 30, 2026

[PR #383](https://github.com/AniDachi/anidachi-LP/pull/383) delivered the approved
homepage/pricing design, signup counter and annual billing as `d64f6e8a` at
12:44:57 UTC. Vercel deployment `dpl_5HfezoKU9Mb2Y79TP2Qq72cLqxnZ` is READY on
**https://staging.anidachi.app**. Annual Sandbox prices and the dedicated yearly
conversion Portal are configured for Vercel Preview / exact branch `staging`.
CI, room/P2P checks, deployed staging smoke, Worker smoke and desktop/mobile UI
inspection passed. A date-dependent room-test fixture was corrected; Worker
runtime source, extension and database schema did not change in this release.

The owner still performs annual Checkout, trial, proration and payment-failure
acceptance. Main remains `a5a0134e`; promotion PR #376 is manual. LIVE Stripe and
Chrome Store release are not part of this delivery. See the
[deployment evidence, remaining checks and rollback](releases/website-annual-staging-2026-09-30.md).
The September 30 local-only statements below are earlier checkpoints superseded
by this delivery; their detailed test history is retained.

## Local homepage comparison, September 30, 2026

“How AniDachi compares” now uses a flat desktop table and a compact competitor
selector on phones, with shorter copy and linked primary product information.
Local checks pass; owner visual acceptance remains open. This is not deployed.
See the [comparison scope and evidence](releases/website-comparison-2026-09-30.md).

## Annual billing acceptance environment, September 30, 2026

The owner chose staging with AniDachi Sandbox for annual billing configuration
and manual payment acceptance. Restoring local billing credentials is no longer
a prerequisite for this work. After staging acceptance, prepare the separate
LIVE Stripe annual prices/Portal configuration and promote the tested release to
main. Localhost remains the website development preview. This checkpoint records
the sequence; staging and production configuration/delivery have not changed.
See the [annual checklist](releases/paid-hosting-trial/annual-billing-2026-09-30.md).

## Local public pricing correction, September 30, 2026

The owner requires plan cards and prices to be regular site content. Homepage and
`/pricing` now render the published monthly/yearly USD catalog directly, with
Yearly selected by default and no Stripe call during page rendering. Private offer
prefetch may adjust account actions but cannot replace the amounts, hide the
period selector, disable browsing, or show a page-load error. An explicit checkout
attempt reuses or awaits fresh account verification; price mismatch, changed
eligibility and account changes cannot silently start a different purchase.
The public Plus/Pro buttons also show the three-day trial immediately, with card,
one-trial and renewal terms. If an unknown account proves ineligible after that
click, paid Checkout waits for a new explicit choice after the terms update.
This supersedes the earlier server-fetched public-price approach below. Real
Checkout acceptance remains open and will take place on staging as agreed above. See the
[annual checklist and pricing correction](releases/paid-hosting-trial/annual-billing-2026-09-30.md).

## Local annual billing checkpoint, September 30, 2026

Annual Plus/Pro checkout and explicit monthly-to-yearly conversion are implemented
locally. The owner chose $76.70/$143.90 yearly, Yearly selected by default, and
immediate conversion of a paid monthly subscription with Stripe proration and
customer confirmation. Trial period changes preserve the original 72-hour end.
AniDachi Sandbox annual prices and a separate conversion portal configuration
exist; their public IDs are connected only to the local worktree. Local billing
still returns 503, so authenticated Checkout/webhook and visual acceptance are
**not complete**. No staging/main/production/Store delivery occurred. See the
[annual implementation and acceptance checklist](releases/paid-hosting-trial/annual-billing-2026-09-30.md).

## Local website counter checkpoint, September 30, 2026

The owner chose a historical signup baseline of 1,409 (555 production accounts
plus 854 waitlist records, without deduplication). The local homepage counter
adds only accounts created after the fixed measurement timestamp. It reads an
aggregate from its own environment and exposes no account rows. CRM waitlist
statistics remain separate. See the [definition and delivery boundary](public-community-count.md).
This website change has not been deployed to staging or production.

## Latest checkpoint: staging model activated, 2026-09-29 15:48 UTC

The owner explicitly authorized the staged transition rehearsal after the DO
optimization delivery and a manual baseline room test. Staging activation committed
at **15:48:48.800820 UTC**, revision 2, trials/scheduler ON. One still-open Free
room was durably fenced in 1.472s and finalized in 3.702s; all targets completed.
The Plus room remained live; account plan counts and subscription fingerprints
were preserved. One other Free room ended before T and is excluded from this
cutover result. The owner confirmed the old-client cutover, Free-create denial,
Free-join to Plus, successful Plus trial enrollment and trial-host room creation.
Stripe/Supabase agree on the 72-hour Plus trial. The owner subsequently confirmed
the new staging ZIP: Free plan prompt, correct trial plan/creation, guest join and
synchronization. Full billing lifecycle/P11/history/recovery acceptance remains
open; these results do not cover every media/quota scenario. See the
[staging rehearsal receipt](releases/paid-hosting-trial/staging-rehearsal-2026-09-29.md).
The dormant/OFF states below are earlier dated checkpoints, superseded for staging
by this rehearsal. Main/production and Store were not changed in this operation.

Last updated: 2026-09-29.

Latest owner decision: complete Durable Object write optimization, deliver it
to staging and obtain the owner's manual acceptance **before resuming the trial
transition/activation**. The [optimization design and checkpoint](superpowers/specs/2026-09-29-durable-object-write-optimization-design.md)
preserve the completed trial work, dated Cloudflare baseline, compatibility,
validation and rollback gates. Optimization is implemented in `5bed2e55`: real
steady HOST_STATE profiles reduce SQLite rows by 75–80%, with unchanged policy
and alarm writes removed. API check, 252 unit tests, 96 Workers runtime tests,
203 protocol tests and 39 room harness scenarios pass. See the [implementation
evidence and staging acceptance](releases/durable-object-write-optimization-2026-09-29.md)
and [execution plan](superpowers/plans/2026-09-29-durable-object-write-optimization.md).
PR #381 delivered the optimization to staging at `1d50432c` on September 29,
02:45 UTC. Deploy API succeeded; Worker `f7942d07-cb7a-473e-9484-c26768ea04c2`
receives 100% of staging traffic and Worker smoke passed. Read-only Supabase
still has T NULL, revision 1, trials/scheduler OFF and zero operation/target/trial
rows. The receipt records exact deployment evidence and the rollback version.
Owner manual acceptance remains open. Staging acceptance does not close the
remaining Sandbox/P11/old-client trial matrix or authorize main/Store/T.

The earlier pricing PR #380 merged into staging as `1f4ad13f`
(September 28, 22:43:41 UTC). Promotion PR #376 remains open without
auto-merge. The earlier local pricing evidence below stays distinct from this
merge and from owner checkout acceptance. Runtime/policy values in the delivery
receipt are dated observations and must be rechecked before the next deployment.

Pricing loading correction, prepared from staging `9a8e4824`: homepage and
/pricing receive public Stripe amounts in server HTML; private eligibility
refreshes keep those amounts visible. Purchase sends one browser POST, which
rechecks the displayed price and trial on the server before checkout writes.
Timer refresh no longer discards a pending checkout redirect; account changes
still retire it. Web check, 818 tests (six existing skips) and production build
passed locally. This checkpoint does not establish deployed performance or owner
checkout acceptance; see the [fix evidence](releases/paid-hosting-trial/pricing-loading-fix-2026-09-29.md).

Previous website billing checkpoint: `e0f8a21e` adds Stripe renewal restoration and
fixes first-click resubscription after an ended subscription. Web typecheck,
807 tests plus six prior skips and changed-file lint pass. The old staging ZIP
from `cb7f7a86` is built and validated for the owner's old-client transition test.
See [minimum website and owner test sequence](releases/paid-hosting-trial/minimum-website-2026-09-29.md).
Dormant staging delivery is complete through schema PR #375, Web PR #377 and
runtime PR #378, merge 50a054b3. All 69 migrations are applied. Runtime delivery
verification recorded READY Vercel deployment dpl_HPZFYmKPbFZKDHdGdg95V46dCKTk
with the staging alias and Worker version 78e5de69-f2dc-42f6-b5d7-e44cc4b24f82. CI, signaling/P2P harnesses,
extension build, deployments and staging/Worker smoke passed. AniDachi Sandbox
webhook and the separate staging drain secret are configured; authenticated Web
admission passed using the existing credential inside Vercel, without exporting
or rotating it. Hosting/trials and the cutover scheduler remain OFF, with no
activation/outbox/trial rows. See the [current staging delivery receipt](releases/paid-hosting-trial/staging-delivery-2026-09-29.md).
Owner acceptance, P11, activation and production promotion remain open.

This is the short operational source of truth for the current Anidachi setup.
Historical plans in `docs/superpowers/plans/` are useful context, but they can
contain old paths, old domains, or old decisions. When release channels,
endpoints, branch protection, or store workflow changes, update this document in
the same PR.

## Paid hosting and three-day trial planning, 2026-09-27

The [consolidated Russian transition document](releases/paid-hosting-trial/transition-master-plan-ru.md)
brings together the agreed rules, existing-user scenarios, local evidence, open
acceptance gates and release/recovery sequence as of source `86896f33`.
The September 28 minimal-website checkpoint below supersedes its original
website-pending snapshot; it starts from `9d0ba788`.

The owner requested a staged transition to paid-only room hosting: Free users
can join Plus/Pro hosts but cannot create rooms or record personal history.
The September 28 clarification gives every Free account with an unused trial
the same three-day Plus/Pro card trial, regardless of registration date. It
supersedes the original new-account-only rule; active paid subscriptions and
consumed trials remain unchanged. In a
September 27 clarification, the owner chose immediate closure of existing Free
rooms at cutover T, without a warning or five-minute transition grace. T is
coordinated with verified publication of the new Chrome Store version; it does
not wait for every installation to update.

The owner also confirmed one trial per account across Plus/Pro, cancellation
with access until the original trial end, and no trial restart on plan changes.
The first payment may remain pending for at most two hours from trial end;
confirmed payment failure ends that wait early. Canceled renewal has no such
waiting period. Buying a plan does not change an old Free room's T deadline;
a new paid room follows the existing active-session rules. Ordinary loss of paid
or trial rights still has its separate five-minute room closure grace.

The [design](superpowers/specs/2026-09-27-paid-hosting-and-trial-design.md)
and [transition plan](superpowers/plans/2026-09-27-paid-hosting-and-trial-transition.md)
record the confirmed rules separately from unimplemented technical work and define
staging acceptance, old-client compatibility, deferred Chrome Store publication,
server activation and recovery. The owner authorized implementation. A local
additive foundation now provides dormant hosting policy, immutable per-account
trial identity, bounded first-payment access and optional hosting metadata in
the existing account resolver. Local checkout preparation now uses a durable
reservation, card-required trial parameters and reconciliation of uncertain
Stripe outcomes. Fenced trial webhook ingestion, server-side trial plan changes
and transactional room gates are also locally implemented. Task 5 now adds a
local dormant activation/outbox, bounded Web delivery with private SQL recovery,
fresh old-token admission and a Worker terminal intent independent of media
policy. Fence, Web finalization and local cleanup survive retries separately.
Local proof: SQL 394 assertions plus 12 real concurrency assertions, API 244,
Worker runtime 86, web 741 with six existing skips, protocol 202, all six typecheck
tasks, room harness 39/39 and current-source WebRTC harness 26/26.
An unproven legacy terminal tombstone stays closed with an explicit unresolved
cutover error; safe recovery or target exclusion is an acceptance gate.
Task 5 local checkpoint is `488f2d64`. On September 28, the extension part of
Task 6 adds the ordinary create-button plan offer after an authoritative hosting
denial. The account-bound read offers a trial only for verified eligibility;
close/Escape do not start checkout or create a room, and returning from checkout
refreshes display access without automatically creating a room. That initial
checkpoint's age-based paid-only copy is superseded by the unified rule below;
unavailable authority never promises a trial. Account changes retire the offer
and its pending response. Extension
typecheck, all 2058 tests, narrow staging build/validation and local Chromium
component checks passed. This is not loaded-artifact/staging acceptance.
The subsequent September 28 Block B locally retires post-T Free quota reads,
live/reset counters and renewed-time messages. The quota endpoint returns 403
without reading usage; successful legacy/paid v1 payloads remain unchanged.
One owner/session-bound hosting display hook serves the offer and quota UI;
unknown authority promises neither minutes nor trial, and superseded responses
cannot revive old state. Pre-T quota accounting remains, including the shared
1800-second policy. Source tests cover stale room payloads beyond 30 minutes and
UTC renewal; a loaded narrow staging artifact is checked with synthetic authority
in isolated Chromium. This is not deployed staging or old Store-client acceptance.
The first local Block C checkpoint then fixes delayed create failures crossing a
same-owner login and terminal room explanations being erased by auth refresh.
Prepared-session cleanup, Web Lock release and explicit retry are verified.
Component tests restore/reconnect a Free guest through paid-room admission across
31 minutes and UTC, and prove personal capture stops on lost/expired access
without backfilling after renewal. Extension 2091 tests and web history UI 37 pass;
the latter needed only a missing Happy DOM self fixture. Web/extension checks,
narrow build/validate and synthetic loaded-artifact browser checks pass.
The next local C checkpoint makes overlay and popup plan badges consume the
same owner/login-bound server entitlements as the offer, removing stale cached
login-plan claims on pending/error. The recording invitation uses that display
plan without changing capture authority or consent. Free history read/Resume
and the existing Manage history path are verified locally; fallback copy now
restricts recording rather than all saved history. Extension 2098/137, typecheck,
narrow build/validate and compiled-artifact synthetic browser checks pass.
These checks verify effective-plan display, not the Stripe lifecycle itself.
The local room-end checkpoint now carries an additive cutover explanation while
retaining the existing terminal reason for legacy parsers. The Worker derives it
from durable closure metadata; earlier closures retain their original cause.
The overlay distinguishes Free cutover from ordinary room-authority expiry,
without calling an authority outage a failed payment. An accepted closingAt
snapshot surfaces the original deadline once; repeated snapshots do not reopen
the panel or restart the deadline. Terminal cleanup and close-only 4004 remain
final, with no automatic checkout/create/reconnect. Root check/test pass
(protocol203/API248/extension2104), final schema-checked Overlay92, Worker runtime86,
room39 and WebRTC26 pass. Narrow build/validate and synthetic loaded-artifact
checks at1100/390 pass; actual staging and published Store compatibility remain open.
The remaining full entrypoint/subscription matrix, real checkout/server/restart
and Store-client acceptance stay open in C/F;
the extension as a whole is not declared complete.
At that extension checkpoint, web pricing, billing, success and marketing copy
were still pending. The minimal website implementation is recorded below; staging
acceptance, published old-Store-client cleanup and actual distributed cutover
latency. Web admission must be deployed and verified
before the Worker; see the [cutover operations notes](releases/paid-hosting-trial/cutover-operations.md).
Deployed Free hosting and ordinary checkout are unchanged.
Annual billing, people counters, history-consent removal and new platforms are
outside this transition. Runtime, Stripe LIVE, Store artifact and deployment
acceptance remain future work; historical prelaunch reset permissions do not apply.
Task 1 is locally verified, including populated-data preservation and concurrent
runtime-role trial inserts. Task 2 has local checkout/SQL concurrency evidence and
an uncompleted TEST Checkout parameter check. The correct AniDachi sandbox also
verified trial end, successful/declined first payments, Portal cancellation and
plan changes preserving the original trial end. These Stripe checks do not prove
the undeployed application flow. Local SQL room admission now uses T for frozen
Free rooms; 22 room assertions and 312 prior SQL assertions passed, including the
unchanged separate paid-access-loss grace. Full migration replay preserved
existing users, rooms and memberships in a disposable rollback transaction.
No migration or runtime was deployed by this work.
The plan contains a
progress log and requires checking actual source/runtime before each work block;
code, local tests, staging acceptance and production evidence remain distinct.

September 28 unified-trial correction: additive migration
`20260928083738_unified_free_trial_eligibility.sql` removes the registration-date
predicate from the shared server resolver. Dormant/future/disabled trial policy,
used-trial ledger, paid/manual rights and history fences are unchanged. Old and
new Free checkout reservations offer the same unused trial. Existing checkout
reconciliation retires outdated open nontrial sessions before offering a trial;
completion wins over replacement, and uncertain expiration stays blocked.
The extension no longer denies a trial by account age; legacy `existing_account`
metadata remains readable but only suggests checking current availability.

Local checks: root check/test six tasks passed; web 748 + six existing skips,
extension 2105/137, focused checkout 17, new SQL eligibility matrix 27. Full
additive replay preserves populated users/subscriptions/history/fences and keeps
policy dormant. Narrow staging artifact build/validation and isolated loaded
Chromium offer/badge/auth-fence checks passed with synthetic HTTP.
That checkpoint's expanded SQL run had one failing browse-history assertion.
The following local checkpoint traced it to a stale fixture: accepted durable
membership did not establish active occupancy after the September 14 Return
change. Adding the missing active assignment preserves the original assertion;
nine regressions also protect departed-recipient re-invites and prevent
retroactive history attribution. **1360/1360 SQL assertions in 34 files now pass**.
No database/product runtime change was needed. Extension typecheck, 450 targeted
extension tests and 43 related web endpoint tests pass; four new bridge cases
cover retired history-room recreation for Free/Plus and transient outages.
The [local extension acceptance map](releases/paid-hosting-trial/extension-local-acceptance.md)
records entrypoints, authority and state coverage separately from real-server,
browser-restart and published-Store gaps. Website changes now require the owner's
agreement on the concrete scope; local extension work does not authorize them.
No remote migration, activation, push, deployment or Store publication occurred.
Remaining C acceptance, website D, whole-branch review E and staging/Store F
remain open; this correction does not complete the migration.

The subsequent local browser-restart check used source `6c6d9e9f` and the same
unchanged artifact in four distinct Chromium processes with one persisted test
profile. Pre-T room/quota state, post-T old-room denial and explicit offer,
saved-history Resume, 65 seconds of Free playback without recording, paid-room
guest re-admission and an authority-outage restart passed against local HTTP/WS
fixtures. No post-T quota reads or history uploads occurred. This closes the
local process-restart check, not an installed Store upgrade, actual billing,
real server/two-profile staging or every browser session-restore policy. See
the [restart evidence](releases/paid-hosting-trial/extension-local-acceptance.md#full-browser-process-restart-2026-09-28).
Runtime/website code and external environments are unchanged; no push or staging
change is authorized by this checkpoint.

### Minimal trial website, local checkpoint, 2026-09-28

The owner approved minimal pricing/checkout-return/account-billing adaptation,
using the reference's card hierarchy with existing AniDachi styling, before
further visual polish. From base `9d0ba788`, pricing now reads mode-aware Stripe
monthly prices and server-owned offer eligibility. The shared homepage pricing
block and /pricing distinguish sign-in, trial, ordinary purchase and existing
subscription management. Pre-T hosting copy is retained only with known policy;
unknown authority disables checkout without promising eligibility or minutes.
The touched pricing FAQ and structured FAQ match this minimal flow.

Billing exposes the original trial end, bounded first-payment processing,
payment failure, cancellation and quote/confirm Plus↔Pro change. Recovery opens
only an owned, open Stripe hosted invoice after customer/subscription/mode/URL
validation. Success identifies the exact checkout subscription, independently
of other account grants. UI displays expire at known server deadlines and are
reread within at most 60 seconds; the client never grants access on a timer.
Owner fences and fresh checkout-offer checks retire stale account responses.

Local web typecheck and 775 tests pass, with six existing skips. One scoped
review found stale deadline displays and an aggregate-plan trial label; both
were corrected with failing-then-passing regressions. Pricing was visually
inspected at 1440/390 with synthetic local offer responses. Ordinary localhost
/api/billing/offer returns 503, so real local Checkout and authenticated
billing/browser acceptance are not claimed. Test interception was removed.
No new env variables, schema changes, extension rebuild, remote writes or deploy.
Broader account/help, marketing/SEO, Store copy, real payment-to-extension flow,
whole-branch review and staging acceptance remain open. See
[website evidence](releases/paid-hosting-trial/implementation-evidence.md#minimal-trial-website-local-checkpoint-2026-09-28).

Local integration follow-up: the 503 was traced to absent runtime configuration,
not a localhost restriction: no Stripe secret, Plus/Pro price IDs or Supabase
URL/service key were loaded. Correct sandbox prices were reverified read-only.
A separate local PostgreSQL/PostgREST instance now has all 69 current migrations;
real service-role HTTP reads pass, anonymous policy access is denied, and the
commercial policy remains dormant. Local credentials and transport are ignored
development artifacts. At that initial checkpoint, the Stripe TEST key and local
webhook secret were unset; the offer returned 503 and Checkout remained unverified.
Temporary source diagnostics were removed. No remote environment changed. See
the [local setup evidence](releases/paid-hosting-trial/implementation-evidence.md#local-billing-environment-diagnosis-and-preparation-2026-09-28).

### Staging preparation, 2026-09-29

The owner chose staging for manual acceptance and authorized preparation/checks
before sending. Manual login/Checkout/subscription/room acceptance stays with
the owner. Further local OAuth/listener setup is no longer the next step.
No push, PR, remote migration/config write, deploy or activation has occurred.

The [staging preflight receipt](releases/paid-hosting-trial/staging-preflight-2026-09-29.md)
supersedes earlier delivery-readiness snapshots. Upstream staging `cb7f7a86`
was fetched and merged locally without a product delta (`432595ac`); it already
reverts the collaborator's `86912cb0` domain change. Whole-branch review found
three defects, fixed in `59d6e80e`: a delayed connect reviving an ended durable
room, an uncreated checkout reservation stranded by Portal management, and a
post-T Free quota denial masking the hosting denial. Red/green regressions pass.
Web typecheck, 785 tests plus six existing skips and lint pass. Full SQL replay,
populated-data preservation, 1360 assertions/34 files, checkout/room concurrency,
Workers runtime86, room39 and WebRTC26 pass. Web production build and narrow
staging build/validation pass; the exact ZIP/hash is in the receipt.

Delivery is split into local schema, Web/protocol and Worker/extension branches:
the current DB, Vercel and Worker workflows otherwise race. The intermediate
new Web/protocol with old Worker/extension passes check/test, old runtime75 and
Worker bundle checks. Final product files match the tested feature tree.
Remote staging remains on its existing 63 migrations and READY Web deployment;
current CI/smoke are green for that upstream, not for the unpublished candidate.
Before activation acceptance, provision the absent staging cutover drain/Vault
secret and add `invoice.payment_action_required` to the existing TEST webhook.
Remote values/real flows, old Store-client compatibility, closure latency and
legacy terminal recovery remain explicit acceptance gates. Broader website/Store
copy and production promotion remain open; this is not launch readiness.

## Chrome Web Store install CTA, 2026-09-21

The `/extension` install hub now sends its primary install button to the
official AniDachi Chrome Web Store listing:
`https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn`.
The page keeps the `/extension?next=/room/...` return path for users arriving
from a watchroom. The legacy ZIP endpoint remains available for the sideload
fallback, but it is no longer the primary install action.

Paste-ready Store listing fields (also in `apps/web/lib/install-cta.ts`):

- Title (≤45): `AniDachi: YouTube & Crunchyroll Watch Party`
- Short description: `Watch YouTube together and host a Crunchyroll watch party. Live sync on each person's own tab — Add to Chrome.`
- Website field: `https://www.anidachi.app`

CWS-unlocked authority work that still needs an owner login (not shippable from
this repo): Product Hunt launch after one-click install; Microsoft Edge Add-ons
with the same Website URL; SaaSHub / AlternativeTo / Crunchbase profiles citing
the Store listing; 5–10 editorial pitches (CR/anime → compare URLs; YouTube
roundups → `/watch-youtube-together` with anchors “youtube watch party” /
“watch youtube together”). Indexing for enriched URLs is Search Console → URL
Inspection → Request indexing after production deploy.

Keyword Planner local config: `GOOGLE_ADS_CUSTOMER_ID=8078204641`. Do not use
`5723352650` (403). Rotate any Blob token that was pasted in chat before
persisting `PRIVATE_INTEGRATION_BLOB_READ_WRITE_TOKEN` locally.

## Website review closeout and install-email retirement, 2026-09-19

The owner reaffirmed that installation links will not be sent by email. The
local candidate removes the mobile form, `/api/extension/email-install-link`,
its now-unused desktop-install-lead helper/test, the email conversion event and
related Hero/Privacy promises. Copy/share of the installation URL, including a
safe room return path, stays available. Shared CRM/Gmail/contact/feature-request
code and existing records are unchanged. The earlier Stage 4A concurrency fix is
historical; planned email Stages 4B/4C and real-send acceptance are canceled.

All 164 paths in the original second-developer diff have a recorded review
outcome. Watch Library remains accepted with 37 earlier component checks; its
behavior is unchanged. F15–F18 are resolved in the authorized closeout: accurate
live/personal-history SEO copy, collapse-before-scroll in mobile Contents, CTA
after the complete Short Answer, and one brand suffix per browser title.
Analytics, the signup count and internal CRM remain as requested by the owner.

Closeout checks: web typecheck, 677 main-suite tests passed with 6 existing skips,
including 3 real-component SEO regressions. Local browser confirms CTA placement
and the mobile target heading at 88 px after Contents closes. Independent review
found remaining stale copy, now corrected, and no additional runtime regression.
The associated staging PR records final build/CI/deployment acceptance. Original
review is complete; production/ZIP acceptance in Stage 6 is not thereby complete.

Scope: deliver accepted installation examples, retire install-link email, and
resolve the final SEO findings through a feature PR to staging. No PostHog, main
promotion, public ZIP publication, env/data change, or extension/Worker/protocol
runtime change. PostHog is a later discussion; production follows separately.
See [L04](superpowers/plans/2026-09-16-staging-release-file-review.md#l04--закрытие-замечаний-и-доставка-в-staging-2026-09-19)
and the [repair plan](superpowers/plans/2026-09-15-staging-release-repair-plan.md).

## Website redesign candidate boundary, 2026-09-16

The owner approved preserving the complete `apps/extension` tree, root
`package.json` and extension artifact validator exactly as production main
`4b4ff88380d0a64e5216d2770d360440d3f8852b`. The redesign's website-presence
responder and permanent manual-update note are excluded. Extension identities,
permissions, room/media/history behavior and build channels remain unchanged.

The website candidate keeps its new installation guide and download flow without
trying to detect an installed extension. Room-page installation help is neutral;
it does not control admission. Join/auth APIs and the payment confirmation page
are unchanged. PR #349 was merged into staging at `bcd00c7d`; CI, the extension
build, post-deployment smoke and the staging Vercel alias were verified. Its PR
receipt records the remaining real-room/manual limitations. Main remains
`4b4ff883`. PR #348 is closed without merging and its branch is retained.
Other website repair stages need
their own scope discussion before implementation. See the
[approved repair plan](superpowers/plans/2026-09-15-staging-release-repair-plan.md).

The owner approved Stage 2 separately: restore the production account dropdown
with its existing design and guarded sign-out, remove the duplicate replacement,
and restore account access and scroll cleanup across responsive layouts. Keep
the redesigned site's other navigation and installation CTA. This is a scoped
web change; history, profile and billing APIs and the extension stay unchanged.
Stage 2 runtime is implemented in `185ac1ae`: the shared menu is restored and
duplicate logout callbacks are guarded without changing the menu CSS. Review
found a Space-key activation conflict with the drawer scroll lock; the initial
`20dc0692` fix passed element-root tests but failed actual preview activation.
`4aa7d2dd` handles Next's document-root event ordering without changing the shared
hook. Fresh document-root tests reproduce the failure; all 38 focused checks and
web typecheck pass. Follow-up review found no blocking findings. Full web tests
and build passed before this last narrow event fix (619 passed, 6 skipped);
[PR #350](https://github.com/AniDachi/anidachi-LP/pull/350) records final CI and
deployed acceptance. Main promotion remains a separate decision.

## Website ZIP download source, 2026-09-16

The owner narrowed Stage 3 to the download button and its server-side source.
The candidate uses only `EXTENSION_ZIP_URL`: an explicitly configured public
HTTPS archive with valid version, SHA-256 and byte-count metadata. Local paths
and implicit searches through artifact folders are removed in all environments.
The page, `/api/extension/latest` and `/api/extension/download` share readiness;
incomplete configuration disables the button and returns 503 without a fallback.
The metadata and redirect responses are not cached. Actual hosted bytes and
download headers still need separate acceptance when an archive is published.

This scoped correction was accepted on staging at `876b9e94` through
[PR #351](https://github.com/AniDachi/anidachi-LP/pull/351), which records final
CI and deployed acceptance. The install page design, instructions, FAQ, extension,
identity and runtime behavior are unchanged. Public ZIP upload, cloud environment
changes and main promotion remain separate; the current staging download is
intentionally unconfigured. See Stage 3 of the
[repair plan](superpowers/plans/2026-09-15-staging-release-repair-plan.md).

## Installation contact concurrency correction, 2026-09-18

Historical receipt: the owner retired the entire installation-email feature on
2026-09-19. The local removal above supersedes the former follow-up tasks below.

Stage 4A uses the existing `mutateContacts` operation for desktop installation
requests instead of saving a previously read contacts snapshot. The entire
lookup and change is reapplied to fresh data after a conditional-write conflict.
One request keeps its generated ID and timestamp across retries. Existing
contact fields, notes, segments and do-not-contact status are preserved.
Read, parse, write and exhausted-conflict failures return `saved:false` with
`storage_failed`; the helper no longer logs raw storage exceptions.

The correction was accepted on staging at `f2567844` through
[PR #352](https://github.com/AniDachi/anidachi-LP/pull/352), which records review,
CI, staging smoke and the verified Vercel deployment. Tests exercise the real helper, store,
conditional-write loop and installed Blob SDK with an in-memory HTTP transport;
they do not create real contacts or send email. No CRM schema, storage authority,
email endpoint/UI, extension or production settings changed in that stage. The
then-planned rate-limit/delivery/send stages were initially deferred and are now
canceled by the explicit retirement decision; they must not be resumed as pending
implementation tasks.
Main promotion and ZIP publication remain held.

## Pricing history wording correction, 2026-09-18

Stage 5A separates recording/editing progress (each viewer's own Plus or Pro)
from viewing saved history and resuming it (including Free). The plan cards,
comparison matrix, homepage comparison and shared FAQ wording reflect the
existing runtime policy. The pricing FAQ again asks how to cancel a subscription,
matching its existing cancellation answer. Prices, entitlements and checkout
behavior are unchanged. Three marketing-matrix tests cover the access distinction,
plan limits, platforms and prices; local web checks, all 648 passing web tests
(6 existing skips), production build and desktop/mobile rendering passed.
Staging acceptance is recorded in [PR #353](https://github.com/AniDachi/anidachi-LP/pull/353)
at merge `0616b0b8`: CI, deployment and desktop/mobile checks passed. Main remains
`4b4ff883` and the promotion PR has auto-merge disabled.

The owner rejected the redesign's custom pricing promise for groups of 8+ on
2026-09-18. Its three mentions are removed from the Pro card, plan comparison
and shared pricing FAQ. Standard prices, room limits and priority support are
unchanged. The owner subsequently approved the full Stage 5A block, including
that removal, for PR #353 and staging delivery after checks. Main promotion
remains a separate decision; exact staging acceptance receipts belong in the PR.
Other comparison claims, installation copy and legal pages still need their own
review; Stage 5 is not fully accepted.

## Scoped launch-copy follow-up, 2026-09-18

The owner approved Stage 5B for two pages only. Terms clarify that recording and
editing require the viewer's own Plus/Pro, while saved history and Resume remain
available on Free. The Crunchyroll Party comparison describes current live rooms
and personal progress; async catch-up is explicitly planned, not available today.
Its page text, FAQ/structured data and search/social descriptions no longer sell
shared progress, persistent room context or replayed reactions as current features.
This is a copy correction, not a new history or room capability. Staging acceptance
and its exact SHA belong in the scoped PR; other comparison claims remain open.

The owner explicitly retained existing Chrome Web Store wording because submission
is planned alongside the eventual main release. This is an accepted publication
plan, not evidence that submission has already happened. Installation/Store copy,
the ZIP, email runtime and production remain outside Stage 5B.

## Checkout confirmation display correction, 2026-09-18

The owner approved correcting the existing `/success` page's unconditional success
message. The heading, badge and status message now follow the same checkout-sync
state: checking, confirmed paid access, error, no checkout, or confirmed Free status.
Opening the page without a checkout does not call the sync endpoint or claim a new
subscription. Pending/error states and neutral next steps do not claim payment was
completed. Missing/unknown plan data is treated as an unconfirmed response.

The POST endpoint, body, Stripe verification, webhook, entitlement policy, account
refresh and navigation destinations are unchanged. No Stripe, account, env or
extension mutation is part of verification. Regression tests use the real component
with controlled responses; deployment and browser receipts belong in the scoped PR.
Main promotion remains a separate decision.

## Free quota reset notice, 2026-09-15

The drawer shows a compact countdown after the host's daily Free budget is used
up, including after reopening it. The authenticated, read-only
`GET /api/me/room-quota` returns current entitlements, committed usage, server time
and the next UTC midnight; responses are private and not cached. The extension
uses server time plus monotonic elapsed time. A clock jump or resume triggers a
new server read, and zero never grants permission or starts a room. Guests see
that the host's time ended, rather than being assigned the host's exhausted quota.

This adds an HTTP metadata contract and presentation only. Existing Worker
metering, room admission, the Free allowance, SQL and media behavior stay intact.
The endpoint deploys before delivery of the new private production ZIP. Local
tests cover clock changes, sleep, UTC rollover, offline status, refresh and account
changes; isolated browser checks cover narrow layouts and keyboard retry. Exact
release receipts and remaining installed-extension acceptance belong to the PR.
See the [quota follow-up](superpowers/plans/2026-09-08-personal-history-and-plans-mvp.md#free-quota-countdown-follow-up-2026-09-15).

## Extension visibility and compact People, 2026-09-15

The owner requested discoverable first-install controls and a shorter room panel.
Main control and participant pills now default to Always visible for an
unconfigured installation; valid stored choices remain unchanged. People shows
two rows with a Show N more / Show less disclosure for the remaining participants,
a bounded inner scroll area and expansion retained when reopening the same room.
This is local presentation only: room authority and media behavior are unchanged.
See the [interface visibility design](superpowers/specs/2026-07-30-interface-visibility-settings-design.md).
Verification and private production ZIP receipts belong to the release PR;
public ZIP/Store publication remains excluded.

## Room invitation return correction, 2026-09-14

The approved [invitation return plan](superpowers/plans/2026-09-14-room-invite-return.md)
replaces permanent same-room deduplication for accepted participants who leave.
The host uses the ordinary **Invite** action; pending, in-room and declined
targets remain protected against duplicate delivery. Accepted guests retain a
seen **Return** card while the room and friendship are active. Return uses normal
admission and does not alter media-seat or camera/microphone defaults.

The additive migration must deploy before the web runtime. New Inbox clients
opt in to v3; existing clients retain v2 responses. SQL, web and extension evidence
and actual staging/main delivery receipts belong to the plan and release PRs.
Private tester delivery is authorized; physical two-account acceptance remains
separate from automated tests. Public ZIP/Store publication remains excluded.

## Room defaults correction, 2026-09-14

Private testing reported that saved microphone/camera defaults were not applied
in new media-seat rooms. The extension correction restores initial admission
intent and Last used persistence and waits for media authority. The September 15
follow-up applies saved defaults after a confirmed explicit grant of the host's
own seat. Grants to other participants and passive regrants remain silent. It needs no server or database change. See the
[room-defaults correction](releases/room-media-seats/2026-09-14-room-defaults-fix.md)
for the cause, behavior, verification and private tester acceptance boundary.

## Host-managed media seats, 2026-09-14

The owner-approved [media-seat plan](superpowers/plans/2026-09-14-host-managed-media-seats.md)
was delivered to staging through PRs [#316](https://github.com/AniDachi/anidachi-LP/pull/316)
and [#318](https://github.com/AniDachi/anidachi-LP/pull/318), source `293da9f1`. New media-v3 rooms use
4/6/8 host-managed seats for Free/Plus/Pro, within the existing 4/6/15-person
and four-camera limits. A seat permits microphone use and requesting a camera
slot; granting it never activates another participant's device. Revocation stops both publications
while incoming media continues. Existing v2 rooms keep their original contract.

Protocol, Web/SQL, Worker and extension changes have scoped reviews and local
regression evidence. Full local SQL verification passed 1087 assertions;
the final extension suite passed 1967 tests. Real-browser v3 scenarios passed
for all three plans, and the staging artifact was built and validated.
Whole-branch review and the scoped persistence-error correction are approved.
Staging Web, compatible Worker and all 62 migrations are deployed. Staging CI,
room/P2P suites, Web/Worker smoke and hosted runtime-role create/renew/claim
checks passed. On September 14 the owner explicitly requested production
promotion and chose to perform exact loaded-extension and physical two-device
acceptance there. These manual checks remain pending; they are not a completed
staging acceptance. Production delivery uses compatible prerequisites in
[#320](https://github.com/AniDachi/anidachi-LP/pull/320), then Web activation in
[#317](https://github.com/AniDachi/anidachi-LP/pull/317). The promotion PR records
actual production deployment, hosted-check and final-main ZIP receipts. Only a
private tester ZIP is authorized; public website download and Store publication
remain outside this release. `f9e6b964` is the production base before this release.
See the [delivery and verification record](releases/room-media-seats/2026-09-14-delivery.md)
for exact evidence, rollout ordering and remaining acceptance.

## Room renewal correction, 2026-09-13

Private testing found a runtime-role permission failure causing valid paid rooms
to close after five minutes. The bounded correction and role-aware regression are
in [the room renewal record](releases/personal-history-mvp/2026-09-13-room-policy-renewal.md).
It preserves the operator-only activation flag and requires no new extension ZIP.
Deployment and staging/production SQL receipts belong to the promotion PR.

## Private tester handoff, 2026-09-13

The subsequent Chrome compliance patch adds per-account/per-browser recording
choice, extension-only Zod jitless initialization, and narrow logo accessibility.
It updates the privacy policy and disables website Amplitude Session Replay
while retaining explicit analytics events. The earlier tester ZIP remains
immutable. Source preparation and local browser checks do not publish a new ZIP,
deploy the policy page, or update Chrome Web Store. See the
[compliance delivery record](releases/personal-history-mvp/2026-09-13-chrome-compliance.md)
for validation and remaining deployment acceptance.

The current owner-approved sequence is: finish preparation, deliver a production
ZIP privately to testers, fix reported bugs, then publish the download after
acceptance. Website ZIP publication and Chrome Web Store preparation are outside
this step. This section supersedes the older inactive-policy and pending-deploy
status snapshots below.

Both databases have 60 migrations through `20260911070906`. The existing
`personal_history_policy` version 1 is now active: staging at 04:23:31 UTC and
production at 04:26:35 UTC on September 13. No source, schema, secret or Stripe
subscription changes were needed for this operator activation. Free/Plus/Pro
room caps are respectively 4/6/15 participants, 4/4/4 cameras and 4/6/8
microphones. Personal history records on paid plans; expired subscribers keep
read and privacy-delete access to saved history.

The owner explicitly approved finalizing the 177 stale staging test-room records.
The existing finalizer received an explicit UTC usage day and zero seconds;
23 protected account, billing, history and usage tables retained identical
contents. No unfinished legacy rooms or active DB assignments remained in either
environment at activation. This is a DB cleanup receipt, not proof of WebSocket
tombstones for historical Worker instances.

Rollback-only RPC checks passed on staging before activation and on both active
databases afterward. Fresh local room harness: 39/39; Pro media harness: 8/8 with
15 local Chromium participants and 204/204 expected media endpoints decoding.
Physical devices, different networks and forced TURN remain tester acceptance.

The private production ZIP remains the immutable CI build from main `92659774`
(`production-158`), with ID `gpkolofebdhfpapbbgdkdkmlmjfidgmn`. Both standard local
extension folders now contain validated CI artifacts. Older local toolbar work
was preserved in an archive branch before bringing the main checkout to clean
staging. See the [verification and tester handoff record](releases/personal-history-mvp/2026-09-13-private-tester-readiness.md).

## Owner clarification: prelaunch test data, 2026-09-13

The owner confirmed that the existing application data is test data and there is
no real viewing history to preserve. This supersedes the earlier classification
of legacy history as non-disposable and its preservation-driven release gates
below. Stop additional hosted recovery rehearsals, including prefixes 38/50;
they are not prerequisites for this prelaunch release. Retain existing evidence
without further recovery/reporting work.

Use the normal migration and compatible deployment path, with essential checks
of the released product. This clarification permits the canonical reset of test
history; it does not call for deleting accounts, resetting the whole project,
changing service credentials or modifying external Stripe subscriptions.
Earlier recovery results below remain historical evidence, not current blockers.

## Production database upgrade, 2026-09-13

The owner-authorized normal CLI release applied the unchanged 25 pending
migrations to `anidachi-prod` successfully in 88 seconds using CLI 2.111.0.
Production now has all 60 versions through `20260911070906`. Account/profile
counts remain 309/309, subscription/customer counts 3/16 and watch settings 12;
test tracked history is empty after the canonical reset. The policy flag remains
inactive, matching staging. No whole-project reset or account/billing deletion
was performed.

The temporary source delivery holds can now be removed: restore the existing
production migration workflow (main only), enable the normal production Worker
job and remove the Vercel ignored-build hold. This records database completion;
Web/Worker promotion and production extension identity/distribution are still
pending until their actual deployment results are recorded.

## Production extension identity, 2026-09-13

The owner authorized reusing the existing Chrome Web Store item formerly named
`AniDachi Staging` for production and supplied its RSA public key. The production
ID is `gpkolofebdhfpapbbgdkdkmlmjfidgmn`; it differs from the unchanged local and
unpacked staging identities. Production ZIP builds now embed this public key,
and artifact validation rejects missing or cross-channel keys. The production
web environment must accept that exact ID through `ANIDACHI_EXTENSION_CLIENT_ID`
and a fresh deployment. Auth callbacks, PKCE and one-time exchanges are unchanged.

The immediate delivery is a ZIP for the owner's tests on production. Source and
artifact checks do not claim an installed-browser login or store publication;
record the target deployment and delivered ZIP in the PR/release receipt.
Public download/sales launch and store resubmission follow owner acceptance.
The prior main promotion has deployed compatible Web and Worker runtimes; old
transition notes below are historical. This step does not activate the separate
commercial/media policy or change account/billing data.

## Prelaunch remediation, 2026-09-12

The [remediation plan](superpowers/plans/2026-09-12-prelaunch-remediation.md)
tracks the final ad-history, Sandbox cancellation, production preservation and
room-harness checks. It starts from staging `0b2c4e84`; production promotion and
shared-media policy activation remain separately gated. The
[verification record](releases/personal-history-mvp/2026-09-12-prelaunch-verification.md)
separates source/local evidence from deployed and loaded-browser acceptance.

The real staging subscription flow now opens the configured Stripe Sandbox
portal. An explicitly authorized cancel-and-restore test preserved Plus access
and the billing period, and finished with renewal restored. The
[verification receipt](releases/personal-history-mvp/2026-09-12-sandbox-cancellation-verification.md)
separates this proof from LIVE configuration and end-of-period expiry.

Production is still at 35 migrations through `20260823132355`, while the audited
staging baseline has 60 through `20260911070906`. The pending canonical history
reset must not run through an ordinary promotion. Six schema-1 sessions, six
schema-1 participants, 21 checkpoints and three schema-1 tracked titles exist;
they are not disposable. The current preparation must preserve these records
before the full pending chain, with isolated rehearsal and explicit production
deployment ordering. No production migration or policy activation is included
in the Sandbox test.

The [production transition runbook](releases/personal-history-mvp/production-35-to-60-transition.md)
describes the source-controlled DB/Worker/Web hold and its future unlock.
Source preparation does not mean that production is already frozen: existing
queued deployments and external Vercel promotion require operator verification.

The [production preparation plan](superpowers/plans/2026-09-12-production-promotion-preparation.md)
now records a complete real logical backup/local restore and a narrower hosted
application restore. Copies are retained outside the worktree on the same Mac.
The native CLI operator fence has a reviewed correction, 91 real SQL role checks,
and a fresh full synthetic migration/recovery rehearsal bound to the new bytes.
These are preparation results: production remains unchanged. The complete hosted
rollback needs an independent disposable instance because staging's cron is bound
to its default database; a sibling database cannot exercise the unchanged chain.
External traffic maintenance, the hosted executor, a final stable checkpoint and
the existing activation/physical-media gates remain open. No new paid environment
or plan upgrade has been authorized or created.

The owner selected a manual Free-plan path: prepare commands, agree a temporary
staging pause, run one synthetic hosted rehearsal in the freed project slot,
then resume staging before scheduling production. The
[window procedure](releases/personal-history-mvp/free-rehearsal-window.md) and
[database command package](releases/personal-history-mvp/free-hosted-rehearsal.md)
describe that candidate. Its small artifact builder is offline and rejects both
existing project refs; it is not a production executor. No pause, temporary
project or cloud change was included in the source preparation. Shared Vercel
project pause is explicitly excluded from a staging-only window.

The first authorized Free window closed with staging restored and
verified within 45 minutes, and the disposable synthetic project was deleted.
The unchanged 35 -> 60 chain and recovery of all 35 application/history table
digests passed, but **hosted recovery acceptance failed**: default privileges
left surplus object grants after restore, and a platform-created managed role
remained after `pg_net` removal. Maintenance stayed held on the rehearsal target.
The [recorded correction gate](releases/personal-history-mvp/free-hosted-rehearsal.md#executed-result-and-correction-gate)
requires exact transactional ACL restoration and supported treatment of the
managed-role difference before a fresh hosted run. Staging history, Inbox and
normal extension room creation/completion were verified after resume. Production
remains unchanged; Tasks 2/4 and the separate production gates are not complete.

The companion application-ACL artifact helper now passes a real local
PostgreSQL 17 non-superuser regression: exact privileges return after archive
replay under surviving default grants, and failures roll back the complete
restore. It leaves managed roles and default privileges unchanged. Independent
source review passed. Platform-source
research established the residual role's origin, but no supported customer
cleanup procedure. An independently reviewed [conditional managed-role policy](releases/personal-history-mvp/free-hosted-rehearsal.md#executed-result-and-correction-gate)
now permits only the exact absent-before/present-after platform principal within
application-scoped recovery, after all fresh credential, attribute, membership,
cluster-dependency, SET-path and ordinary recovery checks pass. The read-only
receipt SQL records producing source/target/time and preserves missing or
unavailable evidence. Independent capture-source review passed.

The second authorized Free rehearsal at `bb0b546c` has now passed independent
**application-scoped recovery** review: exact 35 versions, all 35 full relation
digests, application schema and all 76 ACL objects matched; existing catalog
state stayed unchanged except the explicitly accounted bridge schema and sole
conditionally accepted managed role. Fresh baseline/post-install/post-cleanup
captures passed every required role condition. Write holds rejected all four
service-role mutation types; after acceptance and release, rollback-only writes
passed without changing the restored data. See the
[accepted result](releases/personal-history-mvp/free-hosted-rehearsal.md#accepted-second-rehearsal-2026-09-12).

Its staging-only window closed at 14:59:41 UTC after 38m10s. The disposable
project was deleted after verified receipt copies; staging's exact migration,
scheduler and Worker configuration returned, and history, Inbox and normal
extension room creation/completion passed. Production stayed unchanged. The
historical FAILED run remains failed. Interrupted-prefix proof, the production
operating sequence and a fresh maintenance-bound checkpoint are still pending;
Tasks 2/4 and production promotion are not complete.

Local CLI 2.111.0 probes now distinguish a failed history insertion after an
authored COMMIT from a fully rolled-back file. The fixed
[prefix proof checker](../scripts/production-history-prefix-proof.mjs) requires
full recovery for prefixes 37/38 and permits a 50 suffix only with exact failure,
binding, ledger and touched-state evidence plus fresh archive/hold verification.
Its read-only SQL and the unchanged canonical file 51 failure/retry passed on
synthetic local prerequisites. The [aggregate evidence](releases/personal-history-mvp/2026-09-12-prefix-cli-atomicity.json)
keeps this separate from a complete chain, real bridge or hosted acceptance.
Temporary local resources were removed; that local preparation did not open a
new staging window.

The subsequent third authorized Free window at `4cebafab` passed
[hosted interrupted-prefix-37 recovery](releases/personal-history-mvp/free-hosted-rehearsal.md#accepted-interrupted-prefix-37-2026-09-12).
The denied history INSERT left committed application effects, so the checker
refused suffix retry and full recovery restored the exact original 35 versions,
35 relation digests, application schema, 76 ACL objects and bridge identity.
Fresh target-specific managed-role conditions and all four write-hold/release
probes passed independent review. Evidence copies were verified before deleting
the disposable project. The window closed at 18:18:53 UTC after 38m54s with
staging restored and history, Inbox and normal extension room flows checked.
Production stayed unchanged. Prefixes 38/50, the production operating sequence
and a fresh maintenance-bound checkpoint remain open; Tasks 2/4 and promotion
are not complete.

A default-open [application admission gate](releases/personal-history-mvp/maintenance-admission.md)
is prepared in source for Web and Worker. When explicitly configured closed, it
returns retryable 503 responses before product handlers and pauses the Worker's
notification recovery dispatch. No environment setting is enabled by this
change. It does not close old deployments, drain rooms or stop database jobs;
those controls and the hosted recovery gate remain prerequisites to production
execution. Existing history queues retain unacknowledged entries on a temporary
503 under their normal account, lease and generation fences.

## Friends and groups editor, 2026-09-11

Implementation and local verification are complete. The database prerequisite
was applied to staging through PR #296 before publishing the web consumer.
Deployment revisions and acceptance evidence are tracked in the staging PRs
referenced by the linked plan.

The [approved link-first MVP](superpowers/plans/2026-09-11-friends-groups-link-mvp.md)
adds compact group rows and a single staged name/member editor in the website.
New website friend connections use one-time links only; existing pending requests
remain actionable. Groups remain private owner-owned player invitation lists.
An additive server-only migration makes group saves and link acceptance atomic,
rejects stale edits and clears memberships when friendship ends. The website
supplies an owner mismatch fence; established extension requests remain valid.
Database prerequisites must deploy before these web consumers. Staging acceptance
and release evidence are recorded in the linked plan.

## Extension Inbox presentation, 2026-09-11

The [Inbox polish plan](superpowers/plans/2026-09-11-extension-inbox-polish.md)
replaces three always-visible empty sections with one empty state and populated
Friend requests, Room invites and Missed lists. Active invitations use a quiet
action card; missed rooms remain visible without Join. Sender/group context and
action-specific pending feedback match the People drawer. Cached refresh errors
retain the list while disabling actions. The fixed drawer, durable inbox,
unread/seen reconciliation, room flow and server contracts are unchanged.

Extension typecheck and 128 test files / 1895 tests passed; independent review
found no actionable issues. Browser fixtures cover populated/empty/error states,
long text at 320px and action loading. Loaded-artifact/staging delivery evidence
is recorded in the plan and PR; no main promotion is included.

## Extension People editor, 2026-09-11

The [extension People plan](superpowers/plans/2026-09-11-extension-people-mvp.md)
continues the same MVP in the drawer: accepted-friend search, deliberate one-time
links, private group name/member editing and confirmed removal. It consumes the
existing atomic website APIs through the background bridge with account-owner
fencing. Failed edits retain their draft and reconcile the latest directory for
conflict recovery. Inbox requests and player invitations remain compatible.
No room/media protocol, history, drawer dimensions or permissions change.
Local verification and loaded-artifact evidence are recorded in the plan/PR.

## Account MVP navigation, 2026-09-10

The [approved account workspace](superpowers/specs/2026-09-10-account-mvp-navigation-design.md)
replaces Overview with Watch Library as the default landing. Primary navigation
is Watch Library, Friends & Groups and Subscription; Report a bug, Share an idea
and Help are secondary links, and Profile opens from the avatar. Notifications use a header
dialog backed by the existing account inbox; the old `/account/invites` URL
remains compatible. The website checks counts only while visible, on focus and
on a one-minute timer; it does not acknowledge unseen items until opened.
Extension push/notification delivery remains unchanged.

The September 14 feedback correction restores `/account/bug-report` with a compact
form and prefilled account contact details. It reuses `/api/contact` with category
`support` and a `[Bug report]` subject prefix; suggestions keep their separate
existing form. Failed submissions retain the draft and success requires the
existing durable-storage acknowledgement. No new storage, endpoint contract,
notification channel or extension build is needed.

Friends uses two switches, inline requests and an Add friend dialog. Transient
view controls stay in the mounted owner-keyed account workspace; canonical data
is re-read on route return. History drafts remain protected when joining from
notifications. Profile reuses the existing PATCH endpoint and adds an optional
`x-anidachi-profile-owner` mismatch fence, required by the new website form but
optional for compatible existing extension callers. Authentication still decides
the actual owner. No database migration, Stripe configuration, media, history
ownership or extension artifact changes are part of this delivery. Implementation
and staging evidence are recorded in the
[execution plan](superpowers/plans/2026-09-10-account-mvp-navigation.md).

## Account library editor, 2026-09-10

The approved cover-based account design is being implemented in the real web
application. The [account library editor plan](superpowers/plans/2026-09-10-account-library-editor.md)
records the additive manual-progress API, owner/revision fences, retained Free
read/delete access and staging checks. This work supersedes the earlier deferral
of manual watched marks; it does not introduce shared group history or change
Stripe cancellation behavior. Local implementation is not staging acceptance.

## History capacity amendment, 2026-09-09

The approved [capacity contract](watch-history-capacity.md) adds 100 YouTube
videos and 200 Crunchyroll titles per account, without automatic eviction.
At capacity, saved titles keep updating on paid plans; only new titles are
rejected. Free read/delete access remains unchanged. Implementation and local
checks are recorded there; staging deployment and loaded-artifact acceptance
are tracked separately. Existing room/media rollout gates remain unchanged.

## Repository

Canonical GitHub repository:

```txt
AniDachi/anidachi-LP
```

Local clone placeholder used in docs:

```txt
<repo>
```

`<repo>` means the folder where a developer cloned `AniDachi/anidachi-LP` on
their own machine. Do not assume any specific absolute path. Older pre-monorepo
local folders are legacy context only and should not be used for new product
development.

## Branches And Protection

`staging` accepts topic PRs through a merge commit after `check-and-test`.
Each topic branches from current `main`, stays available after integration, and
gets its own release PR. The protected staging workflow checks the topic in
isolation and records live staging acceptance for that revision. A new commit
needs another staging PR. Both developers may merge their own tested releases.
See [the team handoff](independent-releases.md).

## Development Quality System

Every contributor and AI worker should start from root `AGENTS.md`. It points to
the required docs, the active plan, the git flow, and the verification commands.
Plane-specific instructions now live in:

- `apps/web/AGENTS.md`
- `apps/api/AGENTS.md`
- `apps/extension/AGENTS.md`
- `packages/protocol/AGENTS.md`

Use `docs/development-quality-gates.md` as the central map from change type to
required checks, staging evidence, docs updates, Graphify updates, and PR notes.

Before opening a PR, run:

```bash
pnpm dev:check
```

Run `git fetch origin` first. The default comparison is against
`origin/main`. Inspect a profile directly with `pnpm dev:check --profile rooms`
or `pnpm dev:check --profile extension`. Run the recommended commands and
record their results separately.

Project-aware review is configured in `.coderabbit.yaml`. CodeRabbit is
advisory: it should catch Anidachi-specific risks, but it does not replace CI,
staging acceptance, or human/agent review. PRs should use the root
`.github/pull_request_template.md` and include verification, staging impact,
security/env impact, docs status, Graphify status, and rollback notes.

Local development and CI use the exact Node version from `.node-version`
(`22.23.1`) with pnpm `11.2.2` and `pnpm install --frozen-lockfile`.
`package.json` and `pnpm-workspace.yaml` enforce that toolchain. Do not churn
`pnpm-lock.yaml` unless dependency changes are intentional and reviewed.

Graphify is the project knowledge graph for agent orientation. Commit only the
team graph artifacts documented in `docs/project-knowledge-map.md`; keep local
cost files, HTML exports, scoped scratch graphs, and other generated outputs
ignored.

To check the graph and navigate it:

```bash
pnpm graph:check-update
pnpm graph:query "Trace room token flow from web to Worker WebSocket join."
```

Follow [safe updates](graphify-safe-updates.md). Use `pnpm graph:update:code`
for code alone and `$graphify . --update` inside Codex for documents, plans
or other semantic inputs. Hooks and watch mode are local opt-ins.

Use it before cross-plane work, especially room/P2P/auth/Worker/CI changes. Do
not promote Graphify to a required CI check unless the team explicitly accepts
the runtime and backend requirements.

## Main Technical Baseline Promotion

The accepted foundation was promoted to `main` on 2026-08-23 through the
database-first, runtime-second procedure in
`docs/superpowers/plans/2026-08-22-safe-staging-main-foundation-promotion.md`.
This established a clean technical baseline; it was not a public launch,
Chrome Web Store publication, UI/UX-completion, or market-readiness decision.

- Frozen `staging` candidate:
  `4104d4bd2fe33d3d7700fafd6c45a4fed20215d8`.
- Migration-only PR `#227` merged as
  `2d12b67bc53ac516066661013ab3714836a3047c`. Production workflow
  `32616586863` applied all 13 ordered migrations successfully while the old
  web runtime stayed healthy. Its rollback-point web deployment was
  `dpl_Ch1aPbRhbiKZYye4hViMGxo7Fc5m`.
- Runtime PR `#228` contained no migration diff, and its tree was byte-identical
  to the frozen candidate. It merged as final `main` SHA
  `20c37893b7bdd52d9f10cff254fb541580ce99de`.
- Runtime workflows succeeded: CI `32617261509`, production migration no-op
  `32617261512`, Worker deploy `32617261521`, and extension artifact build
  `32617261508`. The no-op migration dry run and apply both reported the remote
  database up to date.
- Vercel production deployment `dpl_DcH4fdkGWLb5zdvbWWZ3GCeHzyHn` is Ready;
  `/` and `/login` returned HTTP 200. The production Worker smoke passed after
  deployment `31286574-55be-4769-8bf9-0107602a400f`, version
  `93fa62a0-4dad-4321-977e-5a67e7a3281f`.
- Production retains all 13 migration records. The service role has full CRUD
  on 33/33 public tables and execute on 37/37 public routines, with public
  schema usage but no schema-create privilege. Control counts for rooms,
  Watch History sessions, and legacy checkpoints remained unchanged through
  the promotion.
- The hourly bounded auth-artifact cleanup first ran successfully at
  `2026-08-23 04:00 UTC`. Legacy refresh rows decreased from 293 to 200; every
  remaining row was already expired or revoked and the active legacy count was
  zero. This is the designed cleanup of unusable artifacts, not deletion of an
  active session. The clean auth-channel cutover may still require one new
  sign-in; no authenticated production acceptance is claimed here.
- The private production extension artifact is named `Anidachi`, version
  `0.1.0`, `version_name`
  `20c37893b7bdd52d9f10cff254fb541580ce99de-production-124`, with ZIP SHA-256
  `294927fb301b1533401f621597fa6612641f35f890c84d303467eaad190edeae`.
  Its host permissions are limited to YouTube, Crunchyroll, the production web
  origin, and the production Worker. It was validated but was not loaded,
  uploaded, or published to Chrome Web Store. Production extension connection
  remains intentionally fail-closed until a public extension identity is
  approved.
- Immediately after the runtime promotion, `origin/staging` was an ancestor of
  `origin/main`, and their trees matched at
  `2927c30bb89531eb7e44ee7dcde62d784fcee962`. Old aggregate PR `#174` was
  closed without merge as superseded by PRs `#227` and `#228`.

Deferred boundaries remain explicit. The shared `PRIVATE_INTEGRATION_BLOB_*`
configuration and unrelated integration data were not changed; those non-core
paths remain fail-closed. The waitlist/Kreatli CRM is not one of those non-core
paths: the homepage counter and public survey, contact, and feature-request
forms depend on its durable data. TURN was already configured and was not
modified. Automated room and real-WebRTC gates
passed, but a manual relay proof across two separate networks remains deferred
until public extension-release preparation. The previous rollback anchors are
web deployment `dpl_Ch1aPbRhbiKZYye4hViMGxo7Fc5m`, Worker deployment
`5da7e90e-dcb1-42c3-8ea3-92bb5f121e2b` / version
`471fa2a3-0e08-41f1-b2bd-fd55042e431f`, and post-migration Git SHA
`2d12b67bc53ac516066661013ab3714836a3047c`.

## Waitlist And Public-Form CRM Recovery

The 2026-08-23 production inspection found a promotion regression, not deleted
data. The retained legacy public CRM object contains 683 contacts, including
682 survey leads. The existing private snapshot contains 644 contacts,
including 643 survey leads, and was verified as a conflict-free older subset at
inspection time. Production `/api/waitlist-stats` returned zero because the web
runtime had no private CRM authority and silently fell back to an empty,
read-only deployment filesystem. Three later survey requests returned optimistic
HTTP success but logged failed filesystem persistence.

The completed repair record is
`docs/superpowers/plans/2026-08-23-waitlist-crm-durable-storage-recovery.md`.
Its CRM-specific private Blob authority was first accepted on `staging` and then
promoted through PR `#240` to `main` as
`8cc5e4e6641ca55f0b62a320e8726de67900ce34`. It does not enable the shared
deferred integration boundary, fails closed on Vercel when its narrow authority
is absent, conditionally updates Blob objects by ETag, reports public-form
success only after durable storage, and provides a five-object dry-run-first
reconciliation tool.

Staging acceptance completed on 2026-08-24. The lossless reconciliation started
from 683 contacts and 682 survey leads; all three retained failed submissions
were recovered without printing PII, producing 685 survey leads. A repeated
same-email submission was idempotent, controlled contact and feature-request
submissions returned HTTP 200 without changing the waitlist count, and fresh
deployment `dpl_AnAzpf8XTHUcCrYMz19TDkQ2y3rq` still rendered and returned 685.
The private authority now contains 687 contacts in total because the controlled
`@example.com` acceptance identity is retained as a non-waitlist test record.
Fresh staging runtime logs contain no EROFS, Blob-auth, or CRM-persistence
failure.

The legacy public objects remain untouched as rollback evidence;
`kreatli-crm/gmail-tokens.json` is outside the recovery inventory. Production
received only the narrow `KREATLI_CRM_BLOB_READ_WRITE_TOKEN`; the shared
`PRIVATE_INTEGRATION_BLOB_*` authority and unrelated integrations were not
enabled. Production migration workflow `32656249908` and main CI workflow
`32656249981` succeeded. Deployment `dpl_3v2H5pk4v5muknJvpyKjXZpJHEXX`
returned and rendered 685; an idempotent replay kept the existing position 683,
and controlled contact/feature submissions returned HTTP 200 without changing
the count. Fresh redeploy `dpl_DCt6ocJBbEJ848rfaC38W5bhbdyg` again returned
and rendered 685, proving persistence across instances. Production logs contain
no EROFS, Blob-auth, CRM-persistence, fake-success, or PII-log failure; optional
Gmail-not-configured warnings do not affect durable writes. The private store
contained 687 contacts total and 685 survey leads at the controlled acceptance
checkpoint. A later distinct public signup returned HTTP 200, created position
686, and moved the observed live store to 688 contacts / 686 survey leads;
docs-triggered Production deployment `dpl_HcqvVAnF9V4EnSHjYekrpmKfQEUY`
immediately returned and rendered 686. Pre-cutover deployment
`dpl_AX8MKEAcgjAXJpPnVUXZgqfNN14D` remains the deployment rollback anchor. The
recovery plan records exact acceptance-time and post-signup data anchors; live
counts are expected to continue growing.

## Pre-release Security Readiness

Waves 1-3 of the now-historical pre-release security plan retain their staging
evidence. Wave 1 completed at merge
`07dfaf4a8bd0c192e21fd381f4350ab88cdab322` (PRs `#192`-`#195`). The web runtime
uses Next.js `15.5.23`, the public media route accepts only exact public media
identifiers, and sensitive integration/CRM Blob paths are excluded from public
media access. The CRM recovery above adds its own narrow private-store runtime
authority; unrelated integration credentials keep the shared private boundary.
The temporary staging compatibility flag
has been removed; the retained public legacy objects are not a runtime fallback
and were not deleted or changed during cutover. On 2026-08-21 the broad program
was closed by explicit scope disposition, not by claiming that all original
tasks were implemented; the focused successor is named below.

The live staging deployment is `dpl_B6dD3YJdGJrkBfkppQGsXH9PdaBL`. Both staging
aliases, CI, deployment smoke, noindex/no-store behavior, the bounded private
snapshot manifest, and the affected TikTok test-account health checks passed.
An unrelated internal YouTube publishing test credential requires manual
reconnection later; it does not affect product auth, rooms, Watch History, or
the extension.

Wave 2 Task 5 is deployed on `staging` at merge
`d330be47cb23ee58eeba3e0db18ec1f2f2e86e21` (PR `#197`). Browser Google and
Discord login now use random one-time state, an independent browser-correlation
secret, S256 PKCE, provider-bound atomic consumption, and transaction-scoped
cookie cleanup. Migration `20260818131602_oauth_login_transactions.sql` is
applied; the linked migration dry run is empty. Local web/pgTAP gates,
independent and CodeRabbit review, GitHub CI, migration deployment, rooms/P2P
E2E, Vercel deployment, and staging smoke passed.

Task 5's attended provider gate is accepted.
On 2026-08-20, real Google and real Discord consent/callback flows
succeeded on staging inside the enforced initial ten-minute OAuth transaction
window. Exact elapsed times and screenshots are not claimed. Task 6 now has
stable,
repository-controlled unpacked local and staging identities, exact per-channel
callback binding, S256 PKCE, atomic one-time exchange, and fail-closed
production. When extension connection needs website login, the validated
request crosses browser OAuth only inside a ten-minute authenticated-encryption
envelope derived from the existing server JWT secret; the durable OAuth row and
browser-visible login return path contain only that opaque envelope. The
approved local ID is `nkinhhgigcflmfhilmcakbkongcpkfnl`; the
approved staging ID is `ndkfphbchhfephdodcpehdcoclojagje`. This source work is
locally verified in PR `#199`. Its additive migration is already applied on
staging, the linked dry run is empty, and Vercel Preview branch `staging` has
the exact staging client ID. Task 6 is merged to `staging`; the exact merged
narrow artifact has now been loaded in both established staging test profiles;
the user confirmed both profiles successfully authorized and loaded it. That
two-profile confirmation is distinct from the one first-profile MV3-worker
proof: its exact `/auth` callback was state-matched, wrong verifier -> 401
`invalid_grant`, the same still-usable code with its correct verifier -> 200,
and consumed-code replay -> 401 `invalid_grant`. That worker also completed the
real `/extension/logout` flow: its exact callback had the approved Chromium
host, `/logout` path, matching state, `signed_out=1`, and exactly the expected
parameters. Separately, the issued test refresh token from the PKCE/replay proof
was revoked through the supported extension logout endpoint (200), and an
immediate refresh attempt was rejected (401 `Invalid refresh token`). All
code/state/verifier/access/refresh values stayed in process memory and were
cleared without being printed or persisted. This closes the Task 6 staging
connection, verifier, replay, browser-logout-callback, and issued-session-
revocation evidence. The rollout order remains additive migration first,
application second, then exact unpacked staging acceptance. Legacy rows survive
with null binding columns, but the new RPCs cannot consume them. If the new app
must be rolled back after bound issuance, stop issuance and drain for more than
five minutes (or remove only unconsumed bound rows) before restoring the old
exchange, which cannot enforce PKCE. Staging/public release scripts force their
canonical web/API/WS endpoints and narrow mode, and artifact validation rejects
any extra host permission or content-script match. Broad staging remains a
separate explicit local testing command and output path.

Task 7 reached staging through PR #201 and merge commit `13a30fa`. The additive
migration `20260819133849_auth_channel_rotation.sql` is applied to staging and
creates service-role-only website/extension refresh families and hash-only
consumed-token lineage; raw or encrypted refresh tokens are not stored. Access tokens require
exact scalar issuer/audience/type channel claims. Refresh rotation is atomic,
uses a ten-second concurrency-reuse interval, expires after 90 consecutive days
without refresh and after an immutable 365-day maximum, and revokes the active
family on any other known replay. The extension serializes sign-in, refresh
persistence, and invalid-session clearing so an old response cannot overwrite a
new account. Local database reset, 180 pgTAP assertions, web/extension suites and
checks, staging artifact build/validation, independent task review, scoped fix
re-reviews, and the final CodeRabbit review with zero findings passed. The
migration-first staging deployment, post-merge CI, Rooms/P2P, extension build,
Vercel status, and staging smoke passed. Both established test profiles completed
the forced reauthentication; the user confirmed correct website/Popup accounts,
single-profile extension logout isolation, and successful reconnect. Task 7 is
staging-accepted.

Task 8 reached staging through PR #203 and merge commit `e8c5519`. Migration
`20260820040229_auth_artifact_cleanup.sql` is applied and installs one active
hourly Supabase Cron job, `anidachi-auth-artifact-cleanup-hourly`, which invokes
the service-role-only bounded cleanup function. Each call deletes at most 100
physical expired, revoked, consumed, or otherwise unusable auth-artifact rows;
active refresh families, live OAuth transactions, and unexpired extension codes
are not eligible. Successful extension-code exchange now deletes its exact code
atomically instead of retaining a consumed row. There is no Vercel cleanup
route, new secret, queue, worker, dashboard, polling loop, or user-visible
setting.

Local verification includes a fresh database reset, 226/226 pgTAP assertions,
the exact production-statement normal-planner contract, full web/extension/
protocol tests and checks, database lint/advisors, repeatability, concurrent
lock-progress coverage, independent review, and CodeRabbit review. Post-merge
database deployment, CI, Rooms/P2P, Vercel, and staging smoke passed. One
attended bounded staging invocation removed exactly 100 eligible rows (47
expired extension codes, 5 expired OAuth transactions, 46 expired/revoked
legacy refresh rows, and 2 unusable refresh families) while all 7 active refresh
families remained. Task 8 is staging-accepted; the hourly job will drain the
remaining eligible backlog in bounded calls. Its first scheduled execution at
`2026-08-20 07:00 UTC` succeeded and removed another 100 eligible rows while
the active-family count remained 7.

Wave 2 is complete and staging-accepted: Tasks 5-8 satisfy their staging
acceptance boundaries, and the Wave 2 Stop is closed. Wave 3 may proceed from
current `staging`. These changes are now also contained in the technical `main`
baseline recorded above. That Git promotion does not turn the historical
staging evidence into authenticated production or public-release acceptance.

Wave 3 is green and the Wave 3 Stop is closed for staging readiness. Task 10's
WebSocket-admission change merged in PR `#208` at
`1707703efb6ec5e85b6a3c40fc9192134f23be3a` on 2026-08-21. Post-merge CI, API
deploy, migration workflow, Rooms E2E, P2P E2E, Vercel, and staging smoke
passed. Manual staging acceptance with two authenticated browser profiles passed
host room creation, guest join, synchronized play/pause/seek, and guest
reload/reconnect without duplicate or ghost participants. This proves the normal
two-profile join/reconnect path only; it is not a two-network/TURN, production,
or exhaustive adversarial-traffic result. Task 11 PR `#210` merged to staging
at `ae9022b1a5667654e69e1348633721037dcb63dc`; final local evidence was 98 files
and 1,250/1,250 extension tests plus extension check, changed-path lint,
staging build/validation, and `pnpm dev:check`. Post-merge CI, Rooms/P2P,
Vercel, and staging smoke passed. Packaging hygiene PR `#211` merged at
`b2d209504ed991bc7df0d334c2bc263ccc03e447`; authoritative artifact
`b2d209504ed991bc7df0d334c2bc263ccc03e447-staging-118` has ZIP SHA-256
`76bcd133fabc82e10f9c1881b5dc99405150ac5b85f7409aa182a814d14e9e61`, exactly
one referenced popup chunk, narrow permissions, and byte-for-byte
synchronization to the two established test folders. The user loaded the exact
artifact in the habitual Chrome staging profile and reported that it works.
This is normal visible-flow loaded-artifact acceptance only; it does not claim
two-network/TURN, production, exhaustive adversarial traffic, or Chrome Web
Store. The integrated Wave 3 matrix is green from final automated Task 9
expiry/replay and privileged-action evidence, post-merge CI/Rooms/P2P/staging
smoke, prior Task 10 acceptance, and this Task 11 acceptance. No security work
from this wave was separately reimplemented for production; the exact tested
tree is now contained in `main` through PR `#228`. Two-network/TURN and
authenticated production acceptance remain explicitly unclaimed.

## Subscription Plan Codes

Canonical subscription plan codes are:

```txt
free | plus | pro
```

Legacy values `watcher`, `nakama`, `junkie`, `crunchyroll_subscriber`, and
`anime_junkie` are migration-only aliases. Runtime code may accept them during
the bridge window for old tokens, old Stripe metadata, and old database rows,
but new UI, APIs, protocol payloads, Stripe metadata, database writes, and docs
must emit `free`, `plus`, and `pro`.

## Extension Session Ownership

The extension background service worker is the single coordinator for extension
sign-in, access-token refresh, and website-account reconciliation. Content
scripts and the popup request auth operations through runtime messages and may
read cached identity for immediate rendering, but they do not own refresh.

Website and extension access tokens expire independently. A stale website access
cookie is not evidence that the extension signed out. The extension uses
`/api/extension/auth/website-session` to validate the long-lived website refresh
cookie for explicit logout and account-switch synchronization. Temporary HTTP or
network failures preserve the cached extension session; a confirmed invalid
extension refresh token remains the terminal server-side sign-out signal.
Cached identity may remain visible during a temporary outage, but authenticated
actions fail with a retryable error until a usable access token is available.
Supabase query failures propagate as server errors and must never be collapsed
into an invalid-token response. Startup reconciliation and cookie-change events
are coalesced by the background worker; strict cookie policies use the existing
silent browser flow as a fallback.

## Core Foundation UI/UX Handoff

The three technical-foundation blocks in
`docs/superpowers/plans/2026-08-21-core-foundation-ui-handoff-plan.md` are
implemented and accepted on `staging` through
`3a442b7f76992a5e48b387740bf9cc31a565235e`, and their final frozen staging
tree is now included in `main` through the baseline promotion recorded above.
This is a documented foundation for subsequent UI/UX work, not a
production-readiness, market-readiness, public-release, or Chrome Web Store
claim.

- **Watch History resource boundary:** PR `#215` deployed
  `20260821162622_watch_history_v2_resource_bounds.sql` as staging squash
  `7d2e3badb043c3d3adb4ef16ad9527dd3762259f`; PR `#216` switched consumers at
  `b652f8b8cfbdd8130a648702708dfcc13dc2cd8d`. Title pages expose at most eight
  recent episode rows per title, while an owner-bound detail continuation is
  capped at 50 rows. The recorded 501-title/13,200-episode local fixture was
  275,920 serialized bytes with a +573,440-byte parser RSS delta. Receipt
  cleanup remains global, hourly, bounded, and exact at the 14-day boundary.
  The user accepted the two-profile loaded artifact for local-first Watch
  History and website convergence on 2026-08-22.
- **Durable room source:** PRs `#217`–`#220` landed the strict shared source
  contract, additive `20260822033019_room_source_generation.sql`, Web
  persistence boundary, and Worker/extension convergence; Task 6 reached
  staging at `d4262ffef6a78e4c275a95fb3e70d705ecc04759`. A room is
  provider-pinned, source generations are monotonic, and the Worker retains one
  coalesced durable-persistence outbox without delaying live playback. ICE uses
  Authorization; the browser WebSocket `roomToken` query remains a separate,
  deliberate browser limitation.
- **Room-invite lifecycle:** PR `#221` applied
  `20260822065227_room_invite_lifecycle_actions.sql` at staging squash
  `b12c4850f034e69f2cfd24a0db90bfd3e045eb87`; PR `#222` switched the runtime at
  `1bafc52`; and PR `#223` applied
  `20260822091552_finalize_legacy_orphan_invite_rooms.sql` at
  `3a442b7f76992a5e48b387740bf9cc31a565235e`. The v2 inbox/action authority
  follows room lifecycle, makes one accept/decline transition atomic and
  idempotent, and preserves old functions and `expires_at` for rollback. The
  user confirmed that the host projection changes to `Accepted` in the two
  loaded staging profiles.

Separate work remains required for UI/UX design, release and store decisions,
authenticated production acceptance, two-network/TURN acceptance, broader
P2P/media hardening, billing, public forms, legal/compliance, media intake, and
additional providers.
For rollback, use reviewed forward rollback/redeploy procedures; do not delete
canonical Watch History, room, or invite data or remove the additive compatibility
database boundaries as part of this handoff.

Task 8 controller verification at runtime base `3a442b7` passed workspace check
6/6, forced workspace tests 6/6 (including 98 extension files and 1,277/1,277
extension tests), API runtime 24/24, database reset, pgTAP 8 files/419, clean
database lint, linked dry-run remote alignment, rooms 39/39, isolated P2P 26/26,
Worker staging smoke, staging extension build/validation, `pnpm dev:check`, and
whitespace. Its first P2P run met an environmental inspector port `9229`
collision; the isolated 26/26 rerun is the recorded result. All post-merge
workflows and staging smokes are green. The accepted artifact is exactly
`3a442b7-staging-20260822162838`; both established unpacked folders are
byte-identical at that version, and the user accepted Watch History, room source,
and invite host `Accepted` behavior in the two-profile staging flow.

Graphify's pre-finish health pass at `f5622c7c` recorded 9,943 nodes, 21,002
edges, 1,120 communities, and zero missing endpoints, dangling links, self-loops,
or duplicate/collapsed edges; query/explain found the handoff. It retains 550
legacy/external-reference placeholder nodes without labels/source files, matching
the prior graph's 1,100 field warnings. The Graphify artifacts included in the
final evidence PR are refreshed from these completed docs; their
`built_at_commit` records the immediately preceding docs commit, while the PR
diff is the full freshness boundary.

## Account Read Contracts And Popup Isolation

Account read responses for friends, groups, invites, and watch-library data use
shared versioned protocol schemas. Their metadata identifies the schema version,
server generation time, and authenticated account owner so extension clients can
reject malformed, incompatible, or cross-account responses before rendering or
caching them.

The Popup treats the active extension session as the owner of all account data.
Social, inbox, and watch snapshots are cached per account, visible state is
cleared immediately on account change or sign-out, and generation gates prevent
late requests, seen acknowledgements, poster hydration, social actions, and
history operations from writing into a newer account session. Popup snapshot I/O
does not claim ownership of the content script's active playback progress.

The lifecycle v2 inbox migration is applied on staging and in the technical
production baseline. Both the Popup Inbox and `/account/invites` use the same
owner-bound `/api/account/inbox` authority, including server counts, seen state,
missed room invites, and cursor pagination in the full web surface. Task 7's
two-profile loaded-artifact acceptance is recorded above; authenticated
production acceptance is not claimed.

## Invitation Notification Direction

Durable room-invite and inbox rows remain authoritative. The authenticated HTTP
inbox, account-scoped Popup cache, unseen badge, seen acknowledgement, and
shared web incoming surface are deployed. Standards-based Web Push delivery and
OS notifications for room invites and incoming friend requests are implemented.
On 2026-09-04 the user reported that the staging invitation flow worked after
testing; exact delivery latency and the complete failure/recovery matrix were
not recorded. The extension release manifest grants the
notification permission up front so the default-on local preference can
register a push device automatically after sign-in; the existing local toggle
still disables and revokes that browser's subscription. The
additive `devices` Web Push migration is already applied and verified on the
staging Supabase project and is present in the technical production baseline.
Broader two-account notification acceptance remains pending, and no public
extension is distributed.
Web Push sends only an `inbox_changed` invalidation so the extension runs the
same inbox sync and displays minimal English invitation notifications derived
locally from validated room-invite and friend-request items. There
is no frequent background inbox polling, Chrome GCM, Supabase Realtime
subscription, persistent notification WebSocket, or separate notification
event platform.

Recovery uses reconciliation on push receipt, Chrome startup, account/session
change, popup open, and successful invite mutation, plus one daily maintenance
alarm for long-running browser sessions. Invite actionability follows the room
lifecycle; unresolved invites become a non-actionable `Missed` presentation for
24 hours after room end. The canonical product and implementation details live
in
`docs/superpowers/specs/2026-08-06-account-data-history-social-inbox-design.md`.

The 2026-09-04 reliability candidate on
`codex/invite-notification-delivery` removes redundant identity requests from
inbox reconciliation, isolates
subscription registration from visible inbox updates, persists bounded
account-owned recovery, and updates an already open Popup from the canonical
cache. Server delivery uses an additive transactional account outbox with
targeted immediate processing, revision-fenced leases and bounded retries.
Staging now uses one Supabase Cron + pg_net recovery timer, with a private
disabled-by-default migration and an explicitly activated staging configuration.
The dedicated drain-only key has no room authority. On 2026-09-04, automatic
cron runs processed both due and future-deadline no-device fixtures through the
deployed web drain, with exact HTTP acknowledgements and outbox completion;
pre-deadline ticks issued no extra HTTP request. The previous staging Cloudflare
schedule is disabled. Production remains unchanged. The existing immediate
sender and outbox are unchanged, and no room Durable Object or lifecycle is
involved. The subsequent positive user smoke result does not establish exact
two-account notification timing or the full acceptance matrix. Those remain
separate from this server recovery proof, tracked in
`docs/superpowers/plans/2026-09-04-invitation-delivery-reliability.md`.

The current Chrome-only delivery slice accepts only HTTPS subscriptions on
Chrome's FCM push host, caps active push-enabled extension installations at five
per account, and uses bounded delivery concurrency with a network timeout.
Permanent failures are pruned without exposing push endpoints or raw provider
responses to clients. Supporting another browser requires an explicit provider
allowlist addition and staging proof rather than accepting arbitrary push URLs.

Room invite creation now uses the service-role-only
`create_room_invite_atomic` Postgres RPC. Room validation, accepted-friend or
group recipient resolution, invite creation, and recipient-snapshot creation
commit in one transaction. A sender-scoped action ledger makes the extension's
stable `clientActionId` retryable, caps new actions at 20 per minute, and keeps
the request payload bound to that identifier. Requests are capped at 100
resolved recipients. Repeated direct/group targeting for the same room and
recipient returns existing state, including declined or expired state, and does
not schedule another push invalidation. The migration is additive: historical
invite rows remain readable and are not destructively rewritten.

The host invite panel reloads canonical sent invites when opened and keeps each
target labeled `Pending`, `Accepted`, or `Invited`. The create response exposes
whether a new recipient snapshot was created, allowing the UI to distinguish a
real send from an idempotent or semantic duplicate.

The schema still assigns `expires_at` with a 12-hour default, but the deployed
v2 inbox and action RPCs do not use it as a product deadline. They retain the
field and old functions for rollback compatibility: a pending invite remains
actionable while its room is active, then reconciles once to non-actionable
`Missed` for 24 hours after room end. Removing the compatibility column or old
functions is separate future cleanup, not part of this handoff.

## Runtime Environments

Local development:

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

`staging.anidachi.app` is an internal tester surface. It must stay
password-gated, noindex, excluded from the sitemap, and absent from production
SEO/marketing pages. It may appear in internal env vars, OAuth callback
allowlists, staging extension builds, and internal docs.

Production:

```txt
Web: https://www.anidachi.app
API: https://anidachi-api-production.vladislav-gul7.workers.dev
WS:  wss://anidachi-api-production.vladislav-gul7.workers.dev
```

The custom Cloudflare Worker domain should eventually hide the account subdomain,
but the current Worker URLs above are the active endpoints.

Worker release guardrails:

- `deploy-api` validates the release ref and may run only from `staging` or
  `main`.
- Worker deploys run a Wrangler dry-run before the real deploy.
- Staging Worker smoke can be run with `pnpm smoke:worker:staging`.
- Staging and production Worker names must stay distinct.

Code promotion follows PR merge. In the October 2 local release candidate,
staging Worker delivery remains automatic; production Worker delivery requires
manual dispatch from main with the exact verified `production_ready_sha` after
schema and compatible Web are ready. This guard is not yet deployed. Other
release workflows retain their documented triggers; never dispatch a release
from a feature branch. See the production preparation section above.

## Extension Channels

`local`:

- Extension name: `Anidachi Local MVP`
- Stable unpacked ID: `nkinhhgigcflmfhilmcakbkongcpkfnl`
- Built for local development and broad site experiments
- May use broad permissions locally

`staging`:

- Extension name: `AniDachi Staging`
- Stable unpacked ID: `ndkfphbchhfephdodcpehdcoclojagje`
- Built as a repository-controlled tester artifact; no store item is required
- Uses staging web/API endpoints
- Uses narrow release permissions for YouTube, Crunchyroll, Anidachi web, and
  staging Worker hosts

`production`:

- Extension name: `Anidachi`
- Stable production/store ID: `gpkolofebdhfpapbbgdkdkmlmjfidgmn`
- Uses the owner-supplied public manifest key; web login requires the matching
  production `ANIDACHI_EXTENSION_CLIENT_ID` configuration and deployment
- Uses production web/API endpoints
- Uses narrow release permissions for YouTube, Crunchyroll, Anidachi web, and
  production Worker hosts

Build commands:

```bash
pnpm build:extension:staging
pnpm validate:extension:staging
pnpm build:extension:staging:local-broad
WXT_EXTENSION_VERSION="<reviewed-store-version>" \
WXT_BUILD_ID="<full-approved-source-sha>-production-<release-id>" \
WXT_VAPID_PUBLIC_KEY="<production-public-key>" pnpm build:extension:public
pnpm validate:extension:production
```

The default staging build is release-safe and uses narrow permissions. The broad
staging build is an explicit local-only command for development experiments and
writes to `anidachi-extension-staging-local-broad`, never to the narrow staging
candidate. The same source code produces every channel build. The
channel-specific behavior is selected through build environment variables in
the build scripts.

## Last Recorded Legacy Staging Artifact

The last staging artifact explicitly recorded in this document was generated
from commit `50c80a0`:

```txt
<repo>/anidachi-extension-staging.zip
<repo>/artifacts/anidachi-extension-staging-50c80a0.zip
```

Manifest checks:

```txt
name: AniDachi Staging
version_name: 50c80a0-staging-20260730171210
```

For new testing, prefer the latest `Build Extension` artifact from the
`staging` branch unless a PR records a more specific artifact.

## Current Product Behavior

The extension currently supports:

- YouTube and Crunchyroll content-script overlay;
- an ordered source-adapter registry with shared HTML5 core behavior and
  isolated Generic, YouTube, and Crunchyroll provider modules. This extraction
  preserves the existing winner-first behavior. YouTube overlay mounting is
  restricted to full watch pages so feeds, previews, Shorts, and embeds remain
  untouched;
- deterministic adapter replacement and suspension without recreating the room
  session. Provider geometry subscriptions are disposed before replacement,
  and stale callbacks from the previous player are ignored;
- independent YouTube and Crunchyroll player-chrome geometry. Shared overlay
  layout consumes only normalized safe insets and anchors from the active
  adapter;
- first-class provider-pinned room sources. YouTube and Crunchyroll rooms can
  switch only within their own provider, and the Room Worker rejects conflicting
  provider updates;
- YouTube finite-VOD synchronization with fail-closed transition detection,
  local advertisement isolation, 500 ms host-buffering debounce, authoritative
  playback rate, and explicit user-gesture recovery after autoplay blocking.
  Real-ad and two-profile staging acceptance remain required before PR #148 can
  leave draft;
- a compact room panel with an edge-intent launcher: while the panel is closed,
  the top pill stays hidden until a deliberate top-right hover reveals it; the
  open panel pins the pill in place as its close control;
- an `Interface` settings section with immediately applied, profile-local
  visibility preferences stored under `local:interfacePreferencesV1`. The main
  control can retain its edge-intent auto-hide behavior or remain visible.
  An open panel and keyboard focus continue to pin it regardless of the
  selected preference. Microphone mode, publication, and speaking activity do
  not change the main control's visibility or add a microphone badge there;
  voice indicators remain on participant pills and video bubbles;
- an active-room-only side voice rail with `Smart` and `Always visible` modes.
  Smart preserves quiet-hide, speaking-compact, and deliberate edge expansion.
  Always visible keeps eligible no-video participants compact and expands only
  the hovered, focused, or actively adjusted participant. Mounted video
  participants are still excluded, the current user never receives listener
  controls, and remote volume/mute remains local to the listener;
- sign-in through the web app with Google/Discord;
- room creation and invite copying through the website/API/Worker flow;
- WebSocket room join and playback sync;
- reactions and live chat input backed by one dependency-free Unicode emoji
  catalog. The composer picker is scrollable, and while the composer is open
  global quick-reaction shortcuts are suspended so digits remain normal message
  input even inside the extension's closed Shadow DOM. The quick-reactions
  enabled state and shortcut assignments are local preferences and survive
  supported-site navigation;
- Ghost Cam camera bubbles. They continue to adapt to provider player controls,
  but pointer approach temporarily pins the active safe insets so a bubble does
  not move away during volume interaction. The travel corridor is observed
  passively rather than rendered as a pointer-catching layer, leaving native
  player controls outside the visible bubbles clickable;
- an account-scoped `Room` settings section controls only the next newly
  confirmed room. Microphone startup can use the last explicit mode, Push to
  talk, or Open mic; camera startup can use the last explicit choice, Off, or
  On. The defaults apply immediately to later create/join operations without an
  Apply button, but never mutate an already active room. Camera remains Off by
  default. Same-room network reconnect and same-tab YouTube/Crunchyroll page
  navigation preserve the active room's explicit media intent. Leaving or
  ending the room, signing out, switching account, tab close, and browser
  restart still stop current capture. Restored Open mic or camera-on intent can
  start publication only after exact room/account validation, an authoritative
  media seat, and P2P readiness. Automatic safety resets do not overwrite the
  account's last explicit camera or microphone choice;
- one extension-local Overlay Layout Engine V2 now drives both the live camera/chat
  geometry and the Layout editor. It stores only grid intent under
  `local:overlayLayoutPreferencesV2`, previews one camera leader plus three
  followers, derives chat height from typography and message count, adapts to
  player controls and reserved AniDachi UI without rewriting saved preferences,
  keeps the full four-seat camera geometry reserved while rendering only
  occupied camera slots,
  previews editor drafts against the same measured runtime context in both the
  miniature and a pointer-transparent live ghost layer, starts drag from the
  resolver's actually displayed logical placement, supports bottom-edge chat
  alignment, clears ghosts after Apply, keeps real chat/cameras below the open
  settings panel, and persists changes only after an explicit successful
  `Apply`;
- one microphone publication lifecycle shared by `V`-only Push to talk and
  explicit Open mic. Selecting Open mic starts continuous publication only
  after the exact room session, listener, media seat, snapshot, and P2P
  controller are ready. The active mode is stored per sender tab in
  extension-owned session storage and survives same-room source changes and a
  tab reload. The last mode explicitly selected by the user is also stored as a
  separate account-scoped local preference. A new room resolves the `Room`
  startup setting against that last explicit choice; missing, malformed, or
  another account's data falls back to Last used and then Push to talk. A
  pre-snapshot media-seat gap pauses publication without erasing current intent;
  an authoritative seat revoke or terminal microphone failure stops capture and
  normalizes only the current room back to Push to talk without overwriting the
  user's preference. Leave/end, sign-out, account change, tab close, and browser
  restart stop current capture; a later explicit create/join applies the saved
  preference only after all room and media-readiness gates pass;
- local and remote speaking indicators are measured independently from
  transport flow: quiet Open mic remains published without appearing to speak
  or triggering audio-stall recovery, while sender/receiver audio levels drive
  the green treatment and a local-track RMS fallback covers the period before
  a sender exists. Push to talk is the deliberate exception: local and remote
  indicators activate immediately while `V` is held and clear on release;
- per-listener participant audio mix controls: each remote media-seat
  participant can be muted or adjusted locally from the side voice pill or the
  matching video-bubble contour. Preferences are versioned, validated,
  account-scoped, applied before remote playback, and survive camera/track
  replacement without changing the remote microphone or RTP flow;
- camera and microphone publication are independent. Camera off/on does not
  stop Open mic, microphone stop does not remove healthy video, and rapid
  answerer-side camera transitions coalesce their required renegotiation instead
  of dropping the latest direction change;
- live P2P voice does not duck Crunchyroll or YouTube player volume. Dictate
  reactions and their speech-recognition/player-ducking runtime have been
  removed;
- WebRTC P2P media with Cloudflare TURN fallback;
- no active LiveKit/SFU media path: the legacy extension transport, Worker
  `/livekit/token` route, local `infra/livekit` helper, and `livekit-client`
  dependency have been removed;
- local extension ICE fallback now includes Cloudflare STUN
  (`stun.cloudflare.com:3478`) before Google STUN, so the
  unauthenticated/no-room-token path no longer depends on Google-only STUN.
  `stun.cloudflare.com:53` was removed after real logs showed repeated Chrome
  701 timeouts on that candidate;
- P2P peer connections use `iceCandidatePoolSize: 2` with normal
  `iceTransportPolicy: "all"` outside explicit relay diagnostics, and the
  selected candidate pair is logged as compact direct-vs-relay telemetry without
  candidate strings, IPs, URLs, or participant ids;
- `/ice-servers` relay readiness diagnostics: Worker responses expose safe
  STUN/TURN URL counts plus `hasTurn`/`hasTurns443`, and configured Cloudflare
  TURN responses fail closed if they collapse to STUN-only after browser-blocked
  TURN URLs are filtered;
- Cloudflare TURN credential resilience: configured Workers keep a hot
  module-level cache of the last valid short-lived Cloudflare ICE payload.
  Fresh cached credentials are served without refetching, and a still-valid
  cached relay payload is served if Cloudflare's credential API is temporarily
  unavailable. Authenticated extension media setup no longer silently replaces a
  failed relay fetch with STUN-only defaults unless a build-time fallback also
  contains TURN;
- debug SDP summaries now record negotiated codec/FEC/RTX signals so Teleparty-
  style production A/V choices can be compared against actual AniDachi browser
  behavior before changing topology;
- WebRTC codec preferences are now applied before offer/answer creation:
  audio prefers browser-supported RED first, then Opus fallback; video keeps
  lightweight broadly-supported codecs first while preserving RTX/FEC entries
  when the browser exposes them. Local offer/answer SDP is then narrowly
  normalized for the negotiated audio/Opus payload so `useinbandfec=1` and
  `usedtx=1` are present for lower-bandwidth push-to-talk and ambient silence;
- stats-backed remote voice activity: inbound WebRTC audio bytes/packets/level
  can confirm or clear active-speaker state while a remote peer is expected to
  be talking after `voice-start`; after `voice-stop`, residual RTP/DTX movement
  cannot relight the mic badge by itself;
- Push to talk activity follows the held control on both sides: `voice-start`
  carries the active microphone mode, so local and remote PTT indicators appear
  immediately on key-down and clear on `voice-stop`; Open mic indicators remain
  tied to measured speech;
- push-to-talk audio is no longer coupled to camera visibility: voice-only room
  participants can enter or remain in the P2P media mesh without requiring
  `cameraEnabled`, so turning a camera off does not tear down the peer connection
  that carries audio;
- automatic remote-audio stall recovery: while remote voice is expected,
  connected inbound audio with missing or stalled packet/byte flow is
  classified from WebRTC stats and triggers throttled ICE recovery without a
  user-facing reconnect button;
- proactive P2P ICE recovery on browser `online` and Network Information
  `change` signals, covered by the real-WebRTC short network-loss harness;
- automatic remote-video stall recovery: expected connected remote video is
  checked through inbound WebRTC stats; when `framesDecoded` is available it is
  the authoritative health signal, with `bytesReceived` used only as a fallback
  for browsers that omit decoded-frame counters. Missing or stalled decoded
  frame flow triggers throttled ICE recovery without a manual reconnect button;
- P2P signaling replay fenced by current room/source generation;
- controller-level duplicate SDP/ICE protection in the extension media engine:
  exact repeated `offer`/`answer` SDP and ICE candidates are fingerprinted and
  dropped before being applied, while voice/control signals remain live;
- live `SOURCE_CHANGED` handling: the Worker increments `sourceGeneration` on
  host source changes and the extension resets stale P2P queues;
- Cloudflare Durable Object WebSocket Hibernation core for room sockets:
  versioned socket attachments, constructor rebuild from `getWebSockets()`,
  SQLite-backed room snapshot and P2P replay/sequence state, raw `ping`/`pong`
  auto-response keepalive, JSON `PING` compatibility for old clients, and a
  Workers-runtime forced wake test for existing sockets, host state/source
  snapshots, camera state, raw keepalive, and P2P replay;
- on the current room/P2P hardening branch, Free-room usage is now accumulated
  in one SQLite-backed Durable Object record only while a live host and guest
  are joined. `ROOM_SNAPSHOT` carries the cumulative value for reconnect-safe
  countdown display. Worker waits for the existing internal Web callback to
  acknowledge one service-role-only RPC that atomically applies usage and ends
  the room before it persists the terminal tombstone. The additive staging
  migration, shared callback secret, matching Web deployment, and matching
  Worker deployment were rolled out in that order on 2026-07-13. Automated CI,
  room/P2P E2E, Web smoke, and Worker smoke passed; real two-client acceptance
  remains required before promotion. The first manual host-end check exposed a
  missing Vercel `ANIDACHI_API_INTERNAL_BASE_URL` and correctly failed closed
  with `502`; the staging URL was configured, Web was redeployed, and a real
  staging room then transitioned from `live` to persisted `ended` state;
- debug export from the extension panel. Routine page/content diagnostics are
  bounded in memory and sanitized: titles, user text, identifiers, tokens, and
  attestations are absent, while the explicit support export remains available.
  The overlay uses a closed shadow root. Account-only sign-out requires a trusted
  UI event and is bound to the exact validated extension account and refresh-token
  family; it does not use room authority. Manual room end requires a trusted UI
  event, while manual and quota room end use per-tab authority issued by the
  background from authenticated create/connect, with a persistent, non-reused
  session generation and exact current account, room, host role, and generation
  checks before the server's final authorization. Playback and Watch History
  behavior are unaffected.

The extension still does not host, proxy, record, or distribute source video.

## Single Active Room Session Foundation

The single-active-room invariant was accepted on `staging` and promoted to the
technical `main`/production baseline on 2026-08-23. PR #231 merged to `staging`
as `f511b4dcb805e8959412213e00a2499f12f2b8be` after the additive migration
`20260823090624_single_active_room_sessions.sql` was applied there. Supabase now
owns one server-only active-room assignment per authenticated user, while the
existing room Durable Object remains responsible for live presence, same-room
takeover, disconnect grace, and room termination. No new service, heartbeat,
queue, env variable, secret, TURN, Blob, Stripe, or release path was added.

The accepted baseline behavior is:

- one authenticated user can have only one live room across YouTube,
  Crunchyroll, tabs, browser profiles, and devices;
- a second different room fails with `ACTIVE_ROOM_CONFLICT`, while an explicit
  same-room open may take over from the older session;
- closing the active host tab ends the room, while closing a guest tab removes
  only that guest;
- reload, Back/Forward Cache restore, and a brief offline interval preserve the
  same tab session within the 60-second grace period;
- a stale superseded tab cannot release the winner, and a fresh normal provider
  tab does not silently restore a closed room;
- room finalization releases matching durable assignments idempotently.

The current feature branch additionally implements the following behavior,
which is locally verified but still pending staging and two-profile manual
acceptance:

- 2026-09-01 MVP lifecycle correction: a real browser-tab close is again an
  explicit exit. Before the bounded request, the background persists a settled
  exact-departure job for the closing room/user/participant session. Terminal
  acknowledgements retire that job; timeout, transport, MV3, and temporary
  authorization failures retain it for Chrome-alarm/startup/online retry before
  only the matching tab-local record is cleared. Reload, BFCache, sleep, and
  temporary network/WebSocket interruption retain the Worker's existing
  60-second reconnect grace, and socket disappearance plus the signed callback
  remain the independent fallback. The current extension no longer keeps a
  local post-close recovery card or exposes a broad Leave/End-active-room
  action from a conflict notice. When `acquireRoomTabLock()` can acquire a
  working Web Lock, a same-browser room tab is shown as already open. If Web
  Locks are unavailable or fail, the client proceeds and the server-owned
  active-room assignment remains the authority across tabs, profiles, and
  devices. An
  explicit Create-room conflict is informational and mutation-free: the
  extension performs no hidden departure, no retry, and no replacement of the
  current host or guest session. The atomic database RPC rejects a guest's
  attempted host-room creation without changing the guest assignment or
  creating an orphan room. Returning to a deliberately left room still uses an
  invitation.
  Chrome extension reload/update is also no longer exposed as a one-minute
  active-room conflict: because Chrome clears `chrome.storage.session` during
  that lifecycle, the provider tab now retains only a non-authoritative
  `roomId` and opaque account scope in page `sessionStorage`. The restarted
  extension accepts the hint only for the same authenticated account, mints a
  fresh trusted participant session with camera Off and Push to talk, then
  performs the existing same-room takeover immediately. User ID, participant
  session, and room authority are never stored in the page; mismatched or
  malformed hints are discarded, and explicit leave/end/terminal cleanup
  removes the hint. The 60-second Worker grace stays reserved for real
  transport interruption rather than becoming a UI wait. Local proof:
  extension check and 1515/1515 tests; Web 386 passed/3 skipped;
  API check, 166/166 unit tests, and 37/37 runtime tests; room harness 39/39;
  and real-WebRTC harness 26/26. A focused SQL regression was added for guest
  create conflict, unchanged assignment, and no orphan room; local Supabase
  execution is pending because the Docker runtime was unavailable. The staging
  artifact `e3345f3-staging-20260901162121` was rebuilt, validated, and
  synchronized byte-for-byte to both approved unpacked test folders (manifest
  SHA-256 `3b63d2558000e3fab2d4890c1d490165296c85b22e946c74471db1d3ad657823`).
  Loaded two-profile
  close/reload/invite/create-conflict acceptance is still pending.

- explicit guest departure atomically releases the authenticated user's exact
  Supabase active-room assignment before sending bounded live Worker cleanup;
  detach success, stale responses, timeouts, and transport failures never
  turn a durable leave into an error. The Worker-owned 60-second passive alarm
  callback is retained for unexpected disconnects, while real tab close first
  persists exact retry ownership and then uses the bounded durable-departure
  request with Fetch keepalive before local cleanup;
- normal extension leave uses only the exact-departure contract and treats
  public `stale` as the legacy-compatible no-assignment success. The shared
  protocol and current extension still accept `already_departed` for forward
  compatibility, but current public Web routes do not emit it. Normal leave
  never invokes active-room recovery automatically. The server recovery route
  remains compatible with older artifacts, but the current extension does not
  expose a broad role-specific Leave/End action from a conflict notice;
- every new prepared room operation receives a fresh server-visible
  `participantSessionId`, including a new same-room/account/tab attempt, while
  confirmed camera and microphone preferences are preserved separately. Before
  each connect fetch, the background also persists a fresh exact `may-commit`
  generation.
  Matching passive/explicit cancellation marks only that generation
  cleanup-owned and duplicate signals coalesce, so older completion, alarm,
  exact departure, and local-clear paths cannot touch a newer participant
  session. HTTP/token success moves the job to `handoff-pending`; it retires
  only after the same tab/room/user/session/generation receives its first
  authoritative `ROOM_SNAPSHOT` over the joined room WebSocket. Closing before
  that acknowledgement claims and exact-cleans the job, while an MV3 restart
  waits out a separate 60-second handoff bound (45-second socket liveness,
  maximum 8-second reconnect delay, and a 7-second scheduler margin) before
  cleanup. Snapshot acknowledgement starts before history/event/transport
  consumers run and is retried after a transient reject or negative response
  with exponential 250ms-to-4s backoff while that exact socket remains current;
  success stops the loop, and close or replacement cancels it. Failure or
  ambiguity retains the observing job. Persisted data
  contains only stable room/user/session identity, the non-secret generation
  watermark, and bounded timing metadata. A pre-admission job remains
  `may-commit` across Manifest V3 restart, so pre-settlement `stale` cannot erase
  it. Generic drains pre-arm a replacement one-shot alarm before auth/network
  awaits. A canceled live completion marks only its current generation settled
  and drains immediately; an orphaned worker uses the client's 60-second abort
  through response-body parsing, the connect route's 60-second maximum, and a
  15-second margin from admission begin before terminal stale is safe. It waits
  for matching auth without a perpetual alarm loop, has no cleanup TTL, and
  cannot clear a replacement session. After snapshot acknowledgement, real tab
  close attempts exact durable departure; only an unexpected socket or network
  interruption relies on the Worker's retained 60-second grace;
- the staging gate allows authenticated internal `POST /api/internal/**`
  callbacks to reach their own service-secret authorization while retaining the
  human gate for all other staging requests.

Fresh local verification for the feature branch on 2026-08-31 includes protocol
check and 141/141 tests; API check, 166/166 tests, and 37/37 runtime tests; Web
check and 385 passed/3 skipped tests; extension check and 1507/1507 tests; room
harness 39/39; real-WebRTC harness 26/26; root check/test (6 Turbo tasks each);
the rooms-profile `dev:check` command (exit 0); and staging extension build plus
artifact validation. Generated staging folders and ZIPs remain ignored. This is
code and harness evidence, not staging or two-profile acceptance. Two-profile
YouTube/Crunchyroll acceptance remains pending until this candidate is deployed
and manually exercised.

Evidence for the original accepted baseline includes successful migration runs
`32637163596` and `32637269784`, CI `32637269772`, API deployment `32637269793`, extension build
`32637269796`, Vercel deployment `dpl_D9iXtfYyux52dRp46wucA8VKcM86`, Worker
smoke, and exact artifact
`f511b4dcb805e8959412213e00a2499f12f2b8be-staging-125` with SHA-256
`58a5b07f08bbef7031205244959f536087791a2245887bcd8f63d2dd7442fb8b` loaded
in both established test profiles. Manual two-profile acceptance confirmed the
host/guest conflict paths, pause/seek/rate sync, reload, brief offline recovery,
guest and host tab-close semantics, same-room takeover, stale-close safety,
old-link behavior, popup cleanup, and Crunchyroll Watch History continuity.
YouTube Watch History was intentionally disabled during that last history check
and is not claimed by this observation.

Production promotion preserved the database-first boundary. Migration PR #234
merged as `d971f17e15bccfb02c13849cb9d5ed745d86d974` and applied
`20260823090624_single_active_room_sessions.sql` plus the forward-only input
validation migration `20260823132355_single_active_room_input_validation.sql`.
Fresh runtime PR #236 then merged the exact frozen `staging` tree
`c935cc2a8e5f99a3260b66d855f6279e9a7cfde3` as final `main` SHA
`6f8b90256a06b73cc2cf912f151cbbf9ebafd0a7`, with an empty migration diff.
Production CI `32644176866`, migration no-op `32644176860`, Worker deployment
`32644176861`, and private extension build `32644176856` succeeded. Vercel
deployment `dpl_DmwVzrNwX2pfSFRo9x7dXT4RQY8V` is Ready on that exact SHA, the
production Worker smoke passed on version
`c2cc7ccb-041b-4e51-be2f-0a2593796f67`, and the production extension artifact
validated as `6f8b90256a06b73cc2cf912f151cbbf9ebafd0a7-production-126` with ZIP SHA-256
`cd23fdc295fbab396e94c262e56d7e06a14b0e4365b2cec31d74ba540ebf3972`.

This is a technical production baseline, not a public launch or authenticated
production acceptance claim. The Chrome Web Store was not accessed, the
production extension artifact remains private and unpublished, and production
extension authentication remains fail-closed until a public identity is
approved. The promotion does not replace the still required real TURN-relay
and two-network P2P evidence. Explicit tab close is immediate; a browser crash
or long offline interval relies on the 60-second fallback. Conflict wording and
other visual polish remain normal UI/UX work.

## Watch History v3 Staging Activation

The separately authorized 2026-09-05 staging transition is complete: schema
prerequisite PR #265 (`9328428e`) applied both reviewed migrations before runtime
PR #264 (`56dbd901`). The matching website is READY on `staging.anidachi.app`.
The exact CI extension `56dbd901...-staging-139` was validated and synchronized
byte-for-byte to both established tester folders, with old artifacts backed up.
Authenticated Crunchyroll and loaded-extension acceptance remain open; folder
synchronization is not proof of browser reload. Technical `main` remains at
`54a154b7` with Watch History v2 and was not promoted. Deployment evidence, scoped
reset counts and preservation checks are in `docs/watch-history-v3-staging-verification.md`.

Schema 3 keeps Supabase/Postgres as the only durable authority and stores one
progress row per logical provider episode. The latest actual raw watch/audio
variant remains resume metadata. Bounded catalog snapshots and raw aliases provide
canonical identity, current regional availability, localized provider labels, and
server-owned exact title/season aggregates. Partial, missing, changing-region, or
overflowed evidence suppresses exact totals; a failed same-region locale refresh
keeps the last committed exact bundle.

The clean-start transition resets only reviewed Watch History data, advances the
history generation, and makes old v2 SQL/HTTP writers terminal. Accounts, auth,
subscriptions, rooms/memberships, social/invite/Recent People data, interface/media
settings, YouTube history consent, and monotonic server order are preserved. The
extension clears old history cache/outbox/current observations and migrates only a
validated owner-bound YouTube preference state; unrelated extension settings are
not cleared.

Final review fixes bind website mutation intent to the rendered owner before any
write, retain omitted historical seasons with honest current 0/0 metadata, and
retry interrupted legacy-storage cleanup without overwriting v3 consent/progress.
The forward read fix is migration `20260905083000`; applied migration files remain
unchanged. Dedicated local proof now includes the 39-migration chain, 13 pgTAP files /
654 assertions, a populated transition with three blocked already-entered v2 calls,
five actual RPC pages, 13 catalog list/detail states, the 2,000-episode bounded
benchmark, web/extension checks and suites, and 17 website TSX tests. Final
controller gates at product commit `4d7f395` pass root check/test (six tasks each;
four unchanged tasks cached), a fresh 41-test API runtime run, staging artifact
build/validation, and real-component headless Popup 6 / website 7 cases. The scoped
final re-review closes all three findings with no new breakage; this is local code
approval, not deployment acceptance. Exact commands, measurements, guard
requirements, lint notices, the earlier local-port-54322 harness incident, activation
order, rollback constraint, and open authenticated-provider/staging gates are in
`docs/watch-history-v3-local-verification.md`.

### Watch Drawer Follow-up (2026-09-05)

Branch `codex/watch-drawer-refresh` adds two reviewed checkpoints after the
staging activation above: `dd5c2a9` stabilizes history refresh and presentation;
`7474001` restores canonical Crunchyroll series covers and consistent image-error
fallbacks in Popup and website. The user subsequently authorized publication via
the feature PR into `staging`, without promotion to `main` or production. The
staging PR records the exact merge, CI, Vercel deployment and smoke-test receipt;
the local verification below is not itself evidence of a successful deployment.

Concurrent owner-bound refreshes share work, superseded reads are not reported as
network failures, and automatic recovery only clears a read warning after a
successful canonical response. Submitted actions survive same-owner focus reads
while account, generation and deletion fences remain enforced. Open-drawer title
positions, episode ordering, disclosure defaults and confirmed completion remain
stable across playback checkpoints; completion does not change row geometry.

Series artwork is optional enrichment of the existing progress event: use the
matching series object and captured provider locale, validate the URL, and bound
the optional request to 2.5 seconds. Failure preserves resolved progress and any
existing observation artwork. Image failures keep a fixed-size placeholder, with
another image attempt when the URL changes; the website also handles failure
before hydration. No SQL schema, server API, room/P2P or consent change is included.

Fresh local closeout proof: root test/check completed all 11 Turbo tasks without
cache reuse (protocol 145, API 201, extension 1,680, web 431 passed with four explicit
opt-in skips), plus all 19 website component tests. Isolated real-component browser
checks cover completion/pending-ack cycles, order/disclosure/scroll stability,
reduced motion, real CDN covers, broken-image recovery and narrow website layout.
Review found no Critical/Important issues; an additional deferred in-flight
subscription follow-up test remains a nonblocking coverage improvement.
The narrow staging-channel build and artifact validation are local checks; the
existing dynamic-import bundler warnings remain nonblocking. Generated artifacts
and browser fixtures are not committed. This closeout does not resynchronize the
two established tester folders or reload a browser. The user reported basic
tracking, presentation and cover loading working; this does not close the full
authenticated catalog/locale acceptance matrix recorded in the active v3 plan.

Rollback these follow-ups through a reviewed revert of their feature commits and
the previous staging artifact; no database rollback is required. Continue design
work from this checkpoint. Production promotion still needs separate authorization
and the applicable staging acceptance gates.

### Watch Drawer Browse Staging Delivery (2026-09-05)

Branch `codex/watch-history-browse` retains the extension/UI candidate at
`bf260d7e858bbd721820a2c7a4ee5532ac924542`. The final server review found an
episode-label search gap; its server-only fix is
`a92dbdc6bf631af775742014246b1fb97f151e84`, with fresh guarded SQL/RPC evidence.
The strongest-model final source review and the scoped re-review of that fix found
no remaining issue; the local implementation and handoff are complete. The user
subsequently authorized staging delivery and both established tester folders.
Database-only [PR #268](https://github.com/AniDachi/anidachi-LP/pull/268) precedes
runtime [PR #269](https://github.com/AniDachi/anidachi-LP/pull/269); their release
receipts record the actual migration, deployment, smoke and artifact outcomes.
The pre-rollout rollback anchor is PR #267 at `f2fafb29`. Technical `main` remains
at `54a154b7` with Watch History v2 and is not part of this delivery. Publishing
or synchronizing folders alone is not authenticated user acceptance or browser
reload proof. The first preview exposed a test-only Next.js reserved `module`
binding; `caa1ecc8` renames it without changing runtime or test behavior.

The database remains the durable authority. Canonical personal progress and
title/season aggregates do not change under search or filters. New bounded reads
filter eligible history before pagination by Mine/Together, search, local-day UTC
bounds, participant, and owner-private My groups provenance. A group association
requires authenticated invitation context plus actual overlapping owner/recipient
observations in the same verified room generation. It is not a second group
progress record, does not grant members history access, and is never inferred from
current membership, names, links, or invitation acceptance alone. Old ambiguous
sessions remain ordinary Together history without backfill.

The extension keeps browse responses out of the canonical account cache and binds
each request and cursor to the rendered owner, history generation, complete query,
scope, and local invalidation revision. The drawer removes destructive controls,
keeps website history management, moves the existing YouTube choice to History
settings, and preserves its account and optimistic-rollback fences. No room event,
Worker, media, capture, auth, notification, catalog traversal, polling, service, or
consent-policy boundary changed.

The approved specification, implementation plan, and exact local evidence are:

- `docs/superpowers/specs/2026-09-05-watch-drawer-browse-design.md`
- `docs/superpowers/plans/2026-09-05-watch-drawer-browse.md`
- `docs/watch-drawer-browse-local-verification.md`

The `codex/watch-history-fast-reopen` follow-up separates saved
read availability from refresh freshness. Ordinary progress leaves bounded
account/query-owned Mine/Together results displayable while they revalidate;
generation, account departure, deletion and consent still fence reads. The
extension read cache uses persistent local storage, not the canonical cache or
outbox. An opt-in titles response supplies up to eight exact-query episodes per
title and explicit continuation, so opening a title does not require another
initial HTTP request. New shared observations can appear as **Pending sync** only
without filters; they do not invent confirmed sessions or group provenance.
Its completed local evidence is in `docs/watch-history-local-read-verification.md`;
implementation is tracked in
`docs/superpowers/plans/2026-09-05-watch-history-local-read.md`. The user subsequently
authorized coordinated staging delivery and both established tester folders.
Database-only PR #270 must apply `20260905145315` before the matching runtime PR
from `codex/watch-history-fast-reopen`. Their release receipts record the exact
migration, CI, Vercel, smoke and artifact outcomes. Main/production remain outside
this delivery; deployment and folder synchronization do not prove browser reload
or authenticated user acceptance.

Rollout must remain database-first: apply the additive migration, deploy the
reviewed matching Web runtime, build the matching narrow staging extension, then
perform authenticated staging acceptance with newly organized group viewing and
actual participation. Rollback keeps the additive data and restores the prior v3
Web/extension consumers; restoring the writer entry point, if required, uses a
reviewed forward migration and never drops history. Each rollout or rollback step
requires separate authorization.

## Known Fragile Areas

### Current Local UI Checkpoint

The local-read follow-up above was delivered through PRs #270/#271 to staging
`4f4e17d2`. The user reported normal history behavior after testing; that does not
close the broader authenticated provider/group acceptance matrix.

The next bounded cosmetic slice is local branch `codex/watch-toolbar-polish`,
based on that staging checkpoint. It changes only the Watch toolbar: one row with
fully readable Mine/Together segments, a flexible neutral search field and an
icon-only Filters button with an active-condition indicator. All controls share
one height and compatible styling. Normal Refresh is removed; initial loading,
screen-reader status and error/storage-recovery Retry remain. Populated and empty
saved results stay visually stable during background reads. Existing search,
filter, account, cache, synchronization, room and provider contracts are unchanged.
Local extension checks/tests and an isolated installed-artifact browser exercise
cover the toolbar, keyboard focus, retry and constrained host widths. User visual
acceptance follows reloading the local candidate; this is not a new staging merge
or production release. Continue cosmetic work top-to-bottom in separate bounded
slices; title/season/episode presentation, other sections and shared-history
product changes are outside this toolbar slice. Do not resume the completed
server/local-read implementation or assume this branch is already on staging.

The user-authorized 2026-09-06 cosmetic follow-ups on this same local branch add
the ivory animated Mine/Together segment, smaller centered profile presentation,
and a funnel icon. Filters now open in a compact non-modal popover above the list
without pushing content down. It dismisses on outside interaction, Escape or
close; explicit dismissal restores trigger focus and preserves selected values.
Condition chips below the toolbar are removed. Reset is inside the popover and
clears filter values while preserving search. Group/participant eligibility,
period/date semantics, account isolation and durable-history contracts remain
unchanged. These are local test-artifact refinements, not a staging merge or a
production release; browser reload and user visual acceptance remain separate.

The next user-approved local slice (2026-09-06) replaces the expanded Crunchyroll
season/episode tree with one season/Specials dropdown, a bounded episode grid and
one selected detail. Main-series counts sit under the title; exact Specials totals
are separate. The grid retains each season's selected episode and scroll position,
uses four rows in the 600 px popup and at most five in taller drawers, and keeps
filter semantics and confirmed completion unchanged. Films and YouTube keep their
respective single-detail and named-video presentations. The earlier provider logo,
count, spacing, wrapping-title and date-limit refinements remain in this candidate.

The full roster needs the additive, read-only Web route
`/api/watch-history/v3/browse/catalog`, implemented locally against existing catalog
snapshots with no migration or env changes. It returns real canonical entries in
pages of at most 50, fences owner/generation/catalog revision, and separates main
and Specials aggregates. The extension supports the currently published Web
runtime: missing/partial catalogs show only known episodes, never guessed cells.
The user subsequently authorized server delivery through separate PR #272,
merged into staging as `a03c0128825c73edcfdf9062a8d85e70148b2423`.
Vercel `dpl_ByCL5o34p44oJE3ZHk8rdReL9EiD` is READY on `staging.anidachi.app`;
CI, room/P2P suites, staging/Worker smoke and the exact catalog route's access
checks passed. The migration workflow confirmed the database was already up to
date. Both tester folders retain the local grid build
`9ee74a7c-staging-episode-grid-local-20260906-r3`. Authenticated HTTP and loaded
grid acceptance remain separate manual checks; main/production were not promoted.
The release receipt is in [PR #272](https://github.com/AniDachi/anidachi-LP/pull/272).
The approved presentation and compatibility contract are recorded in
`docs/superpowers/specs/2026-09-05-watch-drawer-browse-design.md`.

### Personal History And Plans MVP Target (2026-09-08)

The agreed MVP direction is [personal history and plans](superpowers/specs/2026-09-08-personal-history-and-plans-mvp-design.md),
with a separate [implementation plan](superpowers/plans/2026-09-08-personal-history-and-plans-mvp.md).
It supersedes the deferred September 7 Together target. One personal history
combines solo and room playback, gated by each viewer's own Plus/Pro access.
Free accounts do not capture or persist personal progress, including in a paid
host's room. Groups remain private recipient lists; shared group progress,
last-member tracking, shared-name migration and group-to-personal import are
outside this MVP. Watch loses Mine/Together and group/participant filters while
retaining the accepted provider/title/season/episode presentation.

All supported integrations are available on every plan. Room limits belong to
the host: Free has 30 daily hosting minutes, 4 participants, 4 cameras and 4
microphones; Plus has no daily hosting cap, 6 participants, 4 cameras and 6
microphones; Pro has no daily hosting cap, 15 participants, 4 cameras and 8
microphones. Participants include the host. History rights belong to the viewer;
a paid guest must be able to record independently of any host history write.

Tasks 1–9 are implemented and reviewed. Inactive staging delivery completed through PR
#273 (database) and PR #274 (runtime), runtime merge
`c7fbdb5aa1bbad9922dc40b9d557234e762e8d6c`. Final source
`2bf18fba0751b71d3e142d2e16ae4f1bbfedca92` includes original reviewed d2e32e8 and the
independently approved one-line test-only lint correction. The [delivery
packet](releases/personal-history-mvp/README.md) and
[receipt](releases/personal-history-mvp/delivery-receipt.json) record exact identities.

Remote staging has 55 migrations through 20260908072249 and policy version 1 inactive.
Web Ready and Worker 100% match c7fbdb5. Both established tester folders were separately
backed up/hash-verified, then synchronized to final narrow build
`48b5fd8-staging-20260908191943`. Folder delivery is not loaded Chrome proof; Mac locked
remains. Original mixed source is preserved. No main/production or activation occurred.

Task 10 external acceptance remains open: real Stripe TEST disconnected, loaded
provider/MV3 termination, physical media/different networks/forced relay and C04
active-policy recovery. The 177 non-ended legacy DB records are historical inventory,
not 177 confirmed active rooms; future activation needs separately reviewed
Worker-lifecycle reconciliation without bulk end/delete or guard weakening. Old a03c012
is not postactivation recovery. Keep data/epochs and verified compatible policy true
recovery; main/public claims require a separate decision.

### Remaining Product Acceptance

These are intentionally not treated as solved:

- Overlay Layout Engine V2 still requires loaded staging acceptance at compact,
  720p, 1080p, and fullscreen player sizes. The local engine/component suite
  covers deterministic geometry, draft isolation, persistence failure, pointer
  cancellation, and keyboard rollback, but one/four real-camera rendering and
  reload persistence must still be confirmed in Chrome;
- P2P media reconnect and asymmetric join timing still require staging/manual
  acceptance beyond the local harness. The local harness now waits until both
  peers have received a room snapshot with both cameras enabled before measuring
  TTFM, which removes one false-start class but is not a real-network proof.
- Open mic and participant mix controls have direct-first two-browser coverage
  for silence, late join, signaling reconnect, camera off/on, microphone-only
  stop, Push to talk warm reuse, local mute/volume, and remote track replacement.
  Room-scoped mode persistence has reducer and revision-guarded storage
  coverage. Manual loaded-extension acceptance is still required for reload
  restore timing, media-seat revoke, permission denial, account switching,
  overlay/source replacement, four-seat load, and real speaker output on two
  devices.
- Interface visibility preferences have unit, component, full-repository,
  room-harness, and direct-first WebRTC coverage, and the staging artifact is
  validated. Loaded-extension visual acceptance is still required on YouTube
  and Crunchyroll across normal, theater, and fullscreen modes before the
  branch is ready for its PR.
- The local real-WebRTC harness usually selects same-machine `host/host`
  candidate pairs. Relay-only TURN harness mode exists and can use either
  explicit short-lived ICE JSON or the real Worker `/ice-servers` path, but a
  successful Cloudflare TURN relay run (`provider=cloudflare`,
  `configured=true`, `turns:443` present, selected pair is `relay`) plus
  two-network/two-profile staging acceptance are still required before treating
  P2P as proven for users in different networks or countries. The latest
  server/client cache hardening removes one transient Cloudflare API failure
  path, but it is not a substitute for a real relay run.
- A market-readiness claim for video/audio additionally requires a real remote
  participant outside the local network/ISP path, with candidate type, TTFM,
  reconnect, audio, and push-to-talk results recorded. Same-network local tests
  are smoke tests only.
- Hibernation forced-wake behavior and empty-room end alarms have explicit
  Workers-runtime coverage, but staging idle-session/alarm acceptance is still
  pending.
- The simplified Free quota meter is locally covered across presence changes,
  hibernation, repeated end, and atomic rollback-tested Supabase finalization.
  The exact staging migration/Web/Worker rollout and automated smokes passed;
  one normal Free-room lifecycle with two real clients and persisted usage
  verification is still pending. The former global cross-room lease deferral is
  superseded by the accepted server-enforced `active_room_sessions` invariant,
  which limits every authenticated user to one active room independently of
  plan or provider. That invariant does not by itself complete the separate
  persisted Free-usage acceptance.
- Room sources are now strict, provider-pinned, and durably convergent: Web
  creation persists generation 1, the Worker accepts only same-provider
  canonical changes, and its coalesced outbox persists the latest higher
  generation without delaying playback. Reload and late join consume the
  durable source; explicit source-switch UI/commands remain future UI/UX work.
- Watch History v3 is active on `staging`; technical `main` remains on v2.
  Supabase/Postgres is the one durable account-history authority; the extension
  background owns the account-scoped cache/outbox, while Popup and website
  consume the same version-matched response. On staging, authenticated v1/v2 HTTP
  paths return `426 UPGRADE_REQUIRED`; old SQL writers are terminal too. The
  schema-3 reset discards only reviewed test history and preserves surrounding
  product state. An old web deployment alone is not a schema-3 rollback.
- `ROOM_HISTORY_GRACE_AMENDMENT_REQUIRED` is the reviewed Task 9 decision after
  the Task 0 report proved unavailable: Worker-issued shared-history authority
  has mandatory exact scalar claims, a unique `jti`, and `exp = iat + 86,400`
  seconds. New expired authority fails before history/session/participant/Recent
  People mutation, while an exact unexpired 14-day receipt remains idempotent
  after authority expiry. Rejected delayed shared work stays in the extension's
  bounded outbox as `invalid-room-authority` and is never reclassified as solo.
- The additive foundation and Recent People v2 migrations are applied on
  staging through `20260814020000`. A user confirmed the repaired solo
  Crunchyroll -> Popup -> staging website path. The same migrations and exact
  runtime tree are now in the technical production baseline, but this closeout
  does not claim authenticated production, full two-profile/two-network
  acceptance, or two-network/TURN evidence; it is not a production-readiness
  claim.
- The `20260816090000_watch_history_v2_bounded_read.sql` migration was merged
  and applied to staging in ordered prerequisite PR #189 (`6c7e1b1b`); the web
  consumer followed in PR #190 (`847d5e32`). It removes the full-account episode
  aggregation from title pagination with a
  transactionally maintained one-row-per-title v2 projection. A second compact
  projection stores one row per v2 `(user, session)` membership with that
  user's current generation and title key. Its ordering timestamp is canonical
  `watch_sessions.last_checkpoint_at`, the same value returned in the session
  DTO, never participant heartbeat time. Session enrichment reads the latest 20
  through the requester-leading title/order index, then unions each visible
  episode's canonical latest session. Roomless shared tombstones with neither
  `room_id` nor `client_session_key` are excluded and cannot consume a candidate
  slot. Shared session generation stays
  host-owned and is never compared to the viewer's generation. It does not
  truncate observed episode DTO data: a single visible title can still return
  arbitrarily many episode rows.
  Keyset selection uses the projection index before `LIMIT`; normal heartbeat
  writes incrementally advance one summary row, while a delete statement
  recomputes each distinct affected title once.
  An explicit migration transaction first takes a write-conflicting lock on
  settings, then session, participant, and progress sources. This follows both writers'
  settings-first lock order, lets an in-flight writer drain, blocks later
  writers through both v2-only initializers, and prevents a concurrent delete
  from being reinserted by a stale initializer snapshot. A ten-second lock
  timeout rolls the migration back for a safe workflow retry. Maintenance is
  installed before both initial fills. The title fill preserves the maximum
  observation; the locked session fill converges exactly to canonical checkpoint
  and identity state.
  Deep cursors add an indexable timestamp upper bound while retaining the strict
  timestamp/binary-ID predicate. Session enrichment uses the v2 recent-title
  requester/session projection index through a per-visible-title `LATERAL ...
  LIMIT 20`. Participant deletion, including full clear, cascades only that
  user's projection row and leaves another participant's row intact. Session-
  side checkpoint/identity maintenance updates current v2 member projections;
  hard room deletion removes derived rows for the resulting internal tombstone.
  The later additive resource-boundary migration and consumer rollout recorded
  above supersede this old unbounded-row measurement: the active title response
  returns at most eight rows per title with exact counts and continuation, and
  the owner-bound detail response returns at most 50 rows.
- The additive projection/RPC was deployed to staging in a migration-only
  prerequisite PR before the web consumer PR. Production preserved the same
  dependency order through migration-only PR `#227` and runtime PR `#228`.
  Future database/runtime promotions must keep this ordering because database
  and application deploys trigger independently and can expose runtime before
  its RPC.
- The migration-only prerequisite is compatible with the old web runtime, but
  it is not dormant: projection maintenance runs on v2 progress, session, and
  participant writes/deletes. If it must be undone, use the reviewed forward
  cleanup sequence in `docs/release-and-rollback-runbook.md`; never delete or
  rewrite canonical `watch_episode_progress` rows.
- The 2026-08-21 core-foundation-to-UI/UX handoff plan is the accepted staging
  evidence record for the bounded episode-page/receipt lifecycle,
  canonical/durable room source, and room-lifecycle invite semantics. It is not
  authority for authenticated production or market readiness; the separate
  2026-08-22 promotion plan records only the technical `main` baseline. The
  broad 2026-08-18 readiness program and the 2026-08-14 Watch History v2
  foundation plan are historical scope/evidence records; their deferred items
  are not silently treated as complete.
- Custom API domain for hiding the Cloudflare account subdomain is deferred.
- Stripe production webhook appears wired, but end-to-end subscription testing is
  still a separate follow-up.

## Documentation Map

- Project operating manual: `docs/project-operating-manual.md`
- Project architecture and development workflow:
  `docs/project-architecture-and-development.md`
- Current operational state: `docs/current-development-state.md`
- Agent/contributor startup contract: `AGENTS.md`
- Development flow quality plan:
  `docs/superpowers/plans/2026-06-17-development-flow-quality-system-plan.md`
- Active core-foundation-to-UI/UX handoff plan:
  `docs/superpowers/plans/2026-08-21-core-foundation-ui-handoff-plan.md`
- Completed waitlist/CRM durable-storage recovery record:
  `docs/superpowers/plans/2026-08-23-waitlist-crm-durable-storage-recovery.md`
- Environment and secrets matrix: `docs/environment-and-secrets-matrix.md`
- Staging acceptance checklist: `docs/staging-acceptance-checklist.md`
- Release and rollback runbook: `docs/release-and-rollback-runbook.md`
- Project knowledge map / Graphify policy: `docs/project-knowledge-map.md`
- Local Watch History v3 verification and activation boundary:
  `docs/watch-history-v3-local-verification.md`
- Local Watch drawer browse verification and rollout boundary:
  `docs/watch-drawer-browse-local-verification.md`
- Approved Watch drawer browse design and implementation plan:
  `docs/superpowers/specs/2026-09-05-watch-drawer-browse-design.md` and
  `docs/superpowers/plans/2026-09-05-watch-drawer-browse.md`
- Overall architecture notes: `docs/architecture.md`
- Extension release channels: `docs/extension-release-channels.md`
- Site and extension integration: `docs/site-extension-integration-notes.md`
- P2P and experimental features: `docs/experimental-features.md`
- Active room/P2P/realtime hardening roadmap:
  `docs/superpowers/plans/2026-06-07-production-room-p2p-hardening-roadmap.md`
- Active execution program for that roadmap (SLOs, verified defects, e2e harness,
  block-by-block plan):
  `docs/superpowers/plans/2026-06-12-room-flow-p2p-flawless-execution-plan.md`
- Approved extension voice controls and participant audio implementation plan:
  `docs/superpowers/plans/2026-07-27-voice-controls-and-participant-audio-plan.md`
- Approved Interface visibility design and implementation plan:
  `docs/superpowers/specs/2026-07-30-interface-visibility-settings-design.md`
  and
  `docs/superpowers/plans/2026-07-30-interface-visibility-settings.md`
- Historical commercial room/P2P/progress plan:
  `docs/superpowers/plans/2026-06-03-commercial-room-p2p-progress-architecture.md`
- Monorepo migration history:
  `docs/superpowers/plans/2026-06-03-main-repository-monorepo-migration.md`
