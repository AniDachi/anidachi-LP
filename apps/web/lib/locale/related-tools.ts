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
	disney: { href: "/fr/disney-plus-watch-party", label: "Watch party Disney Plus" },
	app: { href: "/fr/regarder-des-films-ensemble", label: "Regarder un film ensemble à distance" },
	guides: { href: "/fr/guides", label: "Guides pour regarder des vidéos entre amis" },
} satisfies Record<string, Link>;

const es = {
	calendar: { href: "/es/herramientas/calendario-crunchyroll", label: "Calendario Crunchyroll" },
	anime: { href: "/es/herramientas/anime-aleatorio", label: "Ruleta de anime" },
	movie: { href: "/es/herramientas/pelicula-aleatoria", label: "Ruleta de películas" },
	netflixPicker: { href: "/es/herramientas/pelicula-aleatoria-netflix", label: "Netflix Roulette" },
	disneyPicker: { href: "/es/herramientas/pelicula-aleatoria-disney", label: "Ruleta de películas de Disney" },
	crunchyroll: { href: "/es/crunchyroll-watch-party", label: "Crunchyroll party" },
	netflix: { href: "/es/netflix-watch-party", label: "Watch party de Netflix" },
	disney: { href: "/es/disney-plus-watch-party", label: "Disney Plus watch party" },
	app: { href: "/es/app-para-ver-peliculas-juntos", label: "App para ver películas con amigos" },
	guides: { href: "/es/guias", label: "Guías para ver videos con amigos" },
} satisfies Record<string, Link>;

const it = {
	calendar: { href: "/it/strumenti/calendario-crunchyroll", label: "Calendario Crunchyroll" },
	anime: { href: "/it/strumenti/anime-casuale", label: "Anime random" },
	movie: { href: "/it/strumenti/film-casuale", label: "Film random" },
	netflixPicker: { href: "/it/strumenti/film-casuale-netflix", label: "Netflix Roulette" },
	disneyPicker: { href: "/it/strumenti/film-casuale-disney", label: "Film Disney random" },
	crunchyroll: { href: "/it/crunchyroll-watch-party", label: "Crunchyroll party" },
	netflix: { href: "/it/netflix-watch-party", label: "Watch party Netflix" },
	disney: { href: "/it/disney-plus-watch-party", label: "Watch party Disney Plus" },
	app: { href: "/it/app-per-vedere-film-insieme", label: "App per vedere film insieme" },
	guides: { href: "/it/guide", label: "Guide per guardare video con gli amici" },
} satisfies Record<string, Link>;

const ko = {
	calendar: { href: "/ko/tools/crunchyroll-schedule", label: "크런치롤 편성표" },
	anime: { href: "/ko/tools/random-anime-generator", label: "랜덤 애니 추천" },
	movie: { href: "/ko/tools/random-movie-generator", label: "랜덤 영화 추천" },
	netflixPicker: { href: "/ko/tools/random-netflix-movie-generator", label: "넷플릭스 룰렛" },
	disneyPicker: { href: "/ko/tools/random-disney-movie-generator", label: "랜덤 디즈니 영화 추천" },
	crunchyroll: { href: "/ko/watch-crunchyroll-together", label: "크런치롤 같이보기" },
	netflix: { href: "/ko/netflix-watch-party", label: "넷플릭스 같이보기" },
	disney: { href: "/ko/disney-plus-watch-party", label: "디즈니플러스 같이보기" },
	app: { href: "/ko/watch-party-app", label: "영화 같이보기 앱" },
	guides: { href: "/ko/guides", label: "영화·유튜브 같이보기 가이드" },
} satisfies Record<string, Link>;

const de = {
	calendar: { href: "/de/tools/crunchyroll-kalender", label: "Crunchyroll Kalender" },
	anime: { href: "/de/tools/zufallsanime", label: "Anime-Zufallsgenerator" },
	movie: { href: "/de/tools/zufallsfilm", label: "Film-Zufallsgenerator" },
	netflixPicker: { href: "/de/tools/netflix-zufallsfilm", label: "Netflix Roulette" },
	disneyPicker: { href: "/de/tools/disney-zufallsfilm", label: "Disney-Zufallsgenerator" },
	crunchyroll: { href: "/de/crunchyroll-watchparty", label: "Crunchyroll Watchparty" },
	netflix: { href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
	disney: { href: "/de/disney-plus-watchparty", label: "Disney Plus Watchparty" },
	app: { href: "/de/watchparty-app", label: "Filme zusammen schauen online" },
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
	es: {
		heading: "También te puede servir",
		links: {
			"/tools/crunchyroll-schedule": [es.crunchyroll, es.anime, es.app, es.guides],
			"/tools/random-movie-generator": [es.netflixPicker, es.disneyPicker, es.anime, es.app],
			"/tools/random-anime-generator": [es.calendar, es.movie, es.netflixPicker, es.crunchyroll],
			"/tools/random-netflix-movie-generator": [es.movie, es.disneyPicker, es.netflix, es.anime],
			"/tools/random-disney-movie-generator": [es.movie, es.netflixPicker, es.disney, es.anime],
		},
	},
	it: {
		heading: "Vedi anche",
		links: {
			"/tools/crunchyroll-schedule": [it.crunchyroll, it.anime, it.app, it.guides],
			"/tools/random-movie-generator": [it.netflixPicker, it.disneyPicker, it.anime, it.app],
			"/tools/random-anime-generator": [it.calendar, it.movie, it.netflixPicker, it.crunchyroll],
			"/tools/random-netflix-movie-generator": [it.movie, it.disneyPicker, it.netflix, it.anime],
			"/tools/random-disney-movie-generator": [it.movie, it.netflixPicker, it.disney, it.anime],
		},
	},
	// The German calendar has its own page file with its own list.
	de: {
		heading: "Mehr dazu",
		links: {
			"/tools/random-movie-generator": [de.netflixPicker, de.disneyPicker, de.anime, de.app],
			"/tools/random-anime-generator": [de.calendar, de.movie, de.netflixPicker, de.crunchyroll],
			"/tools/random-netflix-movie-generator": [de.movie, de.disneyPicker, de.netflix, de.anime],
			"/tools/random-disney-movie-generator": [de.movie, de.netflixPicker, de.disney, de.anime],
		},
	},
	ko: {
		heading: "다른 도구와 가이드",
		links: {
			"/tools/crunchyroll-schedule": [ko.crunchyroll, ko.anime, ko.app, ko.guides],
			"/tools/random-movie-generator": [ko.netflixPicker, ko.disneyPicker, ko.anime, ko.app],
			"/tools/random-anime-generator": [ko.calendar, ko.movie, ko.netflixPicker, ko.crunchyroll],
			"/tools/random-netflix-movie-generator": [ko.movie, ko.disneyPicker, ko.netflix, ko.anime],
			"/tools/random-disney-movie-generator": [ko.movie, ko.netflixPicker, ko.disney, ko.anime],
		},
	},
};
