import { brazilPaths, sharedPage, type SiteLanguage } from "./locale/site";
import type { Metadata } from "next";
import { isReleased } from "./locale/release";

type LocalizedPaths = { en: string } & Partial<Record<SiteLanguage, string>>;

/** A page's language versions that production may show (lib/locale/release.ts). */
export function localizedPaths(en: string): LocalizedPaths {
	const all = pathsByEnglish.get(en) ?? { en };
	return Object.fromEntries(
		Object.entries(all).filter(([lang]) => isReleased(lang as SiteLanguage, en)),
	) as LocalizedPaths;
}

/** True for a localized page whose release wave isn't out yet. Production answers it with 404. */
export function isUnreleasedPath(path: string): boolean {
	const en = englishByPath.get(path);
	if (en === undefined) return false;
	const lang = Object.entries(pathsByEnglish.get(en) ?? {}).find(([, p]) => p === path)?.[0];
	return lang !== undefined && lang !== "en" && !isReleased(lang as SiteLanguage, en);
}

/** Every localized page with its English page, released or not. */
export function allLocalizedPages(): { lang: Exclude<SiteLanguage, "en">; en: string; path: string }[] {
	return [...pathsByEnglish.entries()].flatMap(([en, paths]) =>
		Object.entries(paths)
			.filter(([lang]) => lang !== "en")
			.map(([lang, path]) => ({ lang: lang as Exclude<SiteLanguage, "en">, en, path: path as string })),
	);
}

export function languageAlternates(
	pair: LocalizedPaths,
	current: SiteLanguage,
): NonNullable<Metadata["alternates"]> {
	const all = { ...pathsByEnglish.get(pair.en), ...pair };
	const paths = localizedPaths(pair.en);
	return {
		canonical: all[current],
		languages: { ...paths, "x-default": pair.en },
	};
}

export function englishPath(path: string) {
	return englishByPath.get(path) ?? path;
}

export function localizedPath(path: string, lang: SiteLanguage) {
	const en = englishPath(path);
	return sharedPage(path) ? path : (localizedPaths(en)[lang] ?? en);
}

// Translate only known internal paths. Keep encoded return paths and fragments intact.
export function localizedHref(href: string, lang: SiteLanguage) {
	const path = href.split(/[?#]/, 1)[0];
	if (path === "/extension" && sharedPage(path, new URLSearchParams(href.split("#")[0].split("?")[1]))) return href;
	return localizedPath(path, lang) + href.slice(path.length);
}

// Only switch between equivalent pages. Preserve invite, checkout and OAuth
// parameters on shared screens, including the fragment used by install links.
export function switchPath(
	path: string,
	search: string,
	hash: string,
	lang: SiteLanguage,
) {
	const params = new URLSearchParams(search);
	const shared = sharedPage(path, params);
	if (shared) params.set("lang", lang);
	else params.delete("lang");
	const next = shared
		? path
		: localizedPaths(englishPath(path))[lang];
	if (!next) return localizedPaths("/")[lang] ?? "/";
	return next + (params.size ? "?" + params : "") + hash;
}

/** English and German URL pairs. Used by page metadata and the sitemap. */
export const HREFLANG_PAIRS = [
	{ en: "/", de: "/de" },
	{ en: "/netflix-watch-party", de: "/de/netflix-watchparty" },
	{
		en: "/guides/how-to-screen-share-netflix-on-discord",
		de: "/de/netflix-auf-discord-streamen",
	},
	{ en: "/watch-youtube-together", de: "/de/youtube-watchparty" },
	{ en: "/watch-crunchyroll-together", de: "/de/crunchyroll-watchparty" },
	{
		en: "/guides/watch2gether-alternatives-for-anime",
		de: "/de/watch2gether-alternative",
	},
	{ en: "/tools/crunchyroll-schedule", de: "/de/tools/crunchyroll-kalender" },
	{ en: "/pricing", de: "/de/preise" },
	{ en: "/extension", de: "/de/erweiterung" },
	{ en: "/prime-video-watch-party", de: "/de/prime-video-watchparty" },
	{ en: "/disney-plus-watch-party", de: "/de/disney-plus-watchparty" },
	{ en: "/hbo-max-watch-party", de: "/de/hbo-max-watchparty" },
	{ en: "/hulu-watch-party", de: "/de/hulu-watchparty" },
	{ en: "/terms", de: "/de/nutzungsbedingungen" },
	{ en: "/privacy", de: "/de/datenschutz" },
	{ en: "/security", de: "/de/sicherheit" },
	{ en: "/watch-party-app", de: "/de/watchparty-app" },
	{ en: "/discord-watch-party", de: "/de/discord-watchparty" },
	{ en: "/about", de: "/de/ueber-uns" },
	{ en: "/editorial-policy", de: "/de/redaktionsrichtlinien" },
	{ en: "/guides", de: "/de/anleitungen" },
	{ en: "/tools", de: "/de/tools" },
	{ en: "/tools/random-movie-generator", de: "/de/tools/zufallsfilm" },
	{ en: "/tools/random-anime-generator", de: "/de/tools/zufallsanime" },
	{ en: "/tools/random-netflix-movie-generator", de: "/de/tools/netflix-zufallsfilm" },
	{ en: "/tools/random-disney-movie-generator", de: "/de/tools/disney-zufallsfilm" },
] as const;

export type HreflangPair = (typeof HREFLANG_PAIRS)[number];

/** The pair a path belongs to, in either language. */
export function hreflangPairFor(path: string): HreflangPair | undefined {
	return HREFLANG_PAIRS.find((pair) => pair.en === path || pair.de === path);
}

// One table per translated locale. The same lookup drives navigation, alternates and sitemap.
const translations = {
	// Use stable ASCII slugs under the Korean prefix for every shared public page.
	ko: Object.fromEntries(HREFLANG_PAIRS.map(({ en }) => [en, en === "/" ? "/ko" : "/ko" + en])),
	// Keyword Planner, Italy, 17 Dec 2026: people search the English "watch party" wording.
	it: {
		"/": "/it",
		"/netflix-watch-party": "/it/netflix-watch-party",
		"/guides/how-to-screen-share-netflix-on-discord": "/it/come-streammare-netflix-su-discord",
		"/watch-youtube-together": "/it/youtube-watch-party",
		"/watch-crunchyroll-together": "/it/crunchyroll-watch-party",
		"/guides/watch2gether-alternatives-for-anime": "/it/alternative-a-watch2gether",
		"/tools/crunchyroll-schedule": "/it/strumenti/calendario-crunchyroll",
		"/pricing": "/it/prezzi",
		"/extension": "/it/estensione",
		"/prime-video-watch-party": "/it/prime-video-watch-party",
		"/disney-plus-watch-party": "/it/disney-plus-watch-party",
		"/hbo-max-watch-party": "/it/hbo-max-watch-party",
		"/hulu-watch-party": "/it/hulu-watch-party",
		"/terms": "/it/termini",
		"/privacy": "/it/privacy",
		"/security": "/it/sicurezza",
		"/watch-party-app": "/it/app-per-vedere-film-insieme",
		"/discord-watch-party": "/it/discord-watch-party",
		"/about": "/it/chi-siamo",
		"/editorial-policy": "/it/politica-editoriale",
		"/guides": "/it/guide",
		"/tools": "/it/strumenti",
		"/tools/random-movie-generator": "/it/strumenti/film-casuale",
		"/tools/random-anime-generator": "/it/strumenti/anime-casuale",
		"/tools/random-netflix-movie-generator": "/it/strumenti/film-casuale-netflix",
		"/tools/random-disney-movie-generator": "/it/strumenti/film-casuale-disney",
	},
	fr: {
		"/": "/fr",
		"/netflix-watch-party": "/fr/netflix-watch-party",
		"/guides/how-to-screen-share-netflix-on-discord": "/fr/netflix-sur-discord",
		"/watch-youtube-together": "/fr/youtube-watch-party",
		"/watch-crunchyroll-together": "/fr/crunchyroll-watch-party",
		"/guides/watch2gether-alternatives-for-anime": "/fr/alternatives-a-watch2gether",
		"/tools/crunchyroll-schedule": "/fr/outils/calendrier-crunchyroll",
		"/pricing": "/fr/tarifs",
		"/extension": "/fr/extension",
		"/prime-video-watch-party": "/fr/prime-video-watch-party",
		"/disney-plus-watch-party": "/fr/disney-plus-watch-party",
		"/hbo-max-watch-party": "/fr/hbo-max-watch-party",
		"/hulu-watch-party": "/fr/hulu-watch-party",
		"/terms": "/fr/conditions",
		"/privacy": "/fr/confidentialite",
		"/security": "/fr/securite",
		"/watch-party-app": "/fr/regarder-des-films-ensemble",
		"/discord-watch-party": "/fr/discord-watch-party",
		"/about": "/fr/a-propos",
		"/editorial-policy": "/fr/politique-editoriale",
		"/guides": "/fr/guides",
		"/tools": "/fr/outils",
		"/tools/random-movie-generator": "/fr/outils/film-aleatoire",
		"/tools/random-anime-generator": "/fr/outils/anime-aleatoire",
		"/tools/random-netflix-movie-generator": "/fr/outils/film-netflix-aleatoire",
		"/tools/random-disney-movie-generator": "/fr/outils/film-disney-aleatoire"
	},
	es: {
		"/": "/es",
		"/netflix-watch-party": "/es/netflix-watch-party",
		"/guides/how-to-screen-share-netflix-on-discord": "/es/como-transmitir-netflix-en-discord",
		"/guides/crunchyroll-watch-party-with-discord": "/es/como-transmitir-crunchyroll-en-discord",
		"/watch-youtube-together": "/es/youtube-watch-party",
		"/watch-crunchyroll-together": "/es/crunchyroll-watch-party",
		"/guides/watch2gether-alternatives-for-anime": "/es/alternativas-a-watch2gether",
		"/tools/crunchyroll-schedule": "/es/herramientas/calendario-crunchyroll",
		"/pricing": "/es/precios",
		"/extension": "/es/extension",
		"/prime-video-watch-party": "/es/prime-video-watch-party",
		"/disney-plus-watch-party": "/es/disney-plus-watch-party",
		"/hbo-max-watch-party": "/es/hbo-max-watch-party",
		"/hulu-watch-party": "/es/hulu-watch-party",
		"/terms": "/es/terminos",
		"/privacy": "/es/privacidad",
		"/security": "/es/seguridad",
		"/watch-party-app": "/es/app-para-ver-peliculas-juntos",
		"/discord-watch-party": "/es/discord-watch-party",
		"/about": "/es/nosotros",
		"/editorial-policy": "/es/politica-editorial",
		"/guides": "/es/guias",
		"/tools": "/es/herramientas",
		"/tools/random-movie-generator": "/es/herramientas/pelicula-aleatoria",
		"/tools/random-anime-generator": "/es/herramientas/anime-aleatorio",
		"/tools/random-netflix-movie-generator": "/es/herramientas/pelicula-aleatoria-netflix",
		"/tools/random-disney-movie-generator": "/es/herramientas/pelicula-aleatoria-disney"
	},
	de: Object.fromEntries(HREFLANG_PAIRS.map(({ en, de }) => [en, de])),
	"pt-BR": brazilPaths,
} satisfies Record<Exclude<SiteLanguage, "en">, Record<string, string>>;

const pathsByEnglish = new Map<string, LocalizedPaths>();
const englishByPath = new Map<string, string>();
for (const [lang, paths] of Object.entries(translations)) {
	for (const [en, path] of Object.entries(paths)) {
		pathsByEnglish.set(en, { ...pathsByEnglish.get(en), en, [lang]: path });
		englishByPath.set(path, en);
	}
}
