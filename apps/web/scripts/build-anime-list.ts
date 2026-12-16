/**
 * Refreshes episode counts, airing state and posters of the random anime list (ANI-114) from TMDB.
 * Our own titles, genres and descriptions in lib/anime-picker/series.json stay as they are.
 * Run from apps/web at least every five months, with TMDB_API_TOKEN in .env.local:
 * pnpm exec tsx --env-file=.env.local scripts/build-anime-list.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import type { Series } from "../lib/anime-picker";

type Season = { season_number: number; episode_count: number };
type Show = {
  name: string;
  first_air_date: string;
  in_production: boolean;
  status: string;
  poster_path: string | null;
  seasons: Season[];
  last_episode_to_air: { season_number: number; episode_number: number } | null;
};

const LIST = "lib/anime-picker/series.json";
const POSTERS = "lib/anime-picker/posters.json";

/** Finished shows where TMDB's "last episode" is wrong. Terra Formars aired two seasons of 13. */
const EPISODES: Record<string, number> = { t61398: 26 };

/** Episodes already shown. TMDB's own total also counts announced ones. */
function aired(show: Show): number {
  const last = show.last_episode_to_air;
  if (!last) return 0;
  const before = show.seasons.filter((s) => s.season_number > 0 && s.season_number < last.season_number);
  const season = show.seasons.find((s) => s.season_number === last.season_number);
  const done = before.reduce((sum, s) => sum + s.episode_count, 0);
  // Some shows number episodes across seasons, so an episode number can exceed its season.
  return last.episode_number > (season?.episode_count ?? 0) ? Math.max(last.episode_number, done) : done + last.episode_number;
}

async function main() {
  const token = process.env.TMDB_API_TOKEN;
  if (!token) throw new Error("Set TMDB_API_TOKEN in apps/web/.env.local first.");
  const list = JSON.parse(readFileSync(LIST, "utf8")) as Series[];
  const review: string[] = [];
  const paths: Record<string, string> = {};
  for (const series of list) {
    const response = await fetch(`https://api.themoviedb.org/3/tv/${series.id.slice(1)}?language=en-US`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error(`TMDB answered ${response.status} for ${series.title}; nothing was saved.`);
    const show = (await response.json()) as Show;
    const episodes = EPISODES[series.id] ?? aired(show);
    if (!episodes) review.push(`no aired episodes: ${series.title}`);
    else series.episodes = episodes;
    series.ongoing = show.status === "Returning Series" || show.in_production;
    const year = Number(show.first_air_date.slice(0, 4));
    if (series.year && series.year !== year) review.push(`year changed: ${series.title} ${series.year} to ${year}`);
    series.year = year;
    if (show.poster_path) paths[series.id] = show.poster_path;
    else review.push(`no poster: ${series.title}`);
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  if (Object.keys(paths).length < list.length * 0.9) throw new Error("Too few posters found; nothing was saved.");
  writeFileSync(LIST, `[\n${list.map((series) => JSON.stringify(series)).join(",\n")}\n]\n`);
  const lines = Object.entries(paths).map(([id, path]) => `${JSON.stringify(id)}: ${JSON.stringify(path)}`);
  writeFileSync(POSTERS, `{\n"updated": "${new Date().toISOString().slice(0, 10)}",\n"paths": {\n${lines.join(",\n")}\n}\n}\n`);
  console.log(`${list.length} series updated, ${lines.length} posters saved.`);
  if (review.length) console.log(review.join("\n"));
}
void main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
