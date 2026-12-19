import { filterSeries } from "@/lib/anime-picker";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { filterMovies, MAX_SHARED_VETOES } from "@/lib/movie-picker";
import { DISNEY_MOVIES, MAIN_MOVIES, NETFLIX_MOVIES } from "@/lib/movies";
import { homePlatformList } from "../../home-platforms";
import { frFree } from "../fr-home";
import type { PickerPages } from "../picker-pages";

/**
 * French copy for the four pickers (ANI-122). Keyword Planner exact, France, Belgium and
 * Switzerland, 17 Dec 2026: "film aléatoire" 260, "film au hasard" 210, "roulette film" 140,
 * "anime aléatoire" 70, "roulette anime" 50, "netflix roulette" 70, "film disney aléatoire" 20.
 * Facts come from the English pickers; counts come from the lists themselves.
 */
const PLATFORMS = homePlatformList("fr");

const main = MAIN_MOVIES.length;
const horror = filterMovies(MAIN_MOVIES, { genre: "Horror" }).length;
const short = filterMovies(MAIN_MOVIES, { length: "short" }).length;
const unrated = MAIN_MOVIES.filter((movie) => !movie.rating).length;

const anime = ANIME_SERIES.length;
const oneSeason = filterSeries(ANIME_SERIES, { length: "one-season" }).length;
const longSeries = filterSeries(ANIME_SERIES, { length: "long" }).length;
const romance = filterSeries(ANIME_SERIES, { genre: "Romance" }).length;

const netflix = NETFLIX_MOVIES.length;
const netflixComedy = filterMovies(NETFLIX_MOVIES, { genre: "Comedy" }).length;
const netflixShort = filterMovies(NETFLIX_MOVIES, { length: "short" }).length;

const disney = DISNEY_MOVIES.length;
const collection = (genre: string) => filterMovies(DISNEY_MOVIES, { genre }).length;
const disneyG = DISNEY_MOVIES.filter((movie) => movie.rating === "G").length;
const disneyUnrated = DISNEY_MOVIES.filter((movie) => !movie.rating).length;

const vetoAnswer = (noun: string, plural: string) =>
	`Clique sur « Partager » et envoie le lien. Ton ami voit le même ${noun}. Il clique sur « Accepter et répondre » pour te dire oui, ou sur « Écarter » pour en tirer un autre. Les ${plural} écartés restent dans le lien, jusqu’aux ${MAX_SHARED_VETOES} derniers.`;

export const frPickerPages: PickerPages = {
	main: {
		sections: [
			{
				id: "fonctionnement",
				heading: "Comment marche le film aléatoire",
				paras: [
					`Ce film aléatoire sort d’une liste de ${main} films. Choisis un genre, une durée ou une classification par âge, puis clique sur « Lancer les dés ». Tu obtiens un film au hasard, avec son année, sa durée et un court résumé.`,
					`Les dés mélangent les genres exprès. L’horreur et Disney sont les deux plus gros groupes de la liste, alors ils sortent un peu moins souvent pour laisser leur chance aux autres. Le même film ne revient pas deux fois de suite, sauf s’il est le seul résultat.`,
					`Peu de temps ce soir ? ${short} films durent moins de 90 minutes. Le filtre « Âge » suit les classifications américaines, de G à R. Pour les films d’horreur, choisis le genre Horreur : ${horror} films, de Psychose et Shining à Hérédité et Nope.`,
					"Tu sais déjà sur quel service tu vas regarder ? Essaie la [Netflix Roulette](/fr/outils/film-netflix-aleatoire) ou le [film Disney aléatoire](/fr/outils/film-disney-aleatoire).",
				],
			},
			{
				id: "groupe",
				heading: "Tirer un film au hasard à plusieurs",
				paras: [
					"Lance les dés une fois, puis clique sur « Partager » et colle le lien dans le chat du groupe. Le suivant ouvre le même film. Il l’accepte ou l’écarte, puis fait suivre le lien. Un film écarté ne revient pas, même si quelqu’un relance.",
					"Mettez-vous d’accord sur un veto par personne avant de commencer. Sinon, la soirée peut passer à relancer. Si vous changez d’avis, « Rétablir les titres » remet tous les films écartés dans le tirage.",
				],
			},
			{
				id: "roulette",
				heading: "Roulette film ou roue : quelle différence ?",
				paras: [
					"Une roulette film ou une roue de films tourne sur une liste que tu tapes toi-même. C’est pratique quand le groupe a déjà trois ou quatre idées.",
					`Ici, la liste est déjà remplie et triée. Les ${main} films ont un genre, une durée et une classification, donc tu peux filtrer avant de tirer. Et chacun peut écarter le film proposé depuis son propre téléphone ou ordinateur. Utilise ces dés quand personne n’a d’idée.`,
				],
			},
			{
				id: "regarder",
				heading: "Regarder le film ensemble",
				paras: [
					`Vous êtes chacun chez vous ? Clique sur « Regarder » après un tirage. AniDachi est une extension pour Chrome sur ordinateur. Elle synchronise la lecture sur ${PLATFORMS}. Chacun lance le film avec son propre compte.`,
					`${frFree} Un film entier dure plus longtemps, alors vérifie la formule avant la soirée. Tout le pas à pas est sur [regarder un film ensemble à distance](/fr/regarder-des-films-ensemble).`,
				],
			},
		],
		list: {
			id: "liste",
			heading: `Les ${main} films du tirage`,
			intro: "Tous les films, rangés par genre. Liste mise à jour en décembre 2026. Chaque film n’a qu’un genre ici, donc une comédie qui fait peur peut se trouver dans Horreur. La liste ne dit pas où chaque film est disponible en streaming.",
		},
		faqHeading: "Questions fréquentes",
		faq: [
			{
				question: "Quel film regarder ce soir ?",
				answer: `Indique le temps dont tu disposes et le genre qui te tente, puis lance les dés. Si tout te va, tire parmi les ${main} films et garde le premier que tu n’as pas encore vu.`,
			},
			{
				question: "Peut-on tirer un film au hasard pour les enfants ?",
				answer: `Oui. Règle l’âge sur « G uniquement » ou « PG ou moins ». ${unrated} films n’ont pas de classification américaine dans notre liste. Ils sont masqués tant que ce filtre est actif. Vérifie quand même la classification avant de lancer le film.`,
			},
			{
				question: "Le tirage indique-t-il où le film est disponible ?",
				answer: "Non. Les catalogues changent selon le pays et le mois, et nous ne les suivons pas. Cherche le titre sur ton service avant de le choisir.",
			},
			{
				question: "Comment mes amis peuvent-ils écarter un film ?",
				answer: vetoAnswer("film", "films"),
			},
			{
				question: "D’où vient la liste de films ?",
				answer: "Les titres, années, durées, classifications et genres viennent de Wikidata. Nous avons écrit les résumés. C’est une liste fixe de films connus, donc les toutes dernières sorties peuvent manquer.",
			},
		],
	},
	anime: {
		sections: [
			{
				id: "fonctionnement",
				heading: "Comment marche l’anime aléatoire",
				paras: [
					`Cet anime aléatoire sort d’une liste de ${anime} séries. Choisis un genre, un nombre d’épisodes ou une décennie, puis clique sur « Lancer les dés ». Tu obtiens un animé au hasard, avec son année, son nombre d’épisodes et ses genres.`,
					"Si tu veux juste un animé à regarder ce soir, ne touche pas aux filtres et lance. Chaque série qui correspond a la même chance de sortir. Une série peut avoir jusqu’à trois genres, donc une comédie romantique apparaît dans Romance et dans Comédie. La même série ne revient pas deux fois de suite, sauf si c’est le seul résultat. Les films d’animation ne sont pas dans la liste.",
				],
			},
			{
				id: "groupe",
				heading: "Choisir un animé entre amis",
				paras: [
					"Lance les dés une fois, puis clique sur « Partager » et colle le lien dans le chat du groupe. Le suivant ouvre la même série. Il l’accepte ou l’écarte, puis fait suivre le lien. Une série écartée ne revient pas.",
					"Un veto chacun, c’est une bonne règle. Une série prend plus de temps qu’un film, alors il faut que tout le monde ait envie de la suivre. « Rétablir les titres » remet les séries écartées dans le tirage.",
				],
			},
			{
				id: "roulette",
				heading: "Roulette anime ou dés : quelle différence ?",
				paras: [
					"Une roulette anime tourne sur les noms que tu as tapés, souvent quelques dizaines. C’est bien quand le groupe a déjà une petite liste.",
					`Ces dés tirent parmi ${anime} séries déjà triées par genre, durée et décennie. Ils aident surtout quand personne n’a d’idée. Et chacun peut écarter la proposition avec le lien partagé.`,
				],
			},
			{
				id: "quoi-regarder",
				heading: "Quel animé regarder ?",
				paras: [
					`Commence par le temps que tu as. ${oneSeason} séries ont 13 épisodes ou moins, ce qui tient en un week-end. À environ 24 minutes l’épisode, 12 épisodes font près de cinq heures. ${longSeries} autres dépassent 100 épisodes : prévois-les plutôt comme un rendez-vous chaque semaine.`,
					`Choisis ensuite une ambiance. Il y a par exemple ${romance} séries romantiques. Pour une nouveauté, regarde [ce qui sort sur Crunchyroll cette semaine](/fr/outils/calendrier-crunchyroll).`,
				],
			},
			{
				id: "regarder",
				heading: "Regarder l’animé ensemble",
				paras: [
					`Vous êtes chacun chez vous ? Clique sur « Regarder » après un tirage. AniDachi est une extension pour Chrome sur ordinateur. Elle synchronise la lecture sur ${PLATFORMS}. Chacun lance l’épisode avec son propre compte.`,
					`${frFree} Le pas à pas pour les animés est sur la page [Crunchyroll watch party](/fr/crunchyroll-watch-party).`,
				],
			},
		],
		list: {
			id: "liste",
			heading: `Les ${anime} animés du tirage`,
			intro: "Toutes les séries, rangées par genre principal. Liste mise à jour en décembre 2026. Pour les séries en cours, le nombre d’épisodes peut évoluer. La liste ne dit pas où chaque série est disponible en streaming.",
		},
		faqHeading: "Questions fréquentes",
		faq: [
			{
				question: "Peut-on tirer un animé court ?",
				answer: `Oui. Règle la durée sur « Jusqu’à 13 épisodes » pour tirer parmi ${oneSeason} séries courtes. À environ 24 minutes l’épisode, 12 épisodes font près de cinq heures.`,
			},
			{
				question: "Le tirage indique-t-il où l’animé est disponible ?",
				answer: "Non. Les catalogues changent selon le pays et le mois, et nous ne les suivons pas. Cherche le titre sur ton service avant de le choisir.",
			},
			{
				question: "Tous les animés de la liste conviennent-ils aux enfants ?",
				answer: "Non. La liste contient des séries violentes et pour adultes, et il n’y a pas de filtre par âge. Vérifie la classification avant de regarder avec des enfants.",
			},
			{
				question: "Comment mes amis peuvent-ils écarter un animé ?",
				answer: vetoAnswer("animé", "animés"),
			},
			{
				question: "D’où vient la liste d’animés ?",
				answer: "Nous avons choisi les séries, fixé les genres et écrit les résumés. Les années, le nombre d’épisodes et les affiches viennent de TMDB. C’est une liste fixe de séries connues, donc les films et les toutes nouvelles séries n’y sont pas.",
			},
		],
	},
	netflix: {
		sections: [
			{
				id: "roulette",
				heading: "Une Netflix Roulette avec des films originaux",
				paras: [
					`Cette Netflix Roulette tire un film au hasard parmi ${netflix} films originaux Netflix. Choisis un genre ou une durée, clique sur « Lancer les dés », puis envoie le film à tes amis. Ils peuvent l’accepter ou l’écarter.`,
					"Beaucoup de roulettes Netflix tombent sur un film que ton pays n’a pas. Celle-ci ne garde que des films que Netflix a sortis lui-même, comme Roma, Marriage Story, Bird Box ou The Old Guard. La liste est courte, mais tu as moins de risque de tirer un film que tu ne peux pas ouvrir.",
					"Le même film ne revient pas deux fois de suite, sauf s’il est le seul résultat. Si un tirage ne te plaît pas, clique sur « Relancer ». Le film reste dans la liste. Pour qu’il ne sorte plus, clique sur « Écarter ».",
				],
			},
			{
				id: "filtres",
				heading: "Les filtres de la Netflix Roulette",
				paras: [
					`Il y a deux filtres : le genre et la durée. La comédie est le plus gros groupe, avec ${netflixComedy} films. Pour un film court, choisis « Moins de 90 min » : ${netflixShort} films correspondent.`,
					"Il n’y a pas de filtre par âge, parce que la plupart de ces films n’ont pas de classification américaine dans nos données. Vérifie la classification sur Netflix avant de regarder avec des enfants.",
					"Tu veux plus de choix ? Le [film aléatoire](/fr/outils/film-aleatoire) tire parmi des films de tous les studios.",
				],
			},
			{
				id: "groupe",
				heading: "Choisir un film Netflix à plusieurs",
				paras: [
					"Clique sur « Partager » et envoie le lien au groupe. Tes amis voient le même film. Chacun peut l’accepter ou l’écarter, et un film écarté ne revient pas dans le tirage.",
					"Une roue classique tourne sur une liste que tu dois remplir toi-même. Ici, les films sont déjà là, avec leur genre et leur durée. Et le veto passe par le lien, donc chacun donne son avis depuis chez lui.",
				],
			},
			{
				id: "regarder",
				heading: "Regarder le film ensemble sur Netflix",
				paras: [
					"Tes amis sont dans d’autres villes ? Lance une [Netflix watch party](/fr/netflix-watch-party) avec AniDachi dans Chrome sur ordinateur. Chacun ouvre le film sur son propre compte Netflix, et le salon garde tout le monde à la même seconde.",
					`${frFree} Un film entier dure plus longtemps, alors vérifie la formule avant la soirée.`,
				],
			},
		],
		list: {
			id: "liste",
			heading: `Les ${netflix} films Netflix du tirage`,
			intro: "Tous les films originaux Netflix de la liste, rangés par genre. Liste mise à jour en décembre 2026. Nous ne vérifions pas le catalogue de chaque pays.",
		},
		faqHeading: "Questions fréquentes",
		faq: [
			{
				question: "La Netflix Roulette tire-t-elle dans tout le catalogue Netflix ?",
				answer: `Non. Elle tire parmi ${netflix} films sortis comme originaux Netflix. Les films sous licence changent selon le pays, alors nous les avons laissés de côté.`,
			},
			{
				question: "Ces films sont-ils sur Netflix dans mon pays ?",
				answer: "Nous ne vérifions pas chaque pays. Les originaux sont en général plus largement disponibles que les films sous licence. Cherche quand même le titre sur Netflix avant d’inviter du monde.",
			},
			{
				question: "Quel film Netflix regarder ce soir ?",
				answer: `Choisis la durée qui te convient et un genre, puis lance les dés. Si tout te va, tire parmi les ${netflix} films et garde le premier que tu n’as pas encore vu.`,
			},
			{
				question: "Peut-on tirer une série Netflix au hasard ?",
				answer: "Non, seulement des films, pour finir en une soirée. Pour une série, essaie l’anime aléatoire.",
			},
			{
				question: "Comment mes amis peuvent-ils écarter le film ?",
				answer: vetoAnswer("film", "films"),
			},
			{
				question: "Faut-il un compte Netflix pour regarder ensemble ?",
				answer: "Chacun a besoin de son propre accès à Netflix. AniDachi synchronise la lecture dans Chrome sur ordinateur. L’extension ne diffuse pas le film à tes amis.",
			},
		],
	},
	disney: {
		sections: [
			{
				id: "fonctionnement",
				heading: "Comment marche le film Disney aléatoire",
				paras: [
					`Ce film Disney aléatoire sort d’une liste de ${disney} films de Disney, Pixar, Marvel Studios et Lucasfilm. Choisis une collection, une décennie ou une classification par âge, clique sur « Lancer les dés », puis laisse tes amis accepter ou écarter le film.`,
					"Il n’y a pas de filtre de durée ici. Les filtres sont la collection, la décennie et l’âge. Le même film ne revient pas deux fois de suite, sauf s’il est le seul résultat. « Relancer » garde le film dans la liste, « Écarter » le retire du tirage.",
				],
			},
			{
				id: "roue",
				heading: "Une roue Disney déjà remplie",
				paras: [
					`Avec beaucoup de roues, il faut taper chaque titre avant de tourner. Ces dés sont déjà remplis : ${collection("Disney animation")} films d’animation Disney, ${collection("Live action")} films en prises de vues réelles, ${collection("Pixar")} films Pixar, ${collection("Marvel Studios")} films Marvel Studios et ${collection("Star Wars")} films Star Wars.`,
					"Une roue reste pratique si ta famille a déjà une petite liste. Les dés servent quand personne ne sait quoi choisir. Et le lien partagé permet à chacun d’écarter un film.",
				],
			},
			{
				id: "decennie",
				heading: "Tirer par décennie pour un marathon",
				paras: [
					"Choisis une décennie et lance trois fois pour une soirée à thème. Les années 1990 donnent par exemple Aladdin, Le Roi lion et Mulan. Certains titres existent deux fois, en film d’animation et en remake en prises de vues réelles. Regarde l’année sous le titre.",
					`Pour les petits, règle l’âge sur « G uniquement » : ${disneyG} films correspondent. Pour plus que Disney, utilise le [film aléatoire](/fr/outils/film-aleatoire).`,
				],
			},
			{
				id: "groupe",
				heading: "Choisir un film Disney en famille",
				paras: [
					"Clique sur « Partager » et envoie le lien. Chacun voit le même film et peut l’accepter ou l’écarter. Un film écarté ne revient pas dans le tirage. Un veto par personne évite que la soirée passe à relancer.",
					"Les enfants veulent toujours le même film ? Laisse-les écarter un titre chacun, puis lance les dés une dernière fois. « Rétablir les titres » remet tous les films écartés dans le tirage pour la prochaine fois.",
				],
			},
			{
				id: "regarder",
				heading: "Regarder le film ensemble sur Disney+",
				paras: [
					"La famille habite dans une autre ville ? Lance une [Disney Plus watch party](/fr/disney-plus-watch-party) avec AniDachi dans Chrome sur ordinateur. Chaque foyer lance le film avec son propre accès Disney+, et la lecture, la pause et l’avance restent synchronisées.",
					`${frFree} Un film entier dure plus longtemps, alors vérifie la formule avant la soirée.`,
				],
			},
		],
		list: {
			id: "liste",
			heading: `Les ${disney} films Disney du tirage`,
			intro: "Tous les films de la liste, rangés par collection. Liste mise à jour en décembre 2026. Nous ne suivons pas le catalogue Disney+, qui change aussi selon le pays.",
		},
		faqHeading: "Questions fréquentes",
		faq: [
			{
				question: "Quel film Disney regarder ce soir ?",
				answer: "Choisis une collection ou une décennie, puis lance les dés. Si le groupe n’arrive pas à se décider, donne un veto à chacun et gardez le premier film qui reste.",
			},
			{
				question: "Peut-on tirer seulement des films Pixar ou Marvel ?",
				answer: `Oui. Règle la collection sur Pixar (${collection("Pixar")} films), Marvel Studios (${collection("Marvel Studios")}) ou Star Wars (${collection("Star Wars")}).`,
			},
			{
				question: "Tous ces films sont-ils sur Disney+ ?",
				answer: "Nous ne suivons pas les catalogues, donc nous ne pouvons pas le promettre. Le catalogue change aussi selon le pays. Cherche le titre sur Disney+ avant d’inviter du monde.",
			},
			{
				question: "Peut-on choisir un film pour les jeunes enfants ?",
				answer: `Règle l’âge sur « G uniquement » pour tirer parmi ${disneyG} films. ${disneyUnrated} films n’ont pas de classification américaine dans notre liste. Ils sont masqués tant qu’un filtre d’âge est actif.`,
			},
			{
				question: "Comment mes amis peuvent-ils écarter un film ?",
				answer: vetoAnswer("film", "films"),
			},
		],
	},
};
