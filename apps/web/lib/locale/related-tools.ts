import type { SiteLanguage } from "./site";

type Link = { href: string; label: string };

/** Anchors use each page's own search (lib/seo-onpage/targets.ts). */
const pt = {
	calendar: { href: "/pt-br/ferramentas/calendario-crunchyroll", label: "Calendário Crunchyroll" },
	anime: { href: "/pt-br/ferramentas/anime-aleatorio", label: "Roleta de anime" },
	movie: { href: "/pt-br/ferramentas/filme-aleatorio", label: "Roleta de filmes" },
	netflixPicker: { href: "/pt-br/ferramentas/filme-aleatorio-netflix", label: "Netflix Roulette" },
	disneyPicker: { href: "/pt-br/ferramentas/filme-aleatorio-disney", label: "Roleta de filmes da Disney" },
	crunchyroll: { href: "/pt-br/crunchyroll-watch-party", label: "Crunchyroll party" },
	netflix: { href: "/pt-br/netflix-watch-party", label: "Watch party Netflix" },
	disney: { href: "/pt-br/disney-plus-watch-party", label: "Watch party Disney Plus" },
	app: { href: "/pt-br/app-para-assistir-filme-junto", label: "App para assistir filme junto" },
	guides: { href: "/pt-br/guias", label: "Guias para assistir com amigos" },
} satisfies Record<string, Link>;

const fr = {
	calendar: { href: "/fr/outils/calendrier-crunchyroll", label: "Calendrier Crunchyroll" },
	anime: { href: "/fr/outils/anime-aleatoire", label: "Anime aléatoire" },
	movie: { href: "/fr/outils/film-aleatoire", label: "Film aléatoire" },
	netflixPicker: { href: "/fr/outils/film-netflix-aleatoire", label: "Netflix Roulette" },
	disneyPicker: { href: "/fr/outils/film-disney-aleatoire", label: "Film Disney aléatoire" },
	crunchyroll: { href: "/fr/crunchyroll-watch-party", label: "Crunchyroll watch party" },
	netflix: { href: "/fr/netflix-watch-party", label: "Watch party Netflix" },
	disney: { href: "/fr/disney-plus-watch-party", label: "Disney Plus watch party" },
	app: { href: "/fr/regarder-des-films-ensemble", label: "Regarder un film ensemble à distance" },
	guides: { href: "/fr/guides", label: "Guides pour regarder des vidéos entre amis" },
} satisfies Record<string, Link>;

/** Links under each localized tool, by English path. */
export const RELATED_TOOLS: Partial<
	Record<SiteLanguage, { heading: string; links: Record<string, readonly Link[]> }>
> = {
	"pt-BR": {
		heading: "Veja também",
		links: {
			"/tools/crunchyroll-schedule": [pt.crunchyroll, pt.anime, pt.app, pt.guides],
			"/tools/random-movie-generator": [pt.netflixPicker, pt.disneyPicker, pt.anime, pt.app],
			"/tools/random-anime-generator": [pt.calendar, pt.movie, pt.netflixPicker, pt.crunchyroll],
			"/tools/random-netflix-movie-generator": [pt.movie, pt.disneyPicker, pt.netflix, pt.anime],
			"/tools/random-disney-movie-generator": [pt.movie, pt.netflixPicker, pt.disney, pt.anime],
		},
	},
	fr: {
		heading: "À voir aussi",
		links: {
			"/tools/crunchyroll-schedule": [fr.crunchyroll, fr.anime, fr.app, fr.guides],
			"/tools/random-movie-generator": [fr.netflixPicker, fr.disneyPicker, fr.anime, fr.app],
			"/tools/random-anime-generator": [fr.calendar, fr.movie, fr.netflixPicker, fr.crunchyroll],
			"/tools/random-netflix-movie-generator": [fr.movie, fr.disneyPicker, fr.netflix, fr.anime],
			"/tools/random-disney-movie-generator": [fr.movie, fr.netflixPicker, fr.disney, fr.anime],
		},
	},
};
