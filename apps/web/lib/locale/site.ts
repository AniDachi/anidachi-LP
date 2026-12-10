export const languages = {
	en: "English",
	de: "Deutsch",
	"pt-BR": "Português (Brasil)",
} as const;
export type SiteLanguage = keyof typeof languages;
export const preferenceCookie = "ani_language";
export const visitCookie = "ani_visit_language";

export function language(value: unknown): SiteLanguage | undefined {
	if (typeof value !== "string") return;
	switch (value.toLowerCase()) {
		case "en":
			return "en";
		case "de":
			return "de";
		case "pt-br":
			return "pt-BR";
	}
}

export function browserLanguage(header: string | null): SiteLanguage {
	const candidates = (header ?? "").split(",").map((item) => {
		const [tag, ...params] = item.trim().split(";");
		const q = params.find((p) => /^\s*q=/i.test(p));
		const weight = q ? Number(q.split("=")[1]) : 1;
		const base = tag.toLowerCase().split("-")[0];
		return {
			lang: base === "pt" ? ("pt-BR" as const) : language(base),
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
	return /^\/pt-br(?:\/|$)/.test(path)
		? "pt-BR"
		: /^\/de(?:\/|$)/.test(path)
			? "de"
			: "en";
}

export const sharedPage = (path: string) =>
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
	// Brazil and had no Brazilian searches, so it has no Brazilian page.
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
};
