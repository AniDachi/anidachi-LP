# AniDachi — Watch Anime Together (https://anidachi.app/)

AniDachi (アニ友 = "anime friend") is a platform for watching anime together with friends. This repository is the source of truth for the website, Chrome extension, room API, shared protocol, SEO content hub, and internal tools.

Start with [AGENTS.md](AGENTS.md) and follow its reading order.
Use the [plan index](docs/superpowers/plans/README.md) to find the relevant
work and the [team handoff](docs/independent-releases.md) for release steps.

## Stack

- **Monorepo:** pnpm 11 + Turborepo
- **Website:** Next.js 15 App Router, React 19, Tailwind CSS 4, shadcn/ui
- **Extension:** WXT, React, TypeScript
- **Realtime API:** Cloudflare Workers, Durable Objects, Hono, WebSocket
- **Shared protocol:** TypeScript + Zod
- **Database/auth:** PostgreSQL on our own OVH server, reached through a private PostgREST. The code keeps the Supabase client library and `SUPABASE_*` variable names
- **Payments:** Stripe Checkout
- **Analytics:** [GA4 and Amplitude](docs/analytics-events.md)
- **Hosting:** Our own OVH server for web ([staging](docs/ovh-staging-delivery.md), [production](docs/ovh-production-delivery.md)), Cloudflare Workers for API. Vercel and the hosted Supabase projects are retired

## Local Development

In commands, `<repo>` means the folder where you cloned `AniDachi/anidachi-LP`
on your own machine.

```bash
cd <repo>
git status --short --branch
git fetch origin
git switch -c codex/task-name origin/main  # new task in a clean checkout
fnm use --install-if-missing
node --version   # match .node-version
corepack enable
corepack prepare pnpm@11.2.2 --activate
pnpm install --frozen-lockfile

# On first setup, keep existing local settings intact.
cp -n apps/web/.env.example apps/web/.env.local   # fill in local values only
pnpm dev:web                                  # Runs on http://localhost:3003
```

Useful commands:

```bash
pnpm check
pnpm test
pnpm dev:check
pnpm dev:extension
pnpm dev:extension:staging
pnpm dev:extension:local
pnpm dev:api
pnpm dev:demo
pnpm graph:check-update
pnpm graph:query "Trace room token flow from web to Worker WebSocket join."
pnpm build:extension:staging
pnpm validate:extension:staging
pnpm build:extension:public
pnpm validate:extension:production
pnpm smoke:worker:staging
```

## Project Structure

```
apps/
  web/                        # anidachi.app website, auth, rooms, Stripe, SEO, SQL migrations
  extension/                  # WXT Chrome extension
  api/                        # Cloudflare Worker + Durable Objects room server
  demo/                       # Local HTML5 video demo page

packages/
  protocol/                   # Shared Zod protocol, sync math, event types

docs/                         # Product architecture and migration plans
infra/                        # Local/dev infra helpers
scripts/                      # Repository-level build scripts
```

## SEO / Content

Authoritative rules for new pages (templates, URLs, Jikan, TOC, checklist): **[apps/web/docs/seo-content-guidelines.md](apps/web/docs/seo-content-guidelines.md)**.

The site uses a hub-and-spoke content model:

- **Pillars:** `/watch-anime-together`, `/watch-crunchyroll-together`
- **Spokes:** Guide and comparison pages in `/guides/` and `/compare/`
- **Programmatic:** `/watch/[slug]-with-friends` pages from `lib/anime-data.ts`
- **Glossary:** AEO-optimized definitions in `/glossary/`

Every page includes:

- Per-route `Metadata` (title, description, canonical, OG, Twitter)
- JSON-LD structured data (FAQPage, Article, BreadcrumbList, etc.)
- Internal links to 3+ sibling pages

## Environment Variables

See `apps/web/.env.example` for website variables. Key ones:

- `NEXT_PUBLIC_SITE_URL` — canonical origin for metadata, sitemap, robots, JSON-LD (production: `https://www.anidachi.app`, staging: `https://staging.anidachi.app`; the OVH builds set it)
- `NEXT_PUBLIC_ROBOTS_NOINDEX` — `true` in the staging build, so staging is never indexed (see `lib/site-url.ts` and `.env.example`). `VERCEL_ENV` remains in the code only as a compatibility check
- Optional: `NEXT_PUBLIC_DISALLOW_AI_TRAINING_BOTS` — opt-in AI crawler blocks in `app/robots.ts`
- `KREATLI_CRM_PASSWORD` / `KREATLI_CRM_SESSION_SECRET` — internal tools
- Stripe and Google API keys for payments and CRM

## Development Workflow

1. Keep a separate topic for each task from the latest `origin/main`.
   Resume an existing task on its own branch. Use PRs for both protected
   branches and **Create a merge commit** each time.
2. Run `pnpm dev:check --base origin/main` and the checks from the
   [quality gates](docs/development-quality-gates.md). For Web changes,
   repeat [both OVH checks](docs/ovh-production-delivery.md#ordinary-web-changes)
   against the committed tree.
3. Merge the reviewed topic PR into `staging` after CI. Keep the topic.
   Verify the [shared staging deployment](docs/ovh-staging-delivery.md)
   and the changed feature. Wait for **Accept a staged feature** and the
   two statuses on the exact topic SHA.
4. Automation opens or updates the same topic's release PR into `main`.
   Its author decides when to merge. If `main` advances, merge the latest
   `origin/main` into the topic. Repeat staging for every new commit.
5. Verify [production Web](docs/ovh-production-delivery.md) using the actual
   commit, receipt and changed page. A superseded confirmation can exit
   successfully without claiming delivery.

For broad changes, query the [knowledge map](docs/project-knowledge-map.md)
before editing. Use [safe updates](docs/graphify-safe-updates.md) for code
and semantic inputs. Keep generated extension folders and ZIPs out of Git.

`staging.anidachi.app` is an internal tester surface. It must stay
password-gated, noindex, excluded from sitemap, and absent from production
SEO/marketing pages. It may appear in internal env vars, OAuth callback
allowlists, staging extension builds, and internal docs.

Coordinate SQL with the owner before staging. Applicable staging Worker
changes deploy automatically. Production requires a separate authorized
**Deploy API** dispatch from `main` with its full `production_ready_sha`
after schema and Web verification. Store publication is a separate decision.

Historical plans under `docs/superpowers/plans/` may contain old URLs and old
decisions. Use `docs/current-development-state.md` for active endpoints.

See **[docs/development-environments.md](docs/development-environments.md)** for
the full staging/production model, current protected staging URL, extension build
targets, OAuth redirects, and release checklist.
