import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { HREFLANG_PAIRS, allLocalizedPages, hreflangPairFor, languageAlternates, localizedPath } from "./hreflang";
import { brazilMetadata } from "./locale/pt-metadata";
import { localizedMetadata } from "./locale/public-metadata";
import { discoverStaticSitemapUrlPaths, staticPathsToSitemapEntries } from "./sitemap-discovery";

const APP_DIR = path.join(process.cwd(), "app");

/** Every built page of a language. */
function builtPages(prefix: string): string[] {
  const root = path.join(APP_DIR, prefix.slice(1));
  return (fs.readdirSync(root, { recursive: true }) as string[])
    .filter((file) => path.basename(file) === "page.tsx")
    .map((file) => [prefix, ...path.dirname(file).split(path.sep).filter((part) => part !== ".")].join("/"))
    .sort();
}

function pageFile(urlPath: string): string {
  return path.join(APP_DIR, ...urlPath.split("/").filter(Boolean), "page.tsx");
}

describe("hreflang pairs", () => {
  it("keeps each version's canonical on itself and English as x-default", () => {
    const pair = { en: "/netflix-watch-party", de: "/de/netflix-watchparty" };
    assert.deepEqual(languageAlternates(pair, "de"), {
      canonical: "/de/netflix-watchparty",
      languages: { en: "/netflix-watch-party", es: "/es/netflix-watch-party", fr: "/fr/netflix-watch-party", it: "/it/netflix-watch-party", ko: "/ko/netflix-watch-party", de: "/de/netflix-watchparty", "pt-BR": "/pt-br/netflix-watch-party", "x-default": "/netflix-watch-party" },
    });
    assert.equal(languageAlternates(pair, "en").canonical, "/netflix-watch-party");
  });

  it("includes every German page exactly once in the route registry, and all of them in the sitemap", () => {
    const german = HREFLANG_PAIRS.map((pair) => pair.de as string);
    assert.deepEqual([...german].sort(), builtPages("/de"));
    assert.equal(new Set(HREFLANG_PAIRS.map((pair) => pair.en)).size, german.length);
    assert.deepEqual(
      discoverStaticSitemapUrlPaths().filter((p) => p === "/de" || p.startsWith("/de/")).sort(),
      german.sort(),
    );
  });

  it("leaves robots unset on published pages, so staging keeps its site-wide noindex", () => {
    assert.ok(!("robots" in localizedMetadata("es", "/netflix-watch-party", "T", "D")));
    assert.ok(!("robots" in brazilMetadata("/netflix-watch-party", "T", "D")));
  });

  for (const locale of ["es", "fr", "it", "ko", "pt-BR"] as const) {
    it("pairs every " + locale + " page with its counterparts in both directions", () => {
      const prefix = "/" + locale.toLowerCase();
      const paths = discoverStaticSitemapUrlPaths().filter((path) => path === prefix || path.startsWith(prefix + "/"));
      // A page may exist in some languages only (ANI-136), so read the registry, not the German pairs.
      const registered = allLocalizedPages().filter((page) => page.lang === locale).map((page) => page.path);
      for (const { en } of HREFLANG_PAIRS) assert.ok(registered.includes(localizedPath(en, locale)), en);
      assert.deepEqual([...registered].sort(), builtPages(prefix));
      assert.deepEqual([...registered].sort(), paths.sort());
      for (const { en, de } of HREFLANG_PAIRS) {
        const path = localizedPath(en, locale);
        assert.equal(localizedPath(path, "en"), en);
        assert.equal(localizedPath(de, locale), path);
        const metadata = languageAlternates({ en }, locale);
        assert.equal(metadata.canonical, path);
        assert.equal(metadata.languages?.[locale], path);
        for (const peer of ["en", "de", "es", "fr", "it", "ko", "pt-BR"] as const) {
          const alternate = localizedPath(en, peer);
          assert.equal(metadata.languages?.[peer], alternate);
          assert.equal(localizedPath(alternate, locale), path);
        }
        const [entry] = staticPathsToSitemapEntries("https://example.org", [path], () => null);
        assert.equal(entry.alternates?.languages?.[locale], "https://example.org" + path);
        assert.equal(entry.alternates?.languages?.en, "https://example.org" + en);
      }
    });
  }

  it("points both pages of every pair at each other in their metadata", () => {
    for (const pair of HREFLANG_PAIRS) {
      for (const lang of ["en", "de"] as const) {
        const source = fs.readFileSync(pageFile(pair[lang]), "utf8");
        assert.ok(source.includes("languageAlternates("), `${pair[lang]} does not use languageAlternates`);
        // English pages can resolve all translated paths through the registry.
        const meta = languageAlternates({ en: pair.en }, lang);
        assert.equal(meta.canonical, pair[lang]);
        assert.equal(localizedPath(pair[lang], "de"), pair.de);
        assert.equal(localizedPath(pair[lang], "en"), pair.en);
        assert.equal(meta.languages?.de, pair.de);
        assert.equal(meta.languages?.en, pair.en);
        const [entry] = staticPathsToSitemapEntries("https://example.org", [pair[lang]], () => null);
        assert.equal(entry.alternates?.languages?.de, "https://example.org" + pair.de);
        const other = pair.en;
        if (lang === "de") assert.ok(source.includes(`"${other}"`), `${pair[lang]} does not name ${other}`);
      }
    }
  });

  it("links a page that exists in Spanish only with its English page and no other language", () => {
    const en = "/guides/crunchyroll-watch-party-with-discord";
    const es = "/es/como-transmitir-crunchyroll-en-discord";
    const languages = { en, es, "x-default": en };
    assert.deepEqual(languageAlternates({ en }, "en"), { canonical: en, languages });
    assert.deepEqual(languageAlternates({ en }, "es"), { canonical: es, languages });
    assert.ok(fs.readFileSync(pageFile(en), "utf8").includes("languageAlternates("));
    assert.equal(localizedPath(en, "de"), en);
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
      fr: "https://www.anidachi.app/fr",
      it: "https://www.anidachi.app/it",
      ko: "https://www.anidachi.app/ko",
      de: "https://www.anidachi.app/de",
      "pt-BR": "https://www.anidachi.app/pt-br",
      "x-default": "https://www.anidachi.app/",
    });
    assert.equal(single.alternates, undefined);
  });
});
