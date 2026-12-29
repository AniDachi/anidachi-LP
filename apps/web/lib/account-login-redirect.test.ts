import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { REFRESH_TOKEN_COOKIE } from "./anidachi-auth/cookies";

const originalEnv = { ...process.env };
afterEach(() => { process.env = { ...originalEnv }; });

const go = async (path: string, init: { method?: string; cookie?: string } = {}) => {
  process.env.ANIDACHI_MAINTENANCE_MODE = "open";
  const response = await middleware(new NextRequest(`https://www.anidachi.app${path}`, {
    method: init.method ?? "GET", headers: init.cookie ? { cookie: init.cookie } : {},
  }));
  const location = response.headers.get("location");
  return location ? new URL(location) : null;
};

test("a signed-out person returns to the account page they opened", async () => {
  for (const path of ["/account/billing", "/account/billing?utm_source=anidachi_email&utm_campaign=payment_failed", "/account/friends"]) {
    const login = await go(path);
    assert.ok(login);
    assert.equal(login.pathname, "/login");
    assert.equal(login.searchParams.get("next"), path);
  }
});

test("other requests keep their usual path", async () => {
  assert.equal(await go("/account/billing", { method: "POST" }), null);
  assert.equal(await go("/account"), null);
  assert.equal(await go("/accounting"), null);
  assert.equal((await go("/account/billing", { cookie: `${REFRESH_TOKEN_COOKIE}=refresh` }))?.pathname, "/api/auth/refresh");
  assert.equal((await go("/account/billing?lang=de"))?.pathname, "/account/billing");
});
