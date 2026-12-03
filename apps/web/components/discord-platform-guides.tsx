import { SeoGuideRelated } from "@/components/seo-guide-blocks";

/**
 * One "how to stream <service> on Discord" guide per supported streaming service (ANI-88).
 * Every one of them links the others, so the well-crawled Netflix and Crunchyroll guides
 * lead Google to the guides added on 30 Nov 2026. Anchors use each guide's head search.
 */
export const DISCORD_PLATFORM_GUIDES = [
  { href: "/guides/how-to-screen-share-netflix-on-discord", label: "How to stream Netflix on Discord" },
  { href: "/guides/crunchyroll-watch-party-with-discord", label: "How to stream Crunchyroll on Discord" },
  { href: "/guides/how-to-stream-prime-video-on-discord", label: "How to stream Amazon Prime Video on Discord" },
  { href: "/guides/how-to-stream-disney-plus-on-discord", label: "How to stream Disney Plus on Discord" },
  { href: "/guides/how-to-stream-hulu-on-discord", label: "How to stream Hulu on Discord" },
  { href: "/guides/how-to-stream-hbo-max-on-discord", label: "How to stream HBO Max on Discord" },
] as const;

export function DiscordPlatformGuides({ current }: { current: string }) {
  const links = DISCORD_PLATFORM_GUIDES.filter((guide) => guide.href !== current);
  return (
    <section aria-labelledby="discord-other-services">
      <h2 id="discord-other-services" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
        Streaming another service on Discord?
      </h2>
      <SeoGuideRelated links={links.map((guide) => ({ href: guide.href, label: guide.label }))} />
    </section>
  );
}
