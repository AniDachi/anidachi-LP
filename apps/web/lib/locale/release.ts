import type { SiteLanguage } from "./site";

/**
 * Release switch for localized pages (ANI-116, plan ANI-115/ANI-124).
 *
 * Product routes work in every supported language. Other pages follow their SEO wave.
 * Until then the address returns 404 and the page is left out of the sitemap, hreflang,
 * navigation, footers and related links. Staging, previews and local builds show every page.
 *
 * To release the next wave, raise RELEASED_WAVE by one.
 */
export const RELEASED_WAVE = 11;

type Locale = Exclude<SiteLanguage, "en">;

const PICKERS = [
	"/tools/random-movie-generator",
	"/tools/random-anime-generator",
	"/tools/random-netflix-movie-generator",
	"/tools/random-disney-movie-generator",
];
const POLICIES = ["/terms", "/privacy", "/security", "/about", "/editorial-policy"];
const SUPPORT = [...POLICIES, "/guides", "/tools"];
const PRODUCT_PAGES = new Set(["/pricing", "/extension", ...POLICIES]);
const CORE = [
	"/",
	"/netflix-watch-party",
	"/guides/how-to-screen-share-netflix-on-discord",
	"/watch-crunchyroll-together",
	"/watch-youtube-together",
	"/prime-video-watch-party",
	"/disney-plus-watch-party",
	"/watch-party-app",
	"/pricing",
	"/extension",
	...SUPPORT,
];
/** Core pages link to these, so they go live with a language's core wave (19 Dec 2026). */
const LINKED_FROM_CORE = ["/discord-watch-party", "/tools/crunchyroll-schedule", ...PICKERS];
const W2G = "/guides/watch2gether-alternatives-for-anime";
const REST = ["/hbo-max-watch-party", "/hulu-watch-party", W2G];

/** English paths per wave and language. Wave 0 is what production already showed on 18 Dec 2026. */
export const RELEASE_WAVES: ReadonlyArray<Partial<Record<Locale, readonly string[]>>> = [
	{
		de: [
			"/",
			"/netflix-watch-party",
			"/guides/how-to-screen-share-netflix-on-discord",
			"/watch-youtube-together",
			"/watch-crunchyroll-together",
			"/guides/watch2gether-alternatives-for-anime",
			"/tools/crunchyroll-schedule",
			"/pricing",
			"/extension",
		],
		"pt-BR": [
			"/",
			"/pricing",
			"/extension",
			"/netflix-watch-party",
			"/watch-youtube-together",
			"/watch-crunchyroll-together",
			"/prime-video-watch-party",
			"/disney-plus-watch-party",
			"/hbo-max-watch-party",
			"/guides/how-to-screen-share-netflix-on-discord",
			"/discord-watch-party",
			"/watch-party-app",
		],
	},
	{
		de: [
			"/prime-video-watch-party",
			"/disney-plus-watch-party",
			"/hbo-max-watch-party",
			"/hulu-watch-party",
			"/watch-party-app",
			"/discord-watch-party",
			...PICKERS,
			...SUPPORT,
		],
	},
	{ es: [...CORE, ...LINKED_FROM_CORE] },
	{
		"pt-BR": [
			"/tools/crunchyroll-schedule",
			"/hulu-watch-party",
			"/guides/watch2gether-alternatives-for-anime",
			...PICKERS,
			...SUPPORT,
		],
	},
	{ fr: [...CORE, ...LINKED_FROM_CORE] },
	{ it: [...CORE, ...LINKED_FROM_CORE] },
	{ ko: [...CORE, ...LINKED_FROM_CORE, W2G] },
	{ es: REST },
	{ fr: REST },
	{ it: REST },
	{ ko: REST.filter((en) => en !== W2G) },
	// ANI-136: Spanish first. The other languages have no version of this guide.
	{ es: ["/guides/crunchyroll-watch-party-with-discord"] },
];

const waveByPage = new Map<string, number>();
RELEASE_WAVES.forEach((wave, index) => {
	for (const [lang, paths] of Object.entries(wave)) {
		for (const en of paths ?? []) waveByPage.set(lang + " " + en, index);
	}
});

/** The wave a localized page is released in, or undefined if it has none. */
export function releaseWave(lang: SiteLanguage, en: string): number | undefined {
	return lang === "en" ? 0 : waveByPage.get(lang + " " + en);
}

/**
 * True for production builds. next.config.ts sets the value at build time, so server code, the
 * middleware and client components agree. `ANIDACHI_RELEASE_GATE=on` turns it on locally.
 */
export function releaseGateOn(): boolean {
	return process.env.NEXT_PUBLIC_ANIDACHI_RELEASE_GATE === "on";
}

/** Whether a page may be shown. Pages without a wave are never shown in production. */
export function isReleased(lang: SiteLanguage, en: string): boolean {
	if (lang === "en" || !releaseGateOn()) return true;
	const wave = releaseWave(lang, en);
	return wave !== undefined && (PRODUCT_PAGES.has(en) || wave <= RELEASED_WAVE);
}
