# AniDachi SEO Content Guidelines

**Single source of truth** for public marketing SEO on [www.anidachi.app](https://www.anidachi.app). `https://www.anidachi.app` is the canonical host; `anidachi.app` must 308 to it.  
Dated keyword volumes and batch plans live in separate plan docs — re-pull Keyword Planner before treating any number as current.

Operational agent: [`.cursor/agents/anidachi-seo-aeo-pages.md`](../../../.cursor/agents/anidachi-seo-aeo-pages.md)  
Owner decisions: [Decisions log](#decisions-log) below. The 2026-07-28 portfolio freeze was lifted on 2026-10-12.  
Editorial standards: [`/editorial-policy`](https://www.anidachi.app/editorial-policy)

---

## Product truth

AniDachi is a Chrome extension + web product for **watchrooms** on:

- **Crunchyroll** (catalog pages, desktop Chrome)
- **YouTube** (full `youtube.com/watch` pages, desktop Chrome — not Shorts, embeds, feeds, or native mobile apps)
- **Netflix** (movie and episode watch pages in desktop Chrome; each viewer needs their own access to the same title)
- **Prime Video** (primevideo.com and amazon.com, every region Prime Video is available; Prime titles, rentals, purchases, Channels and live events; rooms stay in sync through ads; for a rental, each viewer rents it)
- **Disney+** (movies and episodes in the Disney+ web player; rooms stay in sync through ads)
- **Hulu** (titles play inside Disney+; there is no standalone hulu.com, so never send people there; Hulu's own Watch Party is gone, checked 25 Nov 2026)
- **HBO Max** (hbomax.com only, never max.com; every region, any plan including ads)

Netflix launched in production on 2026-10-19 (Web/Worker `b48de0e9`, Chrome Web Store
0.1.4). Prime Video, Disney+, Hulu and HBO Max launched with Chrome Web Store 0.1.7 on
2026-11-30 (owner facts, 28 Nov 2026; ANI-52, ANI-72, ANI-73, ANI-74). Do not promise
Netflix ad-plan compatibility without acceptance evidence. `lib/product-facts.ts` is the
source for the platform list in code.

Current features: live synchronized players, on-player chat and reactions, voice/video calls, and personal watch history. Each person uses their own access to the video.

Approved 30-minute staging copy: Free includes 30 host minutes per UTC day for up to 4 people, including the host. Plus supports 6 people and Pro 15, with no daily hosting time limit; friends join free without spending their own hosting minutes. Recording and editing personal history require each viewer's own eligible access. Automatic recording additionally requires permission in the extension; YouTube has a separate recording switch. Saved history, Resume and deletion remain available on Free.

Plus and Pro offer monthly/yearly billing, with monthly selected by default. Do not advertise new trials or include trial language in acquisition copy. Existing paid/manual and previously granted trial rights retain their conditions in the backend; they are not new offers. The 30-minute allowance requires separate production activation before publishing this offer there. Source copy is release preparation, not proof of current production activation; follow the [launch runbook](../../../docs/releases/free20/production-preparation-2026-11-06.md).

**Planned only:** async catch-up, shared group progress, persistent room context/chat and replayed reactions. Never sell these as current features or paid-plan benefits. Mark future mentions clearly; do not include them among instructions users can follow today.

Use `lib/pricing-copy.ts` for shared commercial copy. The Free20 contract defines the release offer; older protocol fields do not define its limits. Update visible text, FAQ/HowTo JSON-LD and search/social metadata together.

**Staging release copy:** list Prime Video, Disney+, HBO Max and Hulu alongside Netflix, Crunchyroll and YouTube. Hulu titles play through the Hulu hub in Disney+. Paramount+ is planned. Use the service list in `lib/product-facts.ts` when updating the website, and coordinate public claims with the Store release.
**Not affiliated** with Crunchyroll, Sony, YouTube, Google, or Netflix.

Primary conversion path: the official Chrome Web Store listing linked from
**`/extension`**. Install how-tos should link that listing or the install hub;
do not invent a different `chromewebstore.google.com` item URL.

---

## Hard safety rules (ranking / indexation)

Do **not**, without owner approval + GSC evidence:

- 301 / Merge / Retire / Delete public marketing URLs
- Change URL structure on ranked pages (slug renames, path moves, canonical retarget to another path)
- Add `noindex` to previously indexable marketing URLs
- Remove the cohort discovery sitemap while Coverage is recovering
- Shrink footer/nav crawl paths to existing spokes
- Rewrite high-traffic pillar H1s or primary intent

Default: **enrich in place on the same URL**, additive pages, reversible changes. Ranked pages keep their paths so Google does not re-associate equity.

Evidence order: Google documentation → AniDachi GSC/GA4 → reproducible tests → third-party studies → patents/leaks as hypotheses only.  
Do **not** treat domain age, WHOIS, dwell time, schema, or “force-index” sitemaps as ranking levers.

Default backlog: `seo:portfolio` Keep/Enrich winners on their existing URLs first. A new URL ships only when it passes the publishing gate below.

---

## Publishing gate (every new or major SEO URL)

A page may ship only if **all** are true:

1. The owner approved the page or the batch it belongs to.
2. Target query is not already owned (full route inventory + GSC query data — not top pages only). Run `pnpm --filter @anidachi/web seo:portfolio` / `seo:keywords` with full inventory.
3. Page adds distinct information (not a modifier twin / doorway).
4. One parent hub + **two contextual inbound links** planned **before** publish; ≤3 clicks from a relevant pillar.
5. `datePublished` / `dateModified` honest; 30/60/90-day review date recorded in the PR or plan.
6. Claims match product, pricing, and legal pages; competitor claims have primary sources + verification dates.
7. CTA and `seo_landing_path` attribution remain intact (see `CONVERSION_METRICS.md`).

Reject: avg monthly searches &lt; 10 unless clear commercial value **and** unique intent (being a twin of another platform page is **not** enough).

---

## Information architecture

| Cluster | Pillar / hub | Notes |
|--------|----------------|-------|
| Anime vertical | `/watch-anime-together` | Genre hubs + `/watch/{slug}-with-friends` (Crunchyroll-first) |
| Crunchyroll platform | `/watch-crunchyroll-together` | Sibling of anime/YouTube — do not nest YT under anime |
| YouTube platform | `/watch-youtube-together` | Sibling cluster; crumbs: Home → YouTube Watch Party → … |
| Trust | `/about`, `/editorial-policy`, `/contact`, `/security` | Additive trust surfaces |
| Product | `/`, `/pricing`, install hub when live | Conversion |

Related lists: prefer narrow tags (`pillar-watch-youtube` or `pillar-watch-crunchyroll` alone). Avoid OR-ing broad `watch-party` across clusters.

---

## Canonical anime URL (programmatic)

- Pattern: `/watch/{base-slug}-with-friends`
- Implementation: `app/watch/[slug]/page.tsx` + `lib/anime-data.ts` + `lib/watch-page-rich-content.ts`
- Do **not** invent nested `/anime/...` paths or mass-301 for prettier URLs

When adding titles: update `animeList` + MAL ids, hub/listicle backlinks, bump `dateModified` only when content meaningfully changes. Prefer enriching existing titles over unbounded catalog growth.

---

## Page checklist (new or substantial edit)

1. `metadata`: title, description, canonical, openGraph, twitter
2. `SeoPageLayout` (or trust-page article layout for About/Contact/etc.): breadcrumbs, dates, FAQ parity with `FAQPageJsonLd`
3. Editorial byline via layout (About + Editorial Policy) unless the page already shows equivalent meta
4. Structured data from `components/json-ld.tsx` (initial HTML — no deferred Script wrapper)
5. Sitemap: static routes auto-discovered via `lib/sitemap-discovery.ts` — do not maintain a manual static list
6. Internal links: ≥1 pillar, ≥1 sibling, descriptive anchors
7. CTA: `/pricing` (or install hub when designated) — keep `PrimaryCheckoutCta` wiring
8. No Blou / CRM routes in public SEO copy

---

## Templates (intent → shape)

Use existing gold-standard pages in the agent file. Do **not** treat “do not mix schema types” as a ban on combining Article + FAQ + HowTo when the visible page has those sections.

### Programmatic watch pages

- Title-specific value required; avoid sitewide boilerplate FAQs for pricing/platform — centralize those on pillars/`/pricing`
- Meta descriptions must differ meaningfully across titles (group angle, format, availability, action phrase)
- Opening copy: answer-first and title-specific — **do not** force one identical three-sentence template on every title
- Schema may include HowTo, TVSeries/Movie, Article, Breadcrumb, FAQ, ItemList when UI matches

### Guides / compare / listicles

- Answer-first; commercial pages: `aboveFoldCta` plus the layout end card. Two install cards maximum. Do not add a mid `PrimaryCheckoutCta`.
- Compare pages: fair tables + primary sources for competitor claims
- CTA destination: `/pricing` (not `/#pricing` alone)

### Trust pages

- `/about`, `/editorial-policy`, `/contact`, `/security` — no invented founders; no checkout-hard-sell required

---

## Schema honesty

- FAQ/HowTo markup describes on-page content; **do not** promise rich results (FAQ rich results are largely limited; HowTo is desktop-limited)
- No fake `SearchAction` / site search until a real search endpoint exists
- Organization `sameAs` = `PUBLIC_SOCIAL_LINKS`; author/publisher may point at `/about`

---

## Measurement

```bash
pnpm --filter @anidachi/web seo:portfolio
pnpm --filter @anidachi/web seo:links
pnpm --filter @anidachi/web seo:keywords
```

Track: Coverage cohorts, query cannibalization, impressions → clicks → `seo_landing_path` → checkout.  
Impressions before clicks is normal for new URLs. Prefer enriching winners over shipping more thin spokes.

`seo:portfolio` and `seo:keywords` need Google Marketing OAuth (Search Console + Analytics), reconnected through the Kreatli CRM. Composio's Search Console, GA4 and Amplitude connections work too. `seo:portfolio` writes a route inventory with GSC pages, query×page pairs, GA4 landing sessions and key events, and a suggested action per URL (Keep / Enrich / Merge/301 / Review). It does not replace:

- GSC **Pages** (indexing) report: Indexed vs Discovered / Crawled – not indexed. Export it from the GSC UI.
- Manual claim checks and owner approval before any merge, redirect or removal.

Attribution: first-touch `seo_landing_path` is stored in session storage and sent with GA4 and Amplitude conversion events and Stripe Checkout/Subscription metadata. See `docs/CONVERSION_METRICS.md`.

---

## Product languages and scheduled pages

The seven-language product release supersedes the shared-screen and English redirect rules in the original ANI-116 decision below. The product accepts all supported languages independently of marketing waves. Pricing, installation, privacy, terms, security, about and editorial policy use the explicit product list in `lib/locale/release.ts`. The original wave map still governs every other localized page. The switcher offers only reachable destinations. Check a local build with `ANIDACHI_RELEASE_GATE=on` as well as the unrestricted language preview on gated staging.

## Decisions log

Owner-approved exceptions to the safety rules above, newest first.

- **2027-01-02, Spanish guide for Crunchyroll on Discord (owner in chat, "build 136", ANI-136):**
  - **New page** `/es/como-transmitir-crunchyroll-en-discord` owns "cómo transmitir crunchyroll en discord" (390 a month) with "compartir" (210) and "ver" (90): Keyword Planner exact, 2 Jan 2027, Spanish in six countries. Mexico's live results are nearly the same for all three. The title ends in "sin que se vea negro", a top Search Console wording on the Netflix guide.
  - **Spanish only.** Its English partner is `/guides/crunchyroll-watch-party-with-discord`; only hreflang was added there. Release wave 11.
  - Discord and Crunchyroll facts were read on their own help and terms pages on 2 Jan 2027. "ver crunchyroll con amigos" and "crunchyroll party" stay with `/es/crunchyroll-watch-party`.
  - **Rollback:** revert the commit. Lowering `RELEASED_WAVE` to 10 returns 404 for the page, but fixed links to it in other Spanish pages would remain.

- **2026-12-26, Spanish, French, Italian and Korean keyword and structure check (owner in chat, ANI-124):**
  - **Volumes:** targets in the four languages were refreshed from an exact Keyword Planner pull on 26 Dec 2026 (es: Spain, Mexico, Argentina, Colombia, Chile, Peru; fr: France, Belgium, Switzerland; it: Italy; ko: South Korea).
  - **Changed targets, titles and H1s (URLs unchanged):** `/es/app-para-ver-peliculas-juntos` "app para ver películas con amigos" (880; "juntos" 140); `/es/herramientas/pelicula-aleatoria-disney` "ruleta de películas de Disney" (390; "ruleta Disney" 110); `/fr/netflix-sur-discord` "comment stream netflix sur discord" (480; without "comment" 110); `/fr/prime-video-watch-party` "watch party Prime Video" (110; the other order 50); `/fr/disney-plus-watch-party` and `/it/disney-plus-watch-party` "watch party Disney Plus" (50 and 40; the other order 20). `/ko` title targets "같이보기" (320) and "워치파티" (90), so "애니 같이보기" belongs to the Crunchyroll hub alone.
  - **Hub questions:** the three generic questions repeated on every es, it and ko hub are gone; each page gets the English page's own questions. Spanish and Italian Crunchyroll get a troubleshooting section. The es, it and ko homepages get the three watch party and Teleparty questions French has.
  - **Tools:** es, it and ko tool pages get the "Related" list, and the tools and guides lists use each page's own search as anchor.
  - **German (same day):** exact volumes for Germany, Austria and Switzerland confirm the targets, so no German title, H1 or URL changed. Prime Video and Disney+ answer their own questions; Crunchyroll gets troubleshooting, the Discord guide the Go Live steps, Hulu three questions, and the homepage two. Tools get the "Related" list, and more pages link to `/de/watchparty-app`, which Google hadn't found.
  - **On-page check:** reads Hangul service names on Korean pages and doesn't ask them for HBO Max or Hulu, which aren't sold in South Korea.
  - **Rollback:** revert the commit.

- **2026-12-26, Portuguese and French pages aligned with the English ones (owner in chat, ANI-124):**
  - **Hub questions:** the three generic questions repeated on every pt-BR and fr hub are gone. Each hub answers its own, as the English hubs do.
  - **pt-BR hubs:** Prime Video, Disney+, HBO Max, YouTube and Crunchyroll get a troubleshooting section, and YouTube an extension section. French Crunchyroll gets troubleshooting too.
  - **Tools:** pt-BR and fr tool pages get the "Related" list. Every localized calendar has a heading above the episode list.
  - **pt-BR pricing and extension:** breadcrumbs, and the pricing questions the English page has.
  - Teleparty prices and Prime Video usage rules checked again on 26 Dec 2026. URLs, titles and H1s are unchanged.
  - **Rollback:** revert the commit.

- **2026-12-18, English terms are binding (owner in chat, "English is binding, add the clause", ANI-123):** each translated terms page (de, es, fr, it, ko, pt-BR) opens with a bold line saying it is a translation for convenience and that the English terms, linked, prevail where they differ. The English terms say the same in section 11. Local consumer rights still apply; the clause only settles which wording counts. Not reviewed by a lawyer.

- **2026-12-18, cross-check of all 156 localized pages (owner in chat, "proceed to the next step", ANI-123):**
  - **Targets:** 10 search pages had no entry: the six Crunchyroll calendars and four live German pages (home, Netflix, Netflix on Discord, Watch2Gether). They are added with Keyword Planner exact volumes from 18 Dec 2026. All 102 search pages now have one, and no language has two pages with the same primary. The other 54 are support pages (pricing, extension, terms, privacy, security, about, editorial policy, guides list, tools list).
  - **German primaries:** the homepage targets "watchparty" (2,900), because the title and lead are German; "watch together" (18,100) stays in the description. Watch2Gether targets "watch2gether alternative" (110), which is in the title and H1; "watch2gether netflix" (140) is secondary.
  - **Live page fixes:**
    - The German Netflix title and H1 drop "Netflix Party" (ANI-37), and are now "Netflix Watchparty: Netflix zusammen schauen".
    - The German homepage, Netflix-on-Discord and Watch2Gether first paragraphs, and the Korean calendar intro and description, now name their primary search.
    - Pricing and extension pages render their H1 in the server HTML. Pricing gets an sr-only H1, as the Brazilian page already had. Extension gets the loading heading as H1.
    - German picker and Discord titles are cut to 60 characters with the brand.
    - The German about and editorial-policy descriptions, and the Italian editorial-policy description, are lengthened to 90 characters or more.
  - Korean descriptions run 47–89 characters: the width check passes them, and the 90-character floor is set for Latin scripts.
  - **Rollback:** revert the commit.

- **2026-12-18, random picker pages filled in (owner in chat, "proceed to another step", ANI-122):**
  - **24 pages** (movies, anime, Netflix, Disney × de, es, fr, it, ko, pt-BR): how it works, picking as a group with share and veto, how it differs from a wheel you fill in yourself, a "watch it together" link to the matching hub, the full title list by genre, and a 4–5 question FAQ with FAQ markup. Netflix and Disney pages explain their own filters and list.
  - **Titles and H1s** use the searched word (Keyword Planner exact, 17 Dec 2026): "roleta"/"ruleta" in pt/es, "random" in it, "Zufallsgenerator" in de, "aléatoire" in fr, "Netflix Roulette" on the Netflix pages. Italian Disney and Korean anime and Disney have no measured volume (targets at 0).
  - **URLs unchanged:** a slug's wording counts for little, and a rename touches language links, release lists and guide lists before anything is live.
  - **Local release titles:** the lists read `lib/locale/picker-titles.json`, TMDB translations fetched 18 Dec 2026 (owner OK in chat) for 1,130 of 1,132 titles, matched to the market (de-DE, es-ES, fr-FR, it-IT, ko-KR, pt-BR). A title without a translation keeps its original name. Film names in the copy match the list.
  - Counts come from the lists. The Disney picker's age filter is real (the brief said otherwise); the main list plays down horror and Disney (`DISNEY_WEIGHT`, square-root genre damping).
  - **Rollback:** revert the commit.

- **2026-12-18, HBO Max and Hulu pages filled in (owner in chat, "start step 6", ANI-121):**
  - **Where each service is sold** (web search, 18 Dec 2026): HBO Max in Spain since 2021, France since 11 June 2024, Germany, Austria, Switzerland and Italy since 13 Jan 2026 (Warner Bros. Discovery release; also a Prime Video channel in DE/AT/IT, RTL+ bundle in DE). Not sold in South Korea: HBO originals are exclusive to Coupang Play since March 2025. Hulu is not sold on its own outside the US; since 8 Oct 2025 its titles sit in the Hulu tile of Disney+ (formerly Star). Korea's Disney+ couldn't be confirmed. No HBO Max prices on the pages.
  - **HBO Max (de, es, fr, it, ko):** full pages covering SharePlay (HBO Max's own option), the comparison with Teleparty and Discord, accounts, Discord and troubleshooting. The live Brazilian hub is unchanged.
  - **Hulu (all six):** an honest page, not a translation: Hulu isn't sold here, its titles are in Disney+, how to watch them together there, and Hulu Watch Party is gone.
  - **Korea:** both pages say first that the service isn't sold in Korea, point to the services that work, and promise nothing. They stay off the Korean homepage; they are in the Korean hubs' related list, labelled as such. Korean volumes weren't checked (targets at 0).
  - **Rollback:** revert the commit.

- **2026-12-18, Discord, watch party app and Watch2Gether pages filled in (owner in chat, "start step 5", ANI-120):**
  - **Discord watch party (de, es, fr, it, ko):** full pages on Discord's Watch Together activity and the choice between Watch Together, Go Live and AniDachi, modelled on the Brazilian page. The Netflix-on-Discord guides keep the black screen; their "movies on Discord" section becomes a short Watch Together note linking here. Spanish: "cómo ver películas en discord" (150) moves from `/es/como-transmitir-netflix-en-discord` to `/es/discord-watch-party`. Korean targets "디스코드 유튜브 같이보기": its live top ten (18 Dec 2026, Serper) is Watch Together guides.
  - **Watch party app (de, ko):** full pages. German targets "filme zusammen schauen online"; its live top ten is tool roundups.
  - **Watch2Gether (es, fr, it, ko, pt-BR):** people search the brand itself (1,900 to 9,900 a month) and "alternative" 10 or fewer, so the pages are a fair comparison led by "Watch2Gether". URLs unchanged.
  - **German Watch2Gether (live):** URL, title, H1 and description unchanged; adds the alternatives, sites by platform, when to stay, sources and two FAQ entries. `dateModified` 2026-12-18; review with the German pilot on 7 Jan 2027.
  - Discord facts follow the English page (checked 30 Nov 2026); competitor facts follow `lib/watch-party-apps.ts` (23 Nov 2026); Teleparty price 17 Dec 2026. Korean pages leave out HBO Max and Hulu.
  - **Rollback:** revert the commit.

- **2026-12-18, Netflix, Crunchyroll calendar and guides lists filled in (owner in chat, "start step 4", ANI-119):**
  - **Netflix hubs:** Spanish, French, Italian, Portuguese and Korean get the missing English answers as FAQ entries (room size, video chat, pausing, one shared account where no section covers it, Teleparty needs Netflix, black screen, where the Netflix Party extension is). The host question is replaced by "can my friends pause". German (live) gets three sections (friends in other homes, Teleparty on Netflix, Netflix on Discord) and three FAQ entries; URL, title and H1 unchanged; `dateModified` 2026-12-18; review with the German pilot on 7 Jan 2027. The Portuguese Netflix hub is live too: its FAQ grows from 6 to 11 entries, sections unchanged.
  - **Crunchyroll calendars:** es, fr, it and pt-BR get three FAQ entries each (what the simulcast calendar is, when the dub comes out, own account). Dub dates were checked first: Crunchyroll announces each season's dubs and gives dates separately, after the subtitled premiere, with no fixed delay, so the pages give no number. Korean gets the full version: "애니 편성표" results (18 Dec 2026, Serper) are Korean TV and Laftel schedules, so the page explains that it lists Crunchyroll's simulcast, not Korean TV.
  - **Guides lists:** all six link every page in their language with one line each, through `components/guide-directory.tsx`, which leaves out pages the release switch still holds. Korean leaves out the HBO Max and Hulu hubs, which aren't sold in South Korea.
  - **Rollback:** revert the commit.

- **2026-12-18, Prime Video and Disney+ pages enriched (owner in chat, "start step 3", ANI-118):** volumes are Keyword Planner exact, 17 Dec 2026 (in the ticket); live top ten checked 18 Dec 2026 (Serper, 4 searches).
  - **Spanish and French Prime Video, Spanish, French and Italian Disney+** move from the short guide to the full hub layout, following the Italian Prime Video and Brazilian Disney+ hubs: what happened to Amazon Watch Party or GroupWatch, comparison with Teleparty and Discord, Teleparty, account, rentals or Hulu inside Disney+, troubleshooting, Discord, FAQ and sources. Titles lead with "Prime Video Watch Party" and "Disney Plus Watch Party"; the Spanish "prime video party" and "disney plus watch party" results are watch-party tools.
  - **Korean Prime Video and Disney+** move to the full layout too, with no Hulu. "디즈니플러스 파티" (110) is not targeted: its top ten is paid account sharing (Pickle Plus and similar). The Disney+ page targets "디즈니플러스 같이보기" (110) and answers the account-sharing confusion in one FAQ. Korean Prime Video has no measurable searches and is kept for the hub set.
  - None of these URLs is live. **Rollback:** revert the commit.

- **2026-12-18, YouTube and Crunchyroll pages enriched (owner in chat, "start step 2", ANI-117):** volumes are Keyword Planner exact, 17 Dec 2026 (in the ticket); live top ten checked 18 Dec 2026 (Serper, 10 searches).
  - **Spanish, French and Italian YouTube** move from the short guide to the full hub layout (`lib/locale/{es,fr,it}-hubs.ts`): own feature (SharePlay), step by step, Watch2Gether or AniDachi, comparison with Teleparty, Teleparty on YouTube, extensions, account and Premium, troubleshooting, Discord Watch Together, FAQ and sources. Titles: "YouTube Watch Party: ver YouTube juntos con amigos", "YouTube Together : watch party YouTube à distance", "YouTube Watch Party: guardare YouTube insieme". "youtube party" results are half songs called "Party", half watch-party tools (Teleparty first), so titles say "YouTube Watch Party"; French leads with "youtube together" (140, all tool results). "ver videos juntos" stays with `/es`. None of these URLs is live.
  - **German YouTube and Crunchyroll (live):** URL, title and H1 unchanged; sections added. YouTube: own feature, three-way comparison, Teleparty, extensions, account, troubleshooting, phone and TV, Discord Watch Together; the answer now opens with "YouTube Watch Together". Crunchyroll: own feature, what happened to Crunchyroll Party, four-way comparison, Teleparty (Premium only; the old FAQ answer was out of date), subscription, phone and TV, sources; meta description now names Crunchyroll Party. `dateModified` 2026-12-18. Review with the German pilot on 7 Jan 2027.
  - **Rollback:** revert the commit.

- **2026-12-18, release switch replaces the hidden-page list; Spanish and French hubs renamed (owner in chat, ANI-115, ANI-116):** "We are get rid of the hidden concept. All pages are going to be published."
  - **Release switch:** `lib/locale/release.ts` gives every localized page a release wave (`RELEASE_WAVES`, the ANI-124 plan). Production shows a page only once `RELEASED_WAVE` reaches its wave; until then the address returns 404 and the page is out of the sitemap, hreflang, navigation, footers and related links. Staging, previews and local builds show every page. A language joins the switcher, browser detection and shared screens when its homepage is released. The extension's pricing and install links for an unreleased language open the English page (307). Releasing a wave is a one-line change: raise `RELEASED_WAVE`. No localized page carries noindex. `HELD_FROM_SEARCH` and `heldRobots` are gone, which supersedes the hidden-page bullets below.
  - **Renamed URLs (none live, so no redirects):** `/es/ver-youtube-juntos`, `/es/ver-prime-video-juntos`, `/es/ver-disney-plus-juntos`, `/es/ver-hbo-max-juntos`, `/es/ver-hulu-juntos` and `/es/ver-videos-en-discord` become `/es/<service>-watch-party`; the French `regarder-…-ensemble` and `regarder-des-videos-sur-discord` hubs become `/fr/<service>-watch-party`. People search "watch party", not "ver … juntos" or "regarder … ensemble" (Keyword Planner, 17 Dec 2026).
  - **Rollback:** lower `RELEASED_WAVE` to hide a wave again (its URLs return 404), or revert the commit.

- **2026-12-17, Italian added and Korean reworked; five languages launch as one batch (owner in chat):** "do the final fixes and do the Korean and Italian pages too". None of these URLs was live, so no redirects. Volumes are exact Keyword Planner, 17 Dec 2026.
  - **Italian (26 pages, 10 hidden):** people in Italy search the English words ("watch party" 1,000; Netflix 140 + 140; Prime Video 110 + 90 + 90), so titles use "Watch Party". Six pages at full depth: Netflix, Prime Video, Crunchyroll, Netflix on Discord, films together and the Crunchyroll calendar. Prime Video copy names primevideo.com only, because the extension doesn't run on amazon.it.
  - **Korean (26 pages, 12 hidden):** titles and copy use 같이보기 (480 a month with 넷플릭스) and Hangul service names instead of 함께 보는 방법 (0 to 20). Netflix, YouTube, Crunchyroll and Netflix on Discord move from the short guide to the full landing layout. HBO Max and Hulu aren't sold in South Korea, so published Korean pages leave them out.
  - **Hidden pages (superseded 18 Dec by the release switch):** the hidden list grew from 36 to 58 paths.
  - **Crunchyroll calendar:** Spanish, French, Italian, Korean and Brazilian pages share `components/tools/localized-calendar.tsx`, with an explanation, FAQ and breadcrumbs. "Final episode" is now translated, also in German. The Brazilian title becomes "Calendário Crunchyroll: lançamentos da semana".
  - **French homepage title:** "Watch Party à distance : films, séries et animés". French "watch party" results are full of in-person events, so the title says it is remote.
  - **Hulu:** German, Spanish, French, Italian and Brazilian pages say Hulu is inside Disney+.
  - **Tracking:** store links carry `utm_campaign=it` or `ko`; page templates are `it` and `ko`.

- **2026-12-17, Spanish, French and German pre-launch fixes (owner in chat, "Start the fixes"):** done before any of these URLs is live, so no redirects. Volumes are exact Keyword Planner, 17 Dec 2026.
  - **Renamed URLs:** `/es/ver-netflix-juntos` → `/es/netflix-watch-party`; `/es/netflix-en-discord` → `/es/como-transmitir-netflix-en-discord`; `/es/ver-crunchyroll-juntos` → `/es/crunchyroll-watch-party`; `/es/ver-peliculas-juntos` → `/es/app-para-ver-peliculas-juntos`; `/fr/regarder-netflix-ensemble` → `/fr/netflix-watch-party`; `/fr/regarder-crunchyroll-ensemble` → `/fr/crunchyroll-watch-party`. People search "watch party" and "crunchyroll party", not "ver … juntos" or "regarder … ensemble".
  - **36 pages held from search (superseded 18 Dec by the release switch):** `noindex, follow`, out of the sitemap and hreflang. 8 German, 11 Spanish, 11 French, 6 Brazilian. Hulu isn't sold in these markets; the pickers and most Watch2Gether pages have little measurable demand; the rest are thin.
  - **Deeper pages** on the shared template (`components/localized-landing.tsx`): Spanish and French Netflix, Netflix on Discord, Crunchyroll and films together; German Prime Video and Disney+. "Netflix party" stays out of titles and H1s (ANI-37).
  - **Tracking:** store links carry `utm_campaign=es` or `fr`; page templates are `es` and `fr`.

- **2026-12-15, Crunchyroll recovery: homepage title, Teleparty for Crunchyroll guide, recrawl sitemap kept (owner in chat, ANI-38, ANI-7):** Crunchyroll searches slipped in the US (Search Console): "crunchyroll watch party" 4.3 (week of 19 Oct) → 8.8 (7 Dec), 0 clicks since 16 Nov; "teleparty crunchyroll" 7.1 → 25.0; "how to watch crunchyroll with friends" 7.1 → 14.6. The homepage's impressions for "crunchyroll watch party" fell from 132 to 27 a week after the 19 Nov retitle, and the hub took only 16.
  - **Homepage title:** "Watch Party App: Watch Movies & Crunchyroll Anime Together" (58 characters; was "Watch Party App: Watch Movies, Shows & Anime Together Online"). This applies the ANI-7 rollback rule (triggered 7 Dec) and the owner rule that the homepage keeps Crunchyroll until the hub has taken its searches. It keeps "watch party app" (2,900 / 1,300 a month, worldwide / US) and "anime", and adds Crunchyroll ("crunchyroll watch party" 1,000 / 480). The category terms it drops had about 0 impressions in four weeks. Description unchanged.
  - **Homepage body (owner, same day):** H1 "Watch movies, shows and Crunchyroll anime together, in sync" (was "…shows and anime…"). A "Crunchyroll watch party. Free to host." section after the platform tiles (English only), in the style of the "30 free minutes a day" section, with tabs for every supported platform (Crunchyroll is the default). Each tab compares AniDachi, Teleparty and the platform's own option, with facts from the hubs and Teleparty's support page (15 Dec), and links its hub with the anchor "<Platform> watch party guide". Only the Crunchyroll panel is an H2: the homepage is the page Google shows for Crunchyroll searches, while each other platform's "<P> watch party" search belongs to its hub (targets.ts ownedElsewhere); their panel titles are styled text. Reason and data: owner discussion 15 Dec (homepage had 0 impressions for every non-Crunchyroll "<P> watch party" search over 4 weeks; the Netflix hub is the only page Google shows for its search and is climbing). Revisit H2s for the four launch platforms if their hubs aren't in the top 20 by 5 Jan. The FAQ question "How do I watch Crunchyroll with friends using AniDachi?" is now "How do I host a Crunchyroll watch party?". The FAQ answer that Crunchyroll has no watch-together feature was wrong: its iPhone, iPad and Apple TV apps support SharePlay, as the hub says; corrected here and on `/watch-crunchyroll-together-long-distance`. Hero layout and install buttons unchanged.
  - **New page `/guides/teleparty-crunchyroll`:** owns "teleparty crunchyroll" (390 / 110), "teleparty for crunchyroll" (170 / 110) and "does teleparty work with crunchyroll" (70 / 40), Keyword Planner exact, 15 Dec. It is built like `/guides/teleparty-prime-video`, which reached 553 impressions in its second week. Teleparty facts come from its Crunchyroll page, support FAQ and Premium page, read 15 Dec. The hub keeps a short Teleparty section and links to it.
  - **Redirects:** `/guides/does-teleparty-work-with-crunchyroll` and `/guides/teleparty-not-working-crunchyroll` now 308 to the new page instead of the hub (`TELEPARTY_CRUNCHYROLL_SOURCES`). This partly reverses ANI-38 batch 1, as the owner chose.
  - **Recrawl sitemap:** kept until 2027-01-31 (was 2026-12-18). `/guides/does-crunchyroll-have-watch-party` still drew as many "crunchyroll watch party" impressions as the homepage a month after its 308.
  - **Review:** positions in the weekly ranking check from 29 Dec; ANI-107 on 21 Dec reads the hub. Rollback: revert the commit.

- **2026-12-08, Netflix guide reworked into the how-to page; Netflix hub how-to headings renamed (owner in chat, ANI-67, S13 of the Converting Content Plan):** same URL `/guides/does-netflix-have-a-watch-party` and canonical. Volumes are Keyword Planner exact, worldwide, 8 Dec 2026, with December 2025 in brackets.
  - **Why:** the step-by-step searches get products on one side and 2020 how-to articles on the other: "how to watch netflix together" 3,600 (5,400), "how to watch netflix with friends" 1,000 (1,600), "how to do netflix watch party" 720 (1,300), "how to do a watch party on netflix" 590 (880), "netflix party video call" 590. The guide had 292 impressions and 1 click at 14.1 (9 Nov–7 Dec), mostly "is netflix watch party still a thing" questions at 8–11. It is indexed (last crawl 20 Nov, its own canonical), so the URL stays: a redirect would likely miss the December peak.
  - **Guide:** title "How to Do a Netflix Watch Party (2026)" (absolute; was "Does Netflix Have a Watch Party? (2026)"), H1 "How to Do a Netflix Watch Party". The answer still opens with "Netflix has no built-in watch party". New: six steps with HowTo JSON-LD, video chat, friends in other homes, a four-way comparison, TV and phone, a sync checklist, the hub-style Netflix install block (ANI-64). The October Help Center note is replaced by the hub's 30 Nov check.
  - **Hub:** "How to Watch Netflix Together" becomes "How AniDachi Syncs Netflix", and "How to watch Netflix with friends online" becomes "Hosting friends in other homes", which links the guide with the anchor "how to watch Netflix together". The hub keeps its title, H1, HowTo JSON-LD (ANI-43 template) and "netflix watch party" / "watch netflix together".
  - **Targets:** "how to watch netflix together" and "how to watch netflix with friends" move from the hub to the guide in `targets.ts` and in the ANI-68 keyword map (method v7). The guide's title contains the hub's search, so it carries an `owned-elsewhere` exception.
  - **Review:** the ANI-68 check's wrong-page flag for "netflix watch party" every Tuesday; if Google shows the guide instead of the hub, decide which page owns it. Week-6 read on 19 Jan 2027: top 10 for the primary search and a desktop store-click rate of 12% or more. Rollback: revert the commit.

- **2026-12-16, random anime generator redesigned (owner in chat, ANI-114):** same URL `/tools/random-anime-generator`, now on the shared picker of the movie tools. Volumes are Keyword Planner exact, 16 Dec 2026, worldwide / US per month.
  - **Why:** 25 clicks at position 11.1 (17 Nov to 14 Dec), with 165 series and one filter against tools that use full anime databases.
  - **Targets:** "random anime generator" 9,900 / 2,400 and "random anime" 6,600 / 2,400. One section covers "anime wheel" 2,900 / 1,000. "What anime should I watch" 6,600 / 3,600 stays a heading only, because Google shows lists for it. "Random anime character generator" is a different search and is not targeted.
  - **List:** 400 series in `lib/anime-picker/series.json`, with our own genres and descriptions. Years, aired episodes and posters come from TMDB; run `scripts/build-anime-list.ts` at least every five months, or the posters switch off.
  - **Limits:** no streaming availability claims and no service filter. New series get no new watch pages.
- **2026-12-15, three random movie tools (owner in chat, ANI-112; exception to the no-new-pages rule in ANI-92):** `/tools/random-movie-generator`, `/tools/random-netflix-movie-generator` and `/tools/random-disney-movie-generator`. Volumes are Keyword Planner exact, 15 Dec 2026, worldwide / US per month.
  - **Why:** "random movie generator" 22,200 / 9,900, "movie randomizer" 12,100 / 4,400, "random netflix movie generator" 1,300 / 480, "random disney movie generator" 880 / 590. Existing `/tools` pages rarely lead to a store click, so each picker asks people to watch the pick together inside the tool, and friends can keep or veto a shared pick.
  - **Limits:** three pages only. Horror is a genre on the main page. No pages for services we have no movie list for. The data does not say where a movie streams, so no page may claim it does. Shared picks live in the URL hash, so they add no URLs for Google.
  - **Links:** the main tool links up to `/virtual-movie-night` and `/watch-party-app`, the Netflix and Disney tools to their hubs, and those pages link back.
  - **Posters:** TMDB poster per movie, on by default at the owner's request; `MOVIE_POSTERS=off` and a redeploy hides them. The TMDB credit sits under the movie list. Open: TMDB's written agreement for commercial use.
  - **Review:** 8 weeks after the main page is indexed and once it has 300 desktop search visits. Keep going if 4% or more of desktop visitors click to the store. Rollback: revert the commit.

- **2026-12-08, Crunchyroll hub rebuilt to the ANI-43 hub template; ANI-38 rollback held (owner in chat, ANI-38, ANI-43):** same URL, H1 and canonical. Volumes are Keyword Planner exact, 7 Dec 2026, worldwide / US per month.
  - **Why:** in 30 live US checks (24 Nov–7 Dec), Google showed the hub for its five target searches only 10 times; the rest went to the homepage, the long-distance page, two "with friends" guides, the Discord guide and the redirected `/guides/does-crunchyroll-have-watch-party`, which still took 35 of 64 US impressions for "crunchyroll watch party" in the week of 29 Nov. The hub had 0 clicks from its target searches since 8 Nov. Its answer also said Crunchyroll has no watch party, while Crunchyroll's iPhone, iPad and Apple TV apps support SharePlay (Crunchyroll News, 28 Feb 2022, updated 27 May 2023) and Google's AI Overview leads with it. "crunchyroll shareplay" gets 320 / 170.
  - **Page:** blocks and order now match the other platform hubs, with HBO Max as the model. Title "Crunchyroll Watch Party: Watch Crunchyroll Together Free" (absolute, no suffix; was "Crunchyroll Watch Party: Sync & Chat with Friends | AniDachi"). The short answer leads with SharePlay, then AniDachi. New H2s "Does Everyone Need Crunchyroll?" and a dated "What to Watch Together on Crunchyroll in December" block (picks from Crunchyroll's Fall 2026 lineup, checked 8 Dec). The comparison becomes one four-column table, AniDachi vs Teleparty vs SharePlay vs Discord. Removed: "Best Ways to Watch Crunchyroll with Friends" (its table merged), "What Makes AniDachi Different", the group-watch tips, the Continue Watching section, the Watch2Gether note, the answer-box link to a guide and two FAQ answers with no searches. ItemList JSON-LD added, as on the other hubs.
  - **Targets:** `targets.ts` adds "crunchyroll shareplay" (320) and the questions "Does everyone need Crunchyroll" and "Crunchyroll on Discord"; "Group watch tips" goes ("crunchyroll group watch" 10 US).
  - **Rollback rule (10 Nov entry):** the hub has been under 450 impressions a week since 8 Nov (309, 218, 219, 138). The owner held the rollback on 8 Dec and chose to rebuild the hub in place first, because Google has not yet consolidated the redirected URLs. No new redirects: batch 2 still waits for its gate, and the long-distance page stays.
  - **Before publishing:** someone starts SharePlay once from the Crunchyroll iPhone app on a FaceTime call. Replace the December picks in early January.
  - **Review:** hub positions and AniDachi URL per search in the ANI-68 check on 15 and 22 Dec, and the rollback decision again on 21 Dec, after the December core update. Rollback: revert the commit.

- **2026-11-24, hubs brought to the ANI-43 v2 blocks; anime and YouTube folds; Crunchyroll Party corrected sitewide (owner in chat, ANI-38, ANI-8, ANI-39, ANI-36, ANI-43):** volumes are Keyword Planner exact, worldwide, 24 Nov 2026; positions are Search Console, 27 Aug–22 Nov.
  - **Crunchyroll Party:** the best-known extension by that name was removed from the Chrome Web Store on 29 Mar 2025, flagged as malware (Chrome-Stats; its store page has been empty since, checked 24 Nov). Fourteen files recommended it. The Crunchyroll hub, anime hub, `/guides/how-to-watch-crunchyroll-with-friends`, the long-distance apps list (Crunchyroll Party leaves the table, the ItemList and the numbered list, and becomes an unnumbered note; the title and H1 become "Long Distance Anime: 6 Best Apps to Watch Together", 6 instead of 7), four other guides, the toolkit and both homepage FAQs no longer recommend it. The homepage comparison table is unchanged: its Crunchyroll Party column cites a smaller extension that is still listed.
  - **Crunchyroll hub** (the owner approved building before the 7 Dec check; title, H1, first screen and anchor IDs unchanged): new H2s "How to watch Crunchyroll with friends online" (320 a month, 480 in January; hub 7.3), "Teleparty on Crunchyroll" (teleparty crunchyroll 390; hub 5.5) and "What happened to Crunchyroll Party?" (crunchyroll party 480, 720 in January; hub 6.7). Correction: Teleparty needs Premium on Crunchyroll (support FAQ, checked 23 Nov); the hub had said "yes for live sync" and "Freemium". The comparison table's Crunchyroll Party column becomes "Crunchyroll's own feature". Two H2 em dashes removed.
  - **Anime hub (ANI-8):** `/anime-watch-party` → `/watch-anime-together` (308; indexed, last crawled 18 Nov; "anime watch party" 260, hub-side page at 8.9). Its "what to watch first" links move into the hub's watch-party section. New meta description naming Crunchyroll, Netflix and YouTube. New H2 "Websites to watch anime together" (about 300 impressions at 6–7 across "watch anime together website" variants, exact volumes 70 each). Not targeted: "anime to watch with friends" (390), a list search; list pages don't convert (ANI-65).
  - **YouTube hub (ANI-39, approved mapping of 10 Nov):** title and H1 "Watch YouTube Together: YouTube Watch Party" ("watch youtube together" 3,600 vs "youtube watch party" 2,400; ANI-43 naming rule). New H2s "How to Watch YouTube with Friends Online" (590) and "YouTube Watch Party Extension" (hub at 9.3 and 11.0 for the extension searches), two FAQ answers from the folded guides (Shorts, YouTube account), and the Teleparty answer corrected (free on YouTube; calls need Premium). Nine guides 308 into the hub: best-way, how-to-watch-youtube-with-friends, how-to-sync, how-to-host, group-watch, chrome-extension, free, without-screen-share and does-youtube-have-watch-party. Six were indexed and join the recrawl sitemap.
  - **Homepage FAQ (ANI-36):** "How is AniDachi different from Teleparty or Crunchyroll Party?" becomes a Teleparty-only answer, and three questions go after the six visible ones: "What is a watch party app?" (3,600), "Can you watch together online on any streaming service?" ("watch together online" 3,600) and "Is AniDachi a watch party website or an extension?" ("watch party website" 1,600). Title, H1 and hero are unchanged.
  - **Owner decision:** "watch party app" and "watch party apps" are one Keyword Planner search (3,600). `/` keeps "watch party app"; `/compare` targets "best watch party apps".
  - **Back-links:** the Crunchyroll, anime, YouTube, Netflix and Discord hubs each link `/` once with the anchor "watch party app" (ANI-43 v2). The Prime Video hub gets it on launch day.
  - **Crunchyroll guide H1:** `/guides/how-to-watch-crunchyroll-with-friends` H1 becomes "How to Watch Crunchyroll with Friends (2026)" (was "… — Crunchyroll Watch Party Guide (2026)"), so the hub alone carries "crunchyroll watch party", the same split as ANI-8. Title tag and URL unchanged.
  - **Review:** URL Inspection for the folded URLs on 1 Dec; hub positions in the ANI-68 check on 8 and 15 Dec; remove the recrawl sitemap after 18 Dec as planned. Rollback: revert the commit (routes, redirects and copy are in one commit).

- **2026-11-24, Netflix hub brought to the ANI-43 hub spec for the December peak (owner in chat, ANI-67, ANI-46):** title, H1 and URL are unchanged; the 20 Nov title keeps its 18 Dec review. Keyword Planner (`--exact`, worldwide, 24 Nov 2026), monthly average / December 2025: "netflix watch party" 18,100 / 27,100, "how to watch netflix with friends" 1,000 / 1,600, "how to stream netflix on discord without black screen" 2,400 / 2,900.
  - **Hub:** new H2 "How to watch Netflix with friends online" (the second H2 the ANI-43 spec names). The AniDachi vs Teleparty table gains the spec's other two columns, Netflix's own feature (none) and Discord screen share, with Discord facts from the Netflix Discord guide (checked 20 Oct). New dated block "What to watch together on Netflix in December": every pick is on Netflix's Tudum holiday list (dated 17 Dec 2025, checked 24 Nov 2026). FAQ "Is Netflix Party still available?" becomes "Does Netflix Party still exist?", with the version and date from the 19 Nov check on `/guides/is-teleparty-free` in place of the stale 20 Oct version number. Not targeted: "netflix party" and "teleparty netflix", which ANI-37 found are mostly searches for Teleparty itself.
  - **Links:** the hub links `/` once with the anchor "watch party app" (ANI-43 v2). Body links to the hub with the anchor "Netflix watch party" from `/guides/is-teleparty-free` (second section) and `/virtual-movie-night`. The Netflix Discord guide's sync section is retitled "How to stream Netflix on Discord without a black screen" (ANI-46).
  - **Review:** positions in the ANI-68 weekly check on 8 and 15 Dec (a December core update started 24 Nov, so single weeks are noise), with the title review on 18 Dec. Replace the December block in early January. Rollback: revert the commit.

- **2026-11-23, one alternatives page per searched competitor; low-demand vs pages pruned (owner in chat, ANI-79 and ANI-80):** "anidachi vs <competitor>" gets 0 searches for all 13 competitors (Keyword Planner, 23 Nov). In 90 days the 14 `/compare/anidachi-vs-*` pages had 42 desktop landing visitors and 1 store click (GA4, 24 Aug–22 Nov); most of their impressions were brand searches for "anidachi". Real demand is "<competitor> alternative" (worldwide / US per month): Watch2Gether 480 / 70, Hyperbeam 480 / 110, Rave about 300, Metastream 210 / 140, Kosmi about 200, Kast 70 / 20. Each kept page is the URL that already ranked, rewritten for every platform on a shared layout (`components/alternatives-guide.tsx`) with competitor facts from one file (`lib/watch-party-apps.ts`, checked on each company's own site 23 Nov).
  - **Watch2Gether:** `/guides/watch2gether-alternatives-for-anime` kept ("watch2gether alternatives" position 7.2; 782 impressions, 2 store clicks). Folded in: the YouTube twin (unknown to Google) and `/compare/anidachi-vs-watch2gether`. The German hreflang pair now points at the kept page. Title "Best Watch2Gether Alternatives: 6 Sites Like W2G".
  - **Rave:** `/guides/rave-alternatives-for-youtube` kept ("rave alternative" position 9.2). Folded in: the anime twin, `/compare/anidachi-vs-rave` and `/guides/does-rave-work-with-youtube`. rave.io says Apple removed Rave from the App Store, so the page leads with iPhone options. Title "Best Rave Alternatives: Apps Like Rave (iPhone & PC)".
  - **Kast:** `/guides/kast-alternatives-for-youtube` kept ("kast alternatives" position 8.7). Folded in: the anime twin and `/compare/anidachi-vs-kast`. kast.gg now says Kast is joining Amaze, with no product described.
  - **Kosmi, Hyperbeam, Metastream:** their `/compare` URLs stay (indexed; Kosmi 9.0 and Metastream 5.8 for "<x> alternative") and become "<X> Alternatives" pages. Hyperbeam's watch party app moved to watch.hyperbeam.com.
  - **Pruned into `/compare`:** the vs pages for Scener (30 searches), TwoSeven (10), Roll Together (10), SyncUp (0; the name's volume belongs to T-Mobile's SyncUp tracker), the anime watch parties extension (0) and Syncplay (40). The pillar covers SyncUp and Syncplay.
  - **Into `/discord-watch-party`:** `/compare/anidachi-vs-discord-screen-share` (1,666 impressions for "discord vs crunchyroll", 0 clicks) and `/guides/switch-from-discord-screen-share`. Both indexed, so they give Google two more routes into the hub.
  - **Links:** inbound links, the footer, the compare index entries, the guide registry and llms.txt point at the kept pages; duplicate links in the same list were removed. Every folded URL except the never-indexed Watch2Gether twin is in the temporary recrawl sitemap. Redirects come from `COMPETITOR_PAGE_MERGES` in `lib/recrawl-redirects.ts`.
  - **Review:** URL Inspection on 30 Nov; "<competitor> alternative" positions on 21 Dec and 18 Jan; GA4 desktop store clicks per kept page on 21 Dec. Rollback: restore the folded routes from git and remove the merge map entries.

- **2026-11-23, `/compare` becomes the "best watch party apps" pillar (owner in chat, ANI-78):** the compare index was a list of 14 "AniDachi vs X" links titled "Watch Party Apps Compared for Anime Nights". It is now "Best Watch Party Apps & Websites (2026): 10 Compared" (absolute, 52 characters), H1 "Best Watch Party Apps and Websites (2026)". Keyword Planner, 23 Nov, worldwide / US per month: "watch party apps" 3,600 / 1,300, "watch party websites" 1,600 / 590, "apps to watch movies together" 880 / 170, "best watch party apps" 260 / 110. We had almost no impressions for any of them (Search Console, 23 Aug–21 Nov). "anidachi vs <competitor>" gets 0 searches for all 13 competitors.
  - **Content:** a 10-app table (how it runs, phones, Netflix, calls, price) and a section per app: AniDachi, Teleparty, Kosmi, SyncUp, Watch2Gether, Rave, Discord, Hyperbeam, Metastream and Syncplay. Then picks by service and device, the removed built-in watch parties, and links to every head-to-head page. Competitor facts come from each company's own site, checked 23 Nov (Teleparty 19–23 Nov, Discord 22 Nov). Rave's home page says Apple removed it from the App Store; kast.gg says Kast is joining Amaze; Scener's and TwoSeven's sites showed no content, so neither is ranked.
  - **Folded in:** `/guides/best-watch-party-apps-for-anime` → `/compare` (308). It had 300 impressions in 90 days, mostly for "anime watch party", which the anime hubs own; 33 landing visitors and 0 store clicks. The URL is in the temporary recrawl sitemap, and its registry entry is gone.
  - **Review:** URL Inspection on 30 Nov; position for "watch party apps" and "watch party websites" on 21 Dec and 18 Jan (target: top 20 within 8 weeks). Rollback: restore the old index and the guide from git and remove the redirect.

- **2026-11-23, Teleparty question pages merged in pairs (owner in chat, ANI-77):** `/guides/is-teleparty-safe` → `/guides/is-teleparty-free` and `/guides/does-teleparty-work-with-youtube` → `/guides/teleparty-not-working-youtube` (308). Google already ranked one page of each pair for both questions (Search Console, 23 Aug–21 Nov). The free page had 780 impressions at position 9.5 for "is teleparty safe", against 92 for the safe page. The not-working page (1,502 impressions, 12 clicks) ranked for the "does teleparty work with youtube" searches; the dedicated page had 345 impressions and 1 click.
  - **Free page:** retitled "Is Teleparty Free and Safe? Premium Price & Privacy" (absolute, 51 characters; was "Is Teleparty Free? Premium Price, Trial and Setup"). It gains the safe page's sections (who makes it, permissions, data, passwords and payments, install safely, the AniDachi permission table) and four of its FAQ answers. Keyword Planner, 23 Nov, worldwide / US per month: "is teleparty safe" 1,900 / 880, "is teleparty free" 1,600 / 720, "teleparty premium" 720 / 390.
  - **Not-working page:** rewritten and retitled "Teleparty Not Working or Syncing? Fixes for YouTube" (absolute, 50 characters). It answers "does it work with YouTube" first, then lists Teleparty's own fixes from its support FAQ (read 23 Nov) and our extra checks, labelled as ours. Removed: the "async catch-up is planned" claims. Keyword Planner: "teleparty youtube" 480 / 140, "teleparty not working" 260 / 140.
  - **Links:** inbound links, the guide registry and llms.txt now point at the kept pages. Both old URLs are in the temporary recrawl sitemap.
  - **Review:** positions for the five searches above on 21 Dec. Rollback: restore both routes from git, remove the redirects and revert the two kept pages.

- **2026-11-23, one Teleparty alternatives page for every platform (owner in chat, ANI-44 step 1):** `/guides/best-teleparty-alternatives-for-youtube` → `/guides/best-teleparty-alternatives-for-anime` (308). The two pages competed for the same searches: "alternatives to teleparty" 6.8 on the anime page, "teleparty alternatives" 10.2 on the YouTube page (Search Console, 25 Oct–21 Nov). Platform-specific variants get no searches ("teleparty alternative youtube" and "… for crunchyroll" both 0 in Keyword Planner, 23 Nov). The anime URL is kept because it is the stronger page (515 impressions and 11 clicks in 28 days against 81 and 0) and converts: 9 desktop visitors, 5 store-click users and 3 sign-ups (GA4, 26 Oct–22 Nov).
  - **Title:** "Best Teleparty Alternatives: 5 Apps Like Teleparty" (absolute, 50 characters; was "Best Teleparty Alternatives for Anime, Ranked"). H1 "Best Teleparty Alternatives (2026)". Keyword Planner, 23 Nov, worldwide / US per month: "teleparty alternative" 880 / 260, "apps like teleparty" 320 / 110, "alternatives to teleparty" 170 / 50, "netflix party alternative" 140 / 50. The URL keeps "-for-anime" to protect its rankings.
  - **Content:** rewritten for all platforms. A comparison of AniDachi, Teleparty, Kosmi, Rave and Watch2Gether (how each runs, phones, Netflix, Crunchyroll, calls, price), a section per tool, Crunchyroll, Netflix and YouTube sections (`#youtube` replaces the old page), and "When to stay on Teleparty". Competitor facts come from each company's own pages, checked 23 Nov (Teleparty 19 Nov). Dropped: Crunchyroll Party, Syncplay and the "async catch-up, coming soon" row, which sold a planned feature.
  - **Links:** the three links to the YouTube page now go to `#youtube`. The registry entry gains YouTube tags so the YouTube pillar still lists it.
  - **Also folded in:** `/compare/anidachi-vs-teleparty` → the same page (308, ANI-76). "anidachi vs teleparty" gets 0 searches (Keyword Planner, 23 Nov). 1,053 of the page's 1,365 impressions in 90 days were searches for "anidachi", which the homepage answers; its only competitor searches were "does teleparty work with crunchyroll" (about 44 impressions, position 10.7), which the kept page's `#crunchyroll` section answers. 4 desktop landing visitors and 0 store clicks in 90 days. 25 inbound links (footer, section index, llms.txt, hubs and guides) now go to the kept page. Both old URLs are in the temporary recrawl sitemap. Part of the competitor page plan on ANI-44 (steps ANI-76 to ANI-80).
  - **Review:** URL Inspection on 30 Nov; positions for the four searches above in the weekly log; GA4 desktop store clicks on 21 Dec (28 days). Rollback: restore the YouTube and compare routes from git, remove the redirects and revert the page.

- **2026-11-22, two Discord guides fold into the Discord hub; hub retitled (owner in chat):** `/guides/discord-watch-together` → `/discord-watch-party` and `/guides/youtube-watch-party-with-discord` → `/discord-watch-party` (308). The hub had been "Discovered – currently not indexed" since September (URL Inspection, 22 Nov), with no technical fault and body links from 10 pages Google crawled on 17–21 Nov. The Watch Together guide targeted the same searches and was also never crawled (0 impressions since 1 Jul). The YouTube guide was indexed (last crawled 26 Jul; 156 impressions and 2 clicks since 1 Jul), so its redirect gives Google an indexed URL that leads to the hub, the route that got `/netflix-watch-party` crawled on 19 Nov. The old `/guides/discord-watch-together-activity` redirect now points straight at the hub, so there are no chains. The YouTube guide is in the temporary recrawl sitemap (`lib/recrawl-redirects.ts`).
  - **Hub gains:** a "Discord Watch Together: how the activity works" section (`#watch-together`: start steps, Hosting vs Sharing, limits and fixes, re-checked against Discord's Watch Together FAQ on 22 Nov), a "How to watch movies together on Discord" section (`#movies`) and five FAQ answers. Inbound links from 7 guides now go to the hub or `#watch-together`.
  - **Title:** "Discord Watch Party: Watch Together & Stream Movies", absolute with no brand suffix so it stays at 51 characters (was "Discord Watch Party: 3 Ways to Watch Together"). Keyword Planner, 22 Nov 2026, worldwide / US per month: "how to stream movies on discord" 1,900 / 1,300, "discord watch together" 1,600 / 720, "discord watch party" 1,000 / 480, "how to watch movies on discord" 720 / 480, "watch together discord" 720 / 140, "how to watch movies together on discord" 590 / 210, "watch party discord" 480 / 210. Not targeted: "how to stream netflix on discord" (14,800 / 5,400) stays with `/guides/how-to-screen-share-netflix-on-discord`, and "how to screen share on discord" (9,900 worldwide, mostly gaming) stays with its guide. H1 ("Discord Watch Party") and URL are unchanged.
  - **Review:** re-inspect the hub and the redirected YouTube guide on 29 Nov and 6 Dec; check queries for the title terms after 28 days (20 Dec). Rollback: restore both routes from git, remove the redirects and revert the title.

- **2026-11-20, recrawl sitemap and the anime head-term split (owner in chat, ANI-38, ANI-8):**
  - **Crunchyroll hub, ANI-38 batch 1:** the rollback rule triggered (the hub was below 450 impressions a week for two weeks, and "crunchyroll watch party" fell from 5.8 to 8.6). On 20 Nov, URL Inspection still showed several merged URLs indexed under their own address, last crawled before the redirect. The owner held the rollback until 7 Dec.
  - **Temporary recrawl sitemap:** `/sitemap-redirects.xml`, listed in robots.txt, carries the 15 batch-1 URLs and `/compare/anidachi-vs-amazon-watch-party` so Google refetches them. The list is `lib/recrawl-redirects.ts`, also used by `next.config.ts`. A test checks every listed URL redirects permanently and none is in `sitemap.xml`. Remove it after 18 Dec 2026.
  - **New hub links:** `/guides/can-you-screen-share-crunchyroll-on-discord` and `/guides/crunchyroll-watch-party-with-discord` link the hub in their opening answer, with the anchor "Crunchyroll watch party".
  - **Anime split, ANI-8:** `/watch-anime-together` owns "watch anime together". Same URLs, new titles and H1s that drop the head term:
    - `/guides/how-to-watch-anime-together-without-screen-share`: title "Skip Screen Share: Sync Anime With Friends Instead", H1 "How to Watch Anime With Friends Without Screen Share". `dateModified` is unchanged (title-only change).
    - `/best-apps-watch-anime-together-long-distance`: title "Long Distance Anime: 7 Best Apps to Watch Together", with "long distance" in front.
    - Anchors to both pages no longer say "watch anime together" (14 pages and `guide-links.ts`).
  - **Review** on 7 Dec and 17 Dec. Rollback: revert the commit.

- **2026-11-20, movies guide becomes the how-to page; Netflix hub title (owner in chat, ANI-47, ANI-67):** the homepage owns "watch movies together online" (ANI-36), so `/guides/watch-movies-together-online` (same URL, not indexed yet) moves to the how-to searches.
  - **Movies guide:** title "How to Watch Movies Together Online: 4 Ways", H1 "How to Watch Movies Together Online with Friends". It targets "how to watch movies together online", "how to watch movies with friends online", "best way" and "ways to watch movies together online".
  - **Movies guide content:** the comparison gains a FaceTime/SharePlay row, from Apple's SharePlay and FaceTime-on-the-web support pages, checked 20 Nov 2026; it names no app as supported. There's a new FaceTime FAQ, and "film" is used alongside "movie". The breadcrumb parent is now `/guides`. It links once to `/` with the anchor "watch movies together online".
  - **Netflix hub:** the title gains the exact phrase "Watch Netflix Together" ("Netflix Watch Party: Watch Netflix Together in Sync"). The H1, URL and content are unchanged.
  - **Review** on 18 Dec 2026 (movies guide indexed? the Netflix hub's long-tail positions in ANI-68). Rollback: revert the commit.

- **2026-11-19, `/watch-party-app` becomes the platform directory (owner in chat, ANI-40):** the homepage title changed the same day (ANI-36) to "Watch Party App: Watch Movies, Shows & Anime Together Online", so `/` now owns "watch party app" and "watch party website". This page kept the URL (not merged into `/`) because it is indexed, is SyncUp's and Kosmi's parent hub, and is where `llms.txt` points for "every platform AniDachi works with".
  - **Title and H1:** "Streaming Services That Work with AniDachi" (absolute title, no brand suffix). It no longer starts with "Watch Party App".
  - **Content:** cards for the supported platforms, from `SUPPORTED_PLATFORMS` in `lib/product-facts.ts`, which gains a `scope` sentence per platform; `lib/platforms.ts` holds only glyphs and logos. The planned platforms (`PLANNED_PLATFORMS`) are listed as coming soon. A "same on every platform" list, links by occasion, and an FAQ.
  - **Links:** one link up to `/` with the anchor "watch party app". The SyncUp, Kosmi and best-watch-party-apps-for-anime links are kept. Inbound anchors changed from "watch party app" to "supported streaming services" in the footer ("Supported Platforms"), `chrome-watch-party`, `watch-movies-together-online`, the Kosmi and SyncUp compare pages and `llms.txt`. The homepage platform section links here as "All supported streaming services".
  - **Review** on 19 Dec 2026: check that `/` holds "watch party app" and this page holds its brand and "which streaming services" queries. Rollback: revert the title and content (one commit).

- **2026-11-19, `/guides/is-teleparty-safe` (owner in chat, ANI-45 with ANI-19):** new guide for "is teleparty safe" (Keyword Planner 18 Nov: 2,900 worldwide / 1,600 US last month). `/guides/is-teleparty-free` had ranked about 9 for it by accident (679 impressions in 28 days to 17 Nov) without a full answer. Parent `/compare/anidachi-vs-teleparty`; inbound links from `/guides/is-teleparty-free`, `/compare/anidachi-vs-teleparty` and `/netflix-watch-party`. The free guide keeps "is teleparty free": its title drops "Safety", its safety section shrinks to a summary that links here, and its "Is Teleparty safe?" FAQ becomes a trial question. Teleparty facts come from its privacy policy, support FAQ and Chrome-Stats (permissions for 5.8.9), read 19 Nov 2026; the earlier "optional access to all websites" claim was dropped because version 5.8.9 lists no optional host permission. Review on 19 Dec 2026, 18 Jan and 17 Feb 2027. Rollback: delete the route and revert the link edits.

- **2026-11-14, Amazon comparison page folds into the Prime Video hub (owner in chat):** `/compare/anidachi-vs-amazon-watch-party` → `/prime-video-watch-party` (308). Both pages answered "what happened to Amazon Watch Party" for the same searchers. The comparison page was indexed (last crawled 24 Oct) but had 0 impressions in 28 days; the hub, published 11 Nov, was "Discovered – currently not indexed" on 14 Nov. Merging leaves one page for that intent. The hub gains the then-vs-now table, an "Anime on Prime Video vs Crunchyroll" section, two FAQ answers and the Tech Times source; title, H1 and URL are unchanged, and Prime Video is still not listed as supported. Removed from the compare index (`lib/section-index.ts`) and the Prime Video Discord guide's related links. Rollback: restore the route from git and remove the redirect. Re-check the hub's index status after the Prime Video launch (about 25 Nov).

- **2026-11-14, `/netflix-party` folds into the Netflix hub (owner in chat):** `/netflix-party` → `/netflix-watch-party` (308). The hub had been "Discovered – currently not indexed" since 8 Oct (URL Inspection, 14 Nov) despite links from 38 files and the homepage, while `/netflix-party` was indexed and recrawled every few days (last 10 Nov). The redirect sends Google to the hub on its next visit and passes `/netflix-party`'s signals to it. What it gives up: 331 impressions and 2 clicks in 28 days at about position 10, mostly "does netflix party still exist"; no AniDachi page appears for "netflix watch party". The hub gains a "What happened to Netflix Party?" section, four FAQ answers (rename, still available, made by Netflix, where to find it) and the MakeUseOf source; title, H1 and URL are unchanged. The existing redirects `/guides/netflix-teleparty`, `/guides/netflix-party-extension` and `/guides/teleparty-netflix` now point straight at the hub, so there are no chains. Inbound links go to `/netflix-watch-party#netflix-party`. This reverses the 10 Nov choice of `/netflix-party` as the Netflix comparison page; the plan puts the Teleparty comparison inside each hub. Rollback: restore the route from git and remove the redirect. Re-check the hub's index status and the old page's queries on 28 Nov.

- **2026-12-09, Brazilian Discord guide, Discord hub and app page (owner in chat, after the Brazilian release work):** three more `/pt-br` pages, chosen by Brazilian demand and conversion. All three use `HubLandingLayout` through `BrazilLanding` (`components/brazil-platform.tsx`); copy in `lib/locale/pt-pages.ts`.
  - **`/pt-br/como-transmitir-netflix-no-discord`** (partner `/guides/how-to-screen-share-netflix-on-discord`): "como transmitir netflix no discord" 1,300.
  - **`/pt-br/discord-watch-party`** (partner `/discord-watch-party`): "discord tela preta" 720, with an H3 per service for "como transmitir crunchyroll / prime video / hbo max / disney plus no discord" (260 / 170 / 140 / 70) and "como transmitir filme no discord" (90).
  - **`/pt-br/app-para-assistir-filme-junto`** (partner `/watch-party-app`): "app para assistir filme junto" 320, "assistir filme junto online" 260, "site para assistir filme junto" 70. These two searches moved off the homepage, whose comparison heading no longer uses them.
  - **Not built:** competitor brand pages (Teleparty 8,100, Kosmi 9,900, Watch2Gether 5,400, Rave 4,400 are brand searches; "alternativa" phrasings show no volume), "anime dublado" (49,500, catalogue intent), long-distance relationship pages (no measurable film or app phrasing). Keyword Planner exact, Portuguese, Brazil, 9 Dec 2026.
  - The Brazilian hubs' Discord sections now link to these pages instead of the English Discord guides.
- **2026-12-09, Brazilian Portuguese pages (owner in chat; release PR #869; plan: [Brazil Launch Plan](https://claude.ai/artifact/VeUFtnqytrj6irxNBR7UoL)):** nine Brazilian pages under `/pt-br`, published with the Brazilian release, not before it.
  - **New URLs:** `/pt-br`, `/pt-br/planos`, `/pt-br/extensao`, and six hubs that follow the English `<platform>-watch-party` pattern: `/pt-br/netflix-watch-party`, `/pt-br/prime-video-watch-party`, `/pt-br/youtube-watch-party`, `/pt-br/crunchyroll-watch-party`, `/pt-br/disney-plus-watch-party`, `/pt-br/hbo-max-watch-party`. The release branch first used bare platform slugs (`/pt-br/netflix` and so on); they were renamed before any of them went live. No `/pt-br/hulu`: Hulu isn't sold in Brazil and had no Brazilian searches. Its logo stays on Brazilian pages without a link.
  - **Searches:** Keyword Planner exact, Portuguese, Brazil, 9 Dec 2026. Brazilians use the English "watch party" phrasing: "watch party" 3,600, "watch party netflix" 210, "watch party prime video" 110, "watch party youtube" 90, "crunchyroll party" 50, "watch party disney plus" 30, "watch party hbo max" 20; the homepage targets "assistir filmes juntos a distância" (320). Targets for all seven pages are in `lib/seo-onpage/targets.ts`.
  - **ANI-37 applies:** "netflix party" (1,900 in Brazil) stays out of titles and H1s, as on the English hub; the Netflix page answers it in a section and an FAQ.
  - **Titles:** absolute, without the brand suffix, like the English homepage and hubs. The homepage H1 translates the owner-fixed English H1 (ANI-36 exception in `targets.ts`).
  - **hreflang:** each page pairs with its English partner (and German where one exists) through `brazilPaths` in `lib/locale/site.ts`; canonicals stay self-referencing.
  - **Review:** 30/60/90 days after the release (with the week-4 and week-8 Brazil reads in the launch plan).
- **2026-11-12, German localization pilot (owner in chat; plan: [German localization pilot](../../../docs/superpowers/plans/2026-11-12-german-localization-pilot.md)):** a new `/de` folder with seven German pages, the first localized pages on the site. Publishing only after the owner proofreads every page.
  - **New URLs:** `/de` ("Watchparty", 3,600/mo in DACH), `/de/netflix-watchparty` (~2,300), `/de/netflix-auf-discord-streamen` (~640), `/de/youtube-watchparty` (~390), `/de/crunchyroll-watchparty` (~500 with the Discord section), `/de/watch2gether-alternative` (~300) and `/de/tools/crunchyroll-kalender` (~7,000). Volumes: Keyword Planner, German, DE/AT/CH, 12 Nov 2026. Added the same day: `/de/preise` (German pricing, paired with `/pricing`) and `/de/erweiterung` (German install page, paired with `/extension`; the post-install `?welcome=1` flow stays on `/extension`).
  - **hreflang:** each German page and its English partner (`/`, `/netflix-watch-party`, `/guides/how-to-screen-share-netflix-on-discord`, `/watch-youtube-together`, `/watch-crunchyroll-together`, `/compare/anidachi-vs-watch2gether`, `/tools/crunchyroll-schedule`, `/pricing`, `/extension`) list `en`, `de` and `x-default` (English) through `lib/hreflang.ts`, in metadata and in `sitemap.xml`. Canonicals stay self-referencing. The "no hreflang until localized copies exist" rule is met.
  - **No redirects** and no IP or browser-language detection. A footer language switcher links each page to its translation.
  - **Install CTAs on `/de` pages go to `/de/erweiterung`** (`DE_INSTALL_HUB_PATH`), the German counterpart of `/extension`. Its install button, and the inline install-step links, use the store URL tagged `utm_campaign=de_pilot` (`CHROME_WEB_STORE_URL_DE`). `InstallLink` tracks both store URLs (`isChromeWebStoreUrl`). `/de` pages report `page_template: "de_pilot"`.
  - **Same layouts as the English partners:** `/de` renders the homepage sections (`HomeClient locale="de"`), the Netflix, YouTube and Crunchyroll pages use `HubLandingLayout`, and the Discord, Watch2Gether and calendar pages use `SeoPageLayout`. The shared components take a `locale` prop and English output is unchanged.
  - **Known limits for the pilot:** `<html lang>` stays `en` (German content sits in `<div lang="de">`). The nav, footer, demo, store review quotes, Stripe checkout, store listing and extension stay English. German pricing (`components/pricing-section-de.tsx`, on `/de` and `/de/preise`) reads the published prices and plan limits without touching `components/pricing.tsx`, and its Plus and Pro buttons open `/pricing?billing=…` for checkout.
  - **Open item:** an Impressum (§5 DDG) with the operating company's details, which the owner supplies.
  - **Review:** week 8 after launch (go / hold / stop rules in the plan), second look at week 12. Rollback: delete `app/de`, revert the hreflang lines on the nine English pages (the pairs are in `lib/hreflang.ts`).

- **2026-11-11, Prime Video pre-launch pages (owner in chat, ANI-52 step 1):** two new URLs, published before the Prime Video adapter ships (expected about 25 Nov) so they can be indexed in time. Prime Video stays **not supported** everywhere until the store build has it: no HowTo for AniDachi on Prime Video, not in `SUPPORTED_PLATFORMS`, schema, the homepage or the facts paragraph. It is now in `PLANNED_PLATFORMS` (llms.txt "not available").
  - `/prime-video-watch-party`, titled "Prime Video Watch Party (Amazon Watch Party)" so it covers both names ("amazon prime video watch party" 3,600/mo, "amazon watch party" 2,900, "prime video watch party" 2,400, KP worldwide 12-month average). Answer first: Amazon removed Watch Party in spring 2024; what works today; AniDachi's Prime Video support "coming in an update", with no date. Built on `HubLandingLayout` (the platform hub template) with honest pre-launch content: the generic install button, "Works today on Netflix · Crunchyroll · YouTube", and steps for watching Prime Video together today without AniDachi (no HowTo JSON-LD). On launch day only the button text, the steps (AniDachi install steps plus HowTo) and the platforms line change (ANI-43 checklist). Conversion template: pillar. Listed in the navbar Watch menu as "Prime Video Watch Party · Coming soon", in the footer, and in the sitemap's weekly 0.9 hub tier, so it gets the same crawl paths as the other hubs.
  - `/guides/how-to-stream-prime-video-on-discord` (about 2,900/mo): DRM black screen, what people try, mobile, and the own-account setup, which works without AniDachi.
  - **Not built:** `/guides/amazon-watch-party`. `/compare/anidachi-vs-amazon-watch-party` already answers "does Amazon Watch Party still work" and now links the hub.
  - **Inbound links:** navbar and footer (hub), the compare page (hub and guide), `/guides/watch-movies-together-online` (hub), `/guides/how-to-screen-share-netflix-on-discord` (guide); the two new pages link each other.
  - **Facts (checked 11 Nov 2026):** Prime Video Usage Rules allow up to three streams per Amazon account and the same video on no more than two devices; the Terms of Use forbid broadcasting and circumventing DRM; Teleparty's FAQ lists Prime Video ("Amazon") on its free tier with sync and text chat.
  - **Review:** 30 days (11 Dec): indexed? impressions for the Prime queries? 60 and 90 days after launch day: desktop store clicks and sign-in reach (ANI-42).

- **2026-11-10, platform feature fact-check and llms.txt (owner in chat, ANI-50, ANI-41):**
  - **Fact-check (sources checked 10 Nov 2026):**
    - Prime Video removed Watch Party in spring 2024 (reported end date 2 April 2024; How-To Geek, Neowin, Tech Times).
    - Disney+ removed GroupWatch on 18 September 2023 (How-To Geek, GamesRadar).
    - HBO Max offers SharePlay on Apple devices only (HBO Max help center).
    - Netflix and Crunchyroll have no built-in watch party. YouTube has creator-run Premieres.
    - Hulu is unverified: sources conflict.
  - **Corrections:** `/compare/anidachi-vs-amazon-watch-party` was rewritten in place (same URL, title and H1). It no longer presents Amazon Watch Party as current, cites its sources with a check date, and lists Netflix as supported. The `/watch-movies-together-long-distance` FAQ no longer recommends Disney GroupWatch. Never describe Prime Video Watch Party or Disney+ GroupWatch as available.
  - **New route `/llms.txt`** (not a marketing page; 404 on non-production hosts) and `lib/product-facts.ts`: one facts paragraph and the supported and planned platform lists, also feeding the SoftwareApplication JSON-LD (`featureList`, `installUrl`). Tested in `lib/llms-txt.test.ts`. Add a platform there only once the store build supports it.

- **2026-11-10, 32 watch pages out of sitemap.xml (owner in chat):** `/watch/<slug>-with-friends` pages with zero Search Console impressions in the 90 days to 2026-11-09 (www and apex combined) and no store clicks are no longer listed in `sitemap.xml` (`lib/sitemap-watch-exclusions.ts`, tested in `lib/sitemap-watch-exclusions.test.ts`). They stay live, indexable (no `noindex`), self-canonical and linked from `/watch`. URLs and content are unchanged. The goal is to point Google's crawl at pages that earn impressions, starting with `/netflix-watch-party`, which is still "Discovered – not indexed". The sitemap drops from 358 to 326 URLs. One Piece, Demon Slayer, Jujutsu Kaisen and Fullmetal Alchemist: Brotherhood also had zero impressions but stay in, as top-priority franchises for the planned "where to watch" test. The 28-day view showed 71 zero-impression pages; the 90-day window is the more conservative cut. Re-measure on Dec 8: put a page back once it earns impressions or gets enriched. Noindex or merging remains a separate decision.

- **2026-11-10, Netflix merge and the Crunchyroll account pair (owner in chat, ANI-37, ANI-38):** 6 URLs → permanent redirects (308). Route folders removed, inbound links repointed or dropped, entries removed from `lib/guide-links.ts`. None of the six had more than 12 impressions in 90 days (GSC); `/netflix-watch-party` itself is not indexed yet.
  - `/guides/watch-netflix-together`, `/guides/how-to-watch-netflix-with-friends`, `/guides/netflix-group-watch` → `/netflix-watch-party`. The hub's steps heading is now "How to Watch Netflix Together" (3,600/mo for "how to watch netflix together"), the intro says "watch Netflix with friends online", and the hub gains four FAQ answers from the merged pages: black screen when sharing, video chat, who pauses, sharing one account.
  - `/guides/netflix-movie-night` → `/virtual-movie-night` (the cross-platform movie-night hub), which gains its time-zone and "can't find the movie" answers.
  - `/guides/teleparty-netflix` → `/netflix-party`, the Netflix comparison page. It's the stronger URL: 93 impressions, position 6.7–6.9 for "is netflix party still a thing" and "does netflix party still exist", against 12 impressions at position 37. It gains "Does Teleparty work on Netflix?". Its title stays as it is (it already ranks); the existing `/guides/netflix-teleparty` redirect now points straight at `/netflix-party`.
  - The existing `/guides/how-to-watch-netflix-together` redirect now points straight at `/netflix-watch-party`, so there's no chain.
  - Account pair, direction reversed by the owner: `/guides/does-everyone-need-crunchyroll-premium-for-watch-party` → `/guides/how-to-watch-crunchyroll-with-friends-without-account-sharing`. The account-sharing guide is the stronger page (2,096 words, sourced from Crunchyroll's terms, titled for "crunchyroll account sharing", 1,300/mo). It gains the Premium page's four plan questions. Both had 0 impressions in 90 days.
  - Not in this change: `/guides/netflix-party-for-youtube` (goes into the YouTube merge, ANI-39) and `/watch-netflix-together-long-distance` (kept: 590/mo and rising).
  - Unsupported claims trimmed while carrying copy over: a camera-count limit and a Teleparty plan claim without a source.
  - Rollback: remove the redirects and restore the folders from git. Re-measure on Nov 24 and Dec 8, and request indexing for the four Netflix pages (ANI-17) once live.

- **2026-11-10, Crunchyroll merge batch 1 (owner in chat, ANI-38):** 15 URLs → permanent redirects (308) → `/watch-crunchyroll-together`. Route folders removed, inbound links repointed (or dropped where they would duplicate a hub link or point the hub at itself), entries removed from `lib/guide-links.ts`, `lib/section-index.ts` and `lib/pseo-new-guides.tsx`. Evidence: GSC 90 days (1,084 page-query rows), where the hub outranks every merged page on every shared query and the 15 pages together got about 6 clicks. The hub gains two FAQ answers ("Why is Teleparty not syncing on Crunchyroll?", "What is a good Crunchyroll Party alternative?"), and its quick-answer cards no longer link out to the merged pages.
  - Hub-intent guides: `how-to-sync-crunchyroll-with-friends`, `crunchyroll-group-watch`, `how-to-host-a-crunchyroll-watch-party`, `watch-party-app-for-crunchyroll`, `crunchyroll-watch-party-chrome-extension`, `crunchyroll-watch-party-free`, `how-to-watch-crunchyroll-together-without-screen-share`, `does-crunchyroll-have-watch-party`.
  - Teleparty and Crunchyroll Party: `does-teleparty-work-with-crunchyroll`, `teleparty-not-working-crunchyroll`, `netflix-party-for-crunchyroll`, `crunchyroll-party-alternative`, `is-crunchyroll-party-worth-it`, `/compare/anidachi-vs-crunchyroll-party`, `/compare/crunchyroll-party-vs-teleparty-for-anime`. No separate alternatives page: the hub already ranks 5–7 for "teleparty crunchyroll" and "crunchyroll party".
  - Not in this batch: `crunchyroll-watch-party-not-working` (not in the approved mapping), the account-sharing / Premium pair (direction under review), and batch 2 (`crunchyroll-watch-party-with-discord` → `can-you-screen-share-crunchyroll-on-discord`, `best-way-to-watch-crunchyroll-with-friends` → hub). Batch 2 waits until the hub has two weeks at ≥900 impressions a week. The hub fell from about 1,100–1,400 to about 500–660 a week from mid-October, when Google moved the Crunchyroll queries to the homepage.
  - Rollback: remove the redirects and restore the folders from git if the hub drops below about 450 impressions a week for two weeks, or loses more than 2 positions on "crunchyroll watch party" (5.3 in the week of 2 Nov). Re-measure on Nov 24 and Dec 8.

- **2026-11-07, platform hub layout and pillar headings (owner in chat, ANI-28, ANI-8):** `/watch-crunchyroll-together`, `/watch-anime-together`, `/watch-youtube-together`, `/netflix-watch-party` and `/discord-watch-party` moved to `HubLandingLayout` (homepage-style hero, demo, reviews and steps, then a centered reading section). Same URLs, canonicals and JSON-LD types; HowTo data now comes from the same step list as the visible steps. Approved heading changes:
  - `/watch-anime-together` title: "Watch Anime Together Online: Sync with Friends" (ANI-8; was "Watch Anime Together Online — Methods, Sync & Genre Guides (2026)", too long).
  - `/watch-youtube-together` H1: "YouTube Watch Party: Watch YouTube Together" (was "… With Friends").
  - `/watch-crunchyroll-together` H1: "Crunchyroll Watch Party" (was "Watch Crunchyroll Together with Friends"; matches the page title, breadcrumb and the higher-volume query, 480 vs 170 a month in the US. "Watch Crunchyroll together" stays in the URL and the steps heading).
  - `/discord-watch-party` H1: "Discord Watch Party" (was "Discord Watch Party: Three Ways to Watch Together"; the three ways stay in the short answer and the page title).

- **2026-11-07, pruning and force-index removal (owner in chat, ANI-25, ANI-14, ANI-16):** evidence in the [indexing diagnosis](../../../docs/releases/seo/2026-11-03-indexing-diagnosis.md) (URL Inspection of all 392 sitemap URLs, Nov 3).
  - **Force-index sitemap removed (ANI-25).** `/force-index-sitemap.xml`, `lib/force-index-urls.ts` and its `robots.txt` entry are gone; the route now 404s. It repeated 247 URLs already in `sitemap.xml` (164 of them `/watch/*`), was never submitted in Search Console, and its purpose (the www host move) is complete: 70% of sitemap URLs were indexed on Nov 3.
  - **11 genre hubs → their "best X anime" guides, permanent redirects (308) (ANI-14):** action, comedy, fantasy, horror, isekai, psychological, romance, sci-fi, shonen, slice-of-life, sports. `/watch-{genre}-anime-with-friends` → `/guides/best-{genre}-anime-to-watch-with-friends`. The 15 hubs had 7 impressions and 0 clicks in four weeks; the matching guides had 633 impressions and 7 clicks. ANI-14 said 9; the real count of hubs with a matching guide is 11, and the owner approved all 11. Mecha, mystery, shoujo and supernatural keep their hubs. `GENRE_HUB_LINKS` now points those genres at the guides, inbound links were repointed, and guides' links to their own hub were removed.
  - **Last two merges, 308 (ANI-16):** `/guides/discord-watch-together-activity` → `/guides/discord-watch-together`; `/compare/anidachi-vs-netflix-watch-party` → `/netflix-watch-party`. All four pages were "Discovered – not indexed". Inbound links repointed; both removed from `lib/guide-links.ts` and the `/compare` index.
  - **Sitemap `lastmod` (Nov 7, commit 49c37133):** the sitemap now carries `lastmod` read from each page's declared content date (`lib/sitemap-lastmod.ts`), never file mtimes or build time. This replaces the "no `lastmod`" rule in the 2026-10-12 entry.

- **2026-10-29, Crunchyroll-on-Discord merge (owner in chat, ANI-10):** `/guides/can-you-stream-crunchyroll-on-discord` → 308 → `/guides/can-you-screen-share-crunchyroll-on-discord`. Same question, 740 words, "URL is unknown to Google" on Oct 29. Route folder removed and its one inbound link repointed. The target was refreshed the same day with Go Live steps and the hardware acceleration fix. Of the five merge proposals, two remain: `discord-watch-together-activity` and `/compare/anidachi-vs-netflix-watch-party`.

- **2026-10-28, Netflix merges (owner in chat, ANI-6):** two of the five merge proposals in section 6 of the [indexing plan](../../../docs/superpowers/plans/2026-10-20-indexing-enrichment-linking-plan.md) are approved. Permanent redirects (308), route folders removed, inbound links repointed:
  - `/guides/how-to-watch-netflix-together` → `/guides/watch-netflix-together` (384 words, same "watch netflix together" intent; never indexed)
  - `/guides/netflix-party-extension` → `/netflix-party` (305 words, same "Netflix Party" intent; unknown to Google on Oct 28). `/netflix-party` gains a "Where do I find the Netflix Party extension?" FAQ.
  - The other three proposals still need separate approval. Re-inspect the Netflix cluster on Nov 4.

- **2026-10-20, indexing and enrichment plan (owner in chat):** approved items 1–5 of the [indexing, enrichment and linking plan](../../../docs/superpowers/plans/2026-10-20-indexing-enrichment-linking-plan.md); items 6–8 (Crunchyroll plans guide, Netflix anime list, streaming-services matrix) are not approved.
  - **Same-URL rebuilds:** `/netflix-watch-party` (Netflix hub), `/tools/crunchyroll-schedule` (title now leads with "release schedule"), `/guides/how-to-screen-share-netflix-on-discord`.
  - **New URLs:** `/tools/crunchyroll-dub-schedule` (parent `/tools`, updated every Monday with the simulcast calendar) and `/guides/is-teleparty-free` (parent `/compare/anidachi-vs-teleparty`; Teleparty claims cite its own pages, checked 20 Oct 2026). Review both at 30/60/90 days (Nov 19, Dec 19, Jan 18).
  - Same-URL enrichment of the unindexed Netflix, Discord, Crunchyroll, schedule, movie and free-anime pages listed in the plan, plus 43 contextual links from indexed pages. No merges, redirects or URL changes; the five merge proposals in section 6 of the plan still need separate approval.

- **2026-10-19, section index pages (owner in chat, H.1 option A):** new URLs `/guides`, `/compare`, `/watch`, `/glossary`, `/tools`. Each lists every page in its section (data in `lib/section-index.ts`; `section-index.test.ts` fails if a section page is missing). "Compare", "Glossary" and generated "Guides" breadcrumbs now point at them, and the footer links all five under "Browse". No existing URL, title or redirect changed. Review at 30/60/90 days with the index-coverage re-check. The homepage title (E) stays frozen until about Nov 2.
- **2026-10-19, SEO plan follow-up (owner in chat):**
  - **New compare pages approved:** `/compare/anidachi-vs-syncup` and `/compare/anidachi-vs-kosmi`. Parent hub `/watch-party-app`; inbound links from `/watch-party-app` and `/guides/best-watch-party-apps-for-anime`; competitor claims cite the competitors' own sites, checked 19 Oct 2026. Review at 30/60/90 days (Nov 18, Dec 18, Jan 17).
  - **Watch pages and genre hubs:** enrich the next 15 watch pages by GSC impressions in place (`lib/watch-page-enrichment.ts`). Genre hubs stay as they are (option A, keep and differentiate); re-measure after about Nov 2 before any merge, canonical or redirect, which still needs separate approval. Evidence: [index coverage report](../../../docs/releases/seo/2026-10-19-index-coverage-and-consolidation-report.md).

- **2026-10-12, SEO audit (GSC + GA4 + Amplitude):**
  - The 2026-07-28 portfolio freeze is lifted. New URLs still go through the publishing gate.
  - **Canonical host is `https://www.anidachi.app`.** Public metadata and sitemaps use `getSeoSiteOrigin()` to normalize the known public hosts to www. Keep `NEXT_PUBLIC_SITE_URL` and `getResolvedSiteOrigin()` unchanged for runtime consumers, including Gmail OAuth callback fallbacks; changing the shared env value is not an SEO fix. After separate production authorization, change only the existing Vercel apex-to-www redirect status from 307 to 308, preserving its destination, paths, and queries. See the [selective release contract](../../../docs/releases/seo/2026-10-12-selective-website-release.md).
  - **Permanent redirects (308) for exact twins:**
    - `/guides/netflix-teleparty` → `/guides/teleparty-netflix`
    - `/guides/anime-date-night-ideas-long-distance` → `/long-distance-anime-date-night-ideas`
    - `/guides/how-to-remove-anime-from-continue-watching-on-crunchyroll` → `/guides/how-to-remove-shows-from-continue-watching-on-crunchyroll`
    - `/guides/how-to-stream-anime-on-discord` → `/guides/how-to-watch-anime-with-friends-on-discord`
  - **Bare watch slugs** (`/watch/naruto`) 308 to `/watch/naruto-with-friends`.
  - **Sitemap:** no `lastmod` from file mtimes (they reset on every build); real content dates were added 2026-11-07, no private or `/dev` routes, and `/extension` is included.
  - **Watch pages** don't publish MyAnimeList ratings as `AggregateRating`.
  - **Until about 2026-11-02**, don't change titles, H1s or URLs on `/`, `/watch-anime-together` or `/guides/best-anime-to-watch-with-friends` while Google moves them from the apex to www.
  - ~~Keep `/force-index-sitemap.xml` until the host move settles.~~ Removed 2026-11-07 (ANI-25).
- **2026-10-09:** the free tool pages plan (`/tools/*`: filler lists, One Piece episode count, random anime generator, watch orders, Crunchyroll schedule) is approved. It overrides the 2026-09-28 rejection in `.cursor/scratchpad.md`.
- **2026-08-11:** `/feature-requests`, a public product feedback form, is approved as an additive page.

---

## Pre-publish checklist

- [ ] Publishing gate passed
- [ ] URL stability: same path (no slug/redirect/canonical retarget)
- [ ] No cannibalization of an owned query
- [ ] Canonical = path; FAQ body ↔ JSON-LD
- [ ] Product claims truthful (Crunchyroll + YouTube + Netflix limits)
- [ ] Sources for competitor / absolute claims
- [ ] Inbound links planned
- [ ] `pnpm --filter @anidachi/web check` (and build when required)

*Last updated: 2026-11-27 (approved Free20 release copy; production activation remains separately gated; URL/title and canonical safeguards retained)*
