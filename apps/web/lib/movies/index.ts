import type { Movie } from "@/lib/movie-picker";
import disney from "./disney.json";
import main from "./main.json";
import netflix from "./netflix.json";

/** Server-side lists. The picker loads its own list in the browser, so import this in pages only. */
export const MAIN_MOVIES = main as Movie[];
export const NETFLIX_MOVIES = netflix as Movie[];
export const DISNEY_MOVIES = disney as Movie[];

export function movieById(movies: readonly Movie[], id: string): Movie {
  const movie = movies.find((item) => item.id === id);
  if (!movie) throw new Error(`Unknown movie id ${id}`);
  return movie;
}
