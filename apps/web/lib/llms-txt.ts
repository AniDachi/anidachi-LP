import { CHROME_WEB_STORE_URL } from "@/lib/install-cta";
import {
  PLANNED_PLATFORMS,
  PRODUCT_FACTS,
  SUPPORTED_PLATFORMS,
  platformGuidePath,
} from "@/lib/product-facts";

/** llms.txt (https://llmstxt.org): a short, factual map of the site for AI assistants. */
export function buildLlmsTxt(origin: string): string {
  const url = (path: string) => `${origin}${path === "/" ? "" : path}`;
  const lines = [
    "# AniDachi",
    "",
    `> ${PRODUCT_FACTS}`,
    "",
    "## Supported platforms",
    "",
    ...SUPPORTED_PLATFORMS.map(
      (platform) => `- [${platform.hubLabel ?? platform.displayName ?? platform.name}](${url(platformGuidePath(platform))}): ${platform.scope}`,
    ),
    "",
    "## Start here",
    "",
    `- [AniDachi](${url("/")}): what AniDachi is and how a watch party works.`,
    `- [Install AniDachi](${url("/extension")}): the install page; the extension is on the [Chrome Web Store](${CHROME_WEB_STORE_URL}).`,
    `- [Pricing](${url("/pricing")}): Free, Plus and Pro.`,
    `- [Supported streaming services](${url("/watch-party-app")}): every platform AniDachi works with today and what is coming soon.`,
    "",
    "## Guides and comparisons",
    "",
    `- [Discord watch party](${url("/discord-watch-party")}): why screen sharing often shows a black screen, and what works instead.`,
    `- [Best Teleparty alternatives](${url("/guides/best-teleparty-alternatives-for-anime")}): five apps like Teleparty compared.`,
    `- [Best watch party apps](${url("/compare")}): 10 watch party apps and websites compared for phones, Netflix, price and video chat.`,
    `- [Is Teleparty free and safe?](${url("/guides/is-teleparty-free")}): Teleparty's free and Premium tiers, permissions, data collection and privacy policy.`,
    `- [Teleparty on Crunchyroll](${url("/guides/teleparty-crunchyroll")}): Teleparty needs Premium to host Crunchyroll; how to use it, fixes and a free alternative.`,
    `- [How to do a Netflix watch party](${url("/guides/does-netflix-have-a-watch-party")}): step-by-step setup with video chat; Netflix has no built-in watch party.`,
    `- [How to watch movies with friends online](${url("/guides/watch-movies-together-online")}): every way to watch films with friends far away, compared by device.`,
    `- [Virtual movie night](${url("/virtual-movie-night")}): planning a movie night online.`,
    `- [Watch anime together](${url("/watch-anime-together")}): anime watch parties.`,
    "",
    "## Not supported yet",
    "",
    `- ${PLANNED_PLATFORMS.join(", ")} and more: planned for a future release.`,
    "",
  ];
  return lines.join("\n");
}
