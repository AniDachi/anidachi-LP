import type { Metadata } from "next";
import Link from "next/link";
import { DISCORD_SOURCES, DiscordStreamGuide } from "@/components/discord-stream-guide";
import { SeoGuideBulletList } from "@/components/seo-guide-blocks";

/** Disney+ Discord guide (ANI-72 wave 2). Disney+ facts from the owner, 28 Nov 2026. */
const PAGE_PATH = "/guides/how-to-stream-disney-plus-on-discord";
const PAGE_TITLE = "How to Stream Disney Plus on Discord (Black Screen Fix)";
const PAGE_DESCRIPTION =
  "How to stream Disney Plus on Discord: can you stream Disney Plus on Discord at all? Why the screen goes black, and how to watch together with Discord voice.";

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
    name: "Keep the Discord call for voice",
    text: "Stay in your voice channel or group call, and don't start Go Live on the Disney+ tab. Discord only carries your voices.",
  },
  {
    name: "Open the same title on your own Disney+",
    text: "Each person signs in to their own Disney+ account and opens the same movie or episode. Say the episode number out loud, and check that everyone can play it in their country.",
  },
  {
    name: "Sync the players",
    text: "In desktop Chrome, create an AniDachi room on the Disney+ player and paste the invite into Discord. Without a sync tool, count down in the call and press play together.",
  },
];

const faq = [
  {
    question: "How do you stream Disney Plus on Discord without a black screen?",
    answer:
      "Disney+ protects its video with DRM, so Discord's screen capture usually shows black. Switching off graphics acceleration in Chrome and hardware acceleration in Discord sometimes brings the picture back, but not reliably. The way that works every time is to keep Discord for voice and have each person play the title on their own Disney+ account, kept together by a sync extension or a countdown.",
  },
  {
    question: "Can you stream Disney Plus on Discord?",
    answer:
      "You can start a Go Live share of the tab, but friends usually see a black rectangle and may hear only the sound. The video is withheld from screen capture on purpose, so changing Discord settings or reinstalling won't fix it.",
  },
  {
    question: "Why did Disney+ GroupWatch stop working?",
    answer:
      "Disney+ removed GroupWatch on 18 September 2023, in every region, so there is no built-in way to watch together on Disney+. Groups now use a sync extension such as AniDachi, often with Discord open for voice.",
  },
  {
    question: "Can you watch Hulu on Discord through Disney+?",
    answer:
      "The same limit applies. Hulu titles now play inside Disney+, and they are protected the same way, so a Discord share usually shows black. Each person opens the Hulu title in their own Disney+ instead.",
  },
  {
    question: "Does AniDachi work for Disney+ on Discord?",
    answer:
      "Yes. Each person opens the same Disney+ title in desktop Chrome on their own account. Create an AniDachi room and share the invite in Discord. Rooms stay in sync through ads, and you can talk on Discord or in the room's own calls.",
  },
];

export default function HowToStreamDisneyPlusOnDiscordPage() {
  return (
    <DiscordStreamGuide
      path={PAGE_PATH}
      platform="Disney+"
      watchroom="disney_plus"
      hubPath="/disney-plus-watch-party"
      hubLabel="Disney Plus Watch Party"
      h1="How to Stream Disney Plus on Discord"
      title="How to stream Disney Plus on Discord"
      description="Why Disney Plus shows a black screen on Discord, what people try, and how to watch Disney+ together with Discord for voice."
      datePublished="2026-11-30"
      dateModified="2026-12-01"
      answer={
        <>
          <strong>
            You usually can&apos;t stream Disney Plus on Discord with a picture.
            Disney+ is DRM-protected, so a Go Live share shows friends a black screen
            and sometimes only the sound. Instead, stay in the Discord call for
            voice and have each person play the same title on their own Disney+
            account, kept in sync.
          </strong>{" "}
          Disney+ dropped its own GroupWatch in 2023; see{" "}
          <Link href="/disney-plus-watch-party">Disney Plus watch party</Link> for the
          options today.
        </>
      }
      whyBlack={
        <>
          <p className="mb-4 leading-relaxed text-ani-muted">
            Go Live works by recording the pixels of a window and sending them to the
            call. Disney+ decodes its picture through digital rights management, and
            protected frames are kept away from screen recorders. Discord still sees
            the subtitles, the progress bar and your cursor, so friends get the
            player&apos;s frame around an empty black box.
          </p>
          <SeoGuideBulletList
            items={[
              {
                title: "Turning off hardware acceleration",
                body: "Some people get a picture after switching off \u201cUse graphics acceleration when available\u201d in Chrome (Settings, System, then Relaunch) and Hardware Acceleration in Discord (User Settings, Voice & Video, Video). It depends on the browser version, can stop working after an update and can make playback worse, so treat it as a maybe.",
              },
              {
                title: "Sharing the whole screen",
                body: "Full-screen capture handles protected video the same way as a window share, so you usually get the same black box with your desktop around it.",
              },
              {
                title: "Tools that strip the protection",
                body: "Anything made to get around DRM is outside what Disney+ allows, and we don't recommend it.",
              },
            ]}
          />
        </>
      }
      stepsIntro={
        <p className="mb-4 leading-relaxed text-ani-muted">
          Use Discord for talking and Disney+ for the picture. Each person streams
          at full quality on their own account, so no video goes through screen
          capture.
        </p>
      }
      steps={steps}
      platformSection={{
        id: "disney-plus",
        heading: "Disney+ details that matter on a Discord night",
        body: (
          <p className="mb-8 leading-relaxed text-ani-muted">
            Disney+ has had no watch-together button since GroupWatch ended on 18
            September 2023. Friends on plans with ads can join friends on ad-free
            plans: AniDachi keeps the room together through ad breaks. Hulu titles now
            play inside Disney+, so a Hulu night works the same way; see{" "}
            <Link href="/guides/how-to-stream-hulu-on-discord">how to stream Hulu on Discord</Link>.
            Catalogs differ by country, so check the title opens for everyone before
            the call.
          </p>
        ),
      }}
      compareRows={[
        { feature: "Picture on Disney+", share: "Usually black (DRM-protected video)", own: "Each person's own Disney+ player" },
        { feature: "Picture quality", share: "Up to 720p/30fps; higher with Nitro", own: "Whatever each person's connection allows" },
        { feature: "Ads", share: "Everyone sees the streamer's ads", own: "Each plan's own ads; AniDachi stays in sync" },
        { feature: "Does everyone need Disney+?", share: "Only the streamer", own: "Yes, each person plays on their own account" },
      ]}
      mobile={
        <p className="mb-8 leading-relaxed text-ani-muted">
          Don&apos;t count on it. Discord&apos;s Mobile Screenshare FAQ says some
          streaming apps don&apos;t allow screen or audio sharing, and Disney+ protects
          its video that way. Split the devices instead: join the Discord call on your
          phone and play Disney+ on your own laptop or TV at the same moment as
          everyone else.
        </p>
      }
      faq={faq}
      sources={[
        ...DISCORD_SOURCES,
        {
          href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features",
          label: "TechRadar: Disney Plus removed GroupWatch",
        },
      ]}
      checkedNote="Discord and Disney+ details checked 30 Nov 2026:"
      notAffiliated="AniDachi is not affiliated with Disney, Disney+ or Discord."
      related={[
        { href: "/disney-plus-watch-party", label: "Disney Plus watch party" },
        { href: "/discord-watch-party", label: "Discord watch party" },
        { href: "/guides/how-to-stream-hulu-on-discord", label: "How to stream Hulu on Discord" },
        { href: "/guides/discord-screen-share-black-screen", label: "Discord screen share black screen" },
      ]}
    />
  );
}
