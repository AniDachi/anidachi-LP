import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { afterEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import { middleware } from "../../middleware";
import { allLocalizedPages, isUnreleasedPath, languageAlternates, localizedHref, localizedPath, localizedPaths, switchPath } from "../hreflang";
import { discoverStaticSitemapUrlPaths, staticPathsToSitemapEntries } from "../sitemap-discovery";
import { localizedMetadata } from "./public-metadata";
import { brazilMetadata } from "./pt-metadata";
import { RELEASED_WAVE, RELEASE_WAVES, isReleased, releaseGateOn, releaseWave } from "./release";
import { browserLanguage, language, releasedLanguages, supportedLanguages } from "./site";

const GATE = "NEXT_PUBLIC_ANIDACHI_RELEASE_GATE";
const original = process.env[GATE];
afterEach(() => {
	if (original === undefined) delete process.env[GATE];
	else process.env[GATE] = original;
});
const production = () => { process.env[GATE] = "on"; };
const staging = () => { process.env[GATE] = "off"; };

const pages = allLocalizedPages();
const unreleased = () => pages.filter((page) => !isReleased(page.lang, page.en));

describe("release waves", () => {
	it("gives every localized page exactly one wave", () => {
		for (const { lang, en, path } of pages) assert.notEqual(releaseWave(lang, en), undefined, path);
		const listed = RELEASE_WAVES.flatMap((wave) => Object.entries(wave).flatMap(([lang, paths]) => paths!.map((en) => lang + " " + en)));
		assert.equal(new Set(listed).size, listed.length, "a page is listed in two waves");
		assert.equal(listed.length, pages.length, "a wave lists a page that isn't built");
	});

	it("matches the ANI-124 plan: 21 live pages, then 135 new ones in 10 waves", () => {
		const sizes = RELEASE_WAVES.map((wave) => Object.values(wave).reduce((sum, paths) => sum + paths!.length, 0));
		assert.deepEqual(sizes, [21, 17, 14, 17, 17, 17, 17, 9, 9, 9, 9]);
	});

	it("starts each language with its homepage and the pages its footer and menus link to", () => {
		for (const lang of ["de", "es", "fr", "it", "ko", "pt-BR"] as const) {
			const home = releaseWave(lang, "/")!;
			for (const en of ["/pricing", "/extension"]) assert.equal(releaseWave(lang, en), home, lang + en);
			for (const en of ["/terms", "/privacy", "/security", "/about", "/editorial-policy", "/guides", "/tools"]) {
				assert.ok(releaseWave(lang, en)! <= Math.max(home, 2), lang + en);
			}
		}
	});
});

describe("staging and local builds", () => {
	it("show every page, language and hreflang link", () => {
		staging();
		assert.equal(releaseGateOn(), false);
		assert.equal(unreleased().length, 0);
		assert.deepEqual(releasedLanguages(), supportedLanguages);
		const sitemap = new Set(discoverStaticSitemapUrlPaths());
		for (const { path } of pages) {
			assert.ok(sitemap.has(path), path);
			assert.equal(isUnreleasedPath(path), false);
		}
		assert.equal(languageAlternates({ en: "/hulu-watch-party" }, "en").languages?.ko, "/ko/hulu-watch-party");
	});
});

describe("production", () => {
	it("hides every page of an unreleased wave", () => {
		production();
		const hidden = unreleased();
		assert.equal(hidden.length, RELEASE_WAVES.slice(RELEASED_WAVE + 1).flatMap((w) => Object.values(w).flat()).length);
		const sitemap = new Set(discoverStaticSitemapUrlPaths());
		for (const { lang, en, path } of hidden) {
			assert.equal(isUnreleasedPath(path), true, path);
			assert.ok(!sitemap.has(path), path + " is in the sitemap");
			assert.equal(localizedPaths(en)[lang], undefined, path);
			// Links, navigation and the switcher fall back to the English page.
			assert.equal(localizedPath(en, lang), en, path);
			assert.equal(localizedHref(en + "#faq", lang), en + "#faq", path);
			assert.equal(languageAlternates({ en }, "en").languages?.[lang], undefined, path);
			const [entry] = staticPathsToSitemapEntries("https://example.org", [en], () => null);
			assert.equal(entry.alternates?.languages?.[lang], undefined, path);
		}
	});

	it("keeps released pages, their hreflang and their sitemap entries", () => {
		production();
		const sitemap = new Set(discoverStaticSitemapUrlPaths());
		const live = pages.filter((page) => isReleased(page.lang, page.en));
		assert.equal(live.length, 21);
		for (const { lang, en, path } of live) {
			assert.ok(sitemap.has(path), path);
			assert.equal(localizedPath(en, lang), path);
			assert.equal(languageAlternates({ en }, lang).canonical, path);
			assert.equal(languageAlternates({ en }, "en").languages?.[lang], path);
			assert.equal(switchPath(en, "", "", lang), path);
		}
	});

	it("offers a language only once its homepage is released", () => {
		production();
		assert.deepEqual(releasedLanguages(), ["en", "de", "pt-BR"]);
		for (const code of ["es", "fr", "it", "ko"]) assert.equal(language(code), undefined, code);
		assert.equal(browserLanguage("ko-KR,ko;q=0.9"), "en");
		assert.equal(browserLanguage("fr-FR,de;q=0.5"), "de");
	});

	it("answers unreleased pages with 404 and sends the extension's pricing and install links to English", async () => {
		production();
		const get = (path: string) => middleware(new NextRequest("https://www.anidachi.app" + path));
		const missing = await get("/es/netflix-watch-party");
		assert.equal(missing.headers.get("x-middleware-rewrite"), "https://www.anidachi.app/__anidachi/not-released");
		assert.equal(missing.headers.get("X-Robots-Tag"), "noindex, nofollow");
		for (const [path, en] of [["/ko/pricing", "/pricing"], ["/es/extension?utm_source=extension", "/extension?utm_source=extension"], ["/it/prezzi", "/pricing"]]) {
			const response = await get(path);
			assert.equal(response.status, 307, path);
			assert.equal(response.headers.get("location"), "https://www.anidachi.app" + en, path);
		}
		for (const path of ["/de/netflix-watchparty", "/pt-br/planos", "/netflix-watch-party"]) {
			const response = await get(path);
			assert.equal(response.headers.get("x-middleware-rewrite"), null, path);
			assert.equal(response.headers.get("location"), null, path);
		}
	});

	it("never sets noindex on a localized page", () => {
		production();
		assert.ok(!("robots" in localizedMetadata("es", "/hulu-watch-party", "T", "D")));
		assert.ok(!("robots" in brazilMetadata("/hulu-watch-party", "T", "D")));
	});
});

it("has no hidden-from-search list left", () => {
	let hits = "";
	try {
		hits = execFileSync(
			"git",
			["grep", "-l", "-e", "HELD_FROM_SEARCH", "-e", "isHeldFromSearch", "-e", "heldRobots", "--", "*.ts", "*.tsx", ":!lib/locale/release.test.ts"],
			{ encoding: "utf8" },
		);
	} catch {
		// git grep exits 1 when nothing matches.
	}
	assert.equal(hits, "");
});
