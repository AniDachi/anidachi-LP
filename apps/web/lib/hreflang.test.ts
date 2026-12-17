import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { HREFLANG_PAIRS, hreflangPairFor, languageAlternates, localizedPath } from "./hreflang";
import { discoverStaticSitemapUrlPaths, staticPathsToSitemapEntries } from "./sitemap-discovery";

const APP_DIR = path.join(process.cwd(), "app");

function pageFile(urlPath: string): string {
  return path.join(APP_DIR, ...urlPath.split("/").filter(Boolean), "page.tsx");
}

describe("hreflang pairs", () => {
  it("keeps each version's canonical on itself and English as x-default", () => {
    const pair = { en: "/netflix-watch-party", de: "/de/netflix-watchparty" };
    assert.deepEqual(languageAlternates(pair, "de"), {
      canonical: "/de/netflix-watchparty",
      languages: { en: "/netflix-watch-party", es: "/es/ver-netflix-juntos", de: "/de/netflix-watchparty", "pt-BR": "/pt-br/netflix-watch-party", "x-default": "/netflix-watch-party" },
    });
    assert.equal(languageAlternates(pair, "en").canonical, "/netflix-watch-party");
  });

  it("includes every German public page exactly once in the route registry and sitemap", () => {
    const german = discoverStaticSitemapUrlPaths().filter((p) => p === "/de" || p.startsWith("/de/"));
    assert.deepEqual(HREFLANG_PAIRS.map((pair) => pair.de).sort(), german.sort());
    assert.equal(new Set(HREFLANG_PAIRS.map((pair) => pair.en)).size, german.length);
  });

  it("pairs every Spanish page with its English and German versions in both directions", () => {
    const spanish = discoverStaticSitemapUrlPaths().filter((path) => path === "/es" || path.startsWith("/es/"));
    assert.deepEqual(HREFLANG_PAIRS.map(({ en }) => localizedPath(en, "es")).sort(), spanish.sort());
    for (const { en, de } of HREFLANG_PAIRS) {
      const es = localizedPath(en, "es");
      const metadata = languageAlternates({ en }, "es");
      assert.equal(metadata.canonical, es);
      assert.equal(metadata.languages?.de, de);
      assert.equal(metadata.languages?.es, es);
      assert.equal(localizedPath(es, "en"), en);
      assert.equal(localizedPath(de, "es"), es);
      const [entry] = staticPathsToSitemapEntries("https://example.org", [es], () => null);
      assert.equal(entry.alternates?.languages?.es, "https://example.org" + es);
      assert.equal(entry.alternates?.languages?.en, "https://example.org" + en);
    }
  });

  it("points both pages of every pair at each other in their metadata", () => {
    for (const pair of HREFLANG_PAIRS) {
      for (const lang of ["en", "de"] as const) {
        const source = fs.readFileSync(pageFile(pair[lang]), "utf8");
        assert.ok(source.includes("languageAlternates("), `${pair[lang]} does not use languageAlternates`);
        // English pages can resolve all translated paths through the registry.
        const meta = languageAlternates({ en: pair.en }, lang);
        assert.equal(meta.canonical, pair[lang]);
        assert.equal(meta.languages?.de, pair.de);
        assert.equal(meta.languages?.en, pair.en);
        assert.equal(localizedPath(pair[lang], "de"), pair.de);
        assert.equal(localizedPath(pair[lang], "en"), pair.en);
        const [entry] = staticPathsToSitemapEntries("https://example.org", [pair[lang]], () => null);
        assert.equal(entry.alternates?.languages?.de, "https://example.org" + pair.de);
        const other = pair.en;
        if (lang === "de") assert.ok(source.includes(`"${other}"`), `${pair[lang]} does not name ${other}`);
      }
    }
  });

  it("finds a pair from either language", () => {
    assert.equal(hreflangPairFor("/de/youtube-watchparty")?.en, "/watch-youtube-together");
    assert.equal(hreflangPairFor("/watch-youtube-together")?.de, "/de/youtube-watchparty");
    assert.equal(hreflangPairFor("/unpaired"), undefined);
  });

  it("adds alternates to paired sitemap entries only", () => {
    const [paired, single] = staticPathsToSitemapEntries(
      "https://www.anidachi.app",
      ["/de", "/unpaired"],
      () => null,
    );
    assert.deepEqual(paired.alternates?.languages, {
      en: "https://www.anidachi.app/",
      es: "https://www.anidachi.app/es",
      de: "https://www.anidachi.app/de",
      "pt-BR": "https://www.anidachi.app/pt-br",
      "x-default": "https://www.anidachi.app/",
    });
    assert.equal(single.alternates, undefined);
  });
});
