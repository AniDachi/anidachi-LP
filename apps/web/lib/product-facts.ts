import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";

/** Shared platform directory, llms.txt and SoftwareApplication facts. */
export type SupportedPlatform = {
  id: string;
  name: string;
  /** Qualifies support when the title must be opened through another service. */
  displayName?: string;
  hubPath?: string;
  hubLabel?: string;
  scope: string;
};

export const SUPPORTED_PLATFORMS: readonly SupportedPlatform[] = [
  { id: "netflix", name: "Netflix", hubPath: "/netflix-watch-party", hubLabel: "Netflix watch party", scope: "Movie and episode pages on netflix.com. Each viewer needs their own Netflix access to the same title." },
  { id: "crunchyroll", name: "Crunchyroll", hubPath: "/watch-crunchyroll-together", hubLabel: "Crunchyroll watch party", scope: "Episode pages on crunchyroll.com. Each viewer signs in to their own Crunchyroll account." },
  { id: "youtube", name: "YouTube", hubPath: "/watch-youtube-together", hubLabel: "Watch YouTube together", scope: "Full youtube.com/watch pages. Not Shorts, embedded players or the phone app." },
  { id: "disney-plus", name: "Disney+", hubPath: "/disney-plus-watch-party", hubLabel: "Disney Plus watch party", scope: "Movies and episodes in the Disney+ web player, including plans with ads. Each viewer needs their own Disney+ access to the same title." },
  { id: "prime-video", name: "Prime Video", hubPath: "/prime-video-watch-party", hubLabel: "Prime Video watch party", scope: "Movies and episodes on primevideo.com or amazon.com, including plans with ads, rentals and channels. Everyone needs access to the same title in their region." },
  { id: "hbo-max", name: "HBO Max", hubPath: "/hbo-max-watch-party", hubLabel: "HBO Max watch party", scope: "Movies and episodes on hbomax.com, on any plan, including plans with ads. Each viewer needs their own HBO Max access." },
  { id: "hulu", name: "Hulu", displayName: "Hulu via Disney+", hubPath: "/hulu-watch-party", hubLabel: "Hulu watch party", scope: "Open the Hulu hub inside Disney+ and choose a movie or episode everyone can play there." },
];

export function platformGuidePath(platform: SupportedPlatform): string {
  return platform.hubPath ?? `/watch-party-app#${platform.id}`;
}

export const SUPPORTED_PLATFORM_LIST = new Intl.ListFormat("en", { type: "conjunction" })
  .format(SUPPORTED_PLATFORMS.map(platform => platform.displayName ?? platform.name));

export const PLANNED_PLATFORMS: readonly string[] = ["Paramount+", "Peacock"];

export const PRODUCT_FACTS = [
  `AniDachi is a Chrome extension for desktop that lets friends watch ${SUPPORTED_PLATFORM_LIST} together, in sync.`,
  "Each person plays the video on their own account; AniDachi keeps everyone's player at the same moment and adds chat, reactions, and voice and video calls.",
  "Friends join from an invite link.",
  `${PRICING_FREE20_SUMMARY} Plus rooms hold up to 6 people and Pro rooms up to 15.`,
  "It does not work on phones, tablets or TV apps.",
].join(" ");

export const WATCH_PARTY_FEATURES: readonly string[] = [
  "Chat and reactions on the player",
  "Voice and video calls",
  "Invite links for friends",
  "Personal watch history",
];

export const PRODUCT_FEATURE_LIST: readonly string[] = [
  ...SUPPORTED_PLATFORMS.map(platform => `Synced watch parties on ${platform.displayName ?? platform.name}`),
  ...WATCH_PARTY_FEATURES,
];
