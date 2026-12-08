import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  entryPathFor,
  isNonMarketingPath,
  nextFirstTouchCookie,
  redactAttributionPath,
} from "./seo-landing-path";

const touch = (path: string, referrerHost = "", utm = "") => ({ path, referrerHost, utm });

describe("first-touch cookie", () => {
  it("keeps a marketing page for good", () => {
    const first = nextFirstTouchCookie(null, touch("/netflix-watch-party", "www.google.com"));
    assert.deepEqual(first, { p: "/netflix-watch-party", r: "www.google.com", u: "" });
    assert.equal(nextFirstTouchCookie(JSON.stringify(first), touch("/guides/x")), null);
    assert.equal(nextFirstTouchCookie(JSON.stringify(first), touch("/extension/connect")), null);
  });

  it("treats cookies written before entry pages existed as marketing touches", () => {
    const old = JSON.stringify({ p: "/", r: "www.google.com", u: "" });
    assert.equal(nextFirstTouchCookie(old, touch("/pricing")), null);
  });

  it("records an extension or invite entry page when no touch exists", () => {
    assert.deepEqual(nextFirstTouchCookie(null, touch("/extension/connect")), {
      p: "/extension/connect",
      r: "",
      u: "",
      e: 1,
    });
    assert.deepEqual(nextFirstTouchCookie(null, touch("/friend/invite/secret-token", "discord.com")), {
      p: "/friend/invite",
      r: "discord.com",
      u: "",
      e: 1,
    });
    assert.deepEqual(nextFirstTouchCookie(null, touch("/room/room-id", "", "utm_source=x")), {
      p: "/room",
      r: "",
      u: "utm_source=x",
      e: 1,
    });
  });

  it("keeps a redacted room entry as an entry page", () => {
    const entry = nextFirstTouchCookie(null, { ...touch("/room"), entry: true });
    assert.deepEqual(entry, { p: "/room", r: "", u: "", e: 1 });
    assert.equal(nextFirstTouchCookie(JSON.stringify(entry), touch("/"))?.p, "/");
  });

  it("keeps the first entry page over a later one", () => {
    const entry = JSON.stringify(nextFirstTouchCookie(null, touch("/room/a", "discord.com")));
    assert.equal(nextFirstTouchCookie(entry, touch("/login")), null);
  });

  it("lets a later marketing page replace an entry page, keeping its referrer", () => {
    const entry = JSON.stringify(nextFirstTouchCookie(null, touch("/login", "chromewebstore.google.com")));
    assert.deepEqual(nextFirstTouchCookie(entry, touch("/watch-party-app")), {
      p: "/watch-party-app",
      r: "chromewebstore.google.com",
      u: "",
    });
  });

  it("ignores internal tools, API routes and the post-checkout page", () => {
    assert.equal(nextFirstTouchCookie(null, touch("/blou/dashboard")), null);
    assert.equal(nextFirstTouchCookie(null, touch("/kreatli-email-crm")), null);
    assert.equal(nextFirstTouchCookie(null, touch("/api/auth/me")), null);
    assert.equal(nextFirstTouchCookie(null, touch("/success")), null);
  });

  it("reports where a /login redirect was headed, without tokens", () => {
    const ext = `?next=${encodeURIComponent("/extension/connect?handoff=abc")}`;
    assert.equal(entryPathFor("/login", ext), "/extension/connect");
    const invite = `?next=${encodeURIComponent("/friend/invite/secret-token")}`;
    assert.equal(entryPathFor("/login", invite), "/friend/invite");
    assert.equal(entryPathFor("/login", `?next=${encodeURIComponent("/room/room-id")}`), "/room");
    assert.equal(entryPathFor("/login", `?next=${encodeURIComponent("/account")}`), "/login");
    assert.equal(entryPathFor("/login", ""), "/login");
    assert.equal(entryPathFor("/room/room-id", ""), "/room/room-id");
  });

  it("overwrites an unreadable cookie", () => {
    assert.deepEqual(nextFirstTouchCookie("not json", touch("/")), { p: "/", r: "", u: "" });
  });
});

describe("seo landing path", () => {
  it("never records invite or room pages as a first landing", () => {
    assert.equal(isNonMarketingPath("/friend/invite/0IfBUcVRrHa3gIZroEyX1z4BKoWZ6YsUP26xum6qHu4"), true);
    assert.equal(isNonMarketingPath("/room/abc123"), true);
    assert.equal(isNonMarketingPath("/watch-crunchyroll-together"), false);
    assert.equal(isNonMarketingPath("/"), false);
  });

  it("drops invite tokens and room ids from fallback paths", () => {
    assert.equal(redactAttributionPath("/friend/invite/secret-token"), "/friend/invite");
    assert.equal(redactAttributionPath("/room/room-id"), "/room");
    assert.equal(redactAttributionPath("/guides/how-to-watch-crunchyroll-with-friends"), "/guides/how-to-watch-crunchyroll-with-friends");
  });
});
