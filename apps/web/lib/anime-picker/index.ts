/**
 * Logic for the random anime generator (ANI-114). The share link and the random pick are shared
 * with the movie tools in lib/movie-picker.ts. The list says nothing about where a show streams,
 * so the page may not claim that it does.
 */
export type Series = {
  /** "t" and the TMDB series id. */
  id: string;
  title: string;
  /** Year the first episode aired. */
  year: number;
  /** Episodes aired so far, all seasons, as counted by TMDB. */
  episodes: number;
  /** More episodes are airing or announced. */
  ongoing: boolean;
  /** The first genre is the main one. */
  genres: string[];
  description: string;
  /** Slug of our /watch/<slug>-with-friends page, when there is one. */
  guide?: string;
};

export type SeriesLength = "one-season" | "short" | "medium" | "long";

export type SeriesFilters = { genre?: string; decade?: string; length?: SeriesLength };

export const DECADES = ["2020s", "2010s", "2000s", "1990s", "Before 1990"];

export function decadeOf(year: number): string {
  return year < 1990 ? "Before 1990" : `${Math.floor(year / 10) * 10}s`;
}

export function matchesEpisodes(episodes: number, length: SeriesLength): boolean {
  if (length === "one-season") return episodes <= 13;
  if (length === "short") return episodes > 13 && episodes <= 26;
  if (length === "medium") return episodes > 26 && episodes <= 100;
  return episodes > 100;
}

export function filterSeries(list: readonly Series[], filters: SeriesFilters, vetoed: readonly string[] = []): Series[] {
  const out = new Set(vetoed);
  return list.filter(
    (series) =>
      !out.has(series.id) &&
      (!filters.genre || series.genres.includes(filters.genre)) &&
      (!filters.decade || decadeOf(series.year) === filters.decade) &&
      (!filters.length || matchesEpisodes(series.episodes, filters.length)),
  );
}

/** Links shared before December 2026 look like #one-piece. */
export function seriesFromOldHash(hash: string, list: readonly Series[]): Series | null {
  const slug = hash.replace(/^#/, "");
  return (slug && list.find((series) => series.guide === slug)) || null;
}

/** "28 episodes", or "28+ episodes" while the show goes on. */
export function episodeText(series: Pick<Series, "episodes" | "ongoing">): string {
  return `${series.episodes.toLocaleString("en-US")}${series.ongoing ? "+" : ""} episodes`;
}
