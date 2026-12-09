import { brazilPaths, sharedPage, type SiteLanguage } from "./locale/site";
import type { Metadata } from "next";

export function localizedPaths(
	en: string,
): Partial<Record<SiteLanguage, string>> & { en: string } {
	const de = HREFLANG_PAIRS.find((pair) => pair.en === en)?.de;
	const pt = brazilPaths[en];
	return { en, ...(de && { de }), ...(pt && { "pt-BR": pt }) };
}

export function languageAlternates(
	pair: { en: string; de?: string },
	current: SiteLanguage,
): NonNullable<Metadata["alternates"]> {
	const paths = { ...localizedPaths(pair.en), ...pair };
	return {
		canonical: paths[current],
		languages: { ...paths, "x-default": pair.en },
	};
}

export function englishPath(path: string) {
	return (
		hreflangPairFor(path)?.en ??
		Object.keys(brazilPaths).find((k) => brazilPaths[k] === path) ??
		path
	);
}

export function localizedPath(path: string, lang: SiteLanguage) {
	const en = englishPath(path);
	return sharedPage(path) ? path : (localizedPaths(en)[lang] ?? en);
}

// Translate only known internal paths. Keep encoded return paths and fragments intact.
export function localizedHref(href: string, lang: SiteLanguage) {
	const path = href.split(/[?#]/, 1)[0];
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
	if (sharedPage(path)) params.set("lang", lang);
	else params.delete("lang");
	const next = sharedPage(path)
		? path
		: localizedPaths(englishPath(path))[lang];
	if (!next) return localizedPaths("/")[lang]!;
	return next + (params.size ? "?" + params : "") + hash;
}

/** English and German URL pairs for the German pilot. Used by page metadata and the sitemap. */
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
] as const;

export type HreflangPair = (typeof HREFLANG_PAIRS)[number];

/** The pair a path belongs to, in either language. */
export function hreflangPairFor(path: string): HreflangPair | undefined {
	return HREFLANG_PAIRS.find((pair) => pair.en === path || pair.de === path);
}
