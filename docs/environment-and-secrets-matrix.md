# Environment And Secrets Matrix

This document lists where Anidachi runtime configuration lives. It records names,
owners, and verification steps only. Do not add secret values.

## Shared staging on OVH

| Owner | Configuration | How to verify |
| --- | --- | --- |
| GitHub Actions | The staging build includes the staging URL, noindex and the OVH adapter. Keep runtime credentials on the host. | Match the commit and receipt on `/robots.txt` against the accepted artifact before and after testing. |
| OVH owner | PostgreSQL through private PostgREST, a separate private R2 CRM and encrypted recovery copies. Keep the direct Web pool disabled. | Check the ledger before replacement. Test account and history reads and a synthetic form with the owner. Web rollback preserves the current data. |
| OVH owner and staging Worker | Distinct staging session, internal API and notification credentials. Only the public VAPID key goes into the extension. | Exercise sign-in and renewal, a room lifecycle and an opted-in test installation. Keep old subscriptions with a different key out of test sends. |
| Staging service owners | Dedicated Google and Discord clients, approved test recipients, restricted Resend and Stripe Sandbox credentials. | Verify the account after each login and check the Sandbox event and resulting entitlement. Keep live analytics and payment credentials off staging. |

For a SQL change follow the [staging procedure](development-environments.md#data-and-releases) before merge. Historical Preview and Supabase staging settings below are retained for context only. Do not re-enable those writers or copy their tokens to OVH.

## Principles

- Keep secrets in the owning host or provider's protected configuration. Only variable names belong in this guide.
- Build-time settings require a rebuild. After a runtime rotation, check the effective setting through the affected feature without logging the value.
- Staging and production must never accidentally share runtime endpoints.

## Rotating database credential on OVH

On each OVH website the server loader sets `ANIDACHI_DB_TOKEN_EXPIRES_AT`
to the expiry of the current service token in Unix seconds. It keeps the deadline
when it removes an expired token and advances it only with a verified replacement.
The loader owns both values at runtime. Leave the deadline unset on Vercel and
never put a service token in the extension or public configuration.

With a valid user session, check `GET /api/me` before expiry, during a missed
renewal and after replacement. Expect 200, then 503 with `Retry-After: 1` and
`private, no-store`, then 200 for the same user without a new login. A missing
static credential remains a configuration error. Keep the Web build and its
loader together when rolling back.

## Vercel

Retired web host. The settings below also document older deployments. Neither Vercel nor the hosted pool serves the current product. Keep the hosted pool disabled. Each OVH environment owns its application, PostgREST and CRM credentials. Keep them off GitHub and out of Web artifacts.

The [production package](ovh-production-delivery.md) reads the public browser setting `OVH_PUBLIC_AMPLITUDE` from repository variables. The host checks its digest before activation. Never substitute an Amplitude secret or an admin key. An Actions read-only credential scoped to this repository is used on the host for downloads.

### Web settings by environment

The table includes shared variable names whose staging values are supplied by the OVH build or runtime. The word `preview` in a runtime compatibility check is independent of where the site runs.

| Variable | Environment | Purpose | Verification |
| --- | --- | --- | --- |
| `ANIDACHI_WEB_POOL_ENABLED` | Production only for the hosted pool | Only `1` routes selected server queries through the shared transaction pooler. All other values keep HTTP. | Follow [pooler rollout and rollback](web-pooler.md). |
| `ANIDACHI_WEB_POOL_PASSWORD` | Production pool, server only | Independent password for the restricted database login | Verify an isolated account and role statistics in the matching database. |
| `ANIDACHI_EMAIL_LOGIN_ENABLED` | Separate Web runtimes | Exact `true` exposes email-code sign-in after additive migration `20261115125300`; absent/false leaves Google/Discord available | Code request/verification and unchanged account ID on staging; disable and redeploy to roll back |
| `RESEND_API_KEY` | Server only, separate keys per environment | Sending-only key restricted to `anidachi.app`; sender is `AniDachi <notifications@anidachi.app>` | Accepted delivery without exposing recipient/code/provider responses in logs; no click/open tracking |
| `CAMPAIGN_EMAILS_ENABLED`, `CAMPAIGN_SMTP_*`, `CAMPAIGN_TIPS_ENABLED`, `CAMPAIGN_EMAIL_TEST_RECIPIENTS` | Server only, separate SES SMTP credentials per environment | Product emails through Amazon SES; off unless enabled exactly `true` | Follow [campaign emails](campaign-emails.md); a test inbox receives one email and staging reaches approved inboxes only |
| `ANIDACHI_EMAIL_OTP_SECRET` | Server only, independent secrets | Independent random HMAC secret (at least 32 characters) for code/browser/IP/email hashes | Wrong, expired and reused codes rejected; rotation invalidates pending challenges only |
| `NEXT_PUBLIC_SITE_URL` | Production-only variable, split from shared Preview scope on November 7 | Canonical public and browser-context origin, exactly `https://www.anidachi.app` | Verify deployed canonical metadata and same-origin `/api/me/free20-context`: 401 without login, not origin-rejection 403. Preserve the exact staging override; redeploy after changes |
| `NEXT_PUBLIC_SITE_URL` | OVH staging build | Staging origin, expected `https://staging.anidachi.app` | Load staging after password gate |
| `ANIDACHI_EXTENSION_CLIENT_ID` | Production | Public approved store/ZIP identity `gpkolofebdhfpapbbgdkdkmlmjfidgmn` | After deployment, only this client's exact Chromium `/auth` and `/logout` callbacks are accepted; mismatched clients/paths remain rejected |
| `ANIDACHI_EXTENSION_CLIENT_ID` | OVH staging | Public unpacked staging identity `ndkfphbchhfephdodcpehdcoclojagje` | Staging login stays bound to its own identity; production ID is not accepted |
| `NEXT_PUBLIC_ROBOTS_NOINDEX` | OVH staging build | Forces noindex behavior on staging | Check `robots.txt` and `X-Robots-Tag` |
| `ANIDACHI_STAGING_GATE_ENABLED` | OVH staging | Enables app-level staging password gate | Unauthenticated staging request shows gate |
| `ANIDACHI_STAGING_GATE_PASSWORD_SHA256` | OVH staging | Hash of staging access password | Gate accepts known password, rejects wrong password |
| `ANIDACHI_STAGING_GATE_COOKIE_SECRET` | OVH staging | Signs staging access cookie | Gate cookie persists in same browser |
| `ANIDACHI_API_INTERNAL_BASE_URL` | OVH staging | Server-only Worker origin, expected `https://anidachi-api-staging.vladislav-gul7.workers.dev` | Host room end succeeds and the Worker receives `/internal/rooms/:roomId/end` |
| `ANIDACHI_API_INTERNAL_BASE_URL` | Production | Server-only Worker origin, expected `https://anidachi-api-production.vladislav-gul7.workers.dev` | Production host room end reaches the production Worker, never staging |
| `ANIDACHI_INTERNAL_API_SECRET` | Separate per environment | Authenticates Web/Worker room lifecycle calls and invitation-outbox recovery; use a distinct matching value in both runtimes per environment | Host room end completes without `ROOM_END_SYNC_FAILED`; authenticated recovery acknowledges a bounded drain; unauthenticated internal requests return `401` |
| `ANIDACHI_FREE20_ACCOUNTING_ENABLED` | Separate per environment | Exact `true` enables Web Free20 admission, status/warning and credentialed accounting/refresh paths; SQL policy and durable daily-room marker also required | Production enabled November 7 after schema and compatible runtime delivery, then SQL revision 4 activation. Missing/other value fails closed. Follow the [production receipt](releases/free20/production-preparation-2026-11-06.md#production-launch-receipt-november-7-2026); never blindly disable accounting for unsettled rooms |
| `ANIDACHI_FREE20_ABUSE_ENABLED` | Separate per environment | Exact `true` enables signed context and v5 callers, reusing existing environment-specific cookie/installation and internal credentials; no new Worker abuse flag | Staging revision 5 and production revision 4 have both gates enabled after canonical-origin and compatible-runtime checks. SQL independently fences admission including old RPCs. Missing/other value keeps enrollment unavailable; protected rooms retain accounting after admission enforcement is disabled |
| `ANIDACHI_TRIAL_EVENT_DRAIN_SECRET` | Hosted scheduler only, subject to approval | Dedicated analytics-drain bearer, same environment's Vault name `anidachi_trial_event_drain_secret`. Distinct from room/notification credentials. Never include in Worker or clients | Missing/wrong bearer fails before DB access; initially disabled private scheduler; verify canonical environment and AniDachi Amplitude project `813335` before enabling |
| `ANIDACHI_NOTIFICATION_DRAIN_SECRET` | Hosted scheduler only, subject to approval | Dedicated server-only authority for the notification drain; same environment's value is stored in Vault as `anidachi_notification_drain_secret`. Never reuse the room/internal secret | Missing/wrong bearer fails before database access; dedicated bearer works only at the drain, not room callbacks; verify after a new web deployment |
| `ANIDACHI_HOSTING_CUTOVER_DRAIN_SECRET` | Hosted scheduler only, subject to approval | Server-only cutover-drain authority; matching same-environment Vault name `anidachi_hosting_cutover_drain_secret`. Distinct from room and notification keys; never put in Worker or extension | New Web drain accepts only this bearer; room admission rejects it; private SQL recovery remains disabled until verified. Not configured remotely by the local implementation |
| `ANIDACHI_VAPID_SUBJECT` | Each Web runtime independently | Server-side contact identity for existing Web Push delivery | Complete VAPID configuration is accepted; unavailable configuration leaves observable retry work |
| `ANIDACHI_VAPID_PUBLIC_KEY` | Each Web runtime independently | Public application-server key used by extension push subscription registration | Registered extension subscription and server delivery use the same environment's key |
| `ANIDACHI_VAPID_PRIVATE_KEY` | Each Web runtime independently | Server-only Web Push signing key; never include in Worker, extension or browser bundles | Controlled staging invitation records provider acceptance without logging key material |
| `KREATLI_CRM_PASSWORD` | Separate per environment | Internal CRM access | CRM login works only for authorized users |
| `KREATLI_CRM_SESSION_SECRET` | Separate per environment | Internal CRM session signing | CRM session survives refresh |
| `KREATLI_CRM_BLOB_READ_WRITE_TOKEN` | Vercel only | Server-only authority for the existing private `kreatli-crm/*` data objects used by the waitlist and public forms | `/api/waitlist-stats` returns the durable nonzero count; a controlled form submission persists across a fresh deployment |
| `KREATLI_CRM_BLOB_STORE_ID` + `VERCEL_OIDC_TOKEN` | Vercel only, optional alternative | OIDC form of the same CRM-only private Blob authority; do not configure it together with an unrelated store | Origin-fresh read and conditional ETag write succeed against the intended private store |
| `STRIPE_SECRET_KEY_TEST` | OVH staging and development | Server-only Sandbox key. The OVH adapter requires a restricted test key | Staging checkout creates a test Checkout Session |
| `STRIPE_SECRET_KEY_LIVE` | Production | Server-only Stripe live key. Must start with `sk_live_` | Production checkout creates a live Checkout Session |
| `STRIPE_WEBHOOK_SECRET_TEST` | OVH staging and development | Stripe test webhook signing secret for `https://staging.anidachi.app/api/stripe/webhook` | Unsigned POST returns `400 Missing stripe-signature`; signed test event returns 2xx |
| `STRIPE_WEBHOOK_SECRET_LIVE` | Production | Stripe live webhook signing secret for `https://www.anidachi.app/api/stripe/webhook` | Unsigned POST returns `400 Missing stripe-signature`; signed live event returns 2xx |
| `STRIPE_PRICE_ID_PLUS_TEST` / `STRIPE_PRICE_ID_PRO_TEST` | OVH staging and development | Stripe test prices for AniDachi Plus/Pro | Test checkout writes `plus`/`pro` subscription state |
| `STRIPE_PRICE_ID_PLUS_LIVE` / `STRIPE_PRICE_ID_PRO_LIVE` | Production | Stripe live prices for AniDachi Plus/Pro | Live checkout writes `plus`/`pro` subscription state |
| `STRIPE_PRICE_ID_PLUS_BLACK_FRIDAY_TEST` / `STRIPE_PRICE_ID_PRO_BLACK_FRIDAY_TEST` and corresponding `_LIVE` IDs | Sandbox on staging and LIVE in production | New monthly subscriptions use recurring USD 4.99 Plus and USD 7.99 Pro until the offer is changed. Standard monthly IDs continue to identify existing subscribers. Each offer price belongs to the same monthly product as the corresponding standard price. Annual prices are separate. | Verify both monthly and annual amounts in the public billing offer and Checkout. When ending the campaign, deploy matching site prices and new-sale settings together. Keep the Black Friday IDs recognizable for subscriptions already sold. |
| `STRIPE_PRICE_ID_PLUS_YEARLY_TEST` / `STRIPE_PRICE_ID_PRO_YEARLY_TEST` | Development and OVH staging | AniDachi Sandbox annual prices, USD, year/1, licensed | Annual Checkout uses the full annual charge and the same account-wide trial authority |
| `STRIPE_PRICE_ID_PLUS_YEARLY_LIVE` / `STRIPE_PRICE_ID_PRO_YEARLY_LIVE` | Production, updated November 7 | Separate annual sale products: Plus `price_1UZ7J4AGc1Bd58CjRfKFaMtl` USD 76.70/year, Pro `price_1UZ7JNAGc1Bd58CjBXeqXSYM` USD 143.90/year | Fresh LIVE catalog passed app validators; no monthly fallback, existing subscriptions/amounts/anchors unchanged |
| `STRIPE_PRICE_IDS_PLUS_YEARLY_LEGACY_TEST` / `STRIPE_PRICE_IDS_PRO_YEARLY_LEGACY_TEST`; corresponding `_LIVE` names | Recognition-only aliases, configured separately for TEST and LIVE | Comma-separated archived annual price IDs; LIVE Plus `price_1UM3mvAGc1Bd58CjUnlK9JNl`, Pro `price_1UM3njAGc1Bd58CjaAxFnifl` preserve existing subscription/webhook recognition | App alias validation passed. Neither Checkout nor yearly confirmation selects aliases. Old annual prices archived for new sales before enabling monthly-only retention |
| `STRIPE_YEARLY_PORTAL_CONFIGURATION_ID_TEST` / `STRIPE_YEARLY_PORTAL_CONFIGURATION_ID_LIVE` | TEST on exact staging; LIVE configured November 7 as `bpc_1UZ7MiAGc1Bd58CjkixI3v4U` | Dedicated non-default immediate monthly-to-yearly confirmation; price only, always invoice, unchanged anchor; only the two new annual products/prices allowed | Existing default and previous annual configurations preserved. New sale targets validated; actual customer conversion acceptance remains separate |
| `STRIPE_PRODUCT_HUNT_COUPON_ID_TEST` / `STRIPE_PRODUCT_HUNT_COUPON_ID_LIVE` | TEST only in Sandbox. LIVE requires separate approval | Nonsecret coupon ID for customer-bound ANIHUNT40, 40% repeating 3 months, Plus/Pro products only, redemption cutoff `2026-11-01T17:00:00Z` | Absent disables issuance. Apply campaign-binding migration and annual Checkout/Portal guards before enabling. No unsuffixed fallback should be configured. See [campaign plan](superpowers/plans/2026-10-22-product-hunt-promo.md). |
| `STRIPE_UNINSTALL_FIRST_ENABLED_TEST` / `STRIPE_UNINSTALL_FIRST_COUPON_ID_TEST`; corresponding `_LIVE` names | Exact `true`, independent resolved mode; LIVE enabled November 7 | One-month 40% for new monthly Plus/Pro, including eligible former subscribers; LIVE template `anidachi_uninstall_first_40_once_live_2026` | Monthly-only coupon and schema validators passed. All uninstall/cancellation paths share one lifetime allowance. No unsuffixed/cross-mode fallback; see [launch receipt](releases/free20/production-preparation-2026-11-06.md#production-launch-receipt-november-7-2026) |
| `STRIPE_UNINSTALL_RENEWAL_ENABLED_TEST` / `STRIPE_UNINSTALL_RENEWAL_COUPON_ID_TEST`; corresponding `_LIVE` names | Exact `true`, independent resolved mode; LIVE enabled November 7 | One-month 40% next monthly renewal; LIVE template `anidachi_uninstall_renewal_40_once_live_2026`, explicitly owner-approved | Existing LIVE webhook now includes invoice.created with unchanged secret/version. Shared lifetime guard prevents a second allowance across templates. Issuance-off retains accepted fulfillment |
| `STRIPE_CANCELLATION_RETENTION_ENABLED_TEST`; corresponding `_LIVE` name | Exact `1`, independent resolved mode; LIVE enabled November 7 | Owner-specific private single-use 40% cancellation offer on monthly products only; same lifetime allowance as both uninstall paths | Separate annual products/aliases, archived old sale prices and actual app validators verified. Generic portal has no global coupon. Issuance-off preserves accepted grants and reconciliation |
| OAuth client vars | Separate applications per environment | Google/Discord web auth | Login smoke on matching environment |
| Supabase public vars | Vercel only | Browser-safe Supabase project config | `/api/me` and room APIs work |
| `NEXT_PUBLIC_AMPLITUDE_API_KEY` | Production only | Browser Amplitude project key | Client `trackConversion` events reach AniDachi Amplitude |
| `AMPLITUDE_API_KEY` | Production (optional; falls back to public key) | Existing Amplitude HTTP publisher for ZIP downloads and the candidate verified trial funnel | Key must belong to AniDachi project `813335`; trial events include explicit environment and immutable insert IDs. No new project or key is provisioned |
| `EXTENSION_ZIP_URL` | Production only | Sole source: immutable public HTTPS Blob/CDN URL of the approved zip, without credentials or a fragment | `/api/extension/download` redirects only to this URL; no local-file fallback |
| `EXTENSION_ZIP_VERSION` | Same as zip URL | Semver shown on `/extension` | Hub version matches the built artifact |
| `EXTENSION_ZIP_SHA256` | Same as zip URL | 64 hex SHA-256 of the zip bytes | `/api/extension/latest` checksum matches downloaded zip during release acceptance |
| `EXTENSION_ZIP_BYTES` | Same as zip URL | Zip size in bytes for hub copy | Size on `/extension` is honest |

The Stripe Live row describes the deployed Vercel release. The updated Web
client accepts `rk_live_` with the required permissions as well as the current
`sk_live_`. Development accepts `sk_test_` and `rk_test_`. OVH staging requires
`STRIPE_SECRET_KEY_TEST` with `rk_test_` and the staging gateway. Verify pricing
and Checkout in Sandbox before promoting the change. Keep existing keys in place.

All four `EXTENSION_ZIP_*` values above must be valid before the page and APIs
declare a download available. `available` is configuration readiness, not a live
storage health check. Before enabling a release, verify the actual hosted file,
its download headers, checksum, size and production identity; do not hash/download
the archive during every page request. Metadata and redirects use `no-store`.
`EXTENSION_ZIP_PATH` is retired and ignored in every environment. The source URL is
visible to the browser in the redirect: use a public artifact, never an expiring
authenticated URL or secret query token. Keep an old published artifact immutable
so rollback can restore its URL and matching metadata together.

`PRIVATE_INTEGRATION_BLOB_*` is a separate shared integration boundary. It must
not be added to production merely to enable the waitlist because doing so would
also activate unrelated deferred integration owners. The CRM-specific variable
above is the narrow public-product dependency.

The one-off recovery CLI uses
`KREATLI_CRM_LEGACY_PUBLIC_BLOB_READ_WRITE_TOKEN` for read-only source access and
`KREATLI_CRM_BLOB_READ_WRITE_TOKEN` for the private destination. These values
belong only in the operator process environment. They must not be committed,
printed, or added to browser/extension configuration.

## Application maintenance preparation

`ANIDACHI_MAINTENANCE_MODE` is an optional server-only setting for Web and
Worker. Unset, empty or exact `open` preserves existing behavior; `closed` or
an invalid nonempty value returns retryable HTTP 503 before application handlers
and pauses the Worker's notification recovery caller. It adds no new secret or
operator bypass. No environment enables it automatically.

This is deployment-local admission only. Existing sockets, Durable Object
alarms, Postgres jobs, in-flight work and old deployments need separate controls.
Activation and reopening follow the
[maintenance admission contract](releases/personal-history-mvp/maintenance-admission.md)
and the reviewed production transition sequence. Never apply it to working
staging or production as an incidental configuration test.

## GitHub Actions

Repository: `AniDachi/anidachi-LP`.

| Name | Scope | Purpose | Verification |
| --- | --- | --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Repository secret | Wrangler deploy account | `Deploy API` can dry-run/deploy |
| `CLOUDFLARE_API_TOKEN` | Repository secret | Wrangler deploy token | `Deploy API` succeeds on `staging`/`main` |
| `WXT_WEB_HTTP_BASE` | `staging` env variable | Staging extension web base | Build artifact debug info points to staging |
| `WXT_API_HTTP_BASE` | `staging` env variable | Staging extension API base | Extension connects to staging Worker |
| `WXT_API_WS_BASE` | `staging` env variable | Staging extension WS base | Extension WebSocket connects to staging Worker |
| `STAGING_ACCESS_CODE` | `staging` environment secret limited to the staging branch | Staging password for automated checks | Check the live step of Accept a staged feature on the deployed revision |
| `WXT_VAPID_PUBLIC_KEY` | `staging` environment variable | Public key for the staging channel | Verify an opted-in test device after a key change |
| `SUPABASE_MIGRATIONS_TOKEN` | Former `staging-database` environment | Retired for OVH | Keep the legacy workflow disabled |
| `SUPABASE_MIGRATIONS_TOKEN` | Former `Production` environment, branch `main` | Retired for OVH | Keep the legacy workflow disabled |

Both hosted projects are retired since December 25, 2026. Production SQL follows the [owner procedure](ovh-production-delivery.md#when-a-release-needs-the-owner). The next two paragraphs describe the former setup and are kept for context only.

For a hosted project, scope the token to that project with the **Database → Read-write** permission. Store it only in the corresponding GitHub environment. To rotate, create its replacement, update that environment secret, verify the next migration workflow, then revoke the superseded token. Rotate before the expiry shown in the [Supabase token dashboard](https://supabase.com/dashboard/account/tokens).

The migration runner exchanges the scoped token for a short-lived [Supabase CLI login](https://supabase.com/docs/reference/api/v1-create-login-role). The pinned CLI receives only the temporary password via `PGPASSWORD` and verifies the project’s session pooler against the [official CA certificates](https://github.com/supabase/cli/tree/v2.111.0/apps/cli-go/internal/gen/types/templates). Vercel owns the web deployment records. During the transition, keep the old repository secrets until the last workflow using them has been replaced and its successor has passed on the corresponding branch.

Cloudflare deploy token must be scoped to the Anidachi account and include at
least:

- `Account -> Workers Scripts -> Edit`
- `Account -> Account Settings -> Read`
- `Account -> Account Analytics -> Read`

If Worker deploy fails with Analytics Engine code `10089`, confirm Analytics
Engine is enabled and the GitHub token has the current scopes.

## Cloudflare

| Resource | Staging | Production | Notes |
| --- | --- | --- | --- |
| Worker | `anidachi-api-staging` | `anidachi-api-production` | Names are distinct in `apps/api/wrangler.toml` |
| Durable Object binding | `ROOMS` | `ROOMS` | Class: `RoomDurableObject` |
| Analytics Engine binding | `ROOM_ANALYTICS` | `ROOM_ANALYTICS` | Dataset names differ by environment |
| Analytics dataset | `anidachi_room_events_staging` | `anidachi_room_events_production` | Appears after binding and first writes |
| Worker env var | `ANIDACHI_ENV=staging` | `ANIDACHI_ENV=production` | Used in telemetry/debugging |
| Worker env var | `ANIDACHI_ROOM_RECOVERY_ENABLED="true"` | `ANIDACHI_ROOM_RECOVERY_ENABLED="true"` | Checks live room assignments on the existing two-minute schedule. Deploy the production Worker only after migration `20261205090000` and the compatible Web recovery route are live. Disable this flag independently of usage accounting to stop probes. |
| Worker env var (both environments deployed) | `ANIDACHI_FREE20_ACCOUNTING_ENABLED="true"` in `[env.staging.vars]` | `"true"` in `[env.production.vars]`; deployed November 7 as `ad430c1c-a43b-47c7-82c2-e8e56bcf22f4` | Exact true enables SQL-marked daily-room accounting and internal refresh/retries. Unmarked rooms are not adopted. Production deployed by manual exact-main-SHA gate after schema/Web readiness, before SQL revision 4 activation; real room acceptance is separate |
| Worker env var | `ANIDACHI_WEB_INTERNAL_BASE_URL=https://staging.anidachi.app` | `ANIDACHI_WEB_INTERNAL_BASE_URL=https://www.anidachi.app` | Environment-specific target for room callbacks and invitation-outbox recovery; scheduler rejects a mismatched origin |
| Worker secret | `ANIDACHI_INTERNAL_API_SECRET` | `ANIDACHI_INTERNAL_API_SECRET` | Must match the Web value for the same environment and differ between staging/production |

The Worker handles Free20 retries and live room recovery under independent flags. Check invitation delivery separately. Verify the staging queue and receiver on OVH before changing a retry schedule. Never restart the retired Supabase staging job to resolve a failed delivery. The [earlier invitation rollout](superpowers/plans/2026-09-04-invitation-delivery-reliability.md) describes the hosted database design.

Worker secrets are managed with Wrangler/GitHub Actions. Do not store them in
repo docs. Expected categories:

- `ANIDACHI_JWT_SECRET`
- Cloudflare TURN key id / API token
- `ANIDACHI_INTERNAL_API_SECRET`

## OAuth Redirect Allowlists

Maintain separate entries for:

- Production website auth callbacks.
- Staging website auth callbacks.
- Production extension `chromiumapp.org` redirect URI.
- Staging extension `chromiumapp.org` redirect URI.

Changing extension IDs changes required redirect URIs. Verify Google and Discord
separately after any auth or extension-channel change. The production packed
`key` exists so unpacked sideload IDs (and those redirect URIs) stay stable —
do not rotate it.

## Supabase

Historical. Both hosted Supabase projects are retired, and the OVH staging and production databases have their own owner and scheduler. The scheduler instructions below apply only to hosted Supabase targets. The key and access rules still hold: the variables keep their `SUPABASE_*` names on OVH.

Supabase service role key is server-only and must never reach the extension or
browser client bundles.

Document schema changes in migrations and verify them before relying on new
columns/RPCs in product code.

Invitation recovery uses pg_cron, pg_net and Vault in the same environment's
database. Its migration is dormant until an operator sets the environment and
enables the private singleton. Use matching credentials only within the same hosted environment. Verify effective denial of Vault and private scheduler access before
sending a credential-bearing request. Never grant `anon` or `authenticated`
access to scheduler state or the drain function. Preserve the platform-owned
pg_net ACLs: Supabase intentionally grants PUBLIC transport access, protected by
the non-exposed `net` schema and NOLOGIN client roles. Verify that `net`, `vault`
and `anidachi_private` are rejected by the Data API and that no client-callable
public function exposes their data. Do not attempt unsupported owner escalation.

The scheduled SQL sets a short statement timeout before a fixed private function
call; function-level timeout alone does not bound its outer SQL statement. Do not
put bearer values in cron commands, committed migrations, request IDs, or diagnostics.
Validate cron execution, HTTP result, and durable outbox completion separately.
The pg_net request queue is transient and is not a second delivery outbox.

## Optional Web and Worker key rotation

Each row is an independent, server-only pair. Keep matching values in Web and
Worker within one environment. Use separate random values for each row and
environment. Never send them to a browser or log them in the rollout record.

| Purpose | Current binding | Candidate binding | Phase binding |
| --- | --- | --- | --- |
| Access, room and history signatures, refresh successors and browser markers | `ANIDACHI_JWT_SECRET` | `ANIDACHI_JWT_SECRET_NEXT` | `ANIDACHI_JWT_ROTATION` |
| Internal Web and Worker requests in both directions | `ANIDACHI_INTERNAL_API_SECRET` | `ANIDACHI_INTERNAL_API_SECRET_NEXT` | `ANIDACHI_INTERNAL_API_ROTATION` |

With the phase **unset**, only the current binding is used. An unset candidate
is normal. An explicit phase requires 32 new random bytes encoded as 64 lowercase
hex characters. Invalid configuration stops the affected operation. Keep the
candidate in the owner's encrypted recovery set and verify recovery before use.
A deployment alone does not authorize a change of signer.

1. Apply `20261223155500_refresh_token_key_rotation.sql` first. Confirm the
   service role can call v2 and clients cannot. Keep v1 available. Deploy the
   compatible code with phases unset. Confirm existing sign-ins and jobs.
2. Rotate one row at a time. Set the candidate then `prepare` everywhere,
   including middleware, new and existing room instances, and scheduled jobs.
   Verify both keys are accepted and only the current one is sent. Exclude
   older writers before changing the sender. A v1 refresh writer cannot
   safely retry a successor issued under the other key.
3. Set `switch` to issue with the candidate while accepting both. Check
   requests in both directions, unrelated-key rejection, existing rooms,
   profile, history, billing and website and extension refresh after a lost
   response. The retry window remains ten seconds. Dedicated drain secrets
   remain separate. While both keys are installed, return all senders to
   `prepare` for rollback and restart the overlap clock.
4. Only after the retirement checks below set `next` everywhere. Only the
   candidate is now accepted. Copy it to the current binding, verify both
   runtimes, unset the phase, then remove the candidate binding. Never go
   straight from `switch` to an unset phase with the old current binding.
   Keep a compatible rollback build and the current data throughout.

Before **each** JWT sender change, pause new OAuth and extension handoffs and
finish or expire in-flight transactions (up to ten minutes). Verify outstanding
email and exchange codes. Preserve room-code and feedback limits as described
below. Check offer reviews, trial protection, shared devices,
30-minute Free contexts, and jobs before retiring a key. A valid browser marker
presented to a trial or Free challenge is re-signed without extending its original
expiry. An inactive browser can keep an older marker for up to a year. Review
that remaining exposure before retirement. After the last old signature allow
at least 24 hours plus clock skew for delayed history receipts, and verify
pending retries, rooms and queues. A changed signer resets that clock.

These bindings do not rotate OAuth provider credentials, email code secrets,
Web Push subscriptions, payment keys or database access. Track their recovery
and acceptance separately.

### Web-only continuity during JWT retirement

Keep all three bindings unset for the legacy deployment. Use separate material
per environment. Store configured values in the owner's encrypted recovery
bundle and test recovery. Keep them out of client bundles, logs and Worker
bindings. This section describes a proposed rollout and grants no access.

1. Apply `20261224052500_limit_identity_transition.sql` after the refresh
   migration. Check the two new RPCs as service role and confirm anonymous and
   authenticated clients lack access. Leave the original functions available.
2. Prepare a fresh `ANIDACHI_LIMIT_SECRET` (32 random bytes in lowercase hex)
   and a compatible rollback build. Stop all old room-code and uninstall
   feedback writers before enabling it **together** with
   `ANIDACHI_LIMIT_IMPORT=1` while the old JWT signer remains active.
   Confirm the same trusted IP headers and network normalization on both hosts.
   The first request copies each live counter once. Global counters stay shared.
   Replays rebind only after the original owner and content checks pass.
3. Keep import on the old issuer for at least one hour plus clock margin after
   the final old write. Check active limits and historical member feedback
   before cutover. Unseen historical member records require a separately
   verified mapping with the old signer. No bulk change runs in this migration.
   Remove only the import flag before changing signers. Keep the stable secret
   on both hosts through every switch and rollback. If the old signer cannot
   participate, stop writes and drain old windows before enabling stable limits.
   Never infer authorship from a submission ID. An unverifiable guest retry
   returns a neutral 409 and sends no event.
4. For browsers that missed the overlap, prepare the existing origin-specific
   trial MAC subkey on the old host through a separately approved, encrypted
   procedure. This symmetric material can sign old trial proofs. Protect it as
   a secret. Activate `ANIDACHI_PREVIOUS_BROWSER_MARKER` only on the matching
   Web origin after retiring the old issuer and expiring short-lived proofs.
   The binding is one JSON object with `origin` (exact HTTPS origin), `before`
   (exclusive first second after the final old issuance, Unix seconds) and
   `key` (32-byte trial subkey in lowercase hex). Never supply a JWT signing key.
   Confirm the binding against a known marker and test rejection of old login
   tokens, denials and challenges before opening traffic. If the origin or
   marker proof cannot be verified, stop and review eligibility risk.
5. The fallback accepts only an unexpired browser marker issued before the
   cutoff. A replacement keeps its original identity and expiry. Remove the
   binding and retire its recovery entry once 365 days have elapsed from the
   cutoff. Before another rotation, account for any remaining legacy markers.

## Change Checklist

When changing any dashboard variable or secret:

1. Record the variable name and environment in the PR.
2. Do not record the value.
3. Trigger or wait for a new deployment.
4. Run the relevant smoke test.
5. Update this document and `docs/current-development-state.md` if behavior or
   ownership changed.

## Historical cardless trial rollout on Vercel

This section documents the earlier deployment. It does not authorize staging analytics or a scheduler on OVH.

The five October 11 migrations add the disabled `cardless_trials_enabled` policy,
provider email proof, durable activation/consent records and a disabled analytics
scheduler. No new Stripe key, price, webhook endpoint or shared Portal setting is
required by the candidate. Existing Test credentials remain staging-only.

`anidachi_private.trial_event_scheduler` is separate from notification delivery.
Its environment must match the reviewed Vercel target and Git branch:
`VERCEL_ENV=preview` + `VERCEL_GIT_COMMIT_REF=staging`, or
`VERCEL_ENV=production` + `VERCEL_GIT_COMMIT_REF=main`. Both system variables
must be exposed to the server runtime. Development, missing metadata and feature
Previews do not drain. `NEXT_PUBLIC_SITE_URL` is SEO/public-origin configuration
and does not identify the analytics environment. The private scheduler uses only the dedicated Vault bearer and a fixed
matching host, eight events per batch, and bounded retry leases. Configure its
secret/environment before enabling; a missing key does not lose pending events.

This document records required configuration, not a claim of hosted activation.
Follow the [staging runbook](releases/cardless-trial/staging-runbook.md) and
[acceptance evidence](superpowers/plans/2026-10-11-cardless-trial-acceptance.md).
