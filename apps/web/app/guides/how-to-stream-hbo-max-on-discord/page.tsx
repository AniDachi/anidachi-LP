import type { Metadata } from "next";
import Link from "next/link";
import { DISCORD_SOURCES, DiscordStreamGuide } from "@/components/discord-stream-guide";

/**
 * HBO Max Discord guide (ANI-74 wave 2). Owner facts (28 Nov 2026): hbomax.com only (never name
 * max.com), every region, plans with ads included.
 */
const PAGE_PATH = "/guides/how-to-stream-hbo-max-on-discord";
const PAGE_TITLE = "How to Stream HBO Max on Discord (Black Screen Fix)";
const PAGE_DESCRIPTION =
  "How to stream HBO Max on Discord, and can you stream HBO Max on Discord at all? Why it goes black, and how to watch together with Discord for voice.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/opengraph-image.png"],
  },
};

const steps = [
  {
    name: "Use Discord for voice only",
    text: "Get everyone into the voice channel or call, and skip Go Live on the HBO Max tab.",
  },
  {
    name: "Open the same title on hbomax.com",
    text: "Each person signs in to their own HBO Max account in Chrome and opens the same movie or episode. Any plan works, including plans with ads.",
  },
  {
    name: "Sync with a room link",
    text: "Create an AniDachi room on the HBO Max player in desktop Chrome and share the invite in Discord. Without a sync tool, count down and press play at once.",
  },
];

const faq = [
  {
    question: "How do you stream HBO Max on Discord without a black screen?",
    answer:
      "HBO Max protects its video with DRM, so Discord's capture usually shows black. Switching off graphics acceleration in Chrome and hardware acceleration in Discord sometimes brings the picture back, but not reliably. The way that works every time is to talk on Discord and have each person play the title on their own HBO Max account, kept in sync by an extension or a countdown.",
  },
  {
    question: "Can you stream HBO Max on Discord?",
    answer:
      "You can start the share, but friends usually see a black screen, sometimes with sound. HBO Max withholds its picture from screen recorders, so Discord settings don't change the result.",
  },
  {
    question: "Is there an official way to watch HBO Max together?",
    answer:
      "Only SharePlay, on Apple devices. HBO Max's help center says everyone needs an iPhone, iPad, Apple TV or Apple Vision Pro, an ad-free plan and an Adult profile, with up to 32 people per session. On a computer, use a sync extension.",
  },
  {
    question: "Does AniDachi work for HBO Max on Discord?",
    answer:
      "Yes. Everyone opens the same title on hbomax.com in desktop Chrome, on their own account and any plan. Create an AniDachi room, share the invite in Discord, and talk there or in the room's calls.",
  },
];

export default function HowToStreamHboMaxOnDiscordPage() {
  return (
    <DiscordStreamGuide
      path={PAGE_PATH}
      platform="HBO Max"
      watchroom="hbo_max"
      hubPath="/hbo-max-watch-party"
      hubLabel="HBO Max Watch Party"
      h1="How to Stream HBO Max on Discord"
      title="How to stream HBO Max on Discord"
      description="Why HBO Max shows a black screen on Discord, what people try, and how to watch together with Discord for voice."
      datePublished="2026-11-30"
      dateModified="2026-12-01"
      answer={
        <>
          <strong>
            You usually can&apos;t stream HBO Max on Discord with a picture. The
            video is DRM-protected, so a Go Live share shows friends a black screen.
            Instead, keep Discord for voice and have everyone play the same title on
            hbomax.com on their own account, kept in sync.
          </strong>{" "}
          HBO Max&apos;s own SharePlay needs Apple devices and an ad-free plan; see{" "}
          <Link href="/hbo-max-watch-party">HBO Max watch party</Link>.
        </>
      }
      whyBlack={
        <p className="mb-4 leading-relaxed text-ani-muted">
          Screen sharing on Discord is a live recording of your screen. HBO Max plays
          its picture through digital rights management, and that output is shielded
          from recording software. Discord ends up sending the player&apos;s buttons
          and subtitles around a black area, while the audio often still reaches the
          call. Your setup isn&apos;t at fault, and workarounds that defeat the
          protection break HBO Max&apos;s rules.
        </p>
      }
      stepsIntro={
        <p className="mb-4 leading-relaxed text-ani-muted">
          Keep the show out of Discord. Voice stays in the call, and the episode
          plays on every person&apos;s own HBO Max at full quality.
        </p>
      }
      steps={steps}
      platformSection={{
        id: "shareplay",
        heading: "HBO Max SharePlay vs Discord",
        body: (
          <p className="mb-8 leading-relaxed text-ani-muted">
            HBO Max&apos;s built-in option is SharePlay in FaceTime. It needs every
            person on an Apple device with an ad-free plan and an Adult profile, and
            holds up to 32 people. A Discord group with Windows PCs, Android phones or
            a plan with ads is left out. AniDachi covers that case on hbomax.com in
            desktop Chrome, on any plan, in every country HBO Max is available.
          </p>
        ),
      }}
      compareRows={[
        { feature: "Picture on HBO Max", share: "Usually black (DRM-protected video)", own: "Each person's own HBO Max player" },
        { feature: "Picture quality", share: "Up to 720p/30fps; higher with Nitro", own: "Whatever each person's connection allows" },
        { feature: "Plans with ads", share: "Everyone sees the streamer's ads", own: "Works; AniDachi stays in sync" },
        { feature: "Does everyone need HBO Max?", share: "Only the streamer", own: "Yes, each person on their own account" },
      ]}
      mobile={
        <p className="mb-8 leading-relaxed text-ani-muted">
          Probably not. Discord&apos;s Mobile Screenshare FAQ says some streaming apps
          don&apos;t allow screen or audio sharing, and HBO Max protects its video that
          way. Keep the call on your phone and watch on your own computer or TV.
        </p>
      }
      faq={faq}
      sources={[
        ...DISCORD_SOURCES,
        { href: "https://help.hbomax.com/us/Answer/Detail/000002582", label: "HBO Max help: Use SharePlay to watch HBO Max together" },
      ]}
      checkedNote="Discord and HBO Max details checked 30 Nov 2026:"
      notAffiliated="AniDachi is not affiliated with HBO Max, Warner Bros. Discovery, Apple or Discord."
      related={[
        { href: "/hbo-max-watch-party", label: "HBO Max watch party" },
        { href: "/discord-watch-party", label: "Discord watch party" },
        { href: "/guides/how-to-screen-share-netflix-on-discord", label: "How to stream Netflix on Discord" },
        { href: "/guides/discord-screen-share-black-screen", label: "Discord screen share black screen" },
      ]}
    />
  );
}
