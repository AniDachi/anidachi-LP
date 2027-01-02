import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { afterEach, describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { languages as extensionLanguages } from "../../../extension/src/i18n/locale";
import { requestLanguageFromHeaders } from "./server";
import { middleware } from "../../middleware";
import { allLocalizedPages, isUnreleasedPath, languageAlternates, localizedHref, localizedPath, localizedPaths, switchPath } from "../hreflang";
import { discoverStaticSitemapUrlPaths, staticPathsToSitemapEntries } from "../sitemap-discovery";
import { localizedMetadata } from "./public-metadata";
import { brazilMetadata } from "./pt-metadata";
import { RELEASED_WAVE, RELEASE_WAVES, isReleased, releaseGateOn, releaseWave } from "./release";
import { browserLanguage, language, supportedLanguages } from "./site";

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

	it("keeps the ANI-124 wave sizes (Spanish core wave 2; linked pages join core waves, 19 Dec 2026)", () => {
		const sizes = RELEASE_WAVES.map((wave) => Object.values(wave).reduce((sum, paths) => sum + paths!.length, 0));
		assert.deepEqual(sizes, [21, 17, 23, 14, 23, 23, 24, 3, 3, 3, 2, 1]);
	});

	it("retains the original wave assignments for product and footer pages", () => {
		for (const lang of ["de", "es", "fr", "it", "ko", "pt-BR"] as const) {
			const home = releaseWave(lang, "/")!;
			for (const en of ["/pricing", "/extension"]) assert.equal(releaseWave(lang, en), home, lang + en);
			for (const en of ["/terms", "/privacy", "/security", "/about", "/editorial-policy", "/guides", "/tools"]) {
				assert.ok(releaseWave(lang, en)! <= Math.max(home, 3), lang + en);
			}
		}
	});
});

describe("staging and local builds", () => {
	it("show every page, language and hreflang link", () => {
		staging();
		assert.equal(releaseGateOn(), false);
		assert.equal(unreleased().length, 0);
		for (const lang of supportedLanguages) assert.equal(language(lang), lang);
		const sitemap = new Set(discoverStaticSitemapUrlPaths());
		for (const { path } of pages) {
			assert.ok(sitemap.has(path), path);
			assert.equal(isUnreleasedPath(path), false);
		}
		assert.equal(languageAlternates({ en: "/hulu-watch-party" }, "en").languages?.ko, "/ko/hulu-watch-party");
	});
});

describe("production", () => {
	const product = ["/pricing", "/extension", "/privacy", "/terms", "/security", "/about", "/editorial-policy"];

	it("keeps every marketing page on its scheduled wave and unknown routes closed", () => {
		production();
		for (const { lang, en, path } of pages) {
			const expected = product.includes(en) || releaseWave(lang, en)! <= RELEASED_WAVE;
			assert.equal(isReleased(lang, en), expected, path);
		}
		assert.equal(isReleased("fr", "/new-page"), false);
	});

	it("hides unreleased marketing pages", () => {
		production();
		const hidden = unreleased();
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
		for (const { lang, en, path } of live) {
			assert.ok(sitemap.has(path), path);
			assert.equal(localizedPath(en, lang), path);
			assert.equal(languageAlternates({ en }, lang).canonical, path);
			assert.equal(languageAlternates({ en }, "en").languages?.[lang], path);
			assert.equal(switchPath(en, "", "", lang), path);
		}
	});

	it("supports every product language independently of the homepage", () => {
		production();
		for (const code of supportedLanguages) {
			const headers = new Headers({ "accept-language": "en" });
			assert.equal(requestLanguageFromHeaders(headers, code), code);
			headers.set("cookie", "ani_visit_language=" + code);
			assert.equal(requestLanguageFromHeaders(headers, "en"), code);
			assert.equal(localizedPaths("/pricing")[code], extensionLanguages[code].pricing);
			assert.equal(localizedPaths("/extension")[code], extensionLanguages[code].install);
			assert.equal(language(code.toUpperCase()), code);
			assert.equal(browserLanguage(code + ",en;q=0.5"), code);
			assert.equal(switchPath("/login", "?next=%2Faccount", "", code), "/login?next=%2Faccount&lang=" + code);
			assert.equal(switchPath("/extension", "?welcome=1", "#using", code), "/extension?welcome=1&lang=" + code + "#using");
			for (const en of product) assert.ok(localizedPaths(en)[code], code + en);
		}
		assert.equal(browserLanguage("ko-KR,ko;q=0.9"), "ko");
		assert.equal(browserLanguage("fr-FR,de;q=0.5"), "fr");
		assert.equal(browserLanguage("pt-PT,xx;q=0.5"), "en");
	});

	it("keeps links from every Store description on available pages", () => {
		production();
		const listings = readFileSync(new URL("../../docs/chrome-web-store-listing.md", import.meta.url), "utf8");
		const descriptions = [...listings.matchAll(/```text\n([\s\S]+?)\n```/g)];
		assert.equal(descriptions.length, supportedLanguages.length);
		for (const [, text] of descriptions) {
			const links = text.match(/https:\/\/www\.anidachi\.app\/[^\s]+/g) ?? [];
			assert.ok(links.length > 0);
			for (const href of links) {
				const { pathname } = new URL(href);
				assert.ok(pathname === "/room-code" || pathname === "/watch-party-app" ||
					pages.some((p) => p.path === pathname && isReleased(p.lang, p.en)), href);
			}
		}
	});

	it("blocks unreleased URLs but keeps the extension’s pricing and install links in their language", async () => {
		production();
		const get = (path: string) => middleware(new NextRequest("https://www.anidachi.app" + path));
		for (const { path } of unreleased()) {
			const missing = await get(path);
			assert.equal(missing.headers.get("x-middleware-rewrite"), "https://www.anidachi.app/__anidachi/not-released", path);
			assert.equal(missing.headers.get("X-Robots-Tag"), "noindex, nofollow", path);
		}
		for (const path of ["/de/netflix-watchparty", "/pt-br/planos", "/netflix-watch-party", "/ko/pricing", "/es/extension?utm_source=extension", "/it/prezzi"]) {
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
