import { getPlanPolicy } from "@anidachi/protocol";
import { frHomeFAQ } from "./fr-home";
import type { LandingBlock, LandingLocale, LandingPage } from "./landing";

/**
 * French platform hubs, the Netflix on Discord guide and the films page, on the same blocks as the
 * Brazilian pages. Targets: lib/seo-onpage/targets.ts. Keyword Planner exact, French, France +
 * Belgium, Switzerland and Canada, 17 Dec 2026. Facts come from the English partner of each page
 * (checked 30 Nov and 1 Dec 2026); the Teleparty price was checked again on 17 Dec 2026.
 * "netflix party" stays out of titles and H1s (ANI-37).
 */
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const install = {
	name: "Installe AniDachi",
	text: "Ajoute l’extension à Chrome sur ton ordinateur et connecte-toi à AniDachi. Tes amis font de même.",
};
const createRoom = {
	name: "Crée le salon",
	text: "Clique sur la capsule AniDachi, en haut à droite du lecteur, puis sur « Créer un salon ».",
};
const invite = (title: string) => ({
	name: "Envoie l’invitation",
	text: `Partage le lien ou le code à six chiffres. Tes amis entrent gratuitement, ouvrent ${title} avec leur propre compte et regardent en même temps que toi.`,
});

const TELEPARTY_SUPPORT = { href: "https://www.teleparty.com/support", label: "FAQ de Teleparty" };
const DISCORD_GUIDE = "/fr/netflix-sur-discord";
const CHECKED = "entre le 30 novembre et le 17 décembre 2026";

const discordScreen = "Souvent noire (vidéo avec DRM)";
const hostQuestion = {
	question: "Qui contrôle la lecture ?",
	answer:
		"L’hôte. Quand il lance la lecture, met en pause ou avance, la vidéo suit pour tout le salon. Les invités peuvent demander une pause dans le chat ou pendant l’appel.",
};
const roomGrid = [
	{ title: "Chacun sur son compte", body: "Personne ne reçoit une copie de l’écran d’un autre. Chaque lecteur affiche la vidéo d’origine." },
	{ title: "Appels inclus", body: "Le chat, les réactions, la voix et la vidéo sont à côté du lecteur, sans formule supplémentaire." },
	{ title: "Tes amis entrent gratuitement", body: "C’est la formule de l’hôte qui fixe la taille du salon." },
];

export const frLanding: LandingLocale = {
	locale: "fr",
	home: "Accueil",
	faqLabel: "Questions fréquentes",
	date: "2026-12-17",
	rooms: `Jusqu’à ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) ou ${PRO_ROOM} (Pro)`,
	free: `Free : 30 minutes par jour pour ${FREE_ROOM} personnes maximum ; Plus et Pro sans limite quotidienne`,
	price: {
		id: "price",
		heading: "AniDachi est-il gratuit ?",
		toc: "C’est gratuit ?",
		paras: [
			"Oui, pour commencer. Avec Free, tu crées des salons pour {FREE_ROOM} personnes maximum, toi compris, et tu regardes en groupe 30 minutes par jour. Tes invités entrent gratuitement. Avec Plus ou Pro, il n’y a pas de limite quotidienne. [Comparer les offres](/fr/tarifs).",
		],
	},
	phone: {
		id: "phone",
		heading: "Ça marche sur téléphone ou sur la télé ?",
		toc: "Téléphone ou télé",
		paras: [
			"Avec AniDachi, non. L’extension fonctionne dans Chrome sur ordinateur, et il n’existe pas d’application pour téléphone ou téléviseur. Si quelqu’un reçoit l’invitation sur son téléphone, il peut ouvrir le même lien sur son ordinateur.",
		],
	},
	faq: [frHomeFAQ[5], frHomeFAQ[7], frHomeFAQ[8]],
	more: {
		heading: "D’autres façons de regarder ensemble",
		intro:
			"AniDachi fonctionne aussi avec Prime Video, Disney+, HBO Max et YouTube. Si tu débutes, commence par [regarder des films, des séries et des animés ensemble](/fr).",
	},
	links: [
		{ href: "/fr/netflix-watch-party", label: "Watch party Netflix" },
		{ href: "/fr/crunchyroll-watch-party", label: "Crunchyroll watch party" },
		{ href: DISCORD_GUIDE, label: "Stream Netflix sur Discord" },
		{ href: "/fr/regarder-des-films-ensemble", label: "Regarder un film ensemble à distance" },
		{ href: "/fr/outils/calendrier-crunchyroll", label: "Calendrier Crunchyroll" },
	],
	huluLabel: "Hulu sur Disney+",
	sources: (checked) => `Sources consultées ${checked} :`,
	disclaimer: (names) => `AniDachi n’est affilié ni à ${names}.`,
	affiliates: (name) => `${name} ni à Teleparty`,
};

const discordBlock = (service: string): LandingBlock => ({
	id: "discord",
	heading: `${service} sur Discord`,
	toc: `${service} sur Discord`,
	paras: [
		`Si tu partages ${service} dans un appel Discord, tes amis voient souvent un écran noir, même s’ils entendent le son. C’est le DRM qui protège la vidéo. Vous pouvez rester sur Discord pour parler et lancer le titre chacun sur votre compte, synchronisé avec AniDachi.`,
		`Les étapes et les réglages à essayer sont dans [stream Netflix sur Discord](${DISCORD_GUIDE}).`,
	],
});

export const frPages = {
	netflix: {
		en: "/netflix-watch-party",
		name: "Netflix",
		title: "Watch Party Netflix : regarder Netflix ensemble à distance",
		description:
			"Organise une watch party Netflix dans Chrome : chacun regarde sur son compte, en même temps, avec chat et appels. Tes amis entrent gratuitement.",
		h1: "Watch Party Netflix",
		heroLead: "Netflix n’a pas de bouton watch party. AniDachi en ajoute un pour regarder Netflix ensemble à distance.",
		cta: "Créer une watch party Netflix",
		answer: {
			strong:
				"Netflix n’a pas de watch party intégrée. Pour regarder Netflix ensemble à distance, AniDachi synchronise le film ou l’épisode dans Chrome sur ordinateur : chacun regarde sur son propre compte Netflix.",
			rest: "Le salon comprend un chat, des réactions et des appels audio et vidéo. Tes amis entrent gratuitement.",
		},
		howto: {
			heading: "Comment regarder Netflix ensemble : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{
					name: "Ouvre le titre sur Netflix",
					text: "Connecte-toi à ton compte Netflix et lance le film ou l’épisode. L’adresse doit afficher netflix.com/watch/ suivi d’un numéro.",
				},
				createRoom,
				invite("le même titre"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Netflix a-t-il une watch party ?",
				toc: "Netflix a-t-il une watch party ?",
				paras: [
					"Non. Le 30 novembre 2026, nous avons consulté le Centre d’aide de Netflix : il ne mentionnait aucune fonction pour regarder en groupe ou synchroniser la lecture. Il faut donc un outil à part, comme AniDachi ou Teleparty, ou un partage d’écran pendant un appel.",
				],
			},
			{
				id: "with-friends",
				heading: "Regarder Netflix à distance avec des amis",
				toc: "À distance",
				paras: [
					"Chacun ouvre le même titre sur son compte Netflix, dans Chrome sur ordinateur. Une personne crée le salon et envoie l’invitation. Ensuite, tous les lecteurs restent au même moment du film.",
					"Vous pouvez parler dans l’appel du salon ou rester sur Discord. Un salon Free accueille {FREE_ROOM} personnes maximum, hôte compris. Si vous vivez dans des fuseaux horaires différents, fixez une heure et ouvrez le titre quelques minutes avant.",
				],
			},
			{
				id: "account",
				heading: "Chacun a-t-il besoin d’un compte Netflix ?",
				toc: "Faut-il un compte ?",
				paras: [
					"Oui. Les extensions qui synchronisent Netflix fonctionnent toutes ainsi : le navigateur de chaque personne lit le titre directement depuis Netflix. C’est vrai pour AniDachi comme pour Teleparty.",
					"Et prêter son mot de passe ? Le Centre d’aide de Netflix précise qu’un compte est réservé aux personnes du même foyer. Les amis qui vivent ailleurs ont besoin du leur. Le compte AniDachi, c’est autre chose : tes invités rejoignent le salon avec un compte Free.",
				],
				grid: roomGrid,
			},
			{
				id: "not-working",
				heading: "La watch party Netflix ne marche pas ?",
				toc: "Ça ne marche pas ?",
				paras: ["Le plus souvent, quelqu’un est sur une autre page ou un autre épisode. Parcourez cette liste avant de réinstaller quoi que ce soit."],
				bullets: [
					{ title: "Mauvaise page", body: "AniDachi fonctionne dans le lecteur, sur netflix.com/watch/. Depuis la page d’accueil ou la fiche du titre, il faut d’abord lancer la lecture." },
					{ title: "Autre épisode", body: "Annoncez la saison et l’épisode à voix haute. L’épisode 3 ne peut pas être synchronisé avec le 4." },
					{ title: "Catalogue d’un autre pays", body: "Les titres Netflix varient selon le pays. Si quelqu’un ne trouve pas le film, choisissez-en un que tout le monde peut ouvrir." },
					{ title: "Profil", body: "Un profil enfant ou une limite d’âge peut masquer le titre. Passez sur un profil qui l’affiche." },
					{ title: "Navigateur", body: "Utilisez Chrome sur ordinateur. AniDachi ne fonctionne ni dans Safari, ni dans Firefox, ni dans les applications Netflix." },
					{ title: "La capsule n’apparaît pas", body: "Vérifie que l’extension est activée dans Chrome, puis recharge l’onglet Netflix." },
				],
			},
			{
				id: "netflix-party",
				heading: "Qu’est devenu Netflix Party ?",
				toc: "Netflix Party",
				paras: [
					"Netflix Party s’appelle Teleparty depuis octobre 2020, quand l’extension s’est ouverte à d’autres services. Elle n’a jamais appartenu à Netflix : c’était une extension Chrome d’un autre éditeur, avec un chat à côté du lecteur. Sa page sur le Chrome Web Store s’intitule toujours « Netflix Party is now Teleparty ».",
					"Aujourd’hui, tu peux organiser une Netflix party avec Teleparty ou avec AniDachi. Dans les deux cas, chacun regarde sur son compte Netflix et la lecture est synchronisée.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty ou Discord pour Netflix ?",
				toc: "Comparatif",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "discord", label: "Partage sur Discord" },
					],
					rows: [
						{ feature: "Où ça marche", values: { anidachi: "Chrome sur ordinateur", teleparty: "Navigateur ; applis mobiles", discord: "Appel sur ordinateur" } },
						{ feature: "Image de Netflix", values: { anidachi: "Lecteur de chacun", teleparty: "Lecteur de chacun", discord: discordScreen } },
						{ feature: "Appels audio et vidéo", values: { anidachi: "Inclus dans le salon", teleparty: "Premium uniquement", discord: "Oui, dans l’appel" } },
						{ feature: "Personnes par séance", values: { anidachi: "{ROOMS}", teleparty: "Plus de 1 000", discord: "Jusqu’à 50 par diffusion Go Live" } },
						{ feature: "Prix pour l’hôte", values: { anidachi: "{FREE}", teleparty: "Gratuit ; Premium 6,59 $ par mois", discord: "Gratuit ; Nitro pour une meilleure qualité" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty pour Netflix",
				toc: "Teleparty",
				paras: [
					"La version gratuite de Teleparty synchronise Netflix et ajoute un chat écrit. Les appels audio et vidéo demandent Teleparty Premium : 6,59 $ par mois ou 47,88 $ par an, selon sa FAQ consultée le 17 décembre 2026. Choisis Teleparty si quelqu’un regarde sur téléphone ou si vous êtes très nombreux. Choisis AniDachi si vous voulez vous voir et vous entendre sans payer pour les appels. Plus de détails dans [Teleparty est-il gratuit et sûr ? (en anglais)](/guides/is-teleparty-free).",
				],
			},
		],
		after: [discordBlock("Netflix")],
		ctaBand: {
			heading: "Regardez ensemble votre prochain film Netflix",
			body: "Ouvre le salon sur le film ou l’épisode choisi, puis envoie l’invitation.",
		},
		faq: [
			{
				question: "Netflix Party existe-t-il encore ?",
				answer:
					"Plus sous ce nom. Netflix Party était une extension Chrome d’un autre éditeur, appelée Teleparty depuis 2020. Pour une Netflix party, tu peux utiliser Teleparty ou AniDachi : chacun regarde sur son compte Netflix et la lecture est synchronisée.",
			},
			{
				question: "Peut-on faire une watch party Netflix sur téléphone ?",
				answer:
					"Avec AniDachi, non : l’extension fonctionne dans Chrome sur ordinateur. Teleparty propose des applications Android et iOS, d’après sa page d’aide, si ton groupe regarde sur téléphone.",
			},
			hostQuestion,
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://chromewebstore.google.com/detail/netflix-party-is-now-tele/oocalimimngaihdkbihfgmpkcpnmlaoa", label: "Teleparty sur le Chrome Web Store" },
			{ href: "https://help.netflix.com/fr/node/123277", label: "Centre d’aide de Netflix : partage du compte" },
		],
		checked: CHECKED,
		anchor: "Watch party Netflix",
	},

	crunchyroll: {
		en: "/watch-crunchyroll-together",
		name: "Crunchyroll",
		title: "Crunchyroll Watch Party : regarder des animés ensemble",
		description:
			"Organise une Crunchyroll watch party dans Chrome : regardez des animés ensemble, chacun sur son compte, avec chat et appels. Possible avec Free.",
		h1: "Crunchyroll Watch Party",
		heroLead: "Regardez des animés ensemble dans Chrome sur ordinateur. AniDachi synchronise l’épisode et vous laisse en discuter.",
		cta: "Créer une Crunchyroll watch party",
		answer: {
			strong:
				"Pour une Crunchyroll watch party sur ordinateur, utilisez AniDachi dans Chrome : chacun regarde l’épisode sur son propre compte Crunchyroll, en même temps, avec chat, réactions et appels.",
			rest: "La solution de Crunchyroll est SharePlay, qui ne fonctionne que sur iPhone, iPad et Apple TV pendant un appel FaceTime.",
		},
		howto: {
			heading: "Comment regarder Crunchyroll ensemble : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre l’épisode sur Crunchyroll", text: "Connecte-toi à ton compte et lance l’épisode. Mettez-vous d’accord avant sur la saison et le numéro." },
				createRoom,
				invite("le même épisode"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Crunchyroll a-t-il une watch party ?",
				toc: "Crunchyroll a-t-il une watch party ?",
				paras: [
					"Dans le navigateur, non. Les applications Crunchyroll pour iPhone, iPad et Apple TV prennent en charge SharePlay pendant un appel FaceTime. Tout le monde doit donc avoir un appareil Apple et son propre abonnement. Sur ordinateur, il faut une extension Chrome comme AniDachi.",
				],
			},
			{
				id: "crunchyroll-party",
				heading: "Qu’est devenue l’extension Crunchyroll Party ?",
				toc: "L’extension Crunchyroll Party",
				paras: [
					"Crunchyroll Party n’a jamais été un produit de Crunchyroll. Plusieurs extensions non officielles ont porté ce nom. La plus connue, avec environ 10 000 utilisateurs, a quitté le Chrome Web Store le 29 mars 2025, et Chrome-Stats cite un logiciel malveillant comme motif. Il reste de plus petites extensions aux noms proches : vérifie qui les publie avant de les installer.",
					"AniDachi synchronise aussi Crunchyroll et propose un chat. Les appels audio et vidéo sont inclus.",
				],
			},
			{
				id: "with-friends",
				heading: "Regarder des animés ensemble à distance",
				toc: "À distance",
				paras: [
					"Tout le monde ouvre le même épisode sur son compte Crunchyroll, dans Chrome sur ordinateur. Une personne crée le salon et envoie l’invitation. Si l’hôte met en pause pour commenter une scène, la pause s’applique à tous.",
					"Chacun choisit l’audio et les sous-titres proposés dans sa région. Si certains regardent en VF et d’autres en VOSTFR, comparez la durée de l’épisode avant de commencer. Pour voir ce qui sort cette semaine, consultez le [calendrier Crunchyroll](/fr/outils/calendrier-crunchyroll).",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, SharePlay ou Discord pour Crunchyroll ?",
				toc: "Comparatif",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "shareplay", label: "SharePlay" },
						{ id: "discord", label: "Partage sur Discord" },
					],
					rows: [
						{ feature: "Où ça marche", values: { anidachi: "Chrome sur ordinateur", teleparty: "Extension, Premium uniquement", shareplay: "iPhone, iPad et Apple TV sur FaceTime", discord: "Appel sur ordinateur" } },
						{ feature: "Image de Crunchyroll", values: { anidachi: "Lecteur de chacun", teleparty: "Lecteur de chacun", shareplay: "Lecteur de chacun", discord: discordScreen } },
						{ feature: "Appels audio et vidéo", values: { anidachi: "Inclus dans le salon", teleparty: "Premium uniquement", shareplay: "Sur FaceTime", discord: "Oui, dans l’appel" } },
						{ feature: "Prix pour l’hôte", values: { anidachi: "{FREE}", teleparty: "Premium 6,59 $ par mois", shareplay: "L’abonnement Crunchyroll de chacun", discord: "Gratuit ; Nitro pour une meilleure qualité" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty pour Crunchyroll",
				toc: "Teleparty",
				paras: [
					"Teleparty ne fonctionne avec Crunchyroll que si l’hôte paie Teleparty Premium : 6,59 $ par mois ou 47,88 $ par an, selon sa FAQ consultée le 17 décembre 2026. Les invités entrent gratuitement. AniDachi fonctionne avec Crunchyroll dès la formule Free, appels compris.",
				],
			},
			{
				id: "account",
				heading: "Chacun a-t-il besoin d’un abonnement Crunchyroll ?",
				toc: "Faut-il un abonnement ?",
				paras: [
					"Oui. AniDachi synchronise des lecteurs séparés, et personne ne reçoit la vidéo d’un autre. Chaque ami a besoin de son propre abonnement Crunchyroll, et l’épisode doit être disponible dans son pays. Fan, l’abonnement le moins cher, suffit.",
				],
				grid: [{ title: "L’abonnement Fan suffit", body: "Pas besoin d’un abonnement Crunchyroll supérieur pour utiliser le salon." }, ...roomGrid.slice(1)],
			},
		],
		after: [discordBlock("Crunchyroll")],
		ctaBand: {
			heading: "Regardez le prochain épisode ensemble",
			body: "Ouvre le salon sur l’épisode choisi, puis envoie l’invitation.",
		},
		faq: [
			{
				question: "Faut-il Teleparty Premium pour regarder Crunchyroll ensemble ?",
				answer: "Seulement si tu utilises Teleparty, qui réserve Crunchyroll à sa formule Premium. Avec AniDachi, tu peux créer le salon avec Free et tes invités entrent gratuitement.",
			},
			{
				question: "Peut-on regarder en VF ou en VOSTFR ?",
				answer: "Oui. Chacun choisit l’audio et les sous-titres que Crunchyroll propose dans sa région. Vérifiez que les versions ont la même durée.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.crunchyroll.com/news/latest/2022/2/28/crunchyroll-ios-app-lets-you-watch-together-with-shareplay-support", label: "Crunchyroll News : prise en charge de SharePlay" },
			TELEPARTY_SUPPORT,
			{ href: "https://chrome-stats.com/d/doiccohjdlfcjejcpoddcolekfgipkna", label: "Chrome-Stats : l’extension Crunchyroll Party retirée" },
		],
		checked: CHECKED,
		anchor: "Crunchyroll watch party",
	},

	discord: {
		en: "/guides/how-to-screen-share-netflix-on-discord",
		name: "Netflix",
		title: "Stream Netflix sur Discord sans écran noir",
		description:
			"Stream Netflix sur Discord étape par étape, pourquoi l’écran reste noir et comment regarder le film en même temps tout en parlant sur Discord.",
		h1: "Stream Netflix sur Discord",
		heroLead: "Sur Discord, Netflix s’affiche souvent en écran noir. Gardez Discord pour parler et regardez le film en même temps, chacun sur son compte.",
		cta: "Regarder Netflix ensemble",
		answer: {
			strong:
				"Pour faire un stream Netflix sur Discord, ouvre le film dans Chrome et partage la fenêtre avec Go Live. Comme la vidéo de Netflix est protégée par un DRM, tes amis voient souvent un écran noir. Désactiver l’accélération matérielle aide parfois, mais pas toujours.",
			rest: "La solution sans partage d’écran : restez en appel sur Discord et regardez le film chacun sur votre compte Netflix, synchronisé avec AniDachi dans Chrome.",
		},
		howto: {
			heading: "Regarder Netflix sur Discord sans écran noir : étape par étape",
			toc: "Étape par étape",
			steps: [
				{
					name: "Restez en appel sur Discord",
					text: "Gardez votre salon vocal, votre appel privé ou votre groupe habituel. Ne partagez pas l’onglet Netflix : Discord ne transporte que vos voix.",
				},
				install,
				{
					name: "Ouvrez le même titre, chacun sur son compte",
					text: "Chacun se connecte à son compte Netflix dans Chrome et ouvre le même film ou le même épisode.",
				},
				{
					name: "Crée le salon et colle l’invitation dans Discord",
					text: "Clique sur la capsule AniDachi, en haut à droite du lecteur, puis sur « Créer un salon ». Colle le lien dans le chat Discord. Tes amis entrent gratuitement et la vidéo est synchronisée.",
				},
			],
		},
		before: [
			{
				id: "why-black",
				heading: "Pourquoi Discord affiche un écran noir",
				toc: "Pourquoi l’écran est noir",
				paras: [
					"Quand tu partages ton écran, Discord filme l’image d’une fenêtre et l’envoie aux autres. Pour un jeu ou un site web, ça marche bien.",
					"Netflix protège sa vidéo. Dans Chrome, il utilise un module appelé Widevine, et la vidéo protégée n’apparaît pas dans une capture d’écran. Discord capte ce qu’il y a autour, comme les sous-titres, la barre de progression et le curseur, et laisse un rectangle noir à la place du film. Le son passe par un autre chemin : tes amis entendent donc souvent le film sans le voir.",
					"Ce n’est ni un bug de Discord ni un problème de carte graphique. Avec Prime Video, Disney+, HBO Max et Crunchyroll, c’est pareil.",
				],
			},
			{
				id: "go-live",
				heading: "Comment partager Netflix sur Discord avec Go Live",
				toc: "Go Live",
				paras: ["Go Live fonctionne de la même façon dans un salon vocal et dans un appel privé. Utilise l’application Discord sur Windows ou macOS pour que tes amis entendent le film."],
				steps: [
					{ name: "Rejoins un salon vocal ou lance un appel", text: "Sur un serveur, rejoins un salon vocal où tu as le droit de diffuser. En message privé, lance l’appel avec l’icône de téléphone ou de caméra." },
					{ name: "Ouvre Netflix dans Chrome", text: "Lance le film ou l’épisode dans une fenêtre Chrome." },
					{ name: "Clique sur l’icône de partage d’écran", text: "Sur un serveur, elle se trouve dans le panneau vocal, en bas à gauche. Dans un appel privé, elle est dans les commandes de l’appel." },
					{ name: "Choisis la fenêtre Chrome et diffuse", text: "Choisis la fenêtre ou l’écran entier, puis la qualité. Sans Nitro, le maximum est de 720p et 30 images par seconde." },
				],
			},
			{
				id: "fix-black-screen",
				heading: "Enlever l’écran noir : l’accélération matérielle",
				toc: "Enlever l’écran noir",
				paras: [
					"Si tes amis voient un rectangle noir, l’essai habituel consiste à désactiver deux réglages : l’accélération graphique de Chrome et l’accélération matérielle de Discord. Chez certaines personnes, l’image revient.",
				],
				steps: [
					{ name: "Désactive l’accélération dans Chrome", text: "Ouvre les Paramètres, va dans Système, désactive « Utiliser l’accélération graphique si disponible » et relance Chrome." },
					{ name: "Désactive l’accélération dans Discord", text: "Ouvre les paramètres utilisateur avec l’icône d’engrenage, va dans Voix et vidéo et désactive l’accélération matérielle." },
					{ name: "Partage à nouveau la fenêtre", text: "Lance le film, partage encore la fenêtre Chrome et demande si l’image s’affiche." },
					{ name: "Réactive le réglage de Chrome", text: "À la fin du film, réactive-le. Chrome fonctionne mieux avec." },
				],
				note: "Cela ne marche pas toujours. Le résultat dépend du navigateur, de l’ordinateur et de la carte graphique, et une mise à jour peut tout changer. Même quand l’image s’affiche, tes amis voient une copie en léger décalage et seule la personne qui diffuse peut mettre en pause. Les Conditions d’utilisation de Netflix réservent aussi le compte à ton foyer.",
			},
			{
				id: "compare",
				heading: "Partage d’écran, ou Discord avec AniDachi ?",
				toc: "Comparatif",
				compare: {
					columns: [
						{ id: "share", label: "Partage d’écran" },
						{ id: "anidachi", label: "Voix sur Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Image de Netflix", values: { share: "Souvent noire ; s’affiche parfois sans accélération", anidachi: "Lecteur Netflix de chacun" } },
						{ feature: "Qualité", values: { share: "Jusqu’à 720p et 30 i/s ; avec Nitro, jusqu’à 4K et 60 i/s", anidachi: "Celle de l’abonnement et de la connexion de chacun" } },
						{ feature: "Décalage", values: { share: "Tes amis voient une copie en retard", anidachi: "Tous les lecteurs au même moment" } },
						{ feature: "Chacun a-t-il besoin de Netflix ?", values: { share: "Les conditions de Netflix limitent le compte à un foyer", anidachi: "Oui, chacun utilise son compte" } },
						{ feature: "Personnes", values: { share: "Jusqu’à 50 par diffusion Go Live", anidachi: "{ROOMS}" } },
						{ feature: "Prix", values: { share: "Gratuit ; Nitro pour une meilleure qualité", anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "mobile",
				heading: "Peut-on partager Netflix sur Discord depuis un téléphone ?",
				toc: "Sur téléphone",
				paras: [
					"Non. L’aide de Discord sur le partage d’écran mobile indique que Netflix n’autorise le partage ni de l’image ni du son depuis l’application.",
					"AniDachi n’a pas non plus d’application mobile. En revanche, vous pouvez utiliser deux appareils : l’appel Discord sur le téléphone et le film sur l’ordinateur, synchronisé avec AniDachi.",
				],
			},
			{
				id: "movies",
				heading: "Comment regarder un film sur Discord",
				toc: "Un film sur Discord",
				paras: [
					"Discord propose une activité pour regarder des vidéos à plusieurs, Watch Together, mais elle ne lit que YouTube. Elle n’utilise pas ton compte YouTube : tu verras donc des publicités même avec Premium.",
					"Pour une vidéo YouTube, c’est le plus rapide. Pour un film Netflix, gardez Discord pour parler et ouvrez un salon AniDachi pour la vidéo. Commencez par la [watch party Netflix](/fr/netflix-watch-party).",
				],
			},
		],
		after: [],
		phone: false,
		ctaBand: {
			heading: "Regardez Netflix ensemble, sans écran noir",
			body: "Restez sur Discord pour parler et ouvrez un salon AniDachi sur le film.",
		},
		faq: [
			{
				question: "Pourquoi Netflix est-il noir sur Discord ?",
				answer: "Netflix protège la vidéo avec Widevine. Discord capture la fenêtre, mais pas la vidéo protégée. Tes amis voient donc un rectangle noir, même s’ils entendent le son.",
			},
			{
				question: "Désactiver l’accélération matérielle enlève-t-il l’écran noir ?",
				answer: "Parfois. Cela dépend du navigateur, de l’ordinateur et de la carte graphique, et une mise à jour peut annuler l’effet. Réactive le réglage de Chrome après le film.",
			},
			{
				question: "Est-il illégal de diffuser Netflix sur Discord ?",
				answer: "Nous ne donnons pas de conseil juridique. Les Conditions d’utilisation de Netflix réservent le service à un usage personnel, au sein du foyer, et interdisent de contourner la protection du contenu. Si chacun regarde sur son compte, le partage d’écran devient inutile.",
			},
			{
				question: "Tout le monde doit-il avoir Netflix ?",
				answer: "Oui, pour regarder en même temps. Chacun a besoin de son compte Netflix, et le titre doit être disponible dans son pays. Le salon AniDachi est gratuit pour les invités.",
			},
		],
		sources: [
			{ href: "https://support.discord.com/hc/fr/articles/360040816151", label: "Discord : Go Live et partage d’écran" },
			{ href: "https://support.discord.com/hc/fr/articles/360058862134", label: "Discord : partage d’écran sur mobile" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord : Watch Together FAQ" },
			{ href: "https://help.netflix.com/legal/termsofuse", label: "Conditions d’utilisation de Netflix" },
			{ href: "https://help.netflix.com/fr/node/27451", label: "Aide Netflix : erreur M7701-1003 (Widevine dans Chrome)" },
		],
		checked: "le 1er décembre 2026",
		anchor: "Stream Netflix sur Discord",
		breadcrumbParent: { name: "Watch Party Netflix", url: "/fr/netflix-watch-party" },
		worksOn: ["ton appel Discord", "Netflix"],
		worksOnLabel: "Compatible avec",
		notAffiliated: "Netflix ni à Discord",
	},

	films: {
		en: "/watch-party-app",
		name: "AniDachi",
		title: "Regarder un film ensemble à distance : quelle appli ?",
		description:
			"Regarder un film ensemble à distance : AniDachi, Teleparty, Watch2Gether, Rave et Kosmi comparés selon les services, les appels et le prix.",
		h1: "Regarder un film ensemble à distance",
		heroLead: "Netflix, Prime Video, Disney+, HBO Max, YouTube ou Crunchyroll : chacun regarde sur son compte, tous en même temps.",
		cta: "Ajouter à Chrome",
		answer: {
			strong:
				"Pour regarder un film ensemble à distance, AniDachi synchronise Netflix, Prime Video, Disney+, HBO Max, YouTube et Crunchyroll dans Chrome sur ordinateur. Chacun regarde sur son propre compte, avec un chat et des appels audio et vidéo.",
			rest: "Si ton groupe regarde sur téléphone, essaie Kosmi ou Rave (sur Android). Pour YouTube sans rien installer, Watch2Gether est un bon choix.",
		},
		howto: {
			heading: "Comment regarder un film à distance : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre le film", text: "Connecte-toi à ton service de streaming et lance le film ou l’épisode dans Chrome." },
				createRoom,
				invite("le même titre"),
			],
		},
		before: [
			{
				id: "services",
				heading: "Avec quels services AniDachi fonctionne",
				toc: "Services",
				paras: ["La même extension fonctionne partout :"],
				bullets: [
					{ title: "Netflix", body: "Dans le lecteur, sur netflix.com/watch/. Guide : [watch party Netflix](/fr/netflix-watch-party)." },
					{ title: "Crunchyroll", body: "Avec tous les abonnements, dès Fan. Guide : [Crunchyroll watch party](/fr/crunchyroll-watch-party)." },
					{ title: "Prime Video", body: "Sur primevideo.com, y compris avec publicité, locations et chaînes." },
					{ title: "Disney+", body: "Films et séries, même avec un abonnement avec publicité. Les titres Hulu fonctionnent là où ils sont proposés." },
					{ title: "HBO Max", body: "Sur hbomax.com, avec tous les abonnements." },
					{ title: "YouTube", body: "Les vidéos sur youtube.com/watch. Les Shorts ne sont pas compatibles." },
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, Watch2Gether, Rave et Kosmi : comparatif",
				toc: "Comparatif",
				paras: ["Nous comparons les services que chaque application cite sur ses propres pages. « Non cité » veut dire que nous n’avons pas trouvé ce service."],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "rave", label: "Rave" },
						{ id: "kosmi", label: "Kosmi" },
					],
					rows: [
						{ feature: "Fonctionnement", values: { anidachi: "Extension Chrome, lecteur de chacun", teleparty: "Extension ; applis mobiles", w2g: "Site ; extension pour certains services", rave: "Appli mobile et ordinateur", kosmi: "Site avec navigateur partagé" } },
						{ feature: "Téléphone", values: { anidachi: "no", teleparty: "Applis avec moins de services", w2g: "yes", rave: "Android ; retirée de l’App Store", kosmi: "yes" } },
						{ feature: "Netflix", values: { anidachi: "yes", teleparty: "yes", w2g: "Avec l’extension", rave: "yes", kosmi: "yes" } },
						{ feature: "Prime Video", values: { anidachi: "yes", teleparty: "yes", w2g: "Avec l’extension", rave: "yes", kosmi: "yes" } },
						{ feature: "Disney+", values: { anidachi: "yes", teleparty: "yes", w2g: "Avec l’extension", rave: "yes", kosmi: "yes" } },
						{ feature: "HBO Max", values: { anidachi: "yes", teleparty: "yes", w2g: "Non cité", rave: "yes", kosmi: "yes" } },
						{ feature: "YouTube", values: { anidachi: "yes", teleparty: "yes", w2g: "yes", rave: "yes", kosmi: "yes" } },
						{ feature: "Crunchyroll", values: { anidachi: "yes", teleparty: "Premium uniquement", w2g: "Non cité", rave: "yes", kosmi: "Non cité" } },
						{ feature: "Voix et vidéo", values: { anidachi: "Incluses, à côté du lecteur", teleparty: "Premium uniquement", w2g: "Chat écrit et webcams", rave: "Voix et texte", kosmi: "Gratuites" } },
						{ feature: "Prix", values: { anidachi: "{FREE}", teleparty: "Gratuit ; Premium 6,59 $ par mois ou 47,88 $ par an", w2g: "Gratuit, sans compte", rave: "Gratuit avec publicité ; Premium sans publicité", kosmi: "Gratuit ; Premium en option" } },
					],
				},
			},
			{
				id: "site",
				heading: "Regarder un film à distance sans rien installer",
				toc: "Sans rien installer",
				paras: [
					"Watch2Gether et Kosmi s’ouvrent dans le navigateur. Watch2Gether convient très bien à YouTube. Kosmi ouvre un navigateur partagé : tout le monde voit le même écran.",
					"Avec une extension comme AniDachi, chacun regarde le film dans son lecteur, avec la qualité de son abonnement. Aucun écran n’est partagé, ce qui évite le rectangle noir fréquent avec Netflix ou Prime Video.",
				],
			},
			{
				id: "occasions",
				heading: "Selon votre soirée",
				toc: "Selon votre soirée",
				bullets: [
					{ title: "En couple ou entre amis", body: "Un salon Free suffit à deux, et jusqu’à {FREE_ROOM}. Voici comment [débuter avec AniDachi](/fr)." },
					{ title: "Soirée animés", body: "Choisissez une sortie dans le [calendrier Crunchyroll](/fr/outils/calendrier-crunchyroll), puis ouvrez une [Crunchyroll watch party](/fr/crunchyroll-watch-party)." },
					{ title: "Groupe sur Discord", body: "Restez en appel et évitez l’écran noir : [stream Netflix sur Discord](/fr/netflix-sur-discord)." },
					{ title: "Un film entier", body: "Free inclut 30 minutes par jour. Pour un film complet, regarde les [formules Plus et Pro](/fr/tarifs)." },
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "Regardez votre prochain film ensemble",
			body: "Installe AniDachi, ouvre le film et envoie l’invitation à tes amis.",
		},
		faq: [
			{
				question: "Quelle application pour regarder un film ensemble ?",
				answer: "Cela dépend du groupe. Sur ordinateur, avec Netflix, Prime Video, Disney+, HBO Max, YouTube ou Crunchyroll et des appels inclus, AniDachi. Sur téléphone, Kosmi, ou Rave sur Android. Pour YouTube seul, sans rien installer, Watch2Gether.",
			},
			{
				question: "Peut-on regarder un film ensemble sur téléphone ?",
				answer: "AniDachi fonctionne uniquement dans Chrome sur ordinateur. Kosmi s’ouvre dans le navigateur du téléphone et Rave a une application Android. Le site de Rave indique qu’Apple a retiré son application de l’App Store (consulté le 23 novembre 2026).",
			},
			{
				question: "Tout le monde doit-il payer le service de streaming ?",
				answer: "Chacun doit avoir accès au service et au même titre dans son pays. Le compte AniDachi des invités est gratuit.",
			},
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://rave.io/faq", label: "FAQ de Rave" },
			{ href: "https://rave.io/", label: "site de Rave (avis sur l’App Store)" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi" },
		],
		checked: "entre le 19 novembre et le 17 décembre 2026",
		anchor: "Regarder un film ensemble à distance",
		worksOn: ["Netflix", "Prime Video", "Disney+", "HBO Max", "YouTube", "Crunchyroll", "Hulu sur Disney+"],
		notAffiliated: "Teleparty, ni à Watch2Gether, ni à Rave, ni à Kosmi",
	},
} satisfies Record<string, LandingPage>;
