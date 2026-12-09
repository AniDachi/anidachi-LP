import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { HowToJsonLd } from "@/components/json-ld";
import { HubCtaBand } from "@/components/hub-cta-band";
import { HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideOptions, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { getPlanPolicy } from "@anidachi/protocol";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { PRICING_FREE20_SUMMARY, PRICING_FREE_TIER_TABLE } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

const PAGE_PATH = "/prime-video-watch-party";
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;

const PAGE_TITLE = "Prime Video Watch Party (Amazon Watch Party)";
const PAGE_DESCRIPTION =
  "Host a Prime Video watch party in desktop Chrome: sync movies and episodes, ads included, with chat and calls. Amazon retired its own Watch Party in 2024.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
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

/** Facts on this page, checked 11 Nov 2026 (removal sources from the ANI-50 fact-check, 10 Nov). */
const SOURCES = [
  {
    href: "https://www.howtogeek.com/prime-video-watch-party-shutdown/",
    label: "How-To Geek: Watch Party removed from Prime Video",
  },
  {
    href: "https://www.neowin.net/news/amazon-prime-quietly-got-rid-of-a-covid-19-era-feature-watch-party/",
    label: "Neowin: Amazon quietly got rid of Watch Party",
  },
  {
    href: "https://www.techtimes.com/articles/306472/20240708/amazon-discontinued-prime-video-watch-party-feature-users-noticed.htm",
    label: "Tech Times: Amazon discontinued its Prime Video Watch Party feature",
  },
  { href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Prime Video Usage Rules" },
  { href: "https://www.primevideo.com/help?nodeId=G202095490", label: "Prime Video Terms of Use" },
  { href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
];

const howToSteps = [
  {
    name: "Install AniDachi in desktop Chrome",
    text: "Each person adds AniDachi to Chrome on their computer and signs in.",
  },
  {
    name: "Open a movie or episode on Prime Video",
    text: "Choose a title everyone can play with their own Prime Video access. Open the AniDachi menu on the player and create a room.",
  },
  {
    name: "Invite your friends",
    text: "Copy the room link and send it to your friends. They open it in Chrome to join you. The host controls playback, and everyone can chat or call in the room.",
  },
];

const faq = [
  {
    question: "What happened to Prime Video Watch Party?",
    answer:
      "Amazon removed it in spring 2024 without a public announcement; reports put the end date at 2 April 2024. It let Prime members watch the same title with a shared chat. Prime Video has had no built-in way to watch together since.",
  },
  {
    question: "How can I watch Prime Video with friends online now?",
    answer:
      "Install AniDachi in desktop Chrome, open a Prime Video title, create a room and share the invite link. Everyone plays the same title on their own account, and the host controls playback.",
  },
  {
    question: "Does AniDachi work with Prime Video?",
    answer:
      "Yes. AniDachi syncs Prime Video movies and episodes in desktop Chrome. Your room includes text chat, reactions, and voice and video calls.",
  },
  {
    question: "Does everyone need Prime Video for a watch party?",
    answer:
      "Yes. Sync tools play the title on each person's own player, so every viewer needs access to Prime Video and the same title in their country. Teleparty's FAQ says the same about its parties.",
  },
  {
    question: "Can a group share one Amazon account for a watch party?",
    answer:
      "Not for one title. Prime Video's Usage Rules allow up to three streams at once on one Amazon account, but the same video on no more than two devices at a time. A third friend needs their own access.",
  },
  {
    question: "Can you watch a Prime Video rental together?",
    answer:
      "Yes. AniDachi syncs rentals and purchases as well as Prime titles. A rental belongs to one account, so each person rents the title on their own Amazon account before the party.",
  },
  {
    question: "Does a Prime Video watch party work with ads?",
    answer:
      "Yes. AniDachi keeps the room in sync through Prime Video ad breaks, so friends with and without ads can watch together.",
  },
  {
    question: "Can you stream Prime Video on Discord?",
    answer:
      "Usually not with a picture. Prime Video protects its video with DRM, so a Discord Go Live share often shows friends a black screen. Keep Discord for voice and have each person play the title on their own account.",
  },
  {
    question: "Does Amazon Prime have a watch party for anime?",
    answer:
      "Amazon retired its built-in Watch Party. You can watch anime together with AniDachi on Prime Video when everyone has access to the same title in their region.",
  },
  {
    question: "What anime is on Prime Video vs Crunchyroll?",
    answer:
      "Prime Video carries some anime in some regions, such as Vinland Saga Season 2, Made in Abyss and The Rising of the Shield Hero, plus a few originals. Availability changes by country. Crunchyroll has the larger anime catalog, including Demon Slayer, Jujutsu Kaisen, Attack on Titan, One Piece and most current simulcasts.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "how-to-watch", label: "How to watch Prime Video together with friends", level: 2 },
  { id: "what-happened", label: "What happened to Amazon Watch Party", level: 2 },
  { id: "then-vs-now", label: "AniDachi vs Teleparty vs Discord on Prime Video", level: 2 },
  { id: "teleparty", label: "Teleparty on Prime Video", level: 2 },
  { id: "options", label: "Your options today", level: 2 },
  { id: "everyone-needs-prime", label: "Does everyone need Prime Video?", level: 2 },
  { id: "anidachi", label: "AniDachi and Prime Video", level: 2 },
  { id: "anime", label: "Anime on Prime Video vs Crunchyroll", level: 2 },
  { id: "what-to-watch", label: "What to watch together in December", level: 2 },
  { id: "discord", label: "Prime Video on Discord", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function PrimeVideoWatchPartyPage() {
  return (
    <HubLandingLayout
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Supported streaming services", url: "/watch-party-app" },
        { name: "Prime Video Watch Party", url: PAGE_PATH },
      ]}
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
      url={PAGE_PATH}
      datePublished="2026-11-11"
      dateModified="2026-11-30"
      faq={faq}
      headings={tocHeadings}
      articleImage={articleImage}
      itemList={[
        {
          name: "Stream Prime Video on Discord",
          url: "/guides/how-to-stream-prime-video-on-discord",
          position: 1,
        },
        { name: "Netflix watch party", url: "/netflix-watch-party", position: 2 },
        { name: "Virtual movie night", url: "/virtual-movie-night", position: 3 },
      ]}
      h1="Prime Video Watch Party"
      heroLead="Host a Prime Video watch party in desktop Chrome. AniDachi syncs your players and keeps the conversation in the room."
      heroCtaLabel="Start a Prime Video Watch Party"
      heroWorksOn={["Prime Video", ...SUPPORTED_PLATFORMS.filter(p => p.name !== "Prime Video").map(p => p.displayName ?? p.name)]}
      heroWorksOnLabel="Works today on"
      answer={
        <>
          <strong>Amazon retired its built-in Watch Party in 2024. You can still
          host a Prime Video watch party with AniDachi, on any movie or episode.</strong>{" "}
          Everyone uses their own Prime Video player. Open a room, send the link,
          and play, pause or seek for the group.
        </>
      }
      steps={{
        id: "how-to-watch",
        heading: "How to Watch Prime Video Together with Friends",
        items: howToSteps,
      }}
    >
      <HowToJsonLd name="How to host a Prime Video watch party" description={PAGE_DESCRIPTION} steps={howToSteps} />
      <h2 id="what-happened" className="scroll-mt-24">
        What happened to Amazon Watch Party
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Prime Video&apos;s Watch Party let Prime members start a title together
        and talk in a shared chat. Amazon dropped it in spring 2024 without an
        announcement. Reports put the end date at 2 April 2024, and its help
        pages were taken down. It hasn&apos;t come back.
      </p>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Prime Video wasn&apos;t alone: Disney+ removed GroupWatch the year
        before. So &quot;Amazon watch party&quot; now means a third-party tool.
      </p>

      <h2 id="then-vs-now" className="scroll-mt-24">
        AniDachi vs Teleparty vs Discord on Prime Video
      </h2>
      <ResponsiveCompareTable
        columns={[
          { id: "anidachi", label: "AniDachi", highlight: true },
          { id: "teleparty", label: "Teleparty" },
          { id: "amazon", label: "Amazon Watch Party" },
          { id: "discord", label: "Discord screen share" },
        ]}
        rows={[
          {
            feature: "Available today",
            values: { anidachi: "yes", teleparty: "yes", amazon: "No (removed in 2024)", discord: "yes" },
          },
          {
            feature: "Picture on Prime Video",
            values: {
              anidachi: "Each person's own player",
              teleparty: "Each person's own player",
              amazon: "Each person's own player, before removal",
              discord: "Usually black (DRM-protected video)",
            },
          },
          {
            feature: "Voice and video calls",
            values: { anidachi: "Included in rooms", teleparty: "Premium only", amazon: "no", discord: "Yes, in the call" },
          },
          {
            feature: "People per party",
            values: {
              anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)`,
              teleparty: "Up to 1,000+",
              amazon: "Up to 100, before removal",
              discord: "Up to 50 viewers per Go Live stream",
            },
          },
          {
            feature: "Cost to host",
            values: {
              anidachi: PRICING_FREE_TIER_TABLE,
              teleparty: "Free tier; Premium $6.59/mo",
              amazon: "Was included with Prime",
              discord: "Free; Nitro for higher quality",
            },
          },
        ]}
      />

      <h2 id="teleparty" className="scroll-mt-24">
        Teleparty on Prime Video
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Teleparty, which started as Netflix Party, hosts Amazon Prime Video parties on
        its free version with synced playback and text chat. Voice and video chat need
        Teleparty Premium: $6.59 a month, or $47.88 a year, according to its support
        FAQ on 30 November 2026. Pick Teleparty if your group needs phones or a very
        large party. Pick AniDachi if you want calls included and rooms that stay in
        sync through ads. Setup and fixes are in{" "}
        <Link href="/guides/teleparty-prime-video">Teleparty on Amazon Prime</Link>, and
        tiers and privacy in{" "}
        <Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>.
        Other apps like Teleparty for Prime Video are compared in{" "}
        <Link href="/guides/best-teleparty-alternatives-for-anime#prime-video">best Teleparty alternatives</Link>.
      </p>

      <h2 id="options" className="scroll-mt-24">
        Your options today
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Here is how a synced room, a countdown and a screen share handle playback when you watch with friends.
      </p>
      <HubFeatureGrid
        columns={3}
        items={[
          {
            title: "A sync extension",
            body: "AniDachi syncs each person’s Prime Video player and adds chat, voice and video calls. Teleparty also lists Prime Video for sync and text chat.",
          },
          {
            title: "A countdown",
            body: "Everyone opens the same title and presses play on three. It costs nothing and works on TVs and phones, but playback drifts apart and every pause needs another countdown.",
          },
          {
            title: "A screen share",
            body: "One person shares their screen on a call. On Prime Video this usually shows a black screen, because the video is DRM-protected.",
          },
        ]}
      />

      <h2 id="everyone-needs-prime" className="scroll-mt-24">
        Does everyone need Prime Video?
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Yes, for any setup that plays the video on each person&apos;s screen.
        Sync tools line up separate players, and nobody&apos;s video is sent to
        the others. Each friend needs access to the same movie or episode in their region.
      </p>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Can a group share one Amazon account? Only up to a point. Prime
        Video&apos;s Usage Rules allow up to three streams at the same time on one
        Amazon account, but the same video on no more than two devices at a
        time. So two people can watch one film on one account; a third needs
        their own. Titles also differ by country, so check that everyone can open
        the title before the night.
      </p>

      <h2 id="anidachi" className="scroll-mt-24">
        AniDachi and Prime Video
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        When the host pauses to talk or seeks back to a scene, AniDachi moves
        everyone&apos;s Prime Video player to the same moment. You can send a
        reaction, type in chat, or turn on your microphone and camera in the room.
      </p>
      <p className="mb-4 leading-relaxed text-ani-muted">
        It works on both primevideo.com and amazon.com, in every country Prime Video
        is available, and keeps the room in sync through ads. Rentals, purchases,
        Prime Video Channels and live events work too; for a rental, each person
        rents the title on their own account.
      </p>
      <p className="mb-6 leading-relaxed text-ani-muted">
        {PRICING_FREE20_SUMMARY} Friends join free. See how the{" "}
        <Link href="/">watch party app</Link> works on other services.
      </p>

      <h2 id="anime" className="scroll-mt-24">
        Anime on Prime Video vs Crunchyroll
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Prime Video carries some anime, depending on your country: Vinland Saga
        Season 2, Made in Abyss, The Rising of the Shield Hero and a few
        originals such as Ninja Kamui. Crunchyroll has the larger catalog,
        including{" "}
        <Link href="/watch/demon-slayer-with-friends">Demon Slayer</Link>,{" "}
        <Link href="/watch/jujutsu-kaisen-with-friends">Jujutsu Kaisen</Link>,{" "}
        <Link href="/watch/one-piece-with-friends">One Piece</Link> and most
        current simulcasts, and AniDachi syncs it today in a{" "}
        <Link href="/watch-crunchyroll-together">Crunchyroll watch party</Link>.
      </p>

      <h2 id="what-to-watch" className="scroll-mt-24">
        What to watch together on Prime Video in December
      </h2>
      <p className="mb-4 leading-relaxed text-ani-muted">
        Picks for December 2026 from Amazon&apos;s own Prime Video announcements.
        Availability differs by country, so have everyone check the title the day
        before.
      </p>
      <SeoGuideOptions
        options={[
          {
            title: "Holiday comedy",
            body: "The Man With the Bag, a Prime Video Christmas movie, from 2 December (US).",
            highlight: true,
          },
          {
            title: "A series to finish together",
            body: "Maxton Hall season 3, the final season, from 9 December in more than 240 countries and regions.",
          },
        ]}
      />
      <p className="mb-6 leading-relaxed text-ani-muted">
        Picks from Amazon&apos;s{" "}
        <a href="https://www.aboutamazon.com/news/entertainment/christmas-movies-amazon-prime-holidays-watch" target="_blank" rel="noopener noreferrer">
          holiday movies list
        </a>{" "}
        (updated 24 November 2026) and its{" "}
        <a href="https://www.aboutamazon.com/news/entertainment/maxton-hall-prime-video" target="_blank" rel="noopener noreferrer">
          Maxton Hall announcement
        </a>
        , checked 30 November 2026.
      </p>

      <HubCtaBand
        pagePath={PAGE_PATH}
        heading="Watch your next Prime Video title together"
        body="Open a room on the movie or episode you picked, then send your friends the invite link."
        ctaLabel="Start a Prime Video Watch Party"
      />

      <h2 id="discord" className="scroll-mt-24">
        Prime Video on Discord
      </h2>
      <p className="mb-6 leading-relaxed text-ani-muted">
        Sharing Prime Video in a Discord call often shows friends a black screen
        with the audio still playing. The DRM that protects the video causes it,
        and Prime Video&apos;s terms forbid working around it. Why it happens and
        what to do instead is in{" "}
        <Link href="/guides/how-to-stream-prime-video-on-discord">
          how to stream Prime Video on Discord
        </Link>
        , and the full setup for any service is in{" "}
        <Link href="/discord-watch-party">Discord watch party</Link>.
      </p>

      <h2 id="more" className="scroll-mt-24">
        More Prime Video guides
      </h2>
      <SeoGuideRelated
        links={[
          {
            href: "/guides/how-to-stream-prime-video-on-discord",
            label: "How to stream Prime Video on Discord",
          },
          { href: "/guides/best-teleparty-alternatives-for-anime", label: "Best Teleparty alternatives" },
          { href: "/netflix-watch-party", label: "Netflix watch party" },
          { href: "/disney-plus-watch-party", label: "Disney Plus watch party" },
          { href: "/hbo-max-watch-party", label: "HBO Max watch party" },
          { href: "/virtual-movie-night", label: "Virtual movie night" },
          { href: "/guides/is-teleparty-free", label: "Is Teleparty free?" },
          { href: "/watch-party-app", label: "Watch party extension: every supported service" },
        ]}
      />
      <p className="mt-6 text-sm leading-relaxed text-ani-muted">
        Sources, checked 11 November 2026 (Teleparty re-checked 30 November 2026):{" "}
        {SOURCES.map((source, index) => (
          <span key={source.href}>
            {index > 0 ? ", " : null}
            <a href={source.href} target="_blank" rel="noopener noreferrer">
              {source.label}
            </a>
          </span>
        ))}
        . AniDachi is not affiliated with Amazon, Prime Video or Teleparty.
      </p>
    </HubLandingLayout>
  );
}
