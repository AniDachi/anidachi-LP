import { brazilPaths, sharedPage, type SiteLanguage } from "./locale/site";
import type { Metadata } from "next";

type LocalizedPaths = { en: string } & Partial<Record<SiteLanguage, string>>;

export function localizedPaths(en: string): LocalizedPaths {
	return pathsByEnglish.get(en) ?? { en };
}

export function languageAlternates(
	pair: LocalizedPaths,
	current: SiteLanguage,
): NonNullable<Metadata["alternates"]> {
	const paths = { ...localizedPaths(pair.en), ...pair };
	return {
		canonical: paths[current],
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
	if (!next) return localizedPaths("/")[lang]!;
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
	it: {
		"/": "/it",
		"/netflix-watch-party": "/it/guardare-netflix-insieme",
		"/guides/how-to-screen-share-netflix-on-discord": "/it/netflix-su-discord",
		"/watch-youtube-together": "/it/guardare-youtube-insieme",
		"/watch-crunchyroll-together": "/it/guardare-crunchyroll-insieme",
		"/guides/watch2gether-alternatives-for-anime": "/it/alternative-a-watch2gether",
		"/tools/crunchyroll-schedule": "/it/strumenti/calendario-crunchyroll",
		"/pricing": "/it/prezzi",
		"/extension": "/it/estensione",
		"/prime-video-watch-party": "/it/guardare-prime-video-insieme",
		"/disney-plus-watch-party": "/it/guardare-disney-plus-insieme",
		"/hbo-max-watch-party": "/it/guardare-hbo-max-insieme",
		"/hulu-watch-party": "/it/guardare-hulu-insieme",
		"/terms": "/it/termini",
		"/privacy": "/it/privacy",
		"/security": "/it/sicurezza",
		"/watch-party-app": "/it/guardare-film-insieme",
		"/discord-watch-party": "/it/guardare-video-su-discord",
		"/about": "/it/chi-siamo",
		"/editorial-policy": "/it/politica-editoriale",
		"/guides": "/it/guide",
		"/tools": "/it/strumenti",
		"/tools/random-movie-generator": "/it/strumenti/film-casuale",
		"/tools/random-anime-generator": "/it/strumenti/anime-casuale",
		"/tools/random-netflix-movie-generator": "/it/strumenti/film-netflix-casuale",
		"/tools/random-disney-movie-generator": "/it/strumenti/film-disney-casuale"
	},
	fr: {
		"/": "/fr",
		"/netflix-watch-party": "/fr/regarder-netflix-ensemble",
		"/guides/how-to-screen-share-netflix-on-discord": "/fr/netflix-sur-discord",
		"/watch-youtube-together": "/fr/regarder-youtube-ensemble",
		"/watch-crunchyroll-together": "/fr/regarder-crunchyroll-ensemble",
		"/guides/watch2gether-alternatives-for-anime": "/fr/alternatives-a-watch2gether",
		"/tools/crunchyroll-schedule": "/fr/outils/calendrier-crunchyroll",
		"/pricing": "/fr/tarifs",
		"/extension": "/fr/extension",
		"/prime-video-watch-party": "/fr/regarder-prime-video-ensemble",
		"/disney-plus-watch-party": "/fr/regarder-disney-plus-ensemble",
		"/hbo-max-watch-party": "/fr/regarder-hbo-max-ensemble",
		"/hulu-watch-party": "/fr/regarder-hulu-ensemble",
		"/terms": "/fr/conditions",
		"/privacy": "/fr/confidentialite",
		"/security": "/fr/securite",
		"/watch-party-app": "/fr/regarder-des-films-ensemble",
		"/discord-watch-party": "/fr/regarder-des-videos-sur-discord",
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
		"/netflix-watch-party": "/es/ver-netflix-juntos",
		"/guides/how-to-screen-share-netflix-on-discord": "/es/netflix-en-discord",
		"/watch-youtube-together": "/es/ver-youtube-juntos",
		"/watch-crunchyroll-together": "/es/ver-crunchyroll-juntos",
		"/guides/watch2gether-alternatives-for-anime": "/es/alternativas-a-watch2gether",
		"/tools/crunchyroll-schedule": "/es/herramientas/calendario-crunchyroll",
		"/pricing": "/es/precios",
		"/extension": "/es/extension",
		"/prime-video-watch-party": "/es/ver-prime-video-juntos",
		"/disney-plus-watch-party": "/es/ver-disney-plus-juntos",
		"/hbo-max-watch-party": "/es/ver-hbo-max-juntos",
		"/hulu-watch-party": "/es/ver-hulu-juntos",
		"/terms": "/es/terminos",
		"/privacy": "/es/privacidad",
		"/security": "/es/seguridad",
		"/watch-party-app": "/es/ver-peliculas-juntos",
		"/discord-watch-party": "/es/ver-videos-en-discord",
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
