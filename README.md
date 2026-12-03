# AniDachi — Watch Anime Together (https://anidachi.app/)

AniDachi (アニ友 = "anime friend") is a platform for watching anime together with friends. This repository is the source of truth for the website, Chrome extension, room API, shared protocol, SEO content hub, and internal tools.

For how the project is organized and how development should move, start with
**[docs/project-operating-manual.md](docs/project-operating-manual.md)**.
AI and automation workers should start with **[AGENTS.md](AGENTS.md)**, then
follow the active plan for the area they are changing.
For current endpoints, branch protection, and known fragile areas, use
**[docs/current-development-state.md](docs/current-development-state.md)**.
For the complete architecture and development workflow, use
**[docs/project-architecture-and-development.md](docs/project-architecture-and-development.md)**.

## Stack

- **Monorepo:** pnpm 11 + Turborepo
- **Website:** Next.js 15 App Router, React 19, Tailwind CSS 4, shadcn/ui
- **Extension:** WXT, React, TypeScript
- **Realtime API:** Cloudflare Workers, Durable Objects, Hono, WebSocket
- **Shared protocol:** TypeScript + Zod
- **Database/auth:** Supabase-backed website auth and room records
- **Payments:** Stripe Checkout
- **Analytics:** Google Analytics 4
- **Hosting:** Vercel for web, Cloudflare Workers for API

## Local Development

In commands, `<repo>` means the folder where you cloned `AniDachi/anidachi-LP`
on your own machine.

```bash
cd <repo>
node --version   # CI uses Node 22
corepack enable
corepack prepare pnpm@11.2.2 --activate
pnpm install

cp apps/web/.env.example apps/web/.env.local   # Fill in required values
pnpm dev:web                                  # Runs on http://localhost:3003
```

Useful commands:

```bash
pnpm check
pnpm test
pnpm dev:check
pnpm dev:extension
pnpm dev:extension:staging
pnpm dev:extension:staging:google
pnpm dev:api
pnpm dev:demo
pnpm graph:baseline
pnpm graph:update:code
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
  web/                        # anidachi.app website, auth, rooms, Stripe, SEO, Supabase migrations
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

- `NEXT_PUBLIC_SITE_URL` — canonical origin for metadata, sitemap, robots, JSON-LD (production: `https://www.anidachi.app`; on Vercel previews, `VERCEL_URL` is used when this is unset)
- `NEXT_PUBLIC_ROBOTS_NOINDEX` / `VERCEL_ENV` — see `.env.example`; preview hosts avoid indexing via `lib/site-url.ts`
- Optional: `NEXT_PUBLIC_DISALLOW_AI_TRAINING_BOTS` — opt-in AI crawler blocks in `app/robots.ts`
- `KREATLI_CRM_PASSWORD` / `KREATLI_CRM_SESSION_SECRET` — internal tools
- Stripe and Google API keys for payments and CRM

## Development Workflow

- `main` is production.
- `staging` is the shared test environment.
- Create one branch per task from current `origin/main`.
- Open PRs into `staging` first.
- After live staging acceptance, automation opens or updates that task's release PR into `main`. Each author chooses when to merge. See [the developer and AI handoff](docs/independent-releases.md).
- Do not commit generated extension folders.
- Build extension artifacts through CI or `pnpm build:extension:public`.

Feature startup:

```bash
git fetch origin
git switch -c codex/task-name origin/main
pnpm install --frozen-lockfile
pnpm check
pnpm test
```

Before opening a PR, ask the repo for the focused verification list:

```bash
pnpm dev:check
pnpm dev:check -- --profile extension
pnpm dev:check -- --profile rooms
```

For cross-plane tasks, refresh the local knowledge graph before editing:

```bash
graphify install --project --platform codex
pnpm graph:baseline   # first local code graph, no LLM backend required
pnpm graph:update:code
pnpm graph:query "Which files connect P2P signaling, room-client, and Durable Objects?"
```

In Codex, use `$graphify .` for a full assistant-backed graph and
`$graphify . --update` after changing docs or other semantic inputs. This path
uses Codex subagents and needs no separate provider key. `pnpm graph:update:code`
is intentionally AST-only. The headless `pnpm graph:extract` command is for
CLI/CI usage and needs a Graphify backend when docs, PDFs, or images are included.

Run targeted checks for the surface you touched:

```txt
web/auth/SEO: pnpm --filter @anidachi/web check && pnpm --filter @anidachi/web test
extension:    pnpm --filter @anidachi/extension check && pnpm --filter @anidachi/extension test && pnpm build:extension:staging && pnpm validate:extension:staging
api/protocol: pnpm --filter @anidachi/api check && pnpm --filter @anidachi/api test && pnpm smoke:worker:staging
```

`staging.anidachi.app` is an internal tester surface. It must stay
password-gated, noindex, excluded from sitemap, and absent from production
SEO/marketing pages. It may appear in internal env vars, OAuth callback
allowlists, staging extension builds, and internal docs.

Normal deploy path is PR merge. Manual release workflow dispatch is for
retries/emergencies only and must run from `staging` or `main`, never a feature
branch.

Historical plans under `docs/superpowers/plans/` may contain old URLs and old
decisions. Use `docs/current-development-state.md` for active endpoints.

See **[docs/development-environments.md](docs/development-environments.md)** for
the full staging/production model, current protected staging URL, extension build
targets, OAuth redirects, and release checklist.
