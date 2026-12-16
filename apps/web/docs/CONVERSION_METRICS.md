# Conversion metrics (GA4)

## Event names (funnel)

| Event | When |
|--------|------|
| `cta_impression` | CTA block entered viewport (or hero on mount) |
| `cta_click` | User clicked a tracked CTA. Install cards route to `/extension`; the hub's Store button also sends `cta_variant: chrome_web_store` (kept for Amplitude history) |
| `install_hub_view` | `/extension` loaded |
| `extension_store_clicked` | A desktop click that opens the Chrome Web Store listing (`components/install-link.tsx`, Store reviews link, mobile panel). `placement`: `install_hub`, `extension_welcome`, `home_how_it_works`, `store_reviews`, `mobile_install_panel`, `install_link`. This is the install-intent event to mark as a GA4 key event. Added Oct 19, 2026. |
| `mobile_install_panel_view` | A phone tap on an install link opened the "Continue on your computer" panel. Added Oct 19, 2026. |
| `desktop_install_link_copied` | The mobile panel's Share link was shared (`cta_variant: shared`) or copied (`copied`). From Oct 19 it fires from the panel (`placement: mobile_install_panel`); the hub's older mobile button no longer renders in `cws` mode. |
| `extension_clicked` | Legacy name. Fires on the homepage hero's **"See How It Works"** scroll link, not on an install or Store click, and has no attribution fields. Do not read it as install intent. |
| `extension_zip_download` | Official zip download. Client click + `/api/extension/download` GET (same `insert_id` so Amplitude dedupes). Also sent to Amplitude HTTP from the download route. |
| `movie_rolled`, `movie_vetoed` | Random movie tools (ANI-112): a roll (with `roll_number`) or a veto (`movie_title`, `from_friend`). `placement: movie_picker`. Added Dec 15, 2026. |
| `movie_pick_shared`, `movie_shared_pick_opened` | A pick was sent (`method`: `copy`, `share_sheet`, or `manual` when the browser blocks copying), or a shared link was opened (`veto_count`). Both carry `kept`: `true` when a friend agreed to the pick and sent it back. |
| `movie_watch_together_opened`, `movie_service_chosen` | The watch-together step opened in the picker, and the `service` chosen there. The install button then sends `cta_click` (`cta_variant: movie_picker_install`). |
| `anime_rolled`, `anime_vetoed`, `anime_pick_shared`, `anime_shared_pick_opened`, `anime_watch_together_opened`, `anime_service_chosen` | The same steps in the random anime generator (ANI-114), with `anime_title` and `placement: anime_picker`. Its install button sends `cta_click` (`cta_variant: anime_picker_install`). Added Dec 16, 2026. |
| `checkout_session_started` | User clicked “Start paid plan” on the paid tier; API request begins |
| `checkout_redirect_success` | API returned a Stripe `url`; redirect is about to happen |
| `checkout_error` | API error, missing URL, or network exception |

Legacy `subscribe_click` was replaced by the events above for the primary checkout path.

The site does not detect an installed extension. Downloads and clicks do not
prove installation; the former `extension_detected` event is no longer emitted.

## Parameters (all string-friendly for GA4)

- `page_path` — pathname where the event fired, e.g. `/guides/how-to-watch-anime-with-friends-online`. Invite and room paths are reported as `/friend/invite` and `/room`, without the token or id (`redactAttributionPath`).
- `seo_landing_path` — first-touch marketing landing path for the browser session (captured on first marketing pageview, including after client navigations from auth routes; see `lib/seo-landing-path.ts`). Invite (`/friend/invite/…`) and room pages are never recorded, and the fallback path is redacted. Before Oct 19, 2026, invite tokens could appear here.
- `seo_referrer` — document.referrer at first landing (when present)
- `seo_utm` — first-touch UTM query string (when present)
- `page_template` — `home`, `guide`, `compare`, `anime`, `listicle`, `glossary`, `pillar`, `movie_tool`, `default` (see `inferPageTemplateFromPath`)
- `placement` — `hero`, `home_features`, `nav`, `content_above_fold`, `content_bottom`, `content_mid`, `pricing_section`, `pricing_subscribe`
- `cta_variant` — e.g. `hero_start_paid_plan`, `primary_checkout`, `pricing_tiers_visible`
- `cta_experiment` — from `NEXT_PUBLIC_CTA_EXPERIMENT_VARIANT` (default `control`)
- `price_id` — Stripe price id when relevant
- `error_step` / `message` / `status` — on `checkout_error` only

## Web vitals (field data)

`web_vital` events fire on pagehide/visibilitychange via `lib/web-vitals-report.ts`:

- `metric_name` — `LCP` | `INP` | `CLS`
- `value` — LCP/INP in ms; CLS × 1000
- `metric_rating` — `good` | `needs-improvement` | `poor`
- `page_path`, `page_template`

Reporting only — does not change page rendering or Core flows.
## Stripe checkout metadata

`/api/create-checkout-session` stores the same attribution on the Checkout Session and Subscription:

- `seoLandingPath`
- `checkoutPagePath`
- `seoReferrer` (optional)
- `seoUtm` (optional)
- `userId`, `planCode`

Use these to attribute paid plans to first-touch SEO landings even when checkout happens on `/` or `/pricing`.

## SEO portfolio audit

```bash
pnpm --filter @anidachi/web seo:portfolio
pnpm --filter @anidachi/web seo:portfolio -- --days 28 --out ./tmp/seo-portfolio.json
```

Inventories every public sitemap route, joins GSC page/query data with GA4 sessions/channels/key events, and suggests Keep / Enrich / Merge/301 / Review. Confirm Coverage status in Search Console — the script cannot replace the Coverage report.

**Publishing freeze:** do not ship net-new SEO route batches until the current cohort completes a 30/60/90-day review using this report + GSC Coverage.

## QA checklist (post-deploy)

1. Home: hero “Start paid plan” → scrolls to pricing; GA4 debug: `cta_click` with `placement: hero`.
2. Home: pricing card → Stripe URL (or error banner on failed API).
3. Land on a guide first, then checkout from `/pricing`: GA4 `checkout_session_started` and Stripe metadata include `seo_landing_path` / `seoLandingPath` = the guide path.
4. Any guide: two CTA blocks fire `cta_impression` when scrolled into view; bottom block `placement: content_bottom`.
5. `/watch/...-with-friends`: `aboveFoldCta` fires `content_above_fold`; the layout end card fires `content_bottom`. No third install card.
6. Nav “Pricing” from a guide: `cta_click` with `placement: nav` and correct `page_path`.

## Next test hypotheses

1. **Hero copy** — Test headline emphasizing “async watchrooms” vs “Crunchyroll sync” (`NEXT_PUBLIC_CTA_EXPERIMENT_VARIANT`).
2. **Pricing card** — A/B first line under “Plus” (who it’s for).
3. **Second CTA on long guides** — Optional `midContentSlot` in `SeoPageLayout` for one high-traffic guide only.

## Verified cardless trial funnel (October 11 candidate)

These events reuse the existing Amplitude HTTP publisher and AniDachi project
`813335`. They are stored transactionally in `trial_conversion_events` and sent
only by the private authenticated drain. They cover **new cardless activations**;
legacy card-required trials are not backfilled or silently reclassified. Compare
legacy cohorts using their existing source data, not an assumed identical event
coverage. Do not mix `environment=staging` with production.

| Event | Server proof | Stable deduplication source |
| --- | --- | --- |
| `trial_started` | Fresh Stripe Schedule proof committed to the account trial ledger | Activation |
| `trial_first_room_created` | Host's room inserted during the original trial window | Activation |
| `trial_first_shared_session` | Existing validated Durable Object presence reports host and at least one guest together during that trial | Activation |
| `trial_renewal_enabled` | Latest consent generation applied after verified owned off-session setup | Renewal operation |
| `trial_first_payment_succeeded` | Common billing refresh verifies the first positive post-trial invoice as paid | First cash-paid invoice |

The shared-session milestone means connected presence, not verified video
attention or playback duration. Invite clicks, membership inserts and personal
history writes do not count. Saving a card, redirect success, initial zero
invoices and zero-value subscription updates do not count as payment. A recurring invoice settled by Customer credit preserves paid access but adds no new cash conversion. The separate `first_cash_*` proof can be established on a later cycle. An opt-in
may be canceled and confirmed again: calculate account/activation conversion,
not the raw number of `trial_renewal_enabled` events. Subsequent paid renewals
still use the existing billing records; this change adds no recurring-revenue
event or dashboard.

The emitted allowlist is `trial_mode`, `plan`, `billing_period`, `environment`,
`source=verified_server`, pseudonymous account ID, immutable event insert ID and
original occurrence timestamp. No email, Stripe/PaymentMethod/card IDs, IP,
video title or chat content is emitted by this funnel. The event ID is persisted
independently of webhook-delivery time.

Amplitude HTTP acknowledgement is checked; a lost network/DB acknowledgement
retries the same ID. Amplitude documents a seven-day deduplication window.
Automatic unknown-result retries stop after six days from the first attempt and
retain `manual_recovery_at` for operator review. This is recoverable delivery,
not an exactly-once network guarantee. Monitor undelivered/manual rows separately
from the product funnel; do not replay old unknown results blindly.

Reference: [Amplitude HTTP V2 ingestion](https://amplitude.com/docs/apis/analytics/http-v2).
