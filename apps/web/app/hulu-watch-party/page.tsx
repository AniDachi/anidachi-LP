import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HowToJsonLd } from "@/components/json-ld";
import { HubCtaBand } from "@/components/hub-cta-band";
import { HUB_INSTALL_STEP, HubLandingLayout } from "@/components/hub-landing-layout";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideOptions, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * Hulu hub (ANI-73), built to the ANI-43 template and v2 blocks. Facts from the owner: Hulu's own
 * Watch Party is gone (checked with a Hulu account, 25 Nov 2026, ANI-50), and Hulu titles play
 * inside Disney+ (28 Nov 2026). Never send people to hulu.com.
 */
const PAGE_PATH = "/hulu-watch-party";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const PAGE_TITLE = "Hulu Watch Party: Watch Hulu Together in Disney+";
const PAGE_DESCRIPTION =
  "Hulu Watch Party is gone and Hulu now plays inside Disney+. Watch Hulu together in desktop Chrome with AniDachi: synced playback, chat and calls.";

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

/** Competitor and platform-feature claims on this page, checked 30 Nov 2026 unless noted. */
const SOURCES = [
  {
    href: "https://techcrunch.com/2020/05/28/hulu-launches-a-new-watch-party-feature-for-virtual-viewing-parties-and-chat/",
    label: "TechCrunch: Hulu launches Watch Party (May 2020)",
  },
  {
    href: "https://www.macrumors.com/2020/12/02/hulu-watch-party-now-available/",
    label: "MacRumors: Watch Party rolls out to all subscribers (Dec 2020)",
  },
  {
    href: "https://www.tvinsider.com/1243201/when-is-hulu-shutting-down-2026/",
    label: "TV Insider: Hulu and Disney+ app merge",
  },
  { href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
];

const howToSteps = [
  HUB_INSTALL_STEP,
  {
    name: "Open the Hulu title in Disney+",
    text: "Sign in to Disney+ in Chrome, open the Hulu section and start the movie or episode, so the player is on screen.",
  },
  {
    name: "Create the room",
    text: "Click the AniDachi capsule at the top-right of the player and choose Create room.",
  },
  {
    name: "Share the invite link",
    text: "Send the room link to your friends. They join free, open the same Hulu title in their own Disney+, and play in sync.",
  },
];

const faq = [
  {
    question: "Does Hulu still have Watch Party?",
    answer:
      "No. Hulu's own Watch Party is no longer available (we checked with a Hulu account on 25 November 2026). To watch Hulu together now, use a sync extension such as AniDachi.",
  },
  {
    question: "Where do I watch Hulu now?",
    answer:
      "Inside Disney+. Hulu titles now play in Disney+, and that is where AniDachi syncs them. Open the Hulu section in Disney+ in desktop Chrome and start the title there.",
  },
  {
    question: "How do you watch Hulu with friends online?",
    answer:
      "Install AniDachi in desktop Chrome, open the Hulu title in Disney+, create a room and send the link. Everyone plays the title on their own account, and play, pause and seeking stay in sync.",
  },
  {
    question: "Does everyone need Hulu for a watch party?",
    answer:
      "Yes. Each viewer needs a plan that includes the Hulu title in their own Disney+. Friends join the AniDachi room free.",
  },
  {
    question: "Does a Hulu watch party work with ads?",
    answer:
      "Yes. AniDachi keeps the room in sync through ad breaks, so friends on plans with ads and friends on ad-free plans can watch together.",
  },
  {
    question: "Does Teleparty work with Hulu?",
    answer:
      "Teleparty lists Hulu among the services its free version can host, with synced playback and text chat. Its voice and video chat need Teleparty Premium ($6.59 a month when we checked on 30 November 2026). AniDachi includes calls in every room.",
  },
  {
    question: "Can you stream Hulu on Discord?",
    answer:
      "Usually not with a picture. Hulu titles are DRM-protected, so a Discord Go Live share often shows friends a black screen with sound. Keep Discord for voice and have each person play the title on their own account.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "what-happened", label: "What happened to Hulu Watch Party?", level: 2 },
  { id: "disney-plus", label: "Hulu now plays inside Disney+", level: 2 },
  { id: "how-to-watch", label: "How to watch Hulu together with friends", level: 2 },
  { id: "compare", label: "Hulu Watch Party vs AniDachi vs Discord", level: 2 },
  { id: "what-to-watch", label: "What to watch together in December", level: 2 },
  { id: "discord", label: "Hulu on Discord", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function HuluWatchPartyPage() {
  return (
    <HubLandingLayout
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Supported streaming services", url: "/watch-party-app" },
        { name: "Hulu Watch Party", url: PAGE_PATH },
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
        { name: "Disney Plus watch party", url: "/disney-plus-watch-party", position: 1 },
        { name: "Discord watch party", url: "/discord-watch-party", position: 2 },
        { name: "Virtual movie night", url: "/virtual-movie-night", position: 3 },
      ]}
      h1="Hulu Watch Party"
      heroLead="Hulu's own Watch Party is gone, and Hulu now plays inside Disney+. AniDachi syncs it there, in desktop Chrome."
      heroCtaLabel="Start a Hulu Watch Party"
      heroWorksOn={["Hulu via Disney+", ...SUPPORTED_PLATFORMS.filter(p => p.name !== "Hulu").map(p => p.name)]}
      heroWorksOnLabel="Works today on"
      answer={
        <>
          <strong>
            Hulu Watch Party is no longer available, and Hulu titles now play inside
            Disney+. AniDachi syncs a Hulu movie or episode in Disney+ while everyone
            plays it on their own account.
          </strong>{" "}
          Rooms stay in sync through ads, and add chat, reactions, voice and video.
        </>
      }
      steps={{
        id: "how-to-watch",
        heading: "How to Watch Hulu Together with Friends",
        items: howToSteps,
      }}
    >
      <HowToJsonLd name="How to host a Hulu watch party" description={PAGE_DESCRIPTION} steps={howToSteps} />
      <h2 id="what-happened" className="scroll-mt-24">
        What happened to Hulu Watch Party?
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        <strong>Hulu&apos;s own Watch Party is no longer available.</strong> We checked
        with a Hulu account on 25 November 2026. Hulu launched it in May 2020 for its
        ad-free plan and opened it to all subscribers in December 2020. It synced up
        to eight people on desktop, with a shared chat but no voice or video.
      </p>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Disney+ removed its own GroupWatch in 2023, so neither service has a
        watch-together button today, and groups use a sync extension instead.
      </p>

      <h2 id="disney-plus" className="scroll-mt-24">
        Hulu now plays inside Disney+
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Disney has merged Hulu into the Disney+ app, and Hulu titles now open in the
        Disney+ player. That is where AniDachi syncs them: open the Hulu section in
        Disney+ in desktop Chrome, start the title and create a room. Disney+ titles
        work the same way; see{" "}
        <Link href="/disney-plus-watch-party">Disney Plus watch party</Link>.
      </p>

      <h2 id="compare" className="scroll-mt-24">
        Hulu Watch Party vs AniDachi vs Discord
      </h2>
      <ResponsiveCompareTable
        columns={[
          { id: "anidachi", label: "AniDachi", highlight: true },
          { id: "teleparty", label: "Teleparty" },
          { id: "hulu", label: "Hulu Watch Party" },
          { id: "discord", label: "Discord screen share" },
        ]}
        rows={[
          {
            feature: "Available today",
            values: { anidachi: "yes", teleparty: "yes", hulu: "None (checked 25 Nov 2026)", discord: "yes" },
          },
          {
            feature: "Picture",
            values: {
              anidachi: "Each person's own player",
              teleparty: "Each person's own player",
              hulu: "Each person's own player, before removal",
              discord: "Usually black (DRM-protected video)",
            },
          },
          {
            feature: "Voice and video calls",
            values: { anidachi: "Included in rooms", teleparty: "Premium only", hulu: "no", discord: "Yes, in the call" },
          },
          {
            feature: "People per party",
            values: {
              anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)`,
              teleparty: "Up to 1,000+",
              hulu: "Up to 8, before removal",
              discord: "Up to 50 viewers per Go Live stream",
            },
          },
          {
            feature: "Cost to host",
            values: {
              anidachi: PRICING_FREE20_SUMMARY,
              teleparty: "Free tier; Premium $6.59/mo",
              hulu: "Was included with Hulu",
              discord: "Free; Nitro for higher quality",
            },
          },
        ]}
      />
      <p className="mb-6 leading-relaxed text-ani-muted">
        Teleparty details come from its support FAQ on 30 November 2026. How to
        start one, and where Hulu fits, is in{" "}
        <Link href="/guides/teleparty-disney-plus">our Hulu Teleparty guide</Link>.
        For its tiers and privacy, read{" "}
        <Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>.
      </p>

      <h2 id="what-to-watch" className="scroll-mt-24">
        What to watch together on Hulu in December
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Picks for December 2026 from Disney&apos;s own list of what&apos;s new on
        Hulu. Dates are US, and licensing can keep a title out of some Disney+ plans,
        so have everyone check it opens the day before.
      </p>
      <SeoGuideOptions
        options={[
          {
            title: "A mystery to follow",
            body: "Only Murders in the Building season 6: two episodes on 8 December, then weekly.",
            highlight: true,
          },
          {
            title: "Holiday movie night",
            body: "Home Alone 2: Lost in New York (1992), from 1 December.",
          },
          {
            title: "Friends' movie night",
            body: "The Martian (2015) or Kingsman: The Secret Service (2014), both from 1 December.",
          },
          {
            title: "Anime night",
            body: "Tokyo Revengers: War of the Three Titans Arc, weekly from 4 December.",
          },
        ]}
      />
      <p className="mb-6 leading-relaxed text-ani-muted">
        Picks from{" "}
        <a href="https://press.disneyplus.com/news/next-on-disney-plus-december-2026" target="_blank" rel="noopener noreferrer">
          Next on Disney+ and Hulu: December 2026
        </a>{" "}
        (published 19 November 2026), checked 30 November 2026.
      </p>

      <HubCtaBand
        pagePath={PAGE_PATH}
        heading="Watch your next Hulu show together"
        body="Open a room on the episode you picked in Disney+, then send your friends the invite link."
        ctaLabel="Start a Hulu Watch Party"
      />

      <h2 id="discord" className="scroll-mt-24">
        Hulu on Discord
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Sharing Hulu in a Discord call often shows friends a black screen with the
        sound still playing, because the video is DRM-protected. Keep Discord open
        for voice and let each person play the title on their own account in sync.
        The step-by-step is in{" "}
        <Link href="/guides/how-to-stream-hulu-on-discord">how to stream Hulu on Discord</Link>, and the setup for every service is
        in <Link href="/discord-watch-party">Discord watch party</Link>.
        See how the <Link href="/">watch party app</Link> works on other services.
      </p>

      <h2 id="more" className="scroll-mt-24">
        More watch party guides
      </h2>
      <SeoGuideRelated
        links={[
          { href: "/disney-plus-watch-party", label: "Disney Plus watch party" },
          { href: "/netflix-watch-party", label: "Netflix watch party" },
          { href: "/hbo-max-watch-party", label: "HBO Max watch party" },
          { href: "/prime-video-watch-party", label: "Prime Video watch party" },
          { href: "/virtual-movie-night", label: "Virtual movie night" },
          { href: "/guides/best-teleparty-alternatives-for-anime", label: "Best Teleparty alternatives" },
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
        . AniDachi is not affiliated with Hulu, Disney, Disney+ or Teleparty.
      </p>
    </HubLandingLayout>
  );
}
