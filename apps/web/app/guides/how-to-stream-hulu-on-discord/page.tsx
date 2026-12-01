import type { Metadata } from "next";
import Link from "next/link";
import { DISCORD_SOURCES, DiscordStreamGuide } from "@/components/discord-stream-guide";

/**
 * Hulu Discord guide (ANI-73 wave 2). Owner facts (28 Nov 2026): Hulu plays inside Disney+, so the
 * steps open Hulu titles in Disney+. Never send people to hulu.com.
 */
const PAGE_PATH = "/guides/how-to-stream-hulu-on-discord";
const PAGE_TITLE = "How to Stream Hulu on Discord (Black Screen Fix)";
const PAGE_DESCRIPTION =
  "How to stream Hulu on Discord, and can you stream Hulu on Discord at all? Why it goes black, and how to watch Hulu in Disney+ together with Discord voice.";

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
    name: "Talk in Discord, don't share the screen",
    text: "Join your usual voice channel or call and leave Go Live off. Discord is only for your voices.",
  },
  {
    name: "Open the Hulu title in your own Disney+",
    text: "Each person signs in to Disney+, opens the Hulu section and starts the same episode or movie. Agree on the episode number before you press play.",
  },
  {
    name: "Keep the players in sync",
    text: "In desktop Chrome, start an AniDachi room on the player and drop the invite link in Discord. Without a sync tool, count down together and press play on zero.",
  },
];

const faq = [
  {
    question: "How do you stream Hulu on Discord without a black screen?",
    answer:
      "Hulu titles are DRM-protected, so a Discord share usually comes through black. Switching off graphics acceleration in Chrome and hardware acceleration in Discord sometimes brings the picture back, but not reliably. The way that works every time is to keep Discord for voice and have everyone play the Hulu title in their own Disney+, kept in sync by an extension or a countdown.",
  },
  {
    question: "Can you stream Hulu on Discord?",
    answer:
      "You can share the tab, but friends usually see a black box with sound. The copy protection blocks the picture on purpose, so Discord settings and reinstalls won't change it.",
  },
  {
    question: "Where do I watch Hulu now?",
    answer:
      "Inside Disney+. Hulu titles open in the Disney+ player, which is where AniDachi syncs them. Each viewer needs a plan that includes the Hulu title.",
  },
  {
    question: "Does Hulu still have Watch Party?",
    answer:
      "No. Hulu's own Watch Party is no longer available (we checked with a Hulu account on 25 November 2026). Groups use a sync extension such as AniDachi instead.",
  },
  {
    question: "Does AniDachi work for Hulu on Discord?",
    answer:
      "Yes. Everyone opens the same Hulu title in Disney+ in desktop Chrome, on their own account. Create an AniDachi room, post the invite in Discord, and talk there or in the room's own calls.",
  },
];

export default function HowToStreamHuluOnDiscordPage() {
  return (
    <DiscordStreamGuide
      path={PAGE_PATH}
      platform="Hulu"
      watchroom="hulu"
      hubPath="/hulu-watch-party"
      hubLabel="Hulu Watch Party"
      h1="How to Stream Hulu on Discord"
      title="How to stream Hulu on Discord"
      description="Why Hulu shows a black screen on Discord, and how to watch Hulu in Disney+ together with Discord for voice."
      datePublished="2026-11-30"
      dateModified="2026-12-01"
      answer={
        <>
          <strong>
            To stream Hulu on Discord with a picture, you mostly can&apos;t: Hulu
            titles are DRM-protected, so a Go Live share turns black for friends.
            Instead, talk in Discord and play the video on each person&apos;s own
            account, opened in Disney+ and kept in sync.
          </strong>{" "}
          Hulu now plays inside Disney+, and its own Watch Party is gone; see{" "}
          <Link href="/hulu-watch-party">Hulu watch party</Link>.
        </>
      }
      whyBlack={
        <p className="mb-4 leading-relaxed text-ani-muted">
          Discord&apos;s screen share sends a recording of your window to the call.
          Protected streams, Hulu&apos;s included, are decoded in a way recorders are
          not allowed to read, so Discord picks up everything except the picture: the
          captions, the controls and a black frame. Sound travels separately, which is
          why friends often hear the show they can&apos;t see. Switching to a full
          screen share or another browser rarely helps, and tools that remove the
          protection are against the service&apos;s rules.
        </p>
      }
      stepsIntro={
        <p className="mb-4 leading-relaxed text-ani-muted">
          Use Discord for talking only. Every viewer plays the episode on their own
          account, so the picture never goes through screen capture.
        </p>
      }
      steps={steps}
      platformSection={{
        id: "hulu-in-disney-plus",
        heading: "Hulu now plays inside Disney+",
        body: (
          <p className="mb-8 leading-relaxed text-ani-muted">
            Disney has merged Hulu into the Disney+ app, and Hulu titles now open in
            the Disney+ player. So for a Hulu night, everyone opens the Hulu section
            in their own Disney+, and the room is set up the same way as for{" "}
            <Link href="/guides/how-to-stream-disney-plus-on-discord">Disney Plus on Discord</Link>.
            Plans with ads are fine: AniDachi keeps the room in sync through ad breaks.
          </p>
        ),
      }}
      compareRows={[
        { feature: "Picture", share: "Usually black (DRM-protected video)", own: "Each person's own player in Disney+" },
        { feature: "Picture quality", share: "Up to 720p/30fps; higher with Nitro", own: "Whatever each person's connection allows" },
        { feature: "Pause and rewind", share: "Only the streamer", own: "The host's controls move every player" },
        { feature: "Does everyone need Hulu?", share: "Only the streamer", own: "Yes, Hulu content in their own Disney+ plan" },
      ]}
      mobile={
        <p className="mb-8 leading-relaxed text-ani-muted">
          Unlikely to work. Discord&apos;s Mobile Screenshare FAQ notes that some
          streaming apps block screen and audio sharing, and protected video like
          Hulu&apos;s is one of them. Use two devices instead: Discord on your phone
          for voice, and Disney+ on your own computer or TV for the show.
        </p>
      }
      faq={faq}
      sources={[
        ...DISCORD_SOURCES,
        { href: "https://www.tvinsider.com/1243201/when-is-hulu-shutting-down-2026/", label: "TV Insider: Hulu and Disney+ app merge" },
      ]}
      checkedNote="Discord and Hulu details checked 30 Nov 2026:"
      notAffiliated="AniDachi is not affiliated with Hulu, Disney, Disney+ or Discord."
      related={[
        { href: "/hulu-watch-party", label: "Hulu watch party" },
        { href: "/discord-watch-party", label: "Discord watch party" },
        { href: "/guides/how-to-stream-disney-plus-on-discord", label: "How to stream Disney Plus on Discord" },
        { href: "/guides/discord-screen-share-black-screen", label: "Discord screen share black screen" },
      ]}
    />
  );
}
