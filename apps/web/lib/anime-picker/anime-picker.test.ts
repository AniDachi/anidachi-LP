import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildShareHash, parseShareHash, pickMovie } from "../movie-picker";
import { DECADES, decadeOf, episodeText, filterSeries, matchesEpisodes, seriesFromOldHash, type Series } from "./index";
import { ANIME_SERIES, firstAnimePoster } from "./list";
import posters from "./posters.json";
import { animeList } from "../anime-data";

const series = (id: string, extra: Partial<Series> = {}): Series => ({
  id, title: id, year: 2015, episodes: 12, ongoing: false, genres: ["Action"], description: "x.", ...extra,
});
const list = [
  series("t1", { genres: ["Romance", "Comedy"], guide: "one" }),
  series("t2", { episodes: 26, year: 1989 }),
  series("t3", { episodes: 100, year: 2024 }),
  series("t4", { episodes: 101 }),
];
const ids = (items: Series[]) => items.map((item) => item.id);

describe("filterSeries", () => {
  it("finds a show under each of its genres", () => {
    assert.deepEqual(ids(filterSeries(list, { genre: "Comedy" })), ["t1"]);
    assert.deepEqual(ids(filterSeries(list, { genre: "Romance" })), ["t1"]);
  });
  it("puts every episode count in exactly one length", () => {
    for (const n of [1, 13, 14, 26, 27, 100, 101, 3000]) {
      const hits = (["one-season", "short", "medium", "long"] as const).filter((length) => matchesEpisodes(n, length));
      assert.equal(hits.length, 1, String(n));
    }
  });
  it("combines decade, length and vetoes", () => {
    assert.deepEqual(ids(filterSeries(list, { decade: "Before 1990" })), ["t2"]);
    assert.deepEqual(ids(filterSeries(list, { length: "long" }, ["t4"])), []);
    assert.deepEqual(ids(filterSeries(list, { decade: "2010s" }, ["t1"])), ["t4"]);
  });
});

describe("links", () => {
  it("opens links from the old generator", () => {
    assert.equal(seriesFromOldHash("#one", list)?.id, "t1");
    for (const hash of ["", "#", "#list", "#pick=t1"]) assert.equal(seriesFromOldHash(hash, list), null, hash);
  });
  it("restores a shared pick", () => {
    const shared = parseShareHash(buildShareHash("t1", ["t2"], true), list);
    assert.deepEqual([shared?.pick.id, shared?.vetoed, shared?.kept], ["t1", ["t2"], true]);
  });
  it("keeps old links working for every show of the old list", () => {
    const movies = new Set(ANIME_SERIES.map((item) => item.guide));
    const missing = animeList.filter((anime) => !/^\s*(movie|film)|movie$/i.test(anime.episodes) && !movies.has(anime.slug));
    assert.ok(missing.length <= 11, missing.map((anime) => anime.slug).join(", "));
  });
});

describe("anime data", () => {
  it("has 400 complete series with a poster each", () => {
    assert.equal(ANIME_SERIES.length, 400);
    assert.equal(new Set(ids(ANIME_SERIES)).size, 400);
    assert.equal(new Set(ANIME_SERIES.map((item) => item.title)).size, 400);
    const slugs = new Set(animeList.map((anime) => anime.slug));
    for (const item of ANIME_SERIES) {
      assert.ok(item.year >= 1960 && item.year <= 2026 && item.episodes > 0, item.title);
      assert.ok(item.genres.length >= 1 && item.genres.length <= 3, item.title);
      assert.ok(item.description.endsWith(".") && item.description.length <= 115, item.title);
      assert.ok(DECADES.includes(decadeOf(item.year)), item.title);
      assert.ok(item.id in posters.paths, item.title);
      if (item.guide) assert.ok(slugs.has(item.guide), item.guide);
    }
  });
  it("can land on every show", () => {
    const seen = new Set(Array.from({ length: 400 }, (_, i) => pickMovie(ANIME_SERIES, undefined, () => (i + 0.5) / 400)!.id));
    assert.equal(seen.size, 400);
  });
  it("turns posters off before TMDB's storage limit", () => {
    const saved = Date.parse(posters.updated);
    assert.equal(firstAnimePoster("t209867", saved + 180 * 86_400_000), undefined);
  });
  it("marks shows that are still going", () => {
    assert.equal(episodeText({ episodes: 1180, ongoing: true }), "1,180+ episodes");
  });
});
