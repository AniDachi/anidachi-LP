import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { SeoGuideAnswer, SeoGuideRelated } from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { AnimeList } from "@/components/tools/anime-list";
import { AnimePicker } from "@/components/tools/movie-picker";
import { TmdbCredit } from "@/components/tools/tmdb-credit";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { DECADES, filterSeries } from "@/lib/anime-picker";
import { ANIME_SERIES, firstAnimePoster, seriesById } from "@/lib/anime-picker/list";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { SUPPORTED_PLATFORM_LIST } from "@/lib/product-facts";
import { getSeoSiteOrigin } from "@/lib/site-url";

const url = "/tools/random-anime-generator";
const headingClass = "mt-12 mb-3 scroll-mt-24 text-2xl font-bold tracking-[-0.02em] text-ani-text";
const textClass = "mb-4 leading-relaxed text-ani-muted";
const linkClass = "text-brand-orange hover:underline";

/** Frieren: Beyond Journey's End. */
const FIRST = "t209867";
const total = ANIME_SERIES.length;
const genres = [...new Set(ANIME_SERIES.flatMap((series) => series.genres))].sort();
const oneSeasonCount = filterSeries(ANIME_SERIES, { length: "one-season" }).length;
const longCount = filterSeries(ANIME_SERIES, { length: "long" }).length;
const romanceCount = filterSeries(ANIME_SERIES, { genre: "Romance" }).length;

const pageTitle = "Random Anime Generator: Roll a Random Anime to Watch";
const description = `Random anime generator with ${total} series. Filter by genre, length and decade, roll the dice, and let friends keep or veto the pick. Free, no signup.`;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  alternates: languageAlternates({ en: "/tools/random-anime-generator" }, "en"),
  openGraph: {
    title: pageTitle,
    description: "Roll an anime, send it to your friends, and let them keep it or veto it.",
    url,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
};

const faq = [
  {
    question: "Can I get a random anime that is short?",
    answer: `Yes. Set the length to "Up to 13 episodes" to roll from ${oneSeasonCount} short series. At about 24 minutes an episode, 12 episodes take close to five hours.`,
  },
  {
    question: "Does the generator show where an anime is streaming?",
    answer:
      "No. Streaming catalogs change by country and by month, and we don't track them. Search the title on your own service before you settle on it.",
  },
  {
    question: "Is every anime in the list safe for kids?",
    answer:
      "No. The list includes violent and mature shows, and there is no age filter. Check the age rating before you watch with children.",
  },
  {
    question: "How do friends veto an anime?",
    answer:
      "Press Send to friends and share the link. Your friend opens the same anime and either keeps it and sends you a yes, or presses Veto to roll a new one for you. Vetoed shows travel with the link, up to the last 20.",
  },
  {
    question: "Where does the anime list come from?",
    answer:
      "We picked the series, set the genres and wrote the descriptions. Years, episode counts and posters come from TMDB. It is a fixed list of well-known series, so movies and very new shows are missing.",
  },
];

const headings: TocHeading[] = [
  { id: "how", label: "How the random anime picker works", level: 2 },
  { id: "group", label: "Pick an anime with friends", level: 2 },
  { id: "wheel", label: "Anime wheel or dice?", level: 2 },
  { id: "what-to-watch", label: "What anime should I watch?", level: 2 },
  { id: "watch", label: "Watch the pick together", level: 2 },
  { id: "list", label: "Every anime in the list", level: 2 },
  { id: "related", label: "Related", level: 2 },
];

export default function RandomAnimeGeneratorPage() {
  const poster = firstAnimePoster(FIRST);
  return (
    <>
      <ToolWebAppJsonLd name="Random anime generator" description={description} url={url} />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Tools", url: "/tools" },
          { name: "Random anime generator", url },
        ]}
        title="Random anime generator"
        description={description}
        url={url}
        datePublished="2026-10-09"
        dateModified="2026-12-16"
        faq={faq}
        headings={headings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        hero={
          <AnimePicker
            heading={["Random anime", "generator"]}
            pagePath={url}
            first={seriesById(FIRST)}
            firstPoster={poster}
            total={total}
            genres={genres}
            decades={DECADES}
            showLength
          />
        }
      >
        <SeoGuideAnswer id="answer">
          <p>
            This random anime generator picks from <strong>{total} series</strong>. Choose a genre,
            length or decade, roll the dice, then send the pick to your friends. They can keep it or
            veto it.
          </p>
        </SeoGuideAnswer>

        <h2 id="how" className={headingClass}>
          How the random anime picker works
        </h2>
        <p className={textClass}>
          If you only need a random anime to watch tonight, skip the filters and roll. Every show
          that fits has the same chance. A show can have up to three genres,
          so a romantic comedy turns up under both Romance and Comedy. You won&apos;t get the same
          anime twice in a row unless it is the only match. Movies are left out.
        </p>

        <h2 id="group" className={headingClass}>
          Pick an anime with friends
        </h2>
        <p className={textClass}>
          Roll once and send the link to your group chat. The next person keeps the anime or vetoes it,
          then sends the link on. Vetoed shows stay out, so the same one can&apos;t come back. One veto
          each is a good rule, because a series takes longer than a movie and everyone has to want it.
        </p>

        <h2 id="wheel" className={headingClass}>
          Anime wheel or dice?
        </h2>
        <p className={textClass}>
          An anime wheel spins through the names on it, and most wheels hold a few dozen. That works
          well when your group already has a shortlist. These dice roll from {total} anime, so they
          help more when nobody has an idea yet.
        </p>

        <h2 id="what-to-watch" className={headingClass}>
          What anime should I watch?
        </h2>
        <p className={textClass}>
          Start with the time you have. {oneSeasonCount} of the series have 13 episodes or fewer, which
          fits a weekend. Another {longCount} have more than 100, so plan those as a weekly habit. Then
          pick a mood: there are {romanceCount} romance series, for example. For something new, see{" "}
          <Link href="/tools/crunchyroll-schedule" className={linkClass}>
            what&apos;s airing on Crunchyroll this week
          </Link>
          .
        </p>

        <h2 id="watch" className={headingClass}>
          Watch the pick together
        </h2>
        <p className={textClass}>
          When everyone is in different homes, press Watch after a roll. AniDachi is a Chrome extension
          for computers that keeps playback in sync on {SUPPORTED_PLATFORM_LIST}. Each person plays the
          episode with their own access. {PRICING_FREE20_SUMMARY} See{" "}
          <Link href="/watch-anime-together" className={linkClass}>
            how to watch anime together
          </Link>{" "}
          for the full setup.
        </p>

        <h2 id="list" className={headingClass}>
          Every anime in the list
        </h2>
        <p className={textClass}>
          All {total} series, last updated December 2026. Each one is listed once, under its main genre.
        </p>
        <AnimeList series={ANIME_SERIES} />
        <TmdbCredit poster={poster} />

        <h2 id="related" className={headingClass}>
          Related
        </h2>
        <SeoGuideRelated
          className="mb-8"
          links={[
            { href: "/watch-crunchyroll-together", label: "Crunchyroll watch party" },
            {
              href: "/guides/best-short-anime-to-watch-with-friends",
              label: "Best short anime to watch with friends",
            },
            {
              href: "/guides/how-to-watch-anime-for-free-with-friends",
              label: "Free, legal anime to watch with friends",
            },
            { href: "/tools/one-piece-how-many-episodes", label: "How many episodes One Piece has" },
            { href: "/tools/random-movie-generator", label: "Random movie generator" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
