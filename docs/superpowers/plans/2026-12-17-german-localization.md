# German, Spanish, French, Korean and Italian website and extension candidate

This local candidate extends the [website language plan](2026-12-09-website-localization.md) and supersedes the limited scope of the [German pilot](2026-11-12-german-localization-pilot.md). Public and Store publication are separate decisions.

## How to add a language

1. Register the canonical language tag and native name in apps/web/lib/locale/site.ts and apps/extension/src/i18n/locale.ts. Register the extension installation and pricing paths. Check the existing site_locale database constraint and session projections before persisting a new tag. German is already accepted. No new migration is required for German.
2. Add a separate web catalog in apps/web/lib/locale and import it in messages.ts. The keys are the English messages, independent of file order. Keep every numbered placeholder, including duplicates. Never translate inserted names, room codes, titles, comments or diagnostics. Update the typed UI labels, switcher suggestions, date and price views, email templates, checkout locale and installation guide. Keep the commercial policy and currency separate from the language.
3. Add the localized public pages that have real equivalent content. Register the translations in apps/web/lib/hreflang.ts. Check both directions, canonical URLs, sitemap and language switching. Keep public URLs cacheable. Mark links to original-language material. Never index a personal confirmation or staging page.
4. Translate each extension domain, including rich text and formatter functions. Register each catalog with defineMessages. Add the browser name and description under apps/extension/public/_locales, update artifact validation and the [Store copy](../../../apps/web/docs/chrome-web-store-listing.md). Browser language controls the Store. A manual extension selection takes precedence over automatic detection inside AniDachi. Keep the language of the video provider independent.
5. Test automatic regional variants, manual choice, persistence, narrow layouts and longer text. Run the web and extension checks, the staging package build and validation, then dev:check. Verify the real loaded package. Review translation quality with a native speaker, especially legal, billing and Store wording.

## German coverage and release checks

- German covers shared product screens, the seven service hubs, pricing, installation and help, core policy pages, the calendar and four pickers. The editorial archive, individual title guides and every movie synopsis are separate content work. Only localized routes appear as alternates. For untranslated picker summaries the German interface shows runtime or episode information instead.
- Use de for German, including browser variants de-DE, de-AT and de-CH. Preserve the existing Portuguese market behavior. Shared invite links remain neutral. A private navigation hint may carry the viewer's language. Check the code with a leading zero, OAuth state, the account setting, login and installation email and the invitation as a guest using a different language.
- A new German reservation records pricingReturn de_v1 so cancellation returns to /de/preise. Existing reservations keep their original Stripe parameters on retry. The private /extension?welcome=1 confirmation stays on its existing route. Verify these with synthetic accounts and test billing on gated staging.
- Deploy the compatible website before distributing the extension. Verify the Store preview and checkout return separately. Keep the extension permissions unchanged. If a rollback is needed, revert extension navigation first. Retain the de_v1 return mapping for existing reservations through their retry window. Do not rewrite accounts or invitations.

## Spanish coverage and release checks

- Use one neutral Spanish catalog with the tag `es` for Spain, Latin America and other Spanish browser variants. It covers the same 26 public routes as German, shared product screens, sign-in and installation email, the extension interface and a draft Store listing. The editorial archive, original titles, third-party content and user input retain their original language.
- Test /es, /es/extension, /es/precios, /room-code?lang=es and language switching in both directions. Verify the install guide and the loaded extension use the same labels. Manual language choice, automatic browser detection and the streaming service language remain independent.
- Apply `20261217120000_spanish_site_language.sql` before accepting account preferences. It extends `users_site_locale_check` to allow es and preserves existing rows. Verify persistence with a test account. Spanish keeps the standard USD prices. New Spanish checkout reservations set `pricingReturn` to `es_v1`. Cancellation returns to /es/precios with the selected billing period. Keep previous parameters for retries.
- Test each new revision on gated staging. Keep production and Store publication together for a later owner-approved multilingual release. On rollback restore the previous extension and web revision, retaining the expanded constraint and the return mapping during the retry window. Do not remove stored language choices.

## French coverage and release checks

- Use one `fr` catalog for French, including fr-FR, fr-CA, fr-BE and fr-CH. French covers the same 26 public routes, shared product screens, login and installation emails, the Chrome interface and a draft listing. Original editorial content, video titles, third-party text and user input keep their source language. Spanish and French use the same guide layout and metadata builder.
- Check /fr, /fr/extension, /fr/tarifs, /room-code?lang=fr and the picker pages. Verify links both ways and compare installation instructions with the loaded extension. Check manual language persistence separately from the browser default and the streaming service language.
- Apply `20261217130000_french_site_language.sql` after the Spanish migration. It accepts fr in `users_site_locale_check` without rewriting accounts. Verify a saved account preference on gated staging. French uses USD. New French checkout reservations store `pricingReturn` as `fr_v1` and return to /fr/tarifs with the selected billing period on cancellation. Older retries retain the original parameters.
- Keep deployment limited to staging pending the combined multilingual release. To roll back, restore the previous extension and web build, preserving the expanded database constraint and the fr_v1 mapping through the retry window. Keep saved language choices intact.

## Korean coverage and release checks

- Use `ko` (한국어) for the site and extension. Accept browser variants such as `ko-KR` and `KO_kr`. The 26 translated public routes use `/ko` plus the English path, with the homepage at `/ko`. Keep originals for third-party titles, untranslated editorial articles, user messages and diagnostics. Use Korean for product screens, account and invitation flows, sign-in and installation emails, the seven streaming guides, tool controls and Store copy.
- Check /ko, /ko/extension, /ko/pricing, /room-code?lang=ko and all four pickers. Verify the language switcher, reciprocal alternates, Korean word wrapping, 6-digit codes starting with zero, and Chrome automatic/manual selection after restart. Check the guide against the extension’s actual controls. Keep provider preferences independent.
- Apply `20261217190000_korean_site_language.sql` after the French migration. This extends `users_site_locale_check` without rewriting accounts. Verify a saved Korean preference on gated staging. Keep USD pricing and existing entitlements. New Korean checkout reservations use `ko_v1` for cancellation back to /ko/pricing with the selected period. Preserve original parameters on older retries.
- Deliver only to staging. For rollback restore the prior extension and web build, retain the expanded database constraint and saved choices, and keep the ko_v1 mapping available throughout the retry window. Native review of billing, policy and listing copy and a separate release decision remain before public or Store publication.

## Italian coverage and release checks

- Use it (Italiano) for the site and extension, including it-IT and it-CH browser preferences. The 26 public paths use Italian slugs under /it. Verify reciprocal links, /it/prezzi, /it/estensione, /room-code?lang=it, the service guides and four pickers. Preserve provider titles, personal data and user messages. Keep the required TMDB notice in English.
- Check singular and plural counts, decimal commas, automatic and manual language selection, six-digit invitations with leading zeroes, email codes, return paths, help and actual Chrome controls.
- Apply 20261217210000_italian_site_language.sql after the Korean migration. It adds it to users_site_locale_check without changing existing rows. Verify the account preference on gated staging. Keep USD pricing and the selected billing period. Only new Italian checkout reservations use it_v1 to return to /it/prezzi.
- Staging only. For rollback restore the last accepted website and extension builds, retaining the expanded database constraint, saved choices and it_v1 through the checkout retry window. Review policy, billing and Store wording with a native speaker before public release.

## Seven-language product release on staging

- Keep the existing SEO schedule and all its route entries. Product locale selection, saved preferences, browser detection, sign-in, account, invitations, checkout and the extension welcome flow support en, de, pt-BR, es, fr, it and ko regardless of the marketing wave.
- Serve the translated pricing, installation, privacy, terms, security, about and editorial policy pages independently of the wave. Use the shared URL resolver for links and breadcrumbs to scheduled pages. A public language choice requires an available equivalent or a published home destination.
- Compare the gated route matrix, sitemap, alternates, page links and Store descriptions against the previous wave. Check the normal staging preview separately. Keep the existing account constraint and checkout retry mappings. Roll back by restoring the previous staged website and listing text. No production promotion or Store upload is part of this step.
