import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { inferPageTemplateFromPath } from "./conversion-events";
import {
  CHROME_WEB_STORE_URL,
  CHROME_WEB_STORE_URL_DE,
  CHROME_WEB_STORE_URL_ES,
  CHROME_WEB_STORE_URL_FR,
  CHROME_WEB_STORE_URL_IT,
  CHROME_WEB_STORE_URL_KO,
  CHROME_WEB_STORE_URL_PT,
  chromeWebStoreUrlFor,
  isChromeWebStoreUrl,
} from "./install-cta";

describe("localized page tracking", () => {
  it("reports localized pages as their own page type", () => {
    assert.equal(inferPageTemplateFromPath("/pt-br"), "pt_br");
    assert.equal(inferPageTemplateFromPath("/pt-br/netflix-watch-party"), "pt_br");
    assert.equal(inferPageTemplateFromPath("/pt-br/planos"), "pt_br");
    assert.equal(inferPageTemplateFromPath("/de/netflix-watchparty"), "de_pilot");
    for (const locale of ["es", "fr", "it", "ko"]) {
      assert.equal(inferPageTemplateFromPath(`/${locale}`), locale);
      assert.equal(inferPageTemplateFromPath(`/${locale}/netflix-watch-party`), locale);
      assert.equal(inferPageTemplateFromPath(`/${locale}xyz`), "default");
    }
    assert.equal(inferPageTemplateFromPath("/netflix-watch-party"), "pillar");
    assert.equal(inferPageTemplateFromPath("/tools/random-movie-generator"), "movie_tool");
    assert.equal(inferPageTemplateFromPath("/tools/random-disney-movie-generator"), "movie_tool");
    assert.equal(inferPageTemplateFromPath("/tools/random-anime-generator"), "anime");
  });

  it("tags the store link with the page's language", () => {
    assert.equal(chromeWebStoreUrlFor("pt-BR"), CHROME_WEB_STORE_URL_PT);
    assert.equal(chromeWebStoreUrlFor("de"), CHROME_WEB_STORE_URL_DE);
    assert.equal(chromeWebStoreUrlFor("en"), CHROME_WEB_STORE_URL);
    assert.match(CHROME_WEB_STORE_URL_PT, /utm_campaign=pt_br/);
    assert.equal(chromeWebStoreUrlFor("es"), CHROME_WEB_STORE_URL_ES);
    assert.equal(chromeWebStoreUrlFor("fr"), CHROME_WEB_STORE_URL_FR);
    assert.match(CHROME_WEB_STORE_URL_ES, /utm_campaign=es$/);
    assert.match(CHROME_WEB_STORE_URL_FR, /utm_campaign=fr$/);
    assert.equal(chromeWebStoreUrlFor("it"), CHROME_WEB_STORE_URL_IT);
    assert.equal(chromeWebStoreUrlFor("ko"), CHROME_WEB_STORE_URL_KO);
    assert.match(CHROME_WEB_STORE_URL_IT, /utm_campaign=it$/);
    assert.match(CHROME_WEB_STORE_URL_KO, /utm_campaign=ko$/);
  });

  it("counts every store link variant as a store click", () => {
    for (const url of [CHROME_WEB_STORE_URL, CHROME_WEB_STORE_URL_DE, CHROME_WEB_STORE_URL_PT, CHROME_WEB_STORE_URL_ES, CHROME_WEB_STORE_URL_FR, CHROME_WEB_STORE_URL_IT, CHROME_WEB_STORE_URL_KO]) {
      assert.ok(isChromeWebStoreUrl(url));
    }
  });
});
