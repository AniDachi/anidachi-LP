import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_SHARED_VETOES,
  buildShareHash,
  filterMovies,
  parseShareHash,
  pickBalancedMovie,
  pickMovie,
  type Movie,
} from "./movie-picker";
import { DISNEY_MOVIES, MAIN_MOVIES, NETFLIX_MOVIES } from "./movies";

const movie = (id: string, extra: Partial<Movie> = {}): Movie => ({
  id, title: id, year: 2000, minutes: 100, rating: "PG", genre: "Comedy", description: "x", ...extra,
});
const list = [
  movie("q1", { rating: "G", minutes: 89 }),
  movie("q2", { rating: "R", minutes: 121, genre: "Horror" }),
  movie("q3", { rating: null, minutes: 90 }),
  movie("q4", { minutes: 120, decade: "1990s" }),
];
const ids = (movies: Movie[]) => movies.map((m) => m.id);

describe("filterMovies", () => {
  it("puts 90 and 120 minutes in the middle length", () => {
    assert.deepEqual(ids(filterMovies(list, { length: "short" })), ["q1"]);
    assert.deepEqual(ids(filterMovies(list, { length: "medium" })), ["q3", "q4"]);
    assert.deepEqual(ids(filterMovies(list, { length: "long" })), ["q2"]);
  });
  it("hides unrated and higher-rated movies under a rating filter", () => {
    assert.deepEqual(ids(filterMovies(list, { maxRating: "PG-13" })), ["q1", "q4"]);
    assert.deepEqual(ids(filterMovies(list, { maxRating: "G" })), ["q1"]);
  });
  it("combines genre, decade and vetoes", () => {
    assert.deepEqual(ids(filterMovies(list, { genre: "Comedy" }, ["q1"])), ["q3", "q4"]);
    assert.deepEqual(ids(filterMovies(list, { decade: "1990s" })), ["q4"]);
  });
});

describe("pickMovie", () => {
  it("does not repeat the current movie unless it is the only match", () => {
    for (const r of [0, 0.5, 0.999]) assert.notEqual(pickMovie(list, "q1", () => r)?.id, "q1");
    assert.equal(pickMovie([list[0]], "q1")?.id, "q1");
    assert.equal(pickMovie([], "q1"), null);
  });
});

describe("pickBalancedMovie", () => {
  const shares = (movies: Movie[]) => {
    const picks = Array.from({ length: 20000 }, (_, i) => pickBalancedMovie(movies, undefined, () => (i + 0.5) / 20000)!);
    return (test: (m: Movie) => boolean) => picks.filter(test).length / picks.length;
  };
  it("keeps horror and Disney from taking over the main list", () => {
    const share = shares(MAIN_MOVIES);
    assert.ok(share((m) => m.disney === true) < 0.25);
    assert.ok(share((m) => m.genre === "Horror") < 0.25);
  });
  it("can still reach every movie", () => {
    const seen = new Set(Array.from({ length: 50000 }, (_, i) => pickBalancedMovie(MAIN_MOVIES, undefined, () => i / 50000)!.id));
    assert.equal(seen.size, MAIN_MOVIES.length);
  });
  it("skips the current movie and handles small pools", () => {
    for (const r of [0, 0.5, 0.999]) assert.notEqual(pickBalancedMovie(list, "q1", () => r)?.id, "q1");
    assert.equal(pickBalancedMovie([list[0]], "q1")?.id, "q1");
    assert.equal(pickBalancedMovie([], "q1"), null);
  });
});

describe("share link", () => {
  it("tells a kept pick from a new suggestion", () => {
    assert.equal(parseShareHash(buildShareHash("q1", []), list)?.kept, false);
    assert.equal(parseShareHash(buildShareHash("q1", ["q2"], true), list)?.kept, true);
    assert.equal(parseShareHash("#pick=q1&kept=yes", list)?.kept, false);
  });
  it("restores the pick and the vetoes", () => {
    const shared = parseShareHash(buildShareHash("q1", ["q2", "q3"]), list);
    assert.equal(shared?.pick.id, "q1");
    assert.deepEqual(shared?.vetoed, ["q2", "q3"]);
  });
  it("ignores unknown, repeated and self vetoes", () => {
    const shared = parseShareHash("#pick=q1&veto=q2,q2,q1,nope,<script>", list);
    assert.deepEqual(shared?.vetoed, ["q2"]);
  });
  it("rejects a link without a known movie", () => {
    for (const hash of ["", "#", "#answer", "#pick=", "#pick=q99&veto=q1", "#pick=%E0%A4%A"]) {
      assert.equal(parseShareHash(hash, list), null, hash);
    }
  });
  it("caps the vetoes and keeps the newest", () => {
    const many = Array.from({ length: 30 }, (_, i) => `q${100 + i}`);
    const vetoes = new URLSearchParams(buildShareHash("q1", many).slice(1)).get("veto")!.split(",");
    assert.equal(vetoes.length, MAX_SHARED_VETOES);
    assert.equal(vetoes.at(-1), "q129");
  });
});

describe("movie data", () => {
  for (const [name, movies] of Object.entries({ MAIN_MOVIES, NETFLIX_MOVIES, DISNEY_MOVIES })) {
    it(`${name} has unique ids and complete rows`, () => {
      assert.equal(new Set(ids(movies)).size, movies.length);
      const titles = movies.map((m) => `${m.title} ${m.year}`);
      assert.equal(new Set(titles).size, titles.length);
      for (const m of movies) {
        assert.ok(m.title && m.genre && m.description.endsWith("."), m.title);
        assert.ok(m.year >= 1920 && m.year <= 2026 && m.minutes >= 40, m.title);
      }
    });
  }
});
