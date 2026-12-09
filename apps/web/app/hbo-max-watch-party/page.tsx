import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HowToJsonLd } from "@/components/json-ld";
import { HubCtaBand } from "@/components/hub-cta-band";
import { HUB_INSTALL_STEP, HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * HBO Max hub (ANI-74), built to the ANI-43 template and v2 blocks. Support facts from the owner
 * (28 Nov 2026): the adapter runs on hbomax.com only (never name max.com), in every region HBO Max
 * is available, on plans with ads, and on everything HBO Max plays.
 */
const PAGE_PATH = "/hbo-max-watch-party";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const PAGE_TITLE = "HBO Max Watch Party: Watch HBO Max Together";
const PAGE_DESCRIPTION =
  "Host an HBO Max watch party in desktop Chrome on any plan, ads included. Everyone plays hbomax.com on their own account, in sync, with chat and calls.";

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
    href: "https://help.hbomax.com/us/Answer/Detail/000002582",
    label: "HBO Max help: Use SharePlay to watch HBO Max together",
  },
  {
    href: "https://www.engadget.com/maxs-shareplay-feature-for-ios-is-now-available-to-all-ad-free-subscribers-040624031.html",
    label: "Engadget: SharePlay for ad-free subscribers",
  },
  { href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
];

const howToSteps = [
  HUB_INSTALL_STEP,
  {
    name: "Open the HBO Max title",
    text: "Sign in to your own account on hbomax.com in Chrome and start the movie or episode, so the player is on screen.",
  },
  {
    name: "Create the room",
    text: "Click the AniDachi capsule at the top-right of the player and choose Create room.",
  },
  {
    name: "Share the invite link",
    text: "Send the room link to your friends. They join free, open the same title on their own HBO Max, and play in sync.",
  },
];

const faq = [
  {
    question: "Does HBO Max have a watch party?",
    answer:
      "Only through Apple's SharePlay: everyone needs an iPhone, iPad, Apple TV or Apple Vision Pro, an ad-free plan and an Adult profile, and a session holds up to 32 people. On a computer, or on a plan with ads, use a sync extension such as AniDachi.",
  },
  {
    question: "How do you watch HBO Max with friends online?",
    answer:
      "Install AniDachi in desktop Chrome, open the title on hbomax.com, create a room and send the link. Everyone plays the title on their own account, and play, pause and seeking stay in sync.",
  },
  {
    question: "Does an HBO Max watch party work with ads?",
    answer:
      "Yes. AniDachi keeps the room in sync on HBO Max plans with ads. SharePlay, HBO Max's own option, needs an ad-free plan.",
  },
  {
    question: "Does everyone need HBO Max for a watch party?",
    answer:
      "Yes. A sync extension plays the title on each person's own player, so every viewer needs HBO Max and access to the same title in their country. Friends join the AniDachi room free.",
  },
  {
    question: "Does Teleparty work with HBO Max?",
    answer:
      "Yes. Teleparty's free version hosts HBO Max parties with synced playback and text chat. Its voice and video chat need Teleparty Premium ($6.59 a month when we checked on 30 November 2026). AniDachi includes calls in every room.",
  },
  {
    question: "Can you stream HBO Max on Discord?",
    answer:
      "Usually not with a picture. HBO Max protects its video with DRM, so a Discord Go Live share often shows friends a black screen with sound. Keep Discord for voice and have each person play the title on their own account.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "shareplay", label: "Does HBO Max have a watch party?", level: 2 },
  { id: "how-to-watch", label: "How to watch HBO Max together with friends", level: 2 },
  { id: "compare", label: "AniDachi vs Teleparty vs SharePlay vs Discord", level: 2 },
  { id: "teleparty", label: "Teleparty on HBO Max", level: 2 },
  { id: "everyone-needs", label: "Does everyone need HBO Max?", level: 2 },
  { id: "discord", label: "HBO Max on Discord", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function HboMaxWatchPartyPage() {
  return (
    <HubLandingLayout
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Supported streaming services", url: "/watch-party-app" },
        { name: "HBO Max Watch Party", url: PAGE_PATH },
      ]}
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
      url={PAGE_PATH}
      datePublished="2026-11-30"
      dateModified="2026-11-30"
      faq={faq}
      headings={tocHeadings}
      articleImage={articleImage}
      itemList={[
        { name: "Discord watch party", url: "/discord-watch-party", position: 1 },
        { name: "Netflix watch party", url: "/netflix-watch-party", position: 2 },
        { name: "Virtual movie night", url: "/virtual-movie-night", position: 3 },
      ]}
      h1="HBO Max Watch Party"
      heroLead="Watch HBO Max together in desktop Chrome, on any plan. AniDachi syncs your players and keeps the conversation in the room."
      heroCtaLabel="Start an HBO Max Watch Party"
      heroWorksOn={["HBO Max", ...SUPPORTED_PLATFORMS.filter(p => p.name !== "HBO Max").map(p => p.name)]}
      heroWorksOnLabel="Works today on"
      answer={
        <>
          <strong>
            HBO Max&apos;s own way to watch together is SharePlay, which needs Apple
            devices and an ad-free plan. AniDachi hosts an HBO Max watch party in
            desktop Chrome on any plan, ads included.
          </strong>{" "}
          Everyone plays the title on their own account, with chat, reactions, voice and video.
        </>
      }
      steps={{
        id: "how-to-watch",
        heading: "How to Watch HBO Max Together with Friends",
        items: howToSteps,
      }}
    >
      <HowToJsonLd name="How to host an HBO Max watch party" description={PAGE_DESCRIPTION} steps={howToSteps} />
      <h2 id="shareplay" className="scroll-mt-24">
        Does HBO Max have a watch party?
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        <strong>Only on Apple devices, through SharePlay.</strong> HBO Max&apos;s help
        center says everyone in a SharePlay session needs an iPhone, iPad, Apple TV or
        Apple Vision Pro, an ad-free plan and an Adult profile, and a session holds up
        to 32 people. Playback controls are shared; volume and subtitles are your own.
      </p>
      <p className="mb-6 leading-relaxed text-ani-muted">
        So SharePlay doesn&apos;t work on computers, Android phones or plans with ads.
        AniDachi covers the computer side: it runs on hbomax.com in desktop Chrome, in every
        country HBO Max is available, and keeps the room in sync through ads.
      </p>

      <h2 id="compare" className="scroll-mt-24">
        AniDachi vs Teleparty vs SharePlay vs Discord
      </h2>
      <ResponsiveCompareTable
        columns={[
          { id: "anidachi", label: "AniDachi", highlight: true },
          { id: "teleparty", label: "Teleparty" },
          { id: "shareplay", label: "HBO Max SharePlay" },
          { id: "discord", label: "Discord screen share" },
        ]}
        rows={[
          {
            feature: "Where it runs",
            values: {
              anidachi: "Desktop Chrome",
              teleparty: "Browser extension; phone apps",
              shareplay: "iPhone, iPad, Apple TV, Vision Pro",
              discord: "Desktop call",
            },
          },
          {
            feature: "Plans with ads",
            values: { anidachi: "yes", teleparty: "yes", shareplay: "No (ad-free plans only)", discord: "yes" },
          },
          {
            feature: "Picture",
            values: {
              anidachi: "Each person's own player",
              teleparty: "Each person's own player",
              shareplay: "Each person's own player",
              discord: "Usually black (DRM-protected video)",
            },
          },
          {
            feature: "Voice and video calls",
            values: {
              anidachi: "Included in rooms",
              teleparty: "Premium only",
              shareplay: "In FaceTime",
              discord: "Yes, in the call",
            },
          },
          {
            feature: "People per party",
            values: {
              anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)`,
              teleparty: "Up to 1,000+",
              shareplay: "Up to 32",
              discord: "Up to 50 viewers per Go Live stream",
            },
          },
          {
            feature: "Cost to host",
            values: {
              anidachi: PRICING_FREE20_SUMMARY,
              teleparty: "Free tier; Premium $6.59/mo",
              shareplay: "Included with ad-free HBO Max",
              discord: "Free; Nitro for higher quality",
            },
          },
        ]}
      />

      <h2 id="teleparty" className="scroll-mt-24">
        Teleparty on HBO Max
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Teleparty hosts HBO Max parties on its free version with synced playback and
        text chat. Voice and video chat need Teleparty Premium: $6.59 a month, or
        $47.88 a year, according to its support FAQ on 30 November 2026. Pick
        Teleparty if your group needs phones or a very large party. Pick AniDachi if
        you want calls included. Setup steps and fixes are in{" "}
        <Link href="/guides/teleparty-hbo-max">Teleparty for HBO Max</Link>. For
        Teleparty&apos;s tiers and privacy, read{" "}
        <Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>.
        Other apps like Teleparty for HBO Max are compared in{" "}
        <Link href="/guides/best-teleparty-alternatives-for-anime#hbo-max">best Teleparty alternatives</Link>.
      </p>

      <h2 id="everyone-needs" className="scroll-mt-24">
        Does everyone need HBO Max?
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Yes. AniDachi lines up separate players, and nobody&apos;s video is sent to
        the others, so each friend needs HBO Max and the same title in their country.
        Any plan works, including plans with ads.
      </p>
      <HubFeatureGrid
        columns={3}
        items={[
          {
            title: "Any plan",
            body: "Friends on plans with ads stay in the same room as friends on ad-free plans.",
          },
          {
            title: "Calls included",
            body: "Text chat, reactions, voice and video sit next to the player.",
          },
          {
            title: "Friends join free",
            body: "Only the host's plan sets the room size.",
          },
        ]}
      />

      <HubCtaBand
        pagePath={PAGE_PATH}
        heading="Watch your next HBO Max episode together"
        body="Open a room on the movie or episode you picked, then send your friends the invite link."
        ctaLabel="Start an HBO Max Watch Party"
      />

      <h2 id="discord" className="scroll-mt-24">
        HBO Max on Discord
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Sharing HBO Max in a Discord call often shows friends a black screen with the
        sound still playing. The DRM that protects the video causes it. Keep Discord
        open for voice and let each person play the title on their own account in
        sync. The step-by-step is in{" "}
        <Link href="/guides/how-to-stream-hbo-max-on-discord">how to stream HBO Max on Discord</Link>,
        and the setup for every service is in{" "}
        <Link href="/discord-watch-party">Discord watch party</Link>.
        See how the <Link href="/">watch party app</Link> works on other services.
      </p>

      <h2 id="more" className="scroll-mt-24">
        More watch party guides
      </h2>
      <SeoGuideRelated
        links={[
          { href: "/netflix-watch-party", label: "Netflix watch party" },
          { href: "/disney-plus-watch-party", label: "Disney Plus watch party" },
          { href: "/prime-video-watch-party", label: "Prime Video watch party" },
          { href: "/hulu-watch-party", label: "Hulu watch party" },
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
        . AniDachi is not affiliated with HBO Max, Warner Bros. Discovery, Apple or Teleparty.
      </p>
    </HubLandingLayout>
  );
}
