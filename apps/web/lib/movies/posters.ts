import posters from "./posters.json";

/** TMDB allows stored API data for at most six months, so posters switch off before that. */
const MAX_AGE_DAYS = 175;

/**
 * Poster path for the pick in the page HTML, or undefined while posters are off. Server only.
 * Posters show once scripts/update-movie-posters.ts has filled posters.json; MOVIE_POSTERS=off
 * at build time hides them all. TMDB requires a written agreement for commercial use.
 */
export function firstPoster(id: string, now?: number): string | undefined {
  return activePoster(posters, id, now);
}

/** The same rules for any saved TMDB poster list. */
export function activePoster(saved: { updated: string; paths: object }, id: string, now = Date.now()): string | undefined {
  if (process.env.MOVIE_POSTERS === "off" || !saved.updated) return undefined;
  if (now - Date.parse(saved.updated) > MAX_AGE_DAYS * 86_400_000) return undefined;
  return (saved.paths as Record<string, string>)[id];
}
