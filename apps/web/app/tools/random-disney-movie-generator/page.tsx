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
import { DISNEY_MOVIES, movieById } from "@/lib/movies";
import { firstPoster } from "@/lib/movies/posters";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

const url = "/tools/random-disney-movie-generator";
const headingClass = "mt-12 mb-3 scroll-mt-24 text-2xl font-bold tracking-[-0.02em] text-ani-text";
const textClass = "mb-4 leading-relaxed text-ani-muted";
const linkClass = "text-brand-orange hover:underline";

const total = DISNEY_MOVIES.length;
const countOf = (genre: string) => filterMovies(DISNEY_MOVIES, { genre }).length;
const genres = ["Disney animation", "Pixar", "Marvel Studios", "Star Wars", "Live action"];
const decades = [...new Set(DISNEY_MOVIES.flatMap((movie) => movie.decade ?? []))].sort().reverse();
const ratedG = DISNEY_MOVIES.filter((movie) => movie.rating === "G").length;
const unratedCount = DISNEY_MOVIES.filter((movie) => !movie.rating).length;

const pageTitle = "Random Disney Movie Generator: Disney, Pixar, Marvel";
const description = `Random Disney movie generator with ${total} films from Disney, Pixar, Marvel and Star Wars. Works like a Disney movie wheel: filter by decade or rating and roll.`;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  alternates: languageAlternates({ en: "/tools/random-disney-movie-generator" }, "en"),
  openGraph: {
    title: pageTitle,
    description: "Roll a Disney movie, send it to your friends, and let them keep it or veto it.",
    url,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
};

const faq = [
  {
    question: "Which Disney movie should I watch?",
    answer:
      "Pick a collection or a decade, then roll. If your group can't agree, give each person one veto and take the first movie that survives.",
  },
  {
    question: "Can I roll only Pixar or only Marvel movies?",
    answer: `Yes. Set the collection to Pixar (${countOf("Pixar")} movies), Marvel Studios (${countOf("Marvel Studios")}) or Star Wars (${countOf("Star Wars")}).`,
  },
  {
    question: "Are all of these movies on Disney+?",
    answer:
      "We don't track streaming catalogs, so we can't promise it. Catalogs also differ by country. Search the title on Disney+ before you invite people.",
  },
  {
    question: "Can I pick a movie for young kids?",
    answer: `Set the age rating to "G only" to roll from ${ratedG} movies. ${unratedCount} movies have no US rating in our list, and they stay hidden while a rating filter is on.`,
  },
];

const headings: TocHeading[] = [
  { id: "wheel", label: "A Disney movie wheel, already filled in", level: 2 },
  { id: "marathon", label: "Roll by decade for a marathon", level: 2 },
  { id: "watch", label: "Watch it together on Disney+", level: 2 },
  { id: "list", label: "Every Disney movie in the list", level: 2 },
  { id: "related", label: "Related", level: 2 },
];

export default function RandomDisneyMovieGeneratorPage() {
  return (
    <>
      <ToolWebAppJsonLd name="Random Disney movie generator" description={description} url={url} />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Tools", url: "/tools" },
          { name: "Random Disney movie generator", url },
        ]}
        title="Random Disney movie generator"
        description={description}
        url={url}
        datePublished="2026-12-15"
        dateModified="2026-12-15"
        faq={faq}
        headings={headings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        hero={
          <MoviePicker
            heading={["Random Disney movie", "generator"]}
            pagePath={url}
            list="disney"
            first={movieById(DISNEY_MOVIES, "q170035")}
            firstPoster={firstPoster("q170035")}
            total={total}
            genreLabel="Collection"
            genres={genres}
            decades={decades}
            showRating
            service="disney-plus"
          />
        }
      >
        <SeoGuideAnswer id="answer">
          <p>
            This random Disney movie generator picks from <strong>{total} movies</strong> by Disney,
            Pixar, Marvel Studios and Lucasfilm. Choose a collection, decade or age rating, roll the
            dice, then let your friends keep the pick or veto it.
          </p>
        </SeoGuideAnswer>

        <h2 id="wheel" className={headingClass}>
          A Disney movie wheel, already filled in
        </h2>
        <p className={textClass}>
          With many wheels you type in every title before the first spin. These dice already come
          with {countOf("Disney animation")} animated Disney movies, {countOf("Live action")} live
          action ones, {countOf("Pixar")} from Pixar, {countOf("Marvel Studios")} from Marvel Studios
          and {countOf("Star Wars")} from Star Wars.
        </p>

        <h2 id="marathon" className={headingClass}>
          Roll by decade for a marathon
        </h2>
        <p className={textClass}>
          Choose a decade and roll three times for a themed night. The 1990s give you movies like
          Aladdin, The Lion King and Mulan. Some titles exist twice, as an animated movie and a live
          action remake, so check the year under the title. For more than Disney, use the{" "}
          <Link href="/tools/random-movie-generator" className={linkClass}>
            random movie generator
          </Link>
          .
        </p>

        <h2 id="watch" className={headingClass}>
          Watch it together on Disney+
        </h2>
        <p className={textClass}>
          Family in another city? Start a{" "}
          <Link href="/disney-plus-watch-party" className={linkClass}>
            Disney Plus watch party
          </Link>{" "}
          with AniDachi in desktop Chrome. Each home plays the movie with its own Disney+ access, and
          pause, play and seek stay in sync. {PRICING_FREE20_SUMMARY} A full movie runs longer than
          that, so check the plan before the night.
        </p>

        <h2 id="list" className={headingClass}>
          Every Disney movie in the list
        </h2>
        <p className={textClass}>
          All {total} movies by collection, last updated December 2026. AniDachi is not affiliated with
          Disney.
        </p>
        <MovieList movies={DISNEY_MOVIES} />
        <TmdbCredit poster={firstPoster("q170035")} />

        <h2 id="related" className={headingClass}>
          Related
        </h2>
        <SeoGuideRelated
          className="mb-8"
          links={[
            { href: "/tools/random-movie-generator", label: "Random movie generator" },
            { href: "/tools/random-netflix-movie-generator", label: "Random Netflix movie generator" },
            { href: "/virtual-movie-night", label: "Virtual movie night" },
            { href: "/hulu-watch-party", label: "Hulu watch party" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
