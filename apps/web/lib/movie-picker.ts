/**
 * Logic for the random movie tools (ANI-112): filters, the random pick and the share link.
 * Movie facts come from Wikidata (CC0); the descriptions are ours. The data says nothing about
 * where a movie streams, so no page may claim that it does.
 */
export type MovieRating = "G" | "PG" | "PG-13" | "R" | "NC-17";

export type Movie = {
  id: string;
  title: string;
  year: number;
  minutes: number;
  rating: MovieRating | null;
  /** Genre, or the film type on the Disney list. */
  genre: string;
  description: string;
  decade?: string;
  /** Set on the main list for movies that are also on the Disney list. */
  disney?: true;
};

export type MovieLength = "short" | "medium" | "long";

export type MovieFilters = {
  genre?: string;
  decade?: string;
  length?: MovieLength;
  /** Highest rating allowed. */
  maxRating?: "G" | "PG" | "PG-13";
};

const RATING_ORDER: Record<MovieRating, number> = { G: 1, PG: 2, "PG-13": 3, R: 4, "NC-17": 5 };

/** A shared link carries at most this many vetoes, so it stays short enough to paste in a chat. */
export const MAX_SHARED_VETOES = 20;

export function matchesLength(minutes: number, length: MovieLength): boolean {
  if (length === "short") return minutes < 90;
  if (length === "medium") return minutes >= 90 && minutes <= 120;
  return minutes > 120;
}

/** Movies that pass every filter and were not vetoed. Unrated movies never pass a rating filter. */
export function filterMovies(
  movies: readonly Movie[],
  filters: MovieFilters,
  vetoed: readonly string[] = [],
): Movie[] {
  const out = new Set(vetoed);
  return movies.filter((movie) => {
    if (out.has(movie.id)) return false;
    if (filters.genre && movie.genre !== filters.genre) return false;
    if (filters.decade && movie.decade !== filters.decade) return false;
    if (filters.length && !matchesLength(movie.minutes, filters.length)) return false;
    if (filters.maxRating) {
      if (!movie.rating) return false;
      if (RATING_ORDER[movie.rating] > RATING_ORDER[filters.maxRating]) return false;
    }
    return true;
  });
}

/** A random movie from the pool, never the current one unless it is the only match. */
export function pickMovie<T extends { id: string }>(
  pool: readonly T[],
  currentId?: string,
  random: () => number = Math.random,
): T | null {
  const options = pool.length > 1 ? pool.filter((movie) => movie.id !== currentId) : pool;
  return options[Math.floor(random() * options.length)] ?? null;
}

const DISNEY_WEIGHT = 0.35;

/**
 * Random pick for the main list. Two thirds of it is horror or Disney, so a plain random pick
 * feels repetitive: big genres are damped (square root of their size) and so is Disney.
 * Every movie can still come up.
 */
export function pickBalancedMovie(
  pool: readonly Movie[],
  currentId?: string,
  random: () => number = Math.random,
): Movie | null {
  const options = pool.length > 1 ? pool.filter((movie) => movie.id !== currentId) : pool;
  const genreSize = new Map<string, number>();
  for (const movie of options) genreSize.set(movie.genre, (genreSize.get(movie.genre) ?? 0) + 1);
  const weights = options.map(
    (movie) => (movie.disney ? DISNEY_WEIGHT : 1) / Math.sqrt(genreSize.get(movie.genre) ?? 1),
  );
  let left = random() * weights.reduce((sum, weight) => sum + weight, 0);
  for (const [index, weight] of weights.entries()) {
    left -= weight;
    if (left < 0) return options[index];
  }
  return options.at(-1) ?? null;
}

/**
 * The share state lives in the URL hash, so shared picks never become extra URLs for Google.
 * `kept` is the answer: a friend agreed to the movie and sent it back.
 * The newest vetoes win when there are more than MAX_SHARED_VETOES.
 */
export function buildShareHash(pickId: string, vetoed: readonly string[], kept = false): string {
  const vetoes = vetoed.filter((id) => id !== pickId).slice(-MAX_SHARED_VETOES);
  return `#pick=${pickId}${vetoes.length > 0 ? `&veto=${vetoes.join(",")}` : ""}${kept ? "&kept=1" : ""}`;
}

/** Reads a shared hash. Only ids from this page's own list count; anything else is ignored. */
export function parseShareHash<T extends { id: string }>(
  hash: string,
  movies: readonly T[],
): { pick: T; vetoed: string[]; kept: boolean } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const byId = new Map(movies.map((movie) => [movie.id, movie]));
  const pick = byId.get(params.get("pick") ?? "");
  if (!pick) return null;
  const ids = (params.get("veto") ?? "").split(",");
  const vetoed = [...new Set(ids)].filter((id) => id !== pick.id && byId.has(id));
  return { pick, vetoed: vetoed.slice(0, MAX_SHARED_VETOES), kept: params.get("kept") === "1" };
}

/** Movies grouped for the full list on the page, A to Z inside each group. */
export function groupMovies(
  movies: readonly Movie[],
  key: (movie: Movie) => string,
): { name: string; movies: Movie[] }[] {
  const groups = new Map<string, Movie[]>();
  for (const movie of movies) {
    const name = key(movie);
    groups.set(name, [...(groups.get(name) ?? []), movie]);
  }
  return [...groups]
    .map(([name, list]) => ({ name, movies: list.sort((a, b) => a.title.localeCompare(b.title, "en")) }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}
