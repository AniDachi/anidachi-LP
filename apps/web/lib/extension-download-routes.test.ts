import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { GET as download } from "../app/api/extension/download/route";
import { GET as latest } from "../app/api/extension/latest/route";
import { CHROME_WEB_STORE_URL } from "./install-cta";

test("legacy links point only to AniDachi in the Chrome Web Store", () => {
  const store = new URL(CHROME_WEB_STORE_URL);
  assert.equal(store.origin, "https://chromewebstore.google.com");
  assert.equal(store.pathname, "/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn");
  const handle: (request: NextRequest) => Response = download;
  for (const method of ["GET", "HEAD"]) {
    const response = handle(new NextRequest(
      "https://www.anidachi.app/api/extension/download?url=https://other.example&iid=legacy",
      { method },
    ));
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), CHROME_WEB_STORE_URL);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.body, null);
  }
});

test("legacy metadata advertises only the Store and no downloadable release", async () => {
  const response = latest();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { available: false, storeUrl: CHROME_WEB_STORE_URL });
});
