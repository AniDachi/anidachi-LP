import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { DISNEY_MOVIES, MAIN_MOVIES, NETFLIX_MOVIES } from "./index";
import posters from "./posters.json";
import { firstPoster } from "./posters";
import tmdbIds from "./tmdb-ids.json";

const before = { env: process.env.MOVIE_POSTERS, updated: posters.updated, paths: posters.paths };
const stub = { updated: "2026-01-01", paths: { q1: "/a.jpg" } };
const day = (n: number) => Date.parse(stub.updated) + n * 86_400_000;

describe("movie posters", () => {
  afterEach(() => {
    Object.assign(posters, { updated: before.updated, paths: before.paths });
    if (before.env === undefined) delete process.env.MOVIE_POSTERS;
    else process.env.MOVIE_POSTERS = before.env;
  });

  it("has a TMDB id for every movie", () => {
    const missing = [...MAIN_MOVIES, ...NETFLIX_MOVIES, ...DISNEY_MOVIES].filter((m) => !(m.id in tmdbIds));
    assert.deepEqual(missing.map((m) => m.title), []);
  });
  it("can be switched off", () => {
    Object.assign(posters, stub);
    process.env.MOVIE_POSTERS = "off";
    assert.equal(firstPoster("q1", day(1)), undefined);
  });
  it("turns off before TMDB's six-month storage limit", () => {
    Object.assign(posters, stub);
    delete process.env.MOVIE_POSTERS;
    assert.equal(firstPoster("q1", day(170)), "/a.jpg");
    assert.equal(firstPoster("q1", day(180)), undefined);
  });
});
