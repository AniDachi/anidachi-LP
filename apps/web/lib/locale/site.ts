import { isLanguageReleased } from "./release";
export const languages = {
	en: "English",
	de: "Deutsch",
	es: "Español",
	it: "Italiano",
	ko: "한국어",
	fr: "Français",
	"pt-BR": "Português (Brasil)",
} as const;
export type SiteLanguage = keyof typeof languages;
export const preferenceCookie = "ani_language";
export const visitCookie = "ani_visit_language";

export const supportedLanguages = Object.keys(languages) as SiteLanguage[];

/**
 * Parse a language from a path, cookie, account or browser. Production treats a language as
 * unknown until its homepage wave is released (lib/locale/release.ts), so it falls back to English.
 */
export function language(value: unknown): SiteLanguage | undefined {
	if (typeof value !== "string") return;
	const normalized = value.toLowerCase();
	return releasedLanguages().find((code) => code.toLowerCase() === normalized);
}

/** Languages production offers: in the switcher, detection and shared screens. */
export function releasedLanguages(): SiteLanguage[] {
	return supportedLanguages.filter(isLanguageReleased);
}

export function browserLanguage(header: string | null): SiteLanguage {
	const candidates = (header ?? "").split(",").map((item) => {
		const [tag, ...params] = item.trim().split(";");
		const q = params.find((p) => /^\s*q=/i.test(p));
		const weight = q ? Number(q.split("=")[1]) : 1;
		const normalized = tag.replaceAll("_", "-").toLowerCase();
		const base = normalized.split("-")[0];
		return {
			// Match the extension. Only pt-BR selects Brazilian Portuguese automatically.
			lang: language(normalized) ?? language(base),
			weight,
		};
	});
	return (
		candidates
			.filter((c) => c.lang && c.weight > 0 && c.weight <= 1)
			.sort((a, b) => b.weight - a.weight)[0]?.lang ?? "en"
	);
}

export function pathLanguage(path: string): SiteLanguage {
	return language(path.split("/", 2)[1]) ?? "en";
}

// The post-checkout welcome reads the viewer's access and stays on one private URL.
// The public install page at the same path has localized, indexable equivalents.
export const sharedPage = (path: string, params?: Pick<URLSearchParams, "get">) =>
	(path === "/extension" && params?.get("welcome") === "1") ||
	/^\/(account|login|room|room-code|friend|friends|checkout|success|uninstall|contact|feature-requests|extension\/(connect|logout))(\/|$)/.test(
		path,
	);

export const brazilPaths: Record<string, string> = {
	"/": "/pt-br",
	"/pricing": "/pt-br/planos",
	"/extension": "/pt-br/extensao",
	// Hub slugs follow the "<platform>-watch-party" pattern: Brazilians search the English
	// "watch party" / "party" phrasing (Keyword Planner, Brazil, 9 Dec 2026: "netflix party"
	// 1,900, "watch party netflix" 210, "watch party prime video" 110). Hulu isn't sold in
	// Brazil. Explain availability via Disney+ without promising local access.
	"/netflix-watch-party": "/pt-br/netflix-watch-party",
	"/watch-youtube-together": "/pt-br/youtube-watch-party",
	"/watch-crunchyroll-together": "/pt-br/crunchyroll-watch-party",
	"/prime-video-watch-party": "/pt-br/prime-video-watch-party",
	"/disney-plus-watch-party": "/pt-br/disney-plus-watch-party",
	"/hbo-max-watch-party": "/pt-br/hbo-max-watch-party",
	// Keyword Planner, Brazil, 9 Dec 2026: "como transmitir netflix no discord" 1,300, "discord tela
	// preta" 720, "app para assistir filme junto" 320.
	"/guides/how-to-screen-share-netflix-on-discord": "/pt-br/como-transmitir-netflix-no-discord",
	"/discord-watch-party": "/pt-br/discord-watch-party",
	"/watch-party-app": "/pt-br/app-para-assistir-filme-junto",
	"/hulu-watch-party": "/pt-br/hulu-watch-party",
	"/guides/watch2gether-alternatives-for-anime": "/pt-br/alternativas-ao-watch2gether",
	"/about": "/pt-br/sobre",
	"/terms": "/pt-br/termos",
	"/privacy": "/pt-br/privacidade",
	"/security": "/pt-br/seguranca",
	"/editorial-policy": "/pt-br/politica-editorial",
	"/guides": "/pt-br/guias",
	"/tools": "/pt-br/ferramentas",
	"/tools/crunchyroll-schedule": "/pt-br/ferramentas/calendario-crunchyroll",
	"/tools/random-anime-generator": "/pt-br/ferramentas/anime-aleatorio",
	"/tools/random-movie-generator": "/pt-br/ferramentas/filme-aleatorio",
	"/tools/random-netflix-movie-generator": "/pt-br/ferramentas/filme-aleatorio-netflix",
	"/tools/random-disney-movie-generator": "/pt-br/ferramentas/filme-aleatorio-disney",
};
