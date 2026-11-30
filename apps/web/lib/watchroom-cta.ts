import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";

/**
 * Hero lead, card heading, button and line for guides that promote one watchroom (ANI-64).
 * Button labels match the platform hubs' hero buttons.
 */
export const WATCHROOM_CTA = {
  crunchyroll: {
    label: "Start a Crunchyroll Watch Party",
    lead: "Watch Crunchyroll together in sync, each on your own player.",
    body: `Add AniDachi to Chrome, open the episode on Crunchyroll and send the invite. ${PRICING_FREE20_SUMMARY}`,
  },
  anime: {
    label: "Start an Anime Watch Party",
    lead: "Watch anime together in sync on Crunchyroll or YouTube, each on your own player.",
    body: `Add AniDachi to Chrome, then open the episode on Crunchyroll or YouTube and send the invite. ${PRICING_FREE20_SUMMARY}`,
  },
  youtube: {
    label: "Start a YouTube Watch Party",
    lead: "Watch YouTube together in sync, each on your own youtube.com tab.",
    body: `Add AniDachi to Chrome, open the video on youtube.com and send the invite. ${PRICING_FREE20_SUMMARY}`,
  },
  netflix: {
    label: "Start a Netflix Watch Party",
    lead: "Watch Netflix together in sync, each with your own Netflix access.",
    body: `Add AniDachi to Chrome, open the title on Netflix and send the invite. Everyone needs their own Netflix access. ${PRICING_FREE20_SUMMARY}`,
  },
  // Launch platforms (store 0.1.7, 30 Nov 2026). Labels match each hub's hero button; keys
  // become the analytics variant (`<key>_guide_hero_install`), so keep them snake_case.
  prime_video: {
    label: "Start a Prime Video Watch Party",
    lead: "Watch Prime Video together in sync, each with your own Prime Video access.",
    body: `Add AniDachi to Chrome, open the title on Prime Video and send the invite. Everyone needs their own Prime Video access. ${PRICING_FREE20_SUMMARY}`,
  },
  disney_plus: {
    label: "Start a Disney+ Watch Party",
    lead: "Watch Disney+ together in sync, each with your own Disney+ access.",
    body: `Add AniDachi to Chrome, open the title on Disney+ and send the invite. Everyone needs their own Disney+ access. ${PRICING_FREE20_SUMMARY}`,
  },
  hulu: {
    // Hulu plays inside Disney+ now (owner, 28 Nov 2026); never point people to hulu.com.
    label: "Start a Hulu Watch Party",
    lead: "Watch Hulu together in sync inside Disney+, each with your own access.",
    body: `Add AniDachi to Chrome, open the Hulu title in Disney+ and send the invite. Everyone needs their own Hulu access through Disney+. ${PRICING_FREE20_SUMMARY}`,
  },
  hbo_max: {
    label: "Start an HBO Max Watch Party",
    lead: "Watch HBO Max together in sync, each with your own HBO Max access.",
    body: `Add AniDachi to Chrome, open the title on HBO Max and send the invite. Everyone needs their own HBO Max access. ${PRICING_FREE20_SUMMARY}`,
  },
} as const;

export type Watchroom = keyof typeof WATCHROOM_CTA;
