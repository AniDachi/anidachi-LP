import { activePoster } from "@/lib/movies/posters";
import type { Series } from "./index";
import posters from "./posters.json";
import series from "./series.json";

/** Server-side list. The picker loads its own copy in the browser, so import this in pages only. */
export const ANIME_SERIES = series as Series[];

export function seriesById(id: string): Series {
  const found = ANIME_SERIES.find((item) => item.id === id);
  if (!found) throw new Error(`Unknown series id ${id}`);
  return found;
}

export function firstAnimePoster(id: string, now?: number): string | undefined {
  return activePoster(posters, id, now);
}
