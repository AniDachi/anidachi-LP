/**
 * Looks up the TMDB poster of every movie in lib/movies and writes lib/movies/posters.json.
 * Run from apps/web at least every five months, with TMDB_API_TOKEN (the API Read Access Token)
 * in .env.local: pnpm exec tsx --env-file=.env.local scripts/update-movie-posters.ts
 */
import { readFileSync, writeFileSync } from "node:fs";

type Listed = { id: string; title: string; year: number };
const read = (name: string) => JSON.parse(readFileSync(`lib/movies/${name}.json`, "utf8"));
const plain = (title: string) => title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");

async function main() {
  const token = process.env.TMDB_API_TOKEN;
  if (!token) throw new Error("Set TMDB_API_TOKEN in apps/web/.env.local first.");
  const tmdbIds: Record<string, number> = read("tmdb-ids");
  const movies = new Map<string, Listed>(["main", "netflix", "disney"].flatMap((name) => read(name) as Listed[]).map((m) => [m.id, m]));
  const paths: [string, string][] = [];
  const review: string[] = [];
  for (const movie of movies.values()) {
    const response = await fetch(`https://api.themoviedb.org/3/movie/${tmdbIds[movie.id]}?language=en-US`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 401) throw new Error("TMDB rejected the token.");
    const found = response.ok ? ((await response.json()) as { title: string; release_date: string; poster_path: string | null }) : null;
    if (!found?.poster_path) review.push(`no poster: ${movie.title} (HTTP ${response.status})`);
    else {
      paths.push([movie.id, found.poster_path]);
      if (plain(found.title) !== plain(movie.title) || Math.abs(Number(found.release_date.slice(0, 4)) - movie.year) > 1) {
        review.push(`check: ${movie.title} (${movie.year}) is ${found.title} (${found.release_date}) on TMDB`);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  if (paths.length < movies.size * 0.9) throw new Error(`Only ${paths.length} of ${movies.size} posters found; posters.json is unchanged.`);
  paths.sort(([a], [b]) => a.localeCompare(b));
  const lines = paths.map(([id, path]) => `${JSON.stringify(id)}: ${JSON.stringify(path)}`).join(",\n");
  writeFileSync("lib/movies/posters.json", `{\n"updated": "${new Date().toISOString().slice(0, 10)}",\n"paths": {\n${lines}\n}\n}\n`);
  console.log(`${paths.length} of ${movies.size} posters saved.`);
  if (review.length) console.log(review.join("\n"));
}
void main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
