import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HowToJsonLd } from "@/components/json-ld";
import { HubCtaBand } from "@/components/hub-cta-band";
import { HUB_INSTALL_STEP, HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideOptions, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * Disney+ hub (ANI-72), built to the ANI-43 template and v2 blocks. Support facts from the
 * owner (28 Nov 2026): Disney+ rooms stay in sync through ads, and Hulu titles play inside Disney+.
 */
const PAGE_PATH = "/disney-plus-watch-party";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const PAGE_TITLE = "Disney Plus Watch Party: Watch Disney+ Together";
const PAGE_DESCRIPTION =
  "Host a Disney Plus watch party in desktop Chrome: everyone plays Disney+ on their own account, in sync, with chat and calls. GroupWatch ended in 2023.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({en: PAGE_PATH}, "en"),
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

/** Competitor and platform-feature claims on this page, checked 30 Nov 2026. */
const SOURCES = [
  {
    href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features",
    label: "TechRadar: Disney Plus removed GroupWatch",
  },
  {
    href: "https://thestreamable.com/disney-plus-discontinues-groupwatch-feature-is-move-intended-to-get-more-customers-on-disney-plus-basic",
    label: "The Streamable: Disney+ discontinues GroupWatch",
  },
  {
    href: "https://comicbook.com/irl/news/disney-plus-groupwatch-feature-no-longer-available/",
    label: "ComicBook: GroupWatch no longer available",
  },
  { href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
];

const howToSteps = [
  HUB_INSTALL_STEP,
  {
    name: "Open the Disney+ title",
    text: "Sign in to your own Disney+ account in Chrome and start the movie or episode, so the player is on screen.",
  },
  {
    name: "Create the room",
    text: "Click the AniDachi capsule at the top-right of the player and choose Create room.",
  },
  {
    name: "Share the invite link",
    text: "Send the room link to your friends. They join free, open the same title on their own Disney+, and play in sync.",
  },
];

const faq = [
  {
    question: "Does Disney Plus still have GroupWatch?",
    answer:
      "No. Disney+ removed GroupWatch on 18 September 2023, in every region, and it hasn't come back. To watch Disney+ together now, use a sync extension such as AniDachi or Teleparty.",
  },
  {
    question: "How do you watch Disney Plus with friends online?",
    answer:
      "Install AniDachi in desktop Chrome, open a Disney+ movie or episode, create a room and send the link. Everyone plays the title on their own Disney+ account, and play, pause and seeking stay in sync.",
  },
  {
    question: "Does everyone need Disney+ for a watch party?",
    answer:
      "Yes. A sync extension plays the title on each person's own player, so every viewer needs Disney+ and access to the same title in their country. Friends join the AniDachi room free.",
  },
  {
    question: "Does a Disney+ watch party work with ads?",
    answer:
      "Yes. AniDachi keeps the room in sync on Disney+ plans with ads, so a friend on an ad plan can watch with friends on ad-free plans.",
  },
  {
    question: "Can you watch Hulu in a Disney+ watch party?",
    answer:
      "Yes. Hulu titles play inside Disney+, and AniDachi syncs them there like any other Disney+ title. Everyone needs access to Hulu content in their Disney+ plan.",
  },
  {
    question: "Does Teleparty work with Disney Plus?",
    answer:
      "Yes. Teleparty's free version hosts Disney+ parties with synced playback and text chat. Its voice and video chat need Teleparty Premium ($6.59 a month when we checked on 30 November 2026). AniDachi includes calls in every room.",
  },
  {
    question: "Can you stream Disney Plus on Discord?",
    answer:
      "Usually not with a picture. Disney+ protects its video with DRM, so a Discord Go Live share often shows friends a black screen with sound. Keep Discord for voice and have each person play the title on their own account.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "groupwatch", label: "What happened to Disney+ GroupWatch?", level: 2 },
  { id: "how-to-watch", label: "How to watch Disney Plus together", level: 2 },
  { id: "with-friends", label: "How to watch Disney Plus with friends online", level: 2 },
  { id: "compare", label: "AniDachi vs Teleparty vs Discord on Disney+", level: 2 },
  { id: "teleparty", label: "Teleparty on Disney+", level: 2 },
  { id: "hulu", label: "Hulu titles inside Disney+", level: 2 },
  { id: "what-to-watch", label: "What to watch together in December", level: 2 },
  { id: "discord", label: "Disney+ on Discord", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function DisneyPlusWatchPartyPage() {
  return (
    <HubLandingLayout
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Supported streaming services", url: "/watch-party-app" },
        { name: "Disney Plus Watch Party", url: PAGE_PATH },
      ]}
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
      url={PAGE_PATH}
      datePublished="2026-11-30"
      dateModified="2026-12-15"
      faq={faq}
      headings={tocHeadings}
      articleImage={articleImage}
      itemList={[
        { name: "Hulu watch party", url: "/hulu-watch-party", position: 1 },
        { name: "Discord watch party", url: "/discord-watch-party", position: 2 },
        { name: "Virtual movie night", url: "/virtual-movie-night", position: 3 },
      ]}
      h1="Disney Plus Watch Party"
      heroLead="Disney+ dropped GroupWatch in 2023. With AniDachi, you can watch Disney+ together again in desktop Chrome."
      heroCtaLabel="Start a Disney+ Watch Party"
      heroWorksOn={["Disney+", ...SUPPORTED_PLATFORMS.filter(p => p.name !== "Disney+").map(p => p.name)]}
      heroWorksOnLabel="Works today on"
      answer={
        <>
          <strong>
            Disney+ removed its GroupWatch feature in 2023. To host a Disney Plus
            watch party now, AniDachi syncs a Disney+ movie or episode in desktop
            Chrome while everyone plays it on their own account.
          </strong>{" "}
          Rooms stay in sync through ads, and add chat, reactions, voice and video.
        </>
      }
      steps={{
        id: "how-to-watch",
        heading: "How to Watch Disney Plus Together",
        items: howToSteps,
      }}
    >
      <HowToJsonLd name="How to host a Disney Plus watch party" description={PAGE_DESCRIPTION} steps={howToSteps} />
      <h2 id="groupwatch" className="scroll-mt-24">
        What happened to Disney+ GroupWatch?
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        <strong>Disney+ removed GroupWatch on 18 September 2023, in every region.</strong>{" "}
        GroupWatch launched in 2020 and let up to seven people start a title together
        and send emoji reactions. Disney gave no public reason, and the feature
        hasn&apos;t come back. Prime Video dropped its own Watch Party the next year,
        so watching these services together now means a third-party tool.
      </p>
      <p className="mb-6 leading-relaxed text-ani-muted">
        AniDachi syncs the players as GroupWatch did. Rooms also have text chat and
        voice and video calls, and friends on plans with ads can join.
      </p>

      <h2 id="with-friends" className="scroll-mt-24">
        How to watch Disney Plus with friends online
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Each person opens Disney+ in their own Chrome tab, signed in to their own
        account, and AniDachi keeps the players at the same moment. Nobody watches a
        compressed copy of someone else&apos;s screen. When the host pauses or skips
        back, everyone&apos;s player follows.
      </p>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Everyone needs Disney+ and the same title in their country. Plans with ads
        are fine: AniDachi keeps the room together through ad breaks. It runs in
        desktop Chrome, not in the Disney+ phone or TV apps.
      </p>

      <h2 id="compare" className="scroll-mt-24">
        AniDachi vs Teleparty vs Discord on Disney+
      </h2>
      <ResponsiveCompareTable
        columns={[
          { id: "anidachi", label: "AniDachi", highlight: true },
          { id: "teleparty", label: "Teleparty" },
          { id: "groupwatch", label: "Disney+ GroupWatch" },
          { id: "discord", label: "Discord screen share" },
        ]}
        rows={[
          {
            feature: "Available today",
            values: { anidachi: "yes", teleparty: "yes", groupwatch: "No (removed 18 Sep 2023)", discord: "yes" },
          },
          {
            feature: "Picture on Disney+",
            values: {
              anidachi: "Each person's own player",
              teleparty: "Each person's own player",
              groupwatch: "Each person's own player, before removal",
              discord: "Usually black (DRM-protected video)",
            },
          },
          {
            feature: "Voice and video calls",
            values: {
              anidachi: "Included in rooms",
              teleparty: "Premium only",
              groupwatch: "no",
              discord: "Yes, in the call",
            },
          },
          {
            feature: "People per party",
            values: {
              anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)`,
              teleparty: "Up to 1,000+",
              groupwatch: "Up to 7, before removal",
              discord: "Up to 50 viewers per Go Live stream",
            },
          },
          {
            feature: "Cost to host",
            values: {
              anidachi: PRICING_FREE20_SUMMARY,
              teleparty: "Free tier; Premium $6.59/mo",
              groupwatch: "Was included with Disney+",
              discord: "Free; Nitro for higher quality",
            },
          },
        ]}
      />

      <h2 id="teleparty" className="scroll-mt-24">
        Teleparty on Disney+
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Teleparty, which started as Netflix Party, hosts Disney+ parties on its free
        version with synced playback and text chat. Voice and video chat need
        Teleparty Premium: $6.59 a month, or $47.88 a year, according to its support
        FAQ on 30 November 2026. Pick Teleparty if your group needs phones or a very
        large party. Pick AniDachi if you want calls included. Setup steps, fixes
        and Hulu are in{" "}
        <Link href="/guides/teleparty-disney-plus">Teleparty on Disney Plus and Hulu</Link>.
        For Teleparty&apos;s tiers and privacy, read{" "}
        <Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>.
        Other apps like Teleparty for Disney+ are compared in{" "}
        <Link href="/guides/best-teleparty-alternatives-for-anime#disney-plus">best Teleparty alternatives</Link>.
      </p>

      <HubFeatureGrid
        columns={3}
        items={[
          {
            title: "Through ads",
            body: "Friends on Disney+ plans with ads stay in the same room as friends on ad-free plans.",
          },
          {
            title: "Calls included",
            body: "Text chat, reactions, voice and video sit next to the player. No Premium tier needed for calls.",
          },
          {
            title: "Friends join free",
            body: "Only the host's plan sets the room size. Each friend needs their own Disney+.",
          },
        ]}
      />

      <h2 id="hulu" className="scroll-mt-24">
        Hulu titles inside Disney+
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Hulu now plays inside Disney+, and AniDachi syncs Hulu titles there the same
        way. If your plan includes Hulu content, open it in Disney+ and create a room
        as usual. More in{" "}
        <Link href="/hulu-watch-party">Hulu watch party</Link>.
      </p>

      <h2 id="what-to-watch" className="scroll-mt-24">
        What to watch together on Disney+ in December
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Picks for December 2026 from Disney&apos;s own list of what&apos;s new on
        Disney+. Dates are US; have everyone check the title opens the day before.
      </p>
      <SeoGuideOptions
        options={[
          {
            title: "Family night",
            body: "Diary of a Wimpy Kid Christmas: The Getaway, a new holiday movie, from 4 December.",
            highlight: true,
          },
          {
            title: "A series to follow",
            body: "Percy Jackson and the Olympians season 3: new episodes from 4 December, finale on 11 December.",
          },
          {
            title: "Anime night",
            body: "Disney Twisted-Wonderland: The Animation, Episode of Savanaclaw, from 23 December.",
          },
        ]}
      />
      <p className="mb-6 leading-relaxed text-ani-muted">
        Picks from{" "}
        <a href="https://press.disneyplus.com/news/next-on-disney-plus-december-2026" target="_blank" rel="noopener noreferrer">
          Next on Disney+ and Hulu: December 2026
        </a>{" "}
        (published 19 November 2026), checked 30 November 2026. Still undecided? Roll the{" "}
        <Link href="/tools/random-disney-movie-generator">random Disney movie generator</Link> and let
        friends veto the pick.
      </p>

      <HubCtaBand
        pagePath={PAGE_PATH}
        heading="Watch your next Disney+ movie together"
        body="Open a room on the movie or episode you picked, then send your friends the invite link."
        ctaLabel="Start a Disney+ Watch Party"
      />

      <h2 id="discord" className="scroll-mt-24">
        Disney+ on Discord
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Sharing Disney+ in a Discord call often shows friends a black screen with the
        sound still playing. The DRM that protects the video causes it. Keep Discord
        open for voice and let each person play Disney+ on their own account in sync.
        The step-by-step is in{" "}
        <Link href="/guides/how-to-stream-disney-plus-on-discord">how to stream Disney Plus on Discord</Link>, and the setup for every service is
        in <Link href="/discord-watch-party">Discord watch party</Link>.
        See how the <Link href="/">watch party app</Link> works on other services.
      </p>

      <h2 id="more" className="scroll-mt-24">
        More watch party guides
      </h2>
      <SeoGuideRelated
        links={[
          { href: "/hulu-watch-party", label: "Hulu watch party" },
          { href: "/netflix-watch-party", label: "Netflix watch party" },
          { href: "/prime-video-watch-party", label: "Prime Video watch party" },
          { href: "/hbo-max-watch-party", label: "HBO Max watch party" },
          { href: "/virtual-movie-night", label: "Virtual movie night" },
          { href: "/guides/is-teleparty-free", label: "Is Teleparty free?" },
          { href: "/watch-party-app", label: "Watch party extension: every supported service" },
        ]}
      />
      <p className="mt-6 text-sm leading-relaxed text-ani-muted">
        Sources, checked 30 November 2026:{" "}
        {SOURCES.map((source, index) => (
          <span key={source.href}>
            {index > 0 ? ", " : null}
            <a href={source.href} target="_blank" rel="noopener noreferrer">
              {source.label}
            </a>
          </span>
        ))}
        . AniDachi is not affiliated with Disney, Disney+ or Teleparty.
      </p>
    </HubLandingLayout>
  );
}
