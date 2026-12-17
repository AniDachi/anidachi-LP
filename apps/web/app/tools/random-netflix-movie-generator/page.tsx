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
import { NETFLIX_MOVIES, movieById } from "@/lib/movies";
import { firstPoster } from "@/lib/movies/posters";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

const url = "/tools/random-netflix-movie-generator";
const headingClass = "mt-12 mb-3 scroll-mt-24 text-2xl font-bold tracking-[-0.02em] text-ani-text";
const textClass = "mb-4 leading-relaxed text-ani-muted";
const linkClass = "text-brand-orange hover:underline";

const total = NETFLIX_MOVIES.length;
const genres = [...new Set(NETFLIX_MOVIES.map((movie) => movie.genre))].sort();
const comedyCount = filterMovies(NETFLIX_MOVIES, { genre: "Comedy" }).length;

const pageTitle = `Random Netflix Movie Generator: ${total} Netflix Originals`;
const description = `Random Netflix movie generator with ${total} Netflix original films. A Netflix randomizer with genre and length filters, plus a link so friends can veto the pick.`;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  alternates: languageAlternates({ en: "/tools/random-netflix-movie-generator" }, "en"),
  openGraph: {
    title: pageTitle,
    description: "Roll a Netflix original, send it to your friends, and let them keep it or veto it.",
    url,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
};

const faq = [
  {
    question: "Does this pick from everything on Netflix?",
    answer: `No. It picks from ${total} movies released as Netflix originals. Licensed movies come and go by country, so we left them out.`,
  },
  {
    question: "Are these movies on Netflix in my country?",
    answer:
      "We don't check each country. Originals tend to be available more widely than licensed movies, but search the title on Netflix before you invite people.",
  },
  {
    question: "Can it pick a random Netflix show?",
    answer:
      "No, it only picks movies, so you can finish in one night. For a series, try the random anime generator.",
  },
  {
    question: "Does everyone need a Netflix account to watch together?",
    answer:
      "Everyone needs their own access to Netflix. AniDachi keeps playback in sync in desktop Chrome. It does not stream the movie to your friends.",
  },
];

const headings: TocHeading[] = [
  { id: "roulette", label: "Netflix roulette, with originals only", level: 2 },
  { id: "randomizer", label: "Netflix randomizer filters", level: 2 },
  { id: "watch", label: "Watch it together on Netflix", level: 2 },
  { id: "list", label: "Every Netflix movie in the list", level: 2 },
  { id: "related", label: "Related", level: 2 },
];

export default function RandomNetflixMovieGeneratorPage() {
  return (
    <>
      <ToolWebAppJsonLd name="Random Netflix movie generator" description={description} url={url} />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Tools", url: "/tools" },
          { name: "Random Netflix movie generator", url },
        ]}
        title="Random Netflix movie generator"
        description={description}
        url={url}
        datePublished="2026-12-15"
        dateModified="2026-12-15"
        faq={faq}
        headings={headings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        hero={
          <MoviePicker
            heading={["Random Netflix movie", "generator"]}
            pagePath={url}
            list="netflix"
            first={movieById(NETFLIX_MOVIES, "q111433290")}
            firstPoster={firstPoster("q111433290")}
            total={total}
            genres={genres}
            showLength
            service="netflix"
          />
        }
      >
        <SeoGuideAnswer id="answer">
          <p>
            This random Netflix movie generator picks from <strong>{total} Netflix originals</strong>.
            Filter by genre or length, roll the dice, then send the pick to your friends to keep or
            veto.
          </p>
        </SeoGuideAnswer>

        <h2 id="roulette" className={headingClass}>
          Netflix roulette, with originals only
        </h2>
        <p className={textClass}>
          Netflix roulette tools often land on a movie your country doesn&apos;t have. This one sticks to
          movies Netflix released itself, such as Roma, Marriage Story, Bird Box and The Old Guard. The
          list is short, but you are less likely to roll something you can&apos;t open.
        </p>

        <h2 id="randomizer" className={headingClass}>
          Netflix randomizer filters
        </h2>
        <p className={textClass}>
          Comedy is the biggest group, with {comedyCount} movies. For a quick watch, set the length to
          under 90 minutes. There is no age rating filter, because most of these movies have no US
          rating in our data. Check the rating on Netflix before you watch with kids.
        </p>
        <p className={textClass}>
          Want more choice? The{" "}
          <Link href="/tools/random-movie-generator" className={linkClass}>
            random movie generator
          </Link>{" "}
          covers movies from every studio.
        </p>

        <h2 id="watch" className={headingClass}>
          Watch it together on Netflix
        </h2>
        <p className={textClass}>
          Friends in other homes can press play with you. Start a{" "}
          <Link href="/netflix-watch-party" className={linkClass}>
            Netflix watch party
          </Link>{" "}
          with AniDachi in desktop Chrome: each person opens the movie on their own Netflix, and the room
          keeps everyone at the same second. {PRICING_FREE20_SUMMARY} A full movie runs longer than
          that, so check the plan before the night.
        </p>

        <h2 id="list" className={headingClass}>
          Every Netflix movie in the list
        </h2>
        <p className={textClass}>
          All {total} movies by genre, last updated December 2026. AniDachi is not affiliated with
          Netflix.
        </p>
        <MovieList movies={NETFLIX_MOVIES} />
        <TmdbCredit poster={firstPoster("q111433290")} />

        <h2 id="related" className={headingClass}>
          Related
        </h2>
        <SeoGuideRelated
          className="mb-8"
          links={[
            { href: "/tools/random-movie-generator", label: "Random movie generator" },
            { href: "/tools/random-disney-movie-generator", label: "Random Disney movie generator" },
            { href: "/guides/does-netflix-have-a-watch-party", label: "How to do a Netflix watch party" },
            { href: "/tools/random-anime-generator", label: "Random anime generator" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
