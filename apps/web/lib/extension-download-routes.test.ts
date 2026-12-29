import assert from "node:assert/strict";
import { test } from "node:test";
import { GET as latest } from "../app/api/extension/latest/route";
import { CHROME_WEB_STORE_URL } from "./install-cta";

test("legacy metadata advertises only AniDachi in the Chrome Web Store", async () => {
  const store = new URL(CHROME_WEB_STORE_URL);
  assert.equal(store.origin, "https://chromewebstore.google.com");
  assert.equal(store.pathname, "/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn");

  const response = latest();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { available: false, storeUrl: CHROME_WEB_STORE_URL });
});
