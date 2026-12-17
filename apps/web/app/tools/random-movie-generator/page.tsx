import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { SeoGuideAnswer, SeoGuideRelated } from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { MovieList } from "@/components/tools/movie-list";
import { MoviePicker } from "@/components/tools/movie-picker";
import { TmdbCredit } from "@/components/tools/tmdb-credit";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { filterMovies } from "@/lib/movie-picker";
import { MAIN_MOVIES, movieById } from "@/lib/movies";
import { firstPoster } from "@/lib/movies/posters";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { SUPPORTED_PLATFORM_LIST } from "@/lib/product-facts";
import { getSeoSiteOrigin } from "@/lib/site-url";

const url = "/tools/random-movie-generator";
const headingClass = "mt-12 mb-3 scroll-mt-24 text-2xl font-bold tracking-[-0.02em] text-ani-text";
const textClass = "mb-4 leading-relaxed text-ani-muted";
const linkClass = "text-brand-orange hover:underline";

const total = MAIN_MOVIES.length;
const genres = [...new Set(MAIN_MOVIES.map((movie) => movie.genre))].sort();
const horrorCount = filterMovies(MAIN_MOVIES, { genre: "Horror" }).length;
const shortCount = filterMovies(MAIN_MOVIES, { length: "short" }).length;
const unratedCount = MAIN_MOVIES.filter((movie) => !movie.rating).length;

const pageTitle = "Random Movie Generator: Roll, Veto, Watch Together";
const description = `Random movie generator and movie picker with ${total} films. Filter by genre, length and rating, roll the dice, and let friends veto the pick. No signup.`;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  alternates: languageAlternates({ en: "/tools/random-movie-generator" }, "en"),
  openGraph: {
    title: pageTitle,
    description: "Roll a movie, send it to your friends, and let them keep it or veto it.",
    url,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
};

const faq = [
  {
    question: "What movie should I watch tonight?",
    answer: `Set how long you have and the genre you feel like, then roll. If nothing is off the table, roll from all ${total} movies and take the first one you haven't seen.`,
  },
  {
    question: "Can I pick a random movie that is safe for kids?",
    answer: `Set the age rating to "G only" or "PG or lower". ${unratedCount} movies have no US rating in our list, and they stay hidden while that filter is on. Check the rating yourself before you press play.`,
  },
  {
    question: "Does the generator show where a movie is streaming?",
    answer:
      "No. Streaming catalogs change by country and by month, and we don't track them. Search the title on your own service before you settle on it.",
  },
  {
    question: "How do friends veto a movie?",
    answer:
      "Press Send to friends and share the link. Your friend opens the same movie and either keeps it and sends you a yes, or presses Veto to roll a new one for you. Vetoed movies travel with the link, up to the last 20.",
  },
  {
    question: "Where does the movie list come from?",
    answer:
      "Titles, years, lengths, ratings and genres are based on Wikidata, and we wrote the descriptions. It is a fixed list of well-known movies, so very new releases may be missing.",
  },
];

const headings: TocHeading[] = [
  { id: "randomizer", label: "How the movie randomizer works", level: 2 },
  { id: "group", label: "A random movie picker for groups", level: 2 },
  { id: "roulette", label: "Movie roulette or movie wheel?", level: 2 },
  { id: "horror", label: "Random horror movies", level: 2 },
  { id: "watch", label: "Watch the pick together", level: 2 },
  { id: "list", label: "Every movie in the list", level: 2 },
  { id: "related", label: "Related", level: 2 },
];

export default function RandomMovieGeneratorPage() {
  return (
    <>
      <ToolWebAppJsonLd name="Random movie generator" description={description} url={url} />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Tools", url: "/tools" },
          { name: "Random movie generator", url },
        ]}
        title="Random movie generator"
        description={description}
        url={url}
        datePublished="2026-12-15"
        dateModified="2026-12-15"
        faq={faq}
        headings={headings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        hero={
          <MoviePicker
            heading={["Random movie", "generator"]}
            pagePath={url}
            list="main"
            first={movieById(MAIN_MOVIES, "q208108")}
            firstPoster={firstPoster("q208108")}
            total={total}
            genres={genres}
            showLength
            showRating
          />
        }
      >
        <SeoGuideAnswer id="answer">
          <p>
            This random movie generator picks from <strong>{total} movies</strong>. Choose a genre,
            length or age rating, roll the dice, then send the pick to your friends. They can keep it
            or veto it.
          </p>
        </SeoGuideAnswer>

        <h2 id="randomizer" className={headingClass}>
          How the movie randomizer works
        </h2>
        <p className={textClass}>
          The dice mix genres on purpose. Horror and Disney are the two biggest groups in the list, so
          they are toned down to give the rest a fair chance. You won&apos;t get the same movie twice in
          a row unless it is the only match. Short on time? {shortCount} of the movies run
          under 90 minutes.
        </p>
        <p className={textClass}>
          If you already know the service, use the{" "}
          <Link href="/tools/random-netflix-movie-generator" className={linkClass}>
            random Netflix movie generator
          </Link>{" "}
          or the{" "}
          <Link href="/tools/random-disney-movie-generator" className={linkClass}>
            random Disney movie generator
          </Link>
          .
        </p>

        <h2 id="group" className={headingClass}>
          A random movie picker for groups
        </h2>
        <p className={textClass}>
          Roll once and send the link to your group chat.
          The next person keeps the movie or vetoes it, then sends the link on. Vetoed movies stay out,
          so the same movie can&apos;t come back. Agree on one veto per person before you start, or the
          rolling can go on all night.
        </p>

        <h2 id="roulette" className={headingClass}>
          Movie roulette or movie wheel?
        </h2>
        <p className={textClass}>
          They do the same job. A movie picker wheel usually starts empty, so you type in the titles
          first. Use one when your group already has a shortlist. Use these dice when nobody has an
          idea yet.
        </p>

        <h2 id="horror" className={headingClass}>
          Random horror movie generator
        </h2>
        <p className={textClass}>
          Set the genre to Horror to roll from {horrorCount} horror movies, from Psycho and The Shining
          to Hereditary and Nope. Most are rated R. Vampires or body horror not your thing? Veto it and
          the dice roll again.
        </p>

        <h2 id="watch" className={headingClass}>
          Watch the pick together
        </h2>
        <p className={textClass}>
          When everyone is in different homes, press Watch after a roll. AniDachi is a{" "}
          <Link href="/watch-party-app" className={linkClass}>
            watch party extension
          </Link>{" "}
          for desktop Chrome that keeps playback in sync on {SUPPORTED_PLATFORM_LIST}. Each person
          plays the movie with their own access. {PRICING_FREE20_SUMMARY} A full movie runs longer than
          that, so check the plan before the night. For snacks, timing and invites, see{" "}
          <Link href="/virtual-movie-night" className={linkClass}>
            how to host a virtual movie night
          </Link>
          .
        </p>

        <h2 id="list" className={headingClass}>
          Every movie in the list
        </h2>
        <p className={textClass}>
          All {total} movies by genre, last updated December 2026. Each movie has one genre here, so a
          scary comedy may sit under Horror.
        </p>
        <MovieList movies={MAIN_MOVIES} />
        <TmdbCredit poster={firstPoster("q208108")} />

        <h2 id="related" className={headingClass}>
          Related
        </h2>
        <SeoGuideRelated
          className="mb-8"
          links={[
            { href: "/tools/random-netflix-movie-generator", label: "Random Netflix movie generator" },
            { href: "/tools/random-disney-movie-generator", label: "Random Disney movie generator" },
            { href: "/tools/random-anime-generator", label: "Random anime generator" },
            { href: "/guides/watch-movies-together-online", label: "How to watch movies with friends online" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
