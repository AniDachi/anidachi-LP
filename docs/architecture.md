# Anidachi Architecture and Stack Notes

This document records the current architecture, stack decisions, deployment
steps, and product/engineering constraints for Anidachi.

In command examples, `<repo>` means the folder where a developer cloned
`AniDachi/anidachi-LP` on their own machine.

## Product Shape

Anidachi is a Chrome extension-first ambient watch layer for online video.

It does not host, proxy, record, or distribute movies/video content. Each user watches the source video on their own page. Anidachi only synchronizes playback state and renders a lightweight social overlay:

- small Anidachi status bubble;
- compact mini-panel;
- silent Ghost Cam bubbles;
- emoji reactions;
- short voice-to-comment reactions;
- host-authoritative play/pause/seek sync.

The product principle is: the movie stays primary; social UI appears as a minimal transparent layer over the player.

## Monorepo Layout

```txt
apps/
  api/          Cloudflare Worker + Durable Object room backend
  demo/         Local HTML5 video demo page
  extension/    WXT React Chrome extension
  web/          Next.js site, auth, billing, room invite pages
packages/
  protocol/     Shared Zod protocol, types, sync math
docs/
  architecture.md
  experimental-features.md
  shared-watch-progress-tracker.md
```

## Current Stack

### Extension

- WXT
- React
- TypeScript
- Shadow DOM content script overlay
- WebRTC P2P media controller for Ghost Cam and push-to-talk audio
- `lucide-react` icons
- Vitest + happy-dom for tests

The extension is a content-script overlay. It detects the active video, mounts inside the player container, and keeps itself visible in fullscreen.

### Realtime Room API

- Cloudflare Workers
- Hono
- Durable Objects
- WebSocket
- Zod protocol from `packages/protocol`
- Room JWT verification with `jose`

One room maps to one Durable Object instance. Live playback state lives in memory inside the Durable Object, not in a database.

Room creation is auth-only for the commercial product:

- the extension signs in through the website;
- `apps/web` creates durable PostgreSQL room rows and issues short-lived room tokens;
- the Worker accepts WebSocket joins only with a valid `roomToken`;
- the Worker derives participant id/name/avatar/role from the room token and does not trust client-provided identity fields.

### Ghost Cam And Audio

Ghost Cam and push-to-talk audio use WebRTC P2P with Cloudflare TURN fallback.
There is no active LiveKit/SFU fallback path in the current product.

Ghost Cam publishes camera video:

- low resolution;
- low fps;
- rendered as circular transparent bubbles.

Push-to-talk captures microphone audio only while the user holds the configured
key. The extension displays a small microphone indicator on the speaking
participant.

### Voice Input

- Chrome `webkitSpeechRecognition`
- Push-to-talk hotkey: hold `V`
- While listening, the video is ducked to about 10 percent volume
- Recognized text is sent as a short live comment reaction

Keyword to emoji mapping:

```txt
смешно -> 😂
жесть  -> 😱
люблю  -> ❤️
огонь  -> 🔥
плачу  -> 😭
смотри -> 👀
```

## Runtime Environments

Staging:

```txt
Web: https://staging.anidachi.app
API: https://anidachi-api-staging.vladislav-gul7.workers.dev
WS:  wss://anidachi-api-staging.vladislav-gul7.workers.dev
```

`staging.anidachi.app` is internal tester infrastructure. It must be gated,
noindex, excluded from sitemap output, and kept out of production SEO/marketing
surfaces.

Production:

```txt
Web: https://www.anidachi.app
API: https://anidachi-api-production.vladislav-gul7.workers.dev
WS:  wss://anidachi-api-production.vladislav-gul7.workers.dev
```

Current media transport is WebRTC P2P with Cloudflare TURN fallback. Do not add
LiveKit credentials, LiveKit token endpoints, or a second media transport unless
the architecture is intentionally changed.

The short operational source of truth for current URLs and release state is
`docs/current-development-state.md`.

## Local Development

Install dependencies:

```bash
corepack enable
corepack prepare pnpm@11.2.2 --activate
pnpm install
```

Start local API:

```bash
ANIDACHI_JWT_SECRET=local-dev-secret-local-dev-secret \
pnpm dev:api
```

Start extension dev build:

```bash
pnpm dev:extension
```

Start demo page:

```bash
pnpm dev:demo
```

Load the dev extension from:

```txt
apps/extension/.output/chrome-mv3-dev
```

Local defaults:

```txt
API_HTTP_BASE=http://127.0.0.1:8787
API_WS_BASE=ws://127.0.0.1:8787
WEB_HTTP_BASE=http://localhost:3003
Demo=http://127.0.0.1:5174
Media transport=P2P by default
```

Start local website:

```bash
pnpm --filter @anidachi/web dev
```

For auth-only local testing, configure `apps/web/.env.local` with a local database (`SUPABASE_*` variables), OAuth, and `ANIDACHI_JWT_SECRET`. The same JWT secret must be set for the Worker.

## Extension Builds

Build the narrow staging tester artifact:

```bash
pnpm build:extension:staging
```

Build the future production artifact with its required public VAPID key:

```bash
WXT_VAPID_PUBLIC_KEY="<production-public-key>" pnpm build:extension:public
```

Current generated output folders:

```txt
<repo>/anidachi-extension-staging
<repo>/anidachi-extension-staging.zip
<repo>/anidachi-extension-public
<repo>/anidachi-extension-public.zip
```

Legacy manually loaded experiment folders may still exist for old local testing,
but they are not the canonical build output:

```txt
anidachi-extension-experiment/
anidachi-extension-experiment.zip
```

Install manually in Chrome:

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Unzip `anidachi-extension-public.zip`.
4. Click Load unpacked.
5. Select the unzipped folder.
6. Refresh YouTube or another video page.

## Cloudflare Deploy

The Worker config lives at:

```txt
apps/api/wrangler.toml
```

Secrets are set with Wrangler:

```bash
cd <repo>/apps/api
pnpm exec wrangler login
pnpm exec wrangler secret put ANIDACHI_JWT_SECRET --env staging
pnpm exec wrangler secret put CLOUDFLARE_TURN_KEY_ID --env staging
pnpm exec wrangler secret put CLOUDFLARE_TURN_KEY_API_TOKEN --env staging
pnpm exec wrangler deploy --env staging
```

Cloudflare Realtime TURN notes:

- Create a TURN key in Cloudflare Dashboard under Realtime/TURN.
- Keep the TURN key id and API token server-side only; never put them in the extension.
- The Worker endpoint `GET /ice-servers` calls Cloudflare
  `generate-ice-servers` and returns short-lived `RTCIceServer[]` credentials to the extension.
- Optional TTL override: `pnpm exec wrangler secret put CLOUDFLARE_TURN_TTL_SECONDS`.
- The default TTL is 12 hours, clamped between 10 minutes and 24 hours.

Verify API:

```bash
node -e 'fetch("https://anidachi-api-staging.vladislav-gul7.workers.dev/").then(r=>r.text().then(t=>console.log(r.status,t)))'
```

Verify ICE server endpoint without printing TURN credentials:

```bash
node - <<'NODE'
const response = await fetch('https://anidachi-api-staging.vladislav-gul7.workers.dev/ice-servers');
const payload = await response.json();
console.log({
  status: response.status,
  configured: payload.configured,
  provider: payload.provider,
  ttlSeconds: payload.ttlSeconds,
  iceServerCount: payload.iceServers?.length ?? 0,
  urls: payload.iceServers?.map((server) => server.urls)
});
NODE
```

## Popup Resources And Progress

The extension popup now has an early Resources surface for saved watch progress. Crunchyroll records
real local episode progress; Netflix, YouTube, and Amazon are placeholders for later provider
support.

The shared-progress tracker is currently a demo UI layer with fake friends/groups. Product and
engineering rules for turning it into a real social resume feature are documented in:

```txt
docs/shared-watch-progress-tracker.md
```

## Video Adapter Decisions

The extension uses an ordered source-adapter registry. Shared HTML5 behavior
lives under `source-adapters/core`, while Generic, YouTube, and Crunchyroll own
their provider-specific detection and player behavior in separate folders.
Discovery preserves the current winner-first behavior: it selects one usable
video, then tries YouTube, Crunchyroll, and Generic definitions in that order.

Implemented adapters:

- `generic-html5-video`
- `youtube`
- `crunchyroll`

Generic adapter:

- scans visible `HTMLVideoElement`s;
- includes open shadow roots;
- selects the largest usable video;
- falls back to a tightly wrapped parent container;
- uses a LAN-stable fingerprint based on page path and stable video source key.

YouTube adapter:

- mounts the overlay only on full `/watch?v=...` pages or direct `youtu.be`
  video links; preview feeds, search/channel pages, Shorts, and embeds are
  intentionally blocked;
- uses `#movie_player` / `.html5-video-player` as the container;
- uses YouTube video id for fingerprint;
- uses YouTube native fullscreen button for fullscreen;
- uses YouTube player API `setVolume/getVolume` for voice ducking, with HTML5 fallback;
- owns YouTube-only player-chrome measurement and observation under
  `source-adapters/youtube/player-chrome.ts`.

This prevents YouTube fullscreen/layout issues where appending overlays to `document.body` disappears in fullscreen or clips the video.

Crunchyroll adapter:

- recognizes `crunchyroll.com` watch pages;
- uses the watch id from `/watch/<id>/...` for a stable fingerprint instead of transient CDN/HLS URLs;
- prefers Crunchyroll player containers such as `#vilosRoot` and `#player0`;
- uses Crunchyroll's native play/pause and fullscreen controls as fallbacks when direct media methods are ignored;
- listens to `play`, `playing`, `pause`, `seeking`, `seeked`, and throttled `timeupdate` events;
- does not override Crunchyroll's fullscreen layout CSS or double-click behavior.

The Teleparty black-box/static observation that informed this: for Crunchyroll they use a platform-specific content/injected-script approach with selectors around `#vilosRoot`, `#player0`, `video[src]`, and `vilos` control test ids. We copied the architectural idea, not proprietary code.

### Provider Player-Chrome Geometry

Each provider owns its player selectors, control visibility rules, safe-inset
measurement, and event subscription. The shared overlay receives only a
normalized `PlayerOverlayGeometry` from the active adapter. It does not choose
provider DOM logic and does not branch on an adapter ID for layout.

YouTube and Crunchyroll therefore have independent `player-chrome.ts`
implementations. Generic HTML5 supplies safe geometry defaults and relies on
the content lifecycle for container resize relocation. Provider geometry
changes only effective runtime placement; saved layout preferences remain
provider-independent.

An adapter replacement disposes the old geometry subscription before the new
one is activated. Late callbacks are ignored, and every provider disposer owns
its observers, event listeners, animation frames, and delayed measurements.
Unknown or changed provider chrome falls back to normalized safe defaults
without detaching the room overlay.

YouTube selector ownership, fallback behavior, and the selector maintenance
procedure are documented in `docs/youtube-adapter-notes.md`.

## Fullscreen Overlay Decision

Fullscreen is handled by mounting the overlay inside the player/fullscreen container, not `document.body`.

Key rules:

- content script runs at `document_start`;
- overlay root uses Shadow DOM;
- overlay root has `pointer-events: none`;
- interactive controls use `pointer-events: auto`;
- for YouTube, overlay target remains the YouTube player container;
- for Crunchyroll, overlay target remains the Crunchyroll player root and native fullscreen behavior is preserved;
- for generic fullscreen, overlay target becomes `document.fullscreenElement`;
- double-click on generic videos routes fullscreen to the player container when needed.

## Room Protocol

Client events:

- `JOIN`
- `HOST_STATE`
- `PLAY`
- `PAUSE`
- `SEEK`
- `REACTION`
- `CAMERA_ON`
- `CAMERA_OFF`

Server events:

- `ROOM_SNAPSHOT`
- `PARTICIPANT_JOINED`
- `PARTICIPANT_LEFT`
- `HOST_STATE`
- `REACTION`
- `ERROR`

All protocol schemas live in:

```txt
packages/protocol/src
```

## Sync Algorithm

Current sync is host-authoritative:

- first participant in a room becomes host;
- host sends playback state every 1.5 seconds and on video events;
- host also broadcasts explicit `PLAY`, `PAUSE`, and `SEEK` commands for user actions;
- Durable Object accepts playback commands only from the current host;
- viewers ignore state for a different video fingerprint;
- viewers apply explicit `SEEK` immediately instead of treating it as passive drift;
- viewers compute drift from host time and local time;
- remote playback timestamps are normalized to the receiver clock to avoid cross-device clock skew;
- small drift is ignored;
- larger drift seeks to expected host time;
- large drift shows catch-up state instead of forcing an immediate seek.

This is intentionally simple for MVP. Smooth correction with temporary playback rate can be added later.

## Identity and Invite Flow

Identity is auth-only for the commercial product.

- the extension signs in through `apps/web` with Chrome Identity;
- website users are the canonical identities;
- the website creates durable room rows and issues short-lived room tokens;
- invite URLs point to website room pages;
- the Worker accepts WebSocket joins only with a valid room token.

## Hotkeys

Current hotkeys:

```txt
V hold    push-to-talk voice input
1         😂
2         😱
3         ❤️
4         🔥
5         😭
6         👀
```

Hotkeys are active only when:

- a room is active;
- focus is not inside input/textarea/select/contenteditable/textbox;
- `Cmd`, `Ctrl`, or `Alt` are not pressed.

Plain `1-6` intentionally override YouTube number seek behavior because the current product priority is fast reactions.

## Known Constraints

- The local development extension may use broader permissions for adapter
  experiments; staging and production store builds must stay narrowly scoped.
- Auth, PostgreSQL-backed room records, Stripe wiring, and extension auth exchange
  exist, but friends and durable social watch progress are still future work.
- P2P media is still an experimental area and needs more reconnect/asymmetric
  join hardening before it should be treated as fully solved.
- Push-to-talk microphone audio is sent through the current media transport.
- Dictation/voice reactions may use Chrome/browser speech services.
- Netflix/DRM sites need site-specific adapters and may not permit overlay behavior reliably.

## Verification Commands

Run extension tests:

```bash
pnpm --filter @anidachi/extension test
```

Typecheck extension:

```bash
pnpm --filter @anidachi/extension check
```

Check API:

```bash
pnpm --filter @anidachi/api check
```

Full workspace tests/checks can be run with:

```bash
pnpm test
pnpm check
```

## Important Files

```txt
apps/extension/entrypoints/content.tsx    Overlay mounting and fullscreen relocation
apps/extension/src/overlay-app.tsx        Main overlay UI and room interaction
apps/extension/src/source-adapters/       Registry, shared core, and provider adapters
apps/extension/src/ghost-cam.ts           Ghost Cam transport selection and UI state
apps/extension/src/p2p-media.ts           P2P camera/audio controller
apps/extension/src/p2p-ice.ts             ICE server loading and prioritization
apps/extension/src/hotkeys.ts             Hotkey routing
apps/extension/src/media-ducking.ts       Generic HTML5 video ducking
apps/extension/src/voice.ts               Speech recognition and keyword mapping
apps/extension/src/room-client.ts         WebSocket room client
apps/api/src/index.ts                     Worker routes and Durable Object
apps/api/src/room-state.ts                Room state and host assignment
apps/api/src/ice-servers.ts               Cloudflare TURN credential generation
packages/protocol/src                     Shared room protocol and sync math
```
