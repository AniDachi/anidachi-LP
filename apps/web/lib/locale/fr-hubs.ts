import { getPlanPolicy } from "@anidachi/protocol";
import { frScreenQuestion } from "./fr-home";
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
	date: "2026-12-26",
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
	// Each page answers its own questions, as the English hubs do.
	faq: [],
	more: {
		heading: "D’autres façons de regarder ensemble",
		intro:
			"AniDachi fonctionne aussi avec Prime Video, Disney+, HBO Max et YouTube. Si tu débutes, commence par [organiser une watch party à distance](/fr).",
	},
	links: [
		{ href: "/fr/netflix-watch-party", label: "Watch party Netflix" },
		{ href: "/fr/crunchyroll-watch-party", label: "Crunchyroll watch party" },
		{ href: "/fr/youtube-watch-party", label: "YouTube together" },
		{ href: "/fr/prime-video-watch-party", label: "Watch party Prime Video" },
		{ href: "/fr/disney-plus-watch-party", label: "Watch party Disney Plus" },
		{ href: "/fr/hbo-max-watch-party", label: "HBO Max watch party" },
		{ href: "/fr/hulu-watch-party", label: "Hulu watch party" },
		{ href: DISCORD_GUIDE, label: "Comment stream Netflix sur Discord" },
		{ href: "/fr/regarder-des-films-ensemble", label: "Regarder un film ensemble à distance" },
		{ href: "/fr/discord-watch-party", label: "Discord watch party" },
		{ href: "/fr/alternatives-a-watch2gether", label: "Watch2Gether et ses alternatives" },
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
			"Organise une watch party Netflix dans Chrome pour regarder Netflix ensemble, chacun sur son compte, avec chat et appels. Tes amis entrent gratuitement.",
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
			{
				question: "Combien de personnes peuvent rejoindre une watch party Netflix ?",
				answer:
					`Jusqu’à ${FREE_ROOM} personnes avec l’hôte en Free, ${PLUS_ROOM} en Plus et ${PRO_ROOM} en Pro. Tes amis entrent gratuitement. Jusqu’à quatre caméras peuvent être allumées en même temps.`,
			},
			{
				question: "Peut-on regarder Netflix ensemble en appel vidéo ?",
				answer:
					"Oui. Les salons AniDachi comprennent des appels audio et vidéo à côté du lecteur synchronisé : vous vous voyez et vous vous entendez pendant le film.",
			},
			{
				question: "Mes amis peuvent-ils mettre le film en pause ?",
				answer:
					"Dans AniDachi, l’hôte contrôle la lecture, la pause et l’avance rapide pour tout le salon. Tes amis peuvent demander une pause dans le chat ou pendant l’appel, et l’hôte met en pause pour tout le monde.",
			},
			{
				question: "Faut-il Netflix à chacun pour utiliser Teleparty ?",
				answer:
					"Oui. La FAQ de Teleparty indique que chaque participant doit avoir accès à un compte du service utilisé, plus l’extension ou l’appli Teleparty. C’est la même règle avec AniDachi.",
			},
			{
				question: "Pourquoi Netflix est-il noir quand je partage mon écran ?",
				answer:
					"Netflix protège sa vidéo contre la capture. Quand tu partages ton écran sur Discord, Zoom ou une appli du même genre, les autres voient donc souvent un cadre noir. Si chacun utilise son propre lecteur Netflix, synchronisé, le problème disparaît.",
			},
			{
				question: "Où trouver l’extension Netflix Party ?",
				answer:
					"Cherche Teleparty sur le Chrome Web Store : sa fiche s’intitule « Netflix Party is now Teleparty ». D’autres extensions aux noms proches viennent d’autres développeurs, alors vérifie que la fiche renvoie vers teleparty.com. AniDachi est une extension distincte.",
			},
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
			{
				id: "not-working",
				heading: "La Crunchyroll watch party ne se synchronise pas ?",
				toc: "Si ça ne marche pas",
				bullets: [
					{ title: "Autre épisode", body: "Comparez la saison et le numéro. Une même série peut avoir plusieurs versions dans le catalogue." },
					{ title: "VF et VOSTFR", body: "Les versions n’ont pas toujours la même durée. Si la scène ne correspond pas, choisissez tous la même version." },
					{ title: "Autre pays", body: "L’épisode peut manquer dans le pays d’un ami. Choisissez-en un que tout le monde peut ouvrir." },
					{ title: "Autre extension", body: "Si vous utilisez une autre extension de watch party, désactivez-en une et rechargez l’onglet Crunchyroll." },
					{ title: "La capsule n’apparaît pas", body: "Vérifie qu’AniDachi est activé dans Chrome et recharge l’onglet Crunchyroll. AniDachi ne marche pas dans les applis Crunchyroll." },
				],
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
			{
				question: "Peut-on utiliser SharePlay avec Crunchyroll ?",
				answer: "Oui, sur les appareils Apple. Lance un appel FaceTime, ouvre l’application Crunchyroll sur iPhone, iPad ou Apple TV et choisis l’épisode. Chacun a besoin de son abonnement. SharePlay ne fonctionne ni sur Windows, ni sur Android, ni dans un navigateur.",
			},
			{
				question: "Peut-on regarder Crunchyroll à deux sur un seul compte ?",
				answer: "Mieux vaut ne pas compter dessus pour une watch party. Un compte est réservé à un seul foyer, et Crunchyroll limite le nombre d’écrans en même temps selon l’abonnement. Chaque ami ouvre l’épisode sur son propre compte.",
			},
			{
				question: "Peut-on regarder Crunchyroll ensemble gratuitement ?",
				answer: "Côté AniDachi, oui : Free inclut 30 minutes par jour et tes invités entrent gratuitement. Mais chacun a besoin de son abonnement Crunchyroll pour ouvrir l’épisode.",
			},
			{
				question: "Pourquoi Teleparty ne se synchronise-t-il pas sur Crunchyroll ?",
				answer: "Vérifie d’abord que l’hôte a Teleparty Premium, obligatoire pour Crunchyroll. Ensuite, comparez l’épisode ouvert par chacun, désactivez les autres extensions de streaming et rechargez l’onglet.",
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

	youtube: {
		en: "/watch-youtube-together",
		name: "YouTube",
		title: "YouTube Together : watch party YouTube à distance",
		description:
			"YouTube together dans Chrome : regarder YouTube à plusieurs et à distance, en synchro, avec chat et appels. AniDachi, Watch2Gether et Teleparty comparés.",
		h1: "YouTube Together : regarder YouTube à plusieurs",
		heroLead: "Chacun regarde la vidéo dans son propre onglet YouTube. AniDachi synchronise la lecture, les pauses et les sauts, et vous donne un chat et des appels.",
		cta: "Lancer une watch party YouTube",
		answer: {
			strong:
				"Pour regarder YouTube together, installe AniDachi dans Chrome sur ordinateur, ouvre une vidéo sur youtube.com/watch, clique sur « Créer un salon » et envoie l’invitation. Tes amis entrent gratuitement et regardent la vidéo dans leur propre lecteur, en même temps que toi.",
			rest: "Si personne ne veut rien installer, un site comme Watch2Gether permet aussi de faire une watch party YouTube dans le navigateur.",
		},
		howto: {
			heading: "Regarder YouTube à plusieurs : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre la vidéo sur YouTube", text: "Utilise la page complète de la vidéo, avec youtube.com/watch dans l’adresse. Les Shorts, les vidéos intégrées à d’autres sites et la page d’accueil ne fonctionnent pas." },
				createRoom,
				invite("la même vidéo"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "YouTube a-t-il une fonction watch party ?",
				toc: "YouTube a-t-il une watch party ?",
				paras: [
					"Seulement sur les appareils Apple. Sur iPhone et iPad, YouTube prend en charge SharePlay pendant un appel FaceTime, et la personne qui lance la session doit avoir YouTube Premium. Sur ordinateur, il n’y a pas de bouton pour regarder une vidéo normale ensemble : on utilise une extension comme AniDachi ou Teleparty, ou un site comme Watch2Gether.",
				],
			},
			{
				id: "with-friends",
				heading: "Regarder YouTube avec des amis à distance",
				toc: "Avec des amis à distance",
				paras: [
					"Tout le monde ouvre la même vidéo sur youtube.com/watch, dans Chrome sur ordinateur. Une personne crée le salon et envoie le lien ou le code à six chiffres ; les autres entrent gratuitement. L’hôte contrôle la lecture : s’il met en pause pour commenter, la pause vaut pour tout le monde. Pendant ce temps, vous pouvez écrire dans le chat, envoyer des réactions ou parler en audio et en vidéo.",
					"Ça marche pour un clip, un long documentaire, un cours ou une liste de vidéos à commenter. Pour passer à la vidéo suivante, l’hôte l’ouvre et les autres suivent dans le même salon.",
				],
			},
			{
				id: "watch2gether",
				heading: "Watch2Gether ou AniDachi pour regarder YouTube ensemble",
				toc: "Watch2Gether ou AniDachi",
				paras: [
					"Les deux synchronisent les vidéos YouTube. Watch2Gether est plus pratique si quelqu’un ne veut rien installer : le salon s’ouvre dans le navigateur, sans compte, avec webcam et voix. La version gratuite affiche des publicités Watch2Gether, et son site précise que les publicités YouTube peuvent rester avec la formule payante. Nous avons consulté ses pages le 19 novembre 2026.",
					"AniDachi est le meilleur choix si tout le monde utilise Chrome sur ordinateur. Chacun regarde YouTube dans son propre onglet et avec son compte : ses réglages et son YouTube Premium restent actifs. Avec la même extension, vous pouvez faire une [watch party Netflix](/fr/netflix-watch-party) ou une [watch party Crunchyroll](/fr/crunchyroll-watch-party).",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Watch2Gether et Teleparty pour YouTube",
				toc: "Comparatif",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "teleparty", label: "Teleparty" },
					],
					rows: [
						{ feature: "Où ça marche", values: { anidachi: "Chrome sur ordinateur", w2g: "Navigateur, rien à installer", teleparty: "Extension pour ordinateur" } },
						{ feature: "Compte et YouTube Premium", values: { anidachi: "Ceux de chaque personne", w2g: "Lecteur intégré au salon", teleparty: "Ceux de chaque personne" } },
						{ feature: "Appels audio et vidéo", values: { anidachi: "Inclus dans le salon", w2g: "Webcam et voix incluses", teleparty: "Seulement avec Premium" } },
						{ feature: "Prix pour l’hôte", values: { anidachi: "{FREE}", w2g: "Gratuit avec publicité ; formules payantes", teleparty: "Gratuit ; Premium 6,59 $ par mois" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty sur YouTube",
				toc: "Teleparty",
				paras: [
					"Teleparty, qui s’appelait Netflix Party à ses débuts, fonctionne aussi avec YouTube dans sa version gratuite : la vidéo est synchronisée et il y a un chat écrit. Les appels audio et vidéo demandent Teleparty Premium, à 6,59 $ par mois ou 47,88 $ par an selon sa FAQ consultée le 17 décembre 2026. Choisis Teleparty pour un très grand groupe qui ne fait qu’écrire. Choisis AniDachi si vous voulez vous voir et vous entendre sans payer pour les appels.",
				],
			},
			{
				id: "extension",
				heading: "Existe-t-il une extension de watch party pour YouTube ?",
				toc: "Extension pour YouTube",
				paras: [
					"Oui. AniDachi est une extension du Chrome Web Store qui synchronise les pages complètes de YouTube, mais aussi Netflix, Crunchyroll, Prime Video, Disney+, Hulu sur Disney+ et HBO Max. Teleparty est une autre extension connue. Le store compte aussi de petites extensions appelées « YouTube Watch Party » ; avant d’en installer une, regarde qui la publie, combien d’utilisateurs elle a et quelles autorisations elle demande.",
				],
			},
			{
				id: "account",
				heading: "Faut-il un compte YouTube ou YouTube Premium ?",
				toc: "Faut-il un compte ?",
				paras: [
					"Ce n’est pas obligatoire. La plupart des vidéos publiques se lisent sans connexion. AniDachi ne retransmet pas la vidéo : chacun ouvre la page de la vidéo dans son propre onglet. Si vous êtes connectés, chacun garde ses réglages, et ceux qui ont YouTube Premium regardent toujours sans publicité.",
				],
				grid: [{ title: "Ton compte, tes réglages", body: "Chacun regarde YouTube avec son compte, ses sous-titres et sa qualité. YouTube Premium reste actif." }, ...roomGrid.slice(1)],
			},
			{
				id: "not-working",
				heading: "Si la watch party YouTube ne se synchronise pas",
				toc: "Si ça ne marche pas",
				bullets: [
					{ title: "La page", body: "Vérifie que l’adresse commence par youtube.com/watch. Les Shorts et les vidéos intégrées à d’autres sites ne se synchronisent pas." },
					{ title: "La vidéo", body: "Compare l’identifiant de la vidéo dans l’adresse. Il peut s’agir d’une autre vidéo au titre proche." },
					{ title: "Les restrictions", body: "Regarde si la vidéo est soumise à une limite d’âge, privée ou disponible seulement dans certains pays." },
					{ title: "Les publicités", body: "Si quelqu’un a une publicité, attendez qu’elle se termine. La lecture se resynchronise ensuite." },
					{ title: "Le navigateur", body: "Utilise Chrome sur ordinateur, avec l’extension activée et la session AniDachi ouverte." },
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "Regarder YouTube ensemble sur Discord",
				toc: "YouTube sur Discord",
				paras: [
					"Discord propose l’activité Watch Together pour regarder YouTube à plusieurs pendant un appel. C’est le plus rapide si vous ne regardez que des vidéos YouTube, mais elle n’utilise pas ton compte YouTube : les publicités s’affichent même avec Premium.",
					"Si vous préférez que chacun regarde avec son compte, gardez Discord pour parler et synchronisez la vidéo avec AniDachi. Si tes amis voient un écran noir quand tu partages Netflix, lis [Netflix sur Discord](/fr/netflix-sur-discord).",
				],
			},
		],
		ctaBand: {
			heading: "Regardez votre prochaine vidéo YouTube ensemble",
			body: "Ouvre la vidéo, crée le salon et envoie l’invitation.",
		},
		faq: [
			{
				question: "Quelles vidéos YouTube peut-on regarder ensemble ?",
				answer: "Les vidéos normales qui s’ouvrent sur une page youtube.com/watch. AniDachi ne fonctionne pas avec les Shorts, les vidéos intégrées à d’autres sites ni la page d’accueil.",
			},
			{
				question: "Peut-on regarder YouTube à plusieurs sans rien installer ?",
				answer: "Oui, avec un site comme Watch2Gether, qui fonctionne dans le navigateur. AniDachi demande l’extension dans Chrome sur ordinateur, mais chacun regarde YouTube avec son propre compte.",
			},
			{
				question: "Faut-il YouTube Premium ?",
				answer: "Non. Les vidéos normales se lisent sans Premium, chacun dans son lecteur. Ceux qui ont Premium regardent toujours sans publicité.",
			},
			{
				question: "Mon historique YouTube est-il enregistré quand je rejoins un salon ?",
				answer: "Rejoindre un salon n’active pas l’historique YouTube. Pour garder ta progression dans AniDachi, il faut Plus ou Pro, l’enregistrement de l’historique et l’option YouTube.",
			},
			{
				question: "Quelle est la meilleure application pour regarder YouTube avec des amis ?",
				answer: "Cela dépend du groupe. Dans Chrome sur ordinateur, AniDachi synchronise la vidéo sur le compte de chacun, appels compris. Pour ne rien installer, Watch2Gether s’ouvre dans le navigateur. Sur iPhone et iPad, YouTube prend en charge SharePlay, et la personne qui lance la session doit avoir YouTube Premium.",
			},
			{
				question: "Teleparty fonctionne-t-il avec YouTube ?",
				answer: "Oui. La version gratuite synchronise la vidéo et ajoute un chat écrit. Les appels audio et vidéo demandent Teleparty Premium. Avec AniDachi, ils sont inclus dans chaque salon.",
			},
			hostQuestion,
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord : FAQ de Watch Together (en anglais)" },
		],
		checked: "entre le 19 novembre et le 17 décembre 2026",
		anchor: "YouTube together",
		worksOn: ["YouTube", "Netflix", "Crunchyroll", "Prime Video", "Disney+"],
		notAffiliated: "YouTube, ni à Watch2Gether, ni à Teleparty",
	},

	"prime-video": {
		en: "/prime-video-watch-party",
		name: "Prime Video",
		title: "Watch Party Prime Video : Amazon Prime entre amis",
		description:
			"L’Amazon Prime Watch Party n’existe plus. Voici comment faire une watch party Prime Video dans Chrome, chacun sur son compte, avec chat et appels.",
		h1: "Watch Party Prime Video",
		heroLead: "Amazon a retiré la Watch Party de Prime Video en 2024. Avec AniDachi, vous pouvez de nouveau regarder Prime Video ensemble, dans Chrome.",
		cta: "Lancer une watch party Prime Video",
		answer: {
			strong:
				"Amazon a retiré sa Watch Party de Prime Video en 2024. Pour faire aujourd’hui une watch party Prime Video, on passe par une extension comme AniDachi : chacun lance le film sur son propre compte et la lecture reste synchronisée.",
			rest: "Le salon a un chat, des réactions et des appels audio et vidéo. Tes amis entrent gratuitement.",
		},
		howto: {
			heading: "Regarder Prime Video entre amis : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre le titre sur primevideo.com", text: "Connecte-toi à Prime Video sur primevideo.com dans Chrome et lance le film ou l’épisode. Pour une série, vérifiez la saison et l’épisode ; pour un film, la durée." },
				createRoom,
				invite("le même titre"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "La Watch Party d’Amazon Prime existe-t-elle encore ?",
				toc: "La Watch Party d’Amazon",
				paras: [
					"Non. Avec la Watch Party, un abonné Prime pouvait lancer un titre avec ses amis et discuter en même temps. Amazon l’a fermée en 2024 sans l’annoncer : d’après la presse de l’époque, elle a disparu le 2 avril 2024, avec ses pages d’aide. Elle n’est pas revenue.",
					"Quelques mois plus tôt, Disney+ avait aussi retiré son GroupWatch. Il faut donc aujourd’hui l’outil d’un autre éditeur.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty ou Discord pour Prime Video ?",
				toc: "Comparatif",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "Watch Party d’Amazon" },
						{ id: "discord", label: "Écran sur Discord" },
					],
					rows: [
						{ feature: "Disponible aujourd’hui", values: { anidachi: "yes", teleparty: "yes", own: "Non (retirée en 2024)", discord: "yes" } },
						{ feature: "Image de Prime Video", values: { anidachi: "Le lecteur de chacun", teleparty: "Le lecteur de chacun", own: "Le lecteur de chacun, jusqu’à la fermeture", discord: discordScreen } },
						{ feature: "Appels audio et vidéo", values: { anidachi: "Inclus dans le salon", teleparty: "Seulement avec Premium", own: "no", discord: "Oui, dans l’appel" } },
						{ feature: "Personnes", values: { anidachi: "{ROOMS}", teleparty: "Plus de 1 000", own: "Jusqu’à 100, jusqu’à la fermeture", discord: "Jusqu’à 50 par diffusion Go Live" } },
						{ feature: "Prix pour l’hôte", values: { anidachi: "{FREE}", teleparty: "Gratuit ; Premium 6,59 $ par mois", own: "Inclus dans Prime", discord: "Gratuit ; Nitro pour une meilleure qualité" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty sur Prime Video",
				toc: "Teleparty",
				paras: [
					"Teleparty, qui s’appelait autrefois Netflix Party, synchronise aussi Prime Video dans sa version gratuite, avec un chat écrit. Les appels audio et vidéo demandent Teleparty Premium : 6,59 $ par mois ou 47,88 $ par an, d’après sa FAQ consultée le 17 décembre 2026.",
					"Teleparty convient mieux si quelqu’un regarde sur téléphone ou si vous êtes très nombreux. AniDachi convient mieux si vous voulez vous voir et vous entendre sans payer plus. Réglages et problèmes courants : [Teleparty sur Prime Video (en anglais)](/guides/teleparty-prime-video).",
				],
			},
			{
				id: "options",
				heading: "Ce que vous pouvez utiliser aujourd’hui",
				toc: "Les options",
				grid: [
					{ title: "Une extension", body: "AniDachi garde les lecteurs de tout le monde synchronisés et ajoute le chat et les appels." },
					{ title: "Le compte à rebours", body: "Tout le monde ouvre le même titre et lance la lecture à trois. C’est gratuit et ça marche sur la télé, mais à chaque pause il faut recompter." },
					{ title: "Le partage d’écran", body: "Une personne partage son écran dans un appel. Avec Prime Video, l’image reste le plus souvent noire à cause du DRM." },
				],
			},
			{
				id: "account",
				heading: "Faut-il un compte Prime chacun ?",
				toc: "Faut-il un compte ?",
				paras: [
					"Chacun doit pouvoir ouvrir le même titre sur Prime Video. AniDachi relie des lecteurs séparés et n’envoie la vidéo à personne.",
					"Partager un compte Amazon n’aide qu’en partie. Selon les règles d’utilisation de Prime Video, on peut lancer jusqu’à trois flux en même temps, mais la même vidéo sur deux appareils seulement. À deux, un compte suffit ; la troisième personne a besoin du sien.",
				],
			},
			{
				id: "rentals",
				heading: "Locations, chaînes et publicités",
				toc: "Locations et chaînes",
				paras: [
					"AniDachi fonctionne sur primevideo.com, y compris avec les films loués ou achetés, les chaînes et les événements en direct. Une location ne vaut que pour le compte qui l’a payée : chacun loue donc le film pour soi. Pour une chaîne, il faut l’abonnement à cette chaîne.",
					"Les publicités ne vous séparent pas : à la fin de la coupure, le salon se resynchronise.",
				],
			},
			{
				id: "not-working",
				heading: "La watch party Prime Video ne marche pas ?",
				toc: "Si ça ne marche pas",
				bullets: [
					{ title: "Mauvais site", body: "Ouvre Prime Video sur primevideo.com, pas sur la boutique Amazon. Connecte-toi et clique de nouveau sur le lien d’invitation." },
					{ title: "Autre version", body: "Certains films apparaissent plusieurs fois. Comparez l’année, la durée et la langue avec l’hôte." },
					{ title: "Autre pays", body: "Le catalogue change d’un pays à l’autre. Avant la soirée, vérifiez que tout le monde peut ouvrir le titre." },
					{ title: "La capsule n’apparaît pas", body: "Vérifie qu’AniDachi est activé dans Chrome et recharge l’onglet. AniDachi ne marche pas dans Firefox, Safari ni dans les applis Prime Video." },
				],
			},
		],
		after: [discordBlock("Prime Video")],
		ctaBand: {
			heading: "Regardez ensemble votre prochain film Prime Video",
			body: "Ouvre le film, crée le salon et envoie le lien à tes amis.",
		},
		faq: [
			{
				question: "La Watch Party d’Amazon Prime existe-t-elle encore ?",
				answer: "Non. Amazon l’a retirée de Prime Video en 2024 sans annonce officielle. Aujourd’hui, pour une watch party sur Prime Video, on utilise une extension comme AniDachi ou Teleparty.",
			},
			{
				question: "Est-ce que ça marche avec les films loués ?",
				answer: "Oui, et aussi avec les films achetés. Mais chacun doit louer ou acheter le film sur son propre compte.",
			},
			{
				question: "Peut-on regarder un titre avec des publicités ?",
				answer: "Oui. Les publicités peuvent commencer à des moments différents. AniDachi resynchronise le film ou l’épisode à la fin de la coupure.",
			},
			{
				question: "Un groupe peut-il partager un seul compte Amazon ?",
				answer: "À deux, oui. Prime Video autorise jusqu’à trois flux en même temps par compte, mais le même titre sur deux appareils au maximum. La troisième personne a besoin de son propre compte.",
			},
			{
				question: "Peut-on diffuser Prime Video sur Discord ?",
				answer: "Tu peux partager ton écran, mais tes amis voient souvent une image noire, car la vidéo est protégée par DRM. Gardez Discord pour parler et ouvrez le titre chacun sur votre compte.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.howtogeek.com/prime-video-watch-party-shutdown/", label: "How-To Geek : Prime Video retire la Watch Party (en anglais)" },
			{ href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Règles d’utilisation de Prime Video" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "Watch party Prime Video",
	},

	"disney-plus": {
		en: "/disney-plus-watch-party",
		name: "Disney+",
		title: "Watch Party Disney Plus : regarder Disney+ entre amis",
		description:
			"Le GroupWatch de Disney+ a pris fin en 2023. Fais une watch party Disney Plus dans Chrome : chacun sur son compte, synchronisé, avec chat et appels.",
		h1: "Watch Party Disney Plus",
		heroLead: "Disney+ a retiré GroupWatch en 2023. Avec AniDachi, vous pouvez de nouveau regarder Disney+ ensemble, dans Chrome sur ordinateur.",
		cta: "Lancer une watch party Disney Plus",
		answer: {
			strong:
				"Disney+ a retiré GroupWatch en 2023. Pour faire aujourd’hui une watch party Disney Plus, AniDachi synchronise le film ou l’épisode dans Chrome sur ordinateur, et chacun regarde sur son propre compte.",
			rest: "Le salon reste synchronisé pendant les publicités et a un chat, des réactions et des appels audio et vidéo.",
		},
		howto: {
			heading: "Regarder Disney+ entre amis : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre le titre sur Disney+", text: "Connecte-toi sur disneyplus.com et choisis un film ou un épisode que tout le monde peut regarder." },
				createRoom,
				invite("le même titre"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Qu’est devenu le GroupWatch de Disney+ ?",
				toc: "GroupWatch",
				paras: [
					"Disney+ a retiré GroupWatch le 18 septembre 2023, dans tous les pays. La fonction était arrivée en 2020 et permettait à sept personnes au plus de lancer un titre ensemble et d’envoyer des réactions. Disney n’a pas donné de raison publique et GroupWatch n’est pas revenu.",
					"AniDachi synchronise les lecteurs comme le faisait GroupWatch. Les salons ont en plus un chat écrit et des appels audio et vidéo, et les amis abonnés à une offre avec publicités peuvent entrer.",
				],
			},
			{
				id: "with-friends",
				heading: "Regarder Disney+ avec des amis en ligne",
				toc: "Avec des amis en ligne",
				paras: [
					"Chacun ouvre Disney+ dans son propre onglet Chrome, avec son compte, et AniDachi garde les lecteurs au même moment. Personne ne regarde une copie compressée de l’écran d’un autre. Quand l’hôte met en pause ou revient en arrière, le lecteur de tout le monde suit.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty ou Discord pour Disney+ ?",
				toc: "Comparatif",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "GroupWatch de Disney+" },
						{ id: "discord", label: "Écran sur Discord" },
					],
					rows: [
						{ feature: "Disponible aujourd’hui", values: { anidachi: "yes", teleparty: "yes", own: "Non (retiré le 18/9/2023)", discord: "yes" } },
						{ feature: "Image de Disney+", values: { anidachi: "Le lecteur de chacun", teleparty: "Le lecteur de chacun", own: "Le lecteur de chacun, jusqu’à la fermeture", discord: discordScreen } },
						{ feature: "Appels audio et vidéo", values: { anidachi: "Inclus dans le salon", teleparty: "Seulement avec Premium", own: "no", discord: "Oui, dans l’appel" } },
						{ feature: "Personnes", values: { anidachi: "{ROOMS}", teleparty: "Plus de 1 000", own: "Jusqu’à 7, jusqu’à la fermeture", discord: "Jusqu’à 50 par diffusion Go Live" } },
						{ feature: "Prix pour l’hôte", values: { anidachi: "{FREE}", teleparty: "Gratuit ; Premium 6,59 $ par mois", own: "Inclus dans Disney+", discord: "Gratuit ; Nitro pour une meilleure qualité" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty sur Disney+",
				toc: "Teleparty",
				paras: [
					"Teleparty synchronise aussi Disney+ dans sa version gratuite, avec un chat écrit. Les appels audio et vidéo demandent Teleparty Premium : 6,59 $ par mois ou 47,88 $ par an, d’après sa FAQ consultée le 17 décembre 2026. Si vous ne faites qu’écrire, Teleparty suffit. Si vous voulez vous parler et vous voir, AniDachi l’inclut sans payer plus. Réglages et problèmes courants : [Teleparty sur Disney+ (en anglais)](/guides/teleparty-disney-plus).",
				],
			},
			{
				id: "account",
				heading: "Faut-il un compte Disney+ chacun ?",
				toc: "Faut-il un compte ?",
				paras: [
					"Oui. L’extension lance le titre dans le lecteur de chacun : tout le monde a besoin de Disney+ et du même titre dans son pays. Les offres avec publicités fonctionnent : AniDachi garde le salon ensemble pendant les coupures.",
				],
				grid: [
					{ title: "Avec publicités", body: "Les amis abonnés à une offre avec publicités regardent dans le même salon que ceux qui n’en ont pas." },
					{ title: "Appels inclus", body: "Le chat, les réactions, la voix et la vidéo sont à côté du lecteur, sans formule supplémentaire." },
					{ title: "Tes amis entrent gratuitement", body: "C’est la formule de l’hôte qui fixe la taille du salon. Chaque ami a besoin de son propre Disney+." },
				],
			},
			{
				id: "hulu",
				heading: "Les titres Hulu dans Disney+",
				toc: "Hulu sur Disney+",
				paras: [
					"AniDachi fonctionne avec les titres Hulu proposés dans Disney+. Si ton abonnement comprend du contenu Hulu, ouvre-le dans Disney+ et crée le salon comme d’habitude. Le catalogue dépend du pays et de l’abonnement.",
				],
			},
			{
				id: "not-working",
				heading: "La watch party Disney Plus ne marche pas ?",
				toc: "Si ça ne marche pas",
				bullets: [
					{ title: "Profil", body: "Vérifiez si un profil enfant ou le contrôle parental bloque le titre." },
					{ title: "Autre version", body: "Les bonus, bandes-annonces et autres versions n’ont pas la même durée. Comparez la durée avec l’hôte." },
					{ title: "Autre pays", body: "Le catalogue Disney+ change d’un pays à l’autre. Vérifiez à l’avance que tout le monde peut ouvrir le titre." },
					{ title: "La capsule n’apparaît pas", body: "Vérifie qu’AniDachi est activé dans Chrome et recharge l’onglet Disney+. AniDachi ne marche pas dans les applis Disney+." },
				],
			},
		],
		after: [discordBlock("Disney+")],
		ctaBand: {
			heading: "Regardez ensemble votre prochain film Disney+",
			body: "Ouvre le salon sur le film ou l’épisode choisi et envoie l’invitation à tes amis.",
		},
		faq: [
			{
				question: "Le GroupWatch de Disney+ existe-t-il encore ?",
				answer: "Non. Disney+ a retiré GroupWatch le 18 septembre 2023, dans tous les pays, et il n’est pas revenu. Pour regarder Disney+ ensemble aujourd’hui, on utilise une extension comme AniDachi ou Teleparty.",
			},
			{
				question: "Est-ce que ça marche avec l’offre avec publicités ?",
				answer: "Oui. AniDachi garde le salon synchronisé pendant les publicités.",
			},
			{
				question: "Peut-on regarder Hulu dans une watch party Disney+ ?",
				answer: "Oui. Les titres Hulu se lisent dans Disney+, et AniDachi les synchronise comme les autres. Chacun doit avoir le titre sur son propre compte Disney+.",
			},
			{
				question: "Teleparty fonctionne-t-il avec Disney+ ?",
				answer: "Oui. La version gratuite synchronise Disney+ et ajoute un chat écrit. Les appels audio et vidéo demandent Teleparty Premium. Avec AniDachi, ils sont inclus dans chaque salon.",
			},
			{
				question: "Peut-on diffuser Disney+ sur Discord ?",
				answer: "Tu peux partager ton écran, mais tes amis voient souvent une image noire avec le son, car la vidéo est protégée par DRM. Gardez Discord pour parler et ouvrez le titre chacun sur votre compte.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features", label: "TechRadar : Disney+ retire GroupWatch (en anglais)" },
			{ href: "https://thestreamable.com/disney-plus-discontinues-groupwatch-feature-is-move-intended-to-get-more-customers-on-disney-plus-basic", label: "The Streamable : la fin de GroupWatch (en anglais)" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "Watch party Disney Plus",
	},

	"discord-party": {
		en: "/discord-watch-party",
		name: "Discord",
		title: "Discord watch party : Watch Together, films et séries",
		description:
			"Discord watch party : Watch Together, partage d’écran ou AniDachi ? La bonne méthode pour regarder YouTube, un film ou un animé ensemble.",
		h1: "Discord watch party : regarder ensemble sur Discord",
		heroLead: "Garde Discord pour parler. AniDachi synchronise la vidéo, et chacun regarde sur son propre compte.",
		cta: "Lancer une watch party Discord",
		answer: {
			strong:
				"Il y a trois façons de faire une Discord watch party : l’activité Watch Together pour YouTube, le partage d’écran Go Live, ou l’appel Discord avec AniDachi, qui synchronise le lecteur de chacun dans Chrome sur ordinateur. Avec Go Live, Netflix et Crunchyroll s’affichent souvent en noir.",
			rest: "Pour un film ou un épisode, restez en appel sur Discord pour parler. Chacun ouvre le titre sur son propre compte, et AniDachi garde tout le monde au même moment. Tes amis entrent gratuitement.",
		},
		howto: {
			heading: "Watch party Discord avec la vidéo synchronisée : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{
					name: "Rejoignez l’appel Discord",
					text: "Rejoignez un salon vocal, ou lancez un appel privé ou de groupe. Coupe le micro d’AniDachi pour que les voix ne passent pas deux fois.",
				},
				{
					name: "Ouvrez le même titre",
					text: "Chacun ouvre le même épisode ou le même film, sur le même service, avec son propre compte, dans Chrome sur ordinateur.",
				},
				{
					name: "Crée le salon et colle l’invitation",
					text: "L’hôte crée le salon AniDachi depuis la capsule du lecteur et colle l’invitation dans le chat Discord. Tes amis entrent gratuitement.",
				},
			],
		},
		before: [
			{
				id: "three-ways",
				heading: "Watch Together, Go Live ou AniDachi : comparatif",
				toc: "Trois méthodes comparées",
				paras: [
					"La plupart des groupes sont déjà sur Discord. La vraie question, c’est ce qui transporte la vidéo. Discord a deux solutions intégrées, et les deux ont des limites pour un épisode entier ou un film. Le tableau les compare avec la troisième option : Discord pour parler, et le compte de chacun pour l’image.",
				],
				compare: {
					columns: [
						{ id: "activity", label: "Activité Watch Together" },
						{ id: "golive", label: "Partage d’écran Go Live" },
						{ id: "anidachi", label: "Voix sur Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Ce qu’on peut regarder", values: { activity: "YouTube uniquement", golive: "N’importe quelle fenêtre ou écran", anidachi: "Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu sur Disney+ et HBO Max" } },
						{ feature: "Netflix et Crunchyroll", values: { activity: "no", golive: "Souvent noir (DRM)", anidachi: "yes" } },
						{ feature: "D’où vient la vidéo", values: { activity: "Lecteur YouTube intégré", golive: "L’envoi de la personne qui diffuse", anidachi: "Le compte de chacun" } },
						{ feature: "Qualité", values: { activity: "Celle du lecteur intégré", golive: "Jusqu’à 720p et 30 i/s ; avec Nitro, jusqu’à 4K et 60 i/s", anidachi: "Celle de l’abonnement et de la connexion de chacun" } },
						{ feature: "Limite de temps", values: { activity: "180 min par personne en groupe (30 seul), puis 10 min d’attente", golive: "Aucune indiquée", anidachi: "30 minutes par jour avec Free ; aucune avec Plus et Pro" } },
						{ feature: "Nombre de personnes", values: { activity: "Non indiqué", golive: "50 spectateurs plus la personne qui diffuse", anidachi: "{ROOMS}" } },
						{ feature: "Prix", values: { activity: "Aucun tarif cité par Discord", golive: "Gratuit ; Nitro pour une meilleure qualité", anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "which",
				heading: "Quelle méthode choisir ?",
				toc: "Laquelle choisir",
				bullets: [
					{
						title: "Watch Together",
						body: "Pour une playlist de vidéos YouTube courtes. L’activité est intégrée à Discord, marche sur téléphone comme sur ordinateur, et tout le monde peut ajouter des vidéos. Elle n’ouvre aucun autre site, et une longue soirée bute sur la limite de 180 minutes. Le mode d’emploi est [plus bas](#watch-together).",
					},
					{
						title: "Go Live",
						body: "Pour montrer vite un jeu, un site web ou une courte vidéo sans DRM. Tout le monde regarde l’envoi d’une seule personne : la qualité et le décalage dépendent de sa connexion.",
					},
					{
						title: "Discord + AniDachi",
						body: "Pour les animés, les films et les séries. Chacun lance le même titre sur son compte dans Chrome, et AniDachi garde les lecteurs ensemble. Vous parlez toujours sur Discord. C’est la seule des trois méthodes qui marche avec Crunchyroll et Netflix. Le même salon marche aussi sans Discord : voir [regarder un film ensemble à distance](/fr/regarder-des-films-ensemble).",
					},
				],
			},
			{
				id: "watch-together",
				heading: "Discord Watch Together : comment marche l’activité",
				toc: "Discord Watch Together",
				paras: [
					"Watch Together est une des Activités de Discord, de petites applications qui s’ouvrent dans un appel. Le groupe construit une playlist YouTube commune, et Discord garde la lecture et les pauses au même moment, sur ordinateur et sur mobile. Pour la lancer :",
				],
				steps: [
					{
						name: "Rejoins un appel vocal",
						text: "Rejoins un salon vocal sur ton serveur, ou lance un appel privé ou de groupe. Sur ordinateur, active d’abord l’accélération matérielle dans Paramètres utilisateur > Avancés : Discord en a besoin pour toutes les Activités.",
					},
					{
						name: "Ouvre le lanceur d’applications",
						text: "Clique sur le bouton du lanceur d’applications, en bas de l’appel, et choisis Watch Together. La première fois, Discord te demande de l’autoriser.",
					},
					{
						name: "Ajoute des vidéos à la playlist",
						text: "Cherche sur YouTube depuis la barre de recherche de l’activité, ou colle un lien YouTube, puis clique sur +. Les vidéos passent dans l’ordre de la playlist.",
					},
					{
						name: "Fais venir tes amis",
						text: "Tes amis dans le même appel rejoignent l’activité que tu as lancée. Ils l’autorisent eux aussi la première fois.",
					},
				],
				note: "Celui qui lance Watch Together est l’hôte. Il contrôle la lecture, la pause, l’avance rapide, les sauts et l’ordre de la playlist ; les autres peuvent toujours ajouter des vidéos. En mode partage, tout le monde contrôle la playlist et la vidéo. Discord conseille le mode hôte pour les grands groupes et le partage pour les petits. Sur mobile, l’hôte change de mode avec le cadenas de l’onglet Playlist.",
				bullets: [
					{
						title: "Elle s’arrête au bout d’un moment",
						body: "La lecture est limitée à 180 minutes par personne en groupe, ou 30 minutes seul, puis il faut attendre 10 minutes. Le compteur te suit d’un serveur et d’un appel à l’autre. Si l’hôte n’a plus de temps, Discord passe la main à quelqu’un qui en a encore, et l’hôte d’origine ne la récupère pas. La session se met aussi en pause après 30 minutes sans aucune action dans l’activité.",
					},
					{
						title: "Des publicités malgré Premium",
						body: "Watch Together utilise le lecteur intégré de YouTube et ne permet pas de se connecter à son compte. Les avantages de YouTube Premium ne s’appliquent donc pas dans l’activité.",
					},
					{
						title: "Tu entends tes amis, mais pas la vidéo",
						body: "L’activité passe par la sortie audio de ton système. Si la voix de Discord utilise un autre appareil, change la sortie du système, et pas celle de Discord.",
					},
					{
						title: "Le bouton n’apparaît pas",
						body: "Un admin du serveur a peut-être retiré la permission d’utiliser les Activités à ton rôle, au salon ou à sa catégorie. Sur ordinateur, vérifie aussi que l’accélération matérielle est activée.",
					},
				],
			},
			{
				id: "movies",
				heading: "Regarder un film sur Discord avec ses amis",
				toc: "Un film sur Discord",
				paras: [
					"Pour une soirée film, les outils intégrés de Discord ne suffisent plus. Watch Together ne lit que YouTube. Avec Go Live, un film Netflix ou Crunchyroll s’affiche souvent en écran noir chez tes amis, parce que ces services protègent leur vidéo par DRM. Go Live marche encore pour un fichier vidéo sur ton ordinateur ou une page sans DRM, avec la qualité de ton envoi.",
					"Pour regarder un film sur Discord depuis un service de streaming, faites comme pour un épisode. Tout le monde reste dans l’appel pour parler, chacun lance le même film sur son compte dans Chrome, et AniDachi synchronise les lecteurs. Chacun doit avoir accès au film, et le film doit être proposé dans son pays.",
					"L’écran noir, les réglages à essayer et le cas de Netflix sont expliqués dans [stream Netflix sur Discord](/fr/netflix-sur-discord).",
				],
			},
			{
				id: "checklist",
				heading: "Ce qu’il faut à chacun, et qui paie quoi",
				toc: "Qui paie quoi",
				paras: [
					"Une watch party sur Discord a deux coûts qu’on mélange souvent : l’accès à la vidéo, et l’outil qui la synchronise. La voix et Go Live sont gratuits, Nitro améliore seulement la qualité du partage d’écran, et la FAQ de Watch Together ne cite aucun tarif. Côté vidéo, tout dépend du service.",
					"Pour un groupe de cinq sur Crunchyroll, il faut donc cinq comptes Crunchyroll et un hôte AniDachi en Plus ou en Pro, car Free accueille {FREE_ROOM} personnes au maximum, hôte compris. Une soirée YouTube avec Watch Together ne coûte rien, avec les limites de l’activité. Les prix sont sur la page des [tarifs](/fr/tarifs).",
				],
				grid: [
					{ title: "Un compte Discord pour parler", body: "La voix marche de la même façon quelle que soit la méthode. Personne ne change de serveur ni de salon vocal." },
					{ title: "Son propre accès au streaming", body: "Sur Crunchyroll et Netflix, chacun se connecte à son compte, et le titre doit être proposé dans son pays. Les conditions de Netflix réservent un compte à un foyer. La plupart des vidéos YouTube ne demandent aucun abonnement." },
					{ title: "Chrome sur ordinateur", body: "AniDachi est une extension Chrome pour ordinateur. Un ami sur téléphone peut rester dans l’appel Discord, mais il ne peut pas rejoindre le salon synchronisé." },
				],
			},
			{
				id: "setup",
				heading: "Configuration selon la plateforme",
				toc: "Selon la plateforme",
				paras: [
					"Côté Discord, c’est toujours pareil : rejoignez un salon vocal, ou lancez un appel privé ou de groupe. Ce qui change, c’est l’endroit où se trouve la vidéo. Avant la première soirée, demande à tout le monde d’[ajouter AniDachi à Chrome](/fr/extension), pour que personne n’installe rien pendant le générique.",
				],
				subs: [
					{
						id: "crunchyroll",
						heading: "Crunchyroll sur Discord",
						paras: [
							"Avec Go Live, le lecteur s’affiche souvent en noir, et Watch Together ne peut pas ouvrir Crunchyroll. Chacun ouvre le même épisode sur son compte dans Chrome, puis l’hôte crée le salon AniDachi et colle l’invitation dans Discord. Mettez-vous d’accord avant sur la VF ou la VOSTFR. La suite : [Crunchyroll watch party](/fr/crunchyroll-watch-party).",
						],
					},
					{
						id: "youtube",
						heading: "YouTube sur Discord",
						paras: [
							"Gardez Watch Together pour une playlist de vidéos courtes. Passez à AniDachi pour les pages youtube.com/watch complètes : chacun garde son compte et sa qualité, sans limite de 180 minutes. Les Shorts, les vidéos intégrées à d’autres sites et l’application mobile ne sont pas compatibles. La suite : [YouTube together](/fr/youtube-watch-party).",
						],
					},
					{
						id: "netflix",
						heading: "Netflix sur Discord",
						paras: [
							"En partage d’écran sur ordinateur, Netflix devient noir, et l’aide de Discord indique qu’on ne peut pas le partager depuis l’application mobile. Même solution : Discord pour la voix, chacun sur son Netflix dans Chrome, un seul salon AniDachi. Le pas à pas : [stream Netflix sur Discord](/fr/netflix-sur-discord). Côté Netflix : [watch party Netflix](/fr/netflix-watch-party).",
						],
					},
					{
						id: "prime-video",
						heading: "Prime Video sur Discord",
						paras: [
							"Prime Video protège sa vidéo, donc un partage s’affiche souvent en noir. Chacun ouvre le titre sur son compte Amazon, et chacun loue lui-même un film en location. La suite : [watch party Prime Video](/fr/prime-video-watch-party).",
						],
					},
					{
						id: "disney-plus",
						heading: "Disney+ sur Discord",
						paras: [
							"Disney+ a arrêté GroupWatch en 2023, et un partage s’affiche en noir. Chacun lance le titre sur son propre Disney+, même avec un abonnement avec publicité. La suite : [watch party Disney Plus](/fr/disney-plus-watch-party).",
						],
					},
					{
						id: "hbo-max",
						heading: "HBO Max et Hulu sur Discord",
						paras: [
							"Les deux s’affichent en noir dans un partage. HBO Max se lit sur hbomax.com, et les titres Hulu s’ouvrent dans Disney+, là où ils sont proposés.",
						],
					},
				],
			},
		],
		after: [
			{
				id: "server-events",
				heading: "Conseils pour une watch party sur un serveur Discord",
				toc: "Conseils pour un serveur",
				paras: [
					"Une soirée animés chaque semaine sur un serveur se passe mieux avec un peu d’organisation. Voici ce qui coince le plus souvent, et comment l’éviter.",
				],
				bullets: [
					{ title: "Crée un événement Discord", body: "Les événements programmés montrent l’heure aux membres et les préviennent quand ça commence. Un événement dans un salon vocal est limité à 99 participants, et il faut la permission de créer des événements." },
					{ title: "Adapte le salon au groupe", body: "La taille d’un salon AniDachi dépend de la formule de l’hôte : {ROOMS}. Pour une grosse soirée, ouvrez deux salons avec deux hôtes sur le même épisode, ou gardez le salon pour le groupe principal." },
					{ title: "Vérifie l’accès la veille", body: "Chacun a besoin de son compte sur le service, et les catalogues changent selon le pays. Publiez le titre et l’épisode exacts à l’avance, pour que chacun vérifie qu’il peut le lire." },
					{ title: "Un seul endroit pour parler", body: "Si le groupe parle sur Discord, coupez le micro d’AniDachi pour ne pas entendre les voix en double. Si vous utilisez plutôt les appels d’AniDachi, maintenez V pour parler : les bruits de fond restent hors des scènes calmes." },
					{ title: "Mets un casque", body: "Avec des haut-parleurs, le son de l’épisode repasse dans ton micro. Tout le monde l’entend alors deux fois, en léger décalage." },
					{ title: "Vérifie les permissions", body: "Go Live demande la permission Vidéo dans le salon vocal, et Watch Together la permission d’utiliser les Activités. Si quelqu’un ne voit pas le bouton, regarde son rôle avant tout le reste." },
				],
			},
		],
		ctaBand: {
			heading: "Synchronisez votre prochaine watch party Discord",
			body: "Restez dans votre appel Discord. Installe AniDachi, ouvre l’épisode et colle l’invitation.",
		},
		faq: [
			{
				question: "Comment faire une watch party sur Discord ?",
				answer:
					"Choisis une des trois méthodes. Pour YouTube, lance l’activité Watch Together dans un appel vocal. Pour montrer ce qu’il y a sur ton écran, utilise Go Live. Pour un film sur un service de streaming, restez dans l’appel Discord pour parler et synchronisez le lecteur de chacun avec AniDachi dans Chrome sur ordinateur.",
			},
			{
				question: "Comment regarder un film ensemble sur Discord ?",
				answer:
					"Restez dans un appel vocal Discord, et chacun lance le même film sur son propre compte dans Chrome sur ordinateur. AniDachi garde les lecteurs synchronisés. Un film Netflix ou Crunchyroll en Go Live s’affiche souvent en noir, et Watch Together ne lit que YouTube.",
			},
			{
				question: "Discord Watch Together est-il gratuit ?",
				answer:
					"La FAQ de Watch Together ne cite aucun tarif. L’activité lit YouTube avec le lecteur intégré, s’arrête après 180 minutes par personne en groupe et ne permet pas de se connecter à YouTube : avec Premium, tu vois quand même les publicités.",
			},
			{
				question: "Combien de personnes peuvent rejoindre une watch party Discord ?",
				answer: `Une diffusion Go Live accepte 50 spectateurs plus la personne qui diffuse, et un événement programmé dans un salon vocal est limité à 99 participants. Un salon AniDachi accueille jusqu’à ${FREE_ROOM} personnes avec Free, ${PLUS_ROOM} avec un hôte Plus ou ${PRO_ROOM} avec un hôte Pro, hôte compris.`,
			},
			{
				question: "Faut-il quitter l’appel Discord pour utiliser AniDachi ?",
				answer:
					"Non. Restez dans l’appel Discord si c’est là que le groupe parle, et coupez le micro d’AniDachi pour ne pas entendre les voix en double. AniDachi s’occupe alors de la synchronisation, du chat et des réactions sur le lecteur.",
			},
			{
				question: "AniDachi fonctionne-t-il dans l’application Discord ?",
				answer:
					"Non. AniDachi est une extension Chrome, pas une activité ni un bot Discord. La vidéo se lit dans l’onglet Chrome de chacun, et Discord reste ouvert à côté pour la voix.",
			},
		],
		sources: [
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord : FAQ de Watch Together (en anglais)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26593412574359-How-to-Use-Apps", label: "Discord : utiliser les applications (en anglais)" },
			{ href: "https://support.discord.com/hc/fr/articles/360040816151", label: "Discord : Go Live et partage d’écran" },
			{ href: "https://support.discord.com/hc/fr/articles/360058862134", label: "Discord : partage d’écran sur mobile" },
			{ href: "https://support.discord.com/hc/fr/articles/4409494125719", label: "Discord : événements programmés" },
		],
		checked: "le 30 novembre 2026",
		anchor: "Discord watch party",
		breadcrumbName: "Discord watch party",
		worksOn: ["ton appel Discord", "Netflix", "Crunchyroll", "YouTube", "Prime Video", "Disney+", "HBO Max"],
		worksOnLabel: "Compatible avec",
		notAffiliated: "Discord ni aux services de streaming cités",
		more: {
			heading: "D’autres guides",
			intro: "Chaque service a son pas à pas. Pour comparer les outils, lis [regarder un film ensemble à distance](/fr/regarder-des-films-ensemble). Pour débuter, commence par la [page d’accueil](/fr).",
			links: [
				{ href: DISCORD_GUIDE, label: "Comment stream Netflix sur Discord" },
				{ href: "/fr/netflix-watch-party", label: "Watch party Netflix" },
				{ href: "/fr/crunchyroll-watch-party", label: "Crunchyroll watch party" },
				{ href: "/fr/youtube-watch-party", label: "YouTube together" },
				{ href: "/fr/prime-video-watch-party", label: "Watch party Prime Video" },
			],
		},
		itemList: [
			{ name: "Comment stream Netflix sur Discord", url: DISCORD_GUIDE },
			{ name: "Crunchyroll watch party", url: "/fr/crunchyroll-watch-party" },
			{ name: "YouTube together", url: "/fr/youtube-watch-party" },
		],
	},

	watch2gether: {
		en: "/guides/watch2gether-alternatives-for-anime",
		name: "Watch2Gether",
		title: "Watch2Gether : alternatives pour Netflix et animés",
		description:
			"Watch2Gether est idéal pour YouTube. Pour Netflix ou Crunchyroll, quelle alternative à Watch2Gether choisir ? Six outils comparés.",
		h1: "Watch2Gether et ses alternatives",
		heroLead: "Watch2Gether reste très bien pour YouTube. Pour Netflix, Crunchyroll et les appels, voici les autres options.",
		cta: "Ajouter à Chrome",
		answer: {
			strong:
				"Watch2Gether est un site gratuit pour regarder YouTube à plusieurs, sans compte. La meilleure alternative dépend de ce que vous regardez : Netflix ou Crunchyroll avec des appels (AniDachi), un chat vidéo gratuit sur tous les appareils (Kosmi), des salons web gratuits avec une extension pour le streaming (SyncUp), ou le plus grand nombre de services (Teleparty).",
			rest: "Chaque détail sur les autres outils vient de leur propre site, consulté le 23 novembre 2026, sauf si une autre date est indiquée.",
		},
		howto: {
			heading: "Regarder Netflix ou Crunchyroll ensemble : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre le titre", text: "Connecte-toi à Netflix, Crunchyroll ou un autre service compatible, et lance l’épisode ou le film dans Chrome." },
				createRoom,
				invite("le même titre"),
			],
		},
		before: [
			{
				id: "what",
				heading: "Watch2Gether, c’est quoi ?",
				toc: "Watch2Gether, c’est quoi ?",
				paras: [
					"Watch2Gether, ou w2g, ouvre un salon dans le navigateur sans inscription. Tu partages le lien, et le groupe ajoute des vidéos de YouTube, de Vimeo et d’autres sites à une file commune, avec un chat écrit et les webcams. C’est gratuit, et ça marche aussi dans le navigateur du téléphone.",
					"Le site indique aussi que Netflix, Amazon et Disney+ fonctionnent avec son extension pour Chrome, Firefox, Opera et Edge. Chacun a alors besoin de son propre compte. La version gratuite affiche des publicités Watch2Gether, et son site précise que les publicités YouTube peuvent rester avec la formule payante (pages consultées le 19 novembre 2026).",
				],
			},
			{
				id: "limits",
				heading: "Où Watch2Gether s’arrête",
				toc: "Ses limites",
				paras: ["Pour YouTube, il y a peu de choses à redire. Les limites apparaissent avec les services payants :"],
				bullets: [
					{ title: "Crunchyroll", body: "Le site de Watch2Gether ne cite pas Crunchyroll. Pour une soirée animés, il faut un autre outil." },
					{ title: "HBO Max", body: "Le site ne le cite pas non plus." },
					{ title: "Netflix, Prime Video et Disney+", body: "Ils passent par l’extension de Watch2Gether, et non par le salon web seul. Chacun installe donc quand même quelque chose." },
					{ title: "Les appels", body: "Le salon propose les webcams et un chat écrit, à côté de la vidéo." },
				],
			},
			{
				id: "compared",
				heading: "Watch2Gether et ses alternatives comparés",
				toc: "Comparatif",
				paras: [
					"Avec chacun de ces outils, chaque personne a toujours besoin de son propre accès au service de streaming. Ce qui change, ce sont les services couverts et la façon de se parler.",
				],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "kosmi", label: "Kosmi" },
						{ id: "syncup", label: "SyncUp" },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "w2g", label: "Watch2Gether" },
					],
					rows: [
						{ feature: "Fonctionnement", values: { anidachi: "Extension Chrome, lecteur de chacun", kosmi: "Site avec navigateur partagé", syncup: "Site ; extension pour le streaming", teleparty: "Extension ; applis mobiles", w2g: "Site, sans compte" } },
						{ feature: "Téléphone", values: { anidachi: "no", kosmi: "yes", syncup: "Oui, pour YouTube et les vidéos web", teleparty: "Applis avec moins de services", w2g: "Dans le navigateur" } },
						{ feature: "Netflix", values: { anidachi: "yes", kosmi: "Tout service de streaming, selon Kosmi", syncup: "Avec son extension", teleparty: "Gratuit", w2g: "Cité, avec son extension" } },
						{ feature: "Crunchyroll", values: { anidachi: "yes", kosmi: "Non cité", syncup: "Avec son extension", teleparty: "Premium uniquement", w2g: "Non cité" } },
						{ feature: "Voix et vidéo", values: { anidachi: "Voix et vidéo, à côté du lecteur", kosmi: "Voix et vidéo, gratuites", syncup: "Voix, 1 heure par jour en gratuit", teleparty: "Premium uniquement", w2g: "Webcams et chat écrit" } },
						{ feature: "Prix", values: { anidachi: "{FREE}", kosmi: "Gratuit ; Premium en option", syncup: "Gratuit ; Plus 3,99 $ par mois", teleparty: "Gratuit ; Premium 6,59 $ par mois", w2g: "Gratuit" } },
					],
				},
			},
			{
				id: "picks",
				heading: "Les alternatives à Watch2Gether, et à qui chacune convient",
				toc: "Les alternatives",
				bullets: [
					{
						title: "AniDachi",
						body: "Pour Netflix ou Crunchyroll avec des appels. AniDachi synchronise le lecteur de chacun sur Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu sur Disney+ et HBO Max, dans Chrome sur ordinateur. Tes amis entrent gratuitement, avec un chat, des réactions et des appels audio et vidéo à côté du lecteur. Avec Free, l’hôte a 30 minutes par jour pour {FREE_ROOM} personnes au maximum ; Plus et Pro n’ont pas de limite quotidienne.",
					},
					{
						title: "Kosmi",
						body: "Pour des salons gratuits avec chat vidéo. Le salon s’ouvre depuis un lien. Kosmi se dit gratuit et sans carte bancaire, avec la voix, la vidéo et les messages inclus, et permet des soirées film avec Netflix, YouTube ou tout service de streaming grâce à son navigateur partagé. Il a une application mobile, mais conseille un ordinateur ou une tablette. Premium est en option.",
					},
					{
						title: "SyncUp",
						body: "Pour des salons web gratuits avec une extension pour le streaming. Les salons sont gratuits et sans compte pour YouTube, Twitch et d’autres vidéos web, sur ordinateur et téléphone. Son extension pour ordinateur (Chrome, Firefox, Safari, Edge) ajoute Netflix, Disney+, HBO Max, Prime Video, Hulu, Paramount+, Peacock, Apple TV+ et Crunchyroll. La voix est incluse : une heure par jour et 5 personnes par salon en gratuit. Plus, à 3,99 $ par mois ou 39,99 $ par an, lève la limite de voix et passe à 50 personnes. SyncUp ne parle pas de chat vidéo.",
					},
					{
						title: "Teleparty",
						body: "Pour le plus grand nombre de services. L’extension, appelée Netflix Party à ses débuts, existe pour Chrome, Edge, Safari et Opera. Elle est gratuite sur Netflix, YouTube, Disney+, Hulu, HBO Max et Prime Video, avec un chat écrit. Crunchyroll, Paramount+, ESPN+ et les appels audio et vidéo demandent Premium, à 6,59 $ par mois ou 47,88 $ par an selon sa FAQ consultée le 17 décembre 2026. Ses applis mobiles couvrent moins de services.",
					},
					{
						title: "Rave",
						body: "Pour une appli sur Android et ordinateur. Sa FAQ cite YouTube, Netflix, Prime Video, Disney+, HBO Max, Crunchyroll et d’autres, avec la voix et un chat écrit, sans limite de taille de groupe. L’appli est gratuite avec publicité. Elle existe sur Android, Windows, Mac, Linux et Chromebook. Un message sur rave.io indique qu’Apple a retiré Rave de l’App Store. Les titres YouTube et Amazon loués ou achetés ne sont pas pris en charge.",
					},
					{
						title: "Discord",
						body: "Pour l’appel, pas pour la vidéo. L’activité Watch Together ne lit que YouTube, et un partage Go Live de Netflix ou d’un autre service payant s’affiche souvent en noir. Gardez l’appel sur Discord et synchronisez la vidéo avec un outil fait pour ça. Voir la [Discord watch party](/fr/discord-watch-party).",
					},
				],
			},
			{
				id: "by-platform",
				heading: "Des sites comme Watch2Gether, selon la plateforme",
				toc: "Selon la plateforme",
				subs: [
					{
						id: "netflix",
						heading: "Netflix",
						paras: [
							"Watch2Gether indique que Netflix passe par son extension, et que chacun a besoin de son compte. Si vous voulez parler pendant le film, AniDachi place les appels audio et vidéo à côté du lecteur, et Teleparty est gratuit sur Netflix avec un chat écrit. Le pas à pas : [watch party Netflix](/fr/netflix-watch-party).",
						],
					},
					{
						id: "anime",
						heading: "Crunchyroll et animés",
						paras: [
							"Watch2Gether ne cite pas Crunchyroll. AniDachi synchronise le lecteur Crunchyroll de chacun, et tes amis entrent gratuitement. Rave et l’extension de SyncUp citent aussi Crunchyroll. Le pas à pas : [Crunchyroll watch party](/fr/crunchyroll-watch-party).",
						],
					},
					{
						id: "youtube",
						heading: "YouTube",
						paras: [
							"Pour des playlists rapides, Watch2Gether est difficile à battre, et SyncUp est l’option gratuite la plus proche. L’activité Watch Together de Discord lit YouTube dans un appel. Avec AniDachi, chacun reste sur sa propre page youtube.com/watch, connecté à son compte, Premium compris, avec les appels à côté du lecteur. Le pas à pas : [YouTube together](/fr/youtube-watch-party).",
						],
					},
				],
			},
			{
				id: "stay",
				heading: "Quand rester sur Watch2Gether",
				toc: "Quand rester sur Watch2Gether",
				paras: [
					"Si votre groupe regarde surtout YouTube, ne veut ni compte ni installation et se contente du chat écrit et des webcams, Watch2Gether fait déjà le travail gratuitement, sur téléphone aussi. Changez d’outil le jour où vous voulez un épisode Crunchyroll ou un film Netflix avec des appels.",
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "Netflix ou Crunchyroll ensemble, chacun sur son compte",
			body: "Installe AniDachi, ouvre l’épisode et envoie l’invitation. Tes amis entrent gratuitement.",
		},
		faq: [
			{
				question: "Quelle est la meilleure alternative à Watch2Gether ?",
				answer:
					"Pour Netflix ou Crunchyroll avec des appels à côté du lecteur, AniDachi. Pour des salons gratuits avec chat vidéo sur tous les appareils, Kosmi. Pour des salons web gratuits avec une extension pour le streaming, SyncUp. Pour le plus grand nombre de services avec un chat écrit, Teleparty.",
			},
			{
				question: "Watch2Gether fonctionne-t-il avec Netflix ?",
				answer:
					"Watch2Gether indique que Netflix, Amazon et Disney+ fonctionnent avec son extension de navigateur (consulté le 23 novembre 2026). Chacun a besoin de son propre compte Netflix. AniDachi, Teleparty et l’extension de SyncUp synchronisent aussi Netflix.",
			},
			{
				question: "Peut-on regarder des animés sur Watch2Gether ?",
				answer:
					"Le site de Watch2Gether ne cite pas Crunchyroll. Pour Crunchyroll, AniDachi synchronise le lecteur de chacun et tes amis entrent gratuitement. Rave et l’extension de SyncUp citent aussi Crunchyroll, et Teleparty demande Premium.",
			},
			{
				question: "Existe-t-il un site gratuit comme Watch2Gether ?",
				answer: `Oui. Kosmi est gratuit avec la voix et la vidéo, et SyncUp propose des salons gratuits sans compte pour YouTube et les vidéos web. Sur AniDachi, tes amis entrent gratuitement, et un hôte Free a 30 minutes par jour pour ${FREE_ROOM} personnes au maximum.`,
			},
		],
		sources: [
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://kosmi.io/", label: "Kosmi" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi : page alternative à Teleparty" },
			{ href: "https://syncup.tv/faq", label: "FAQ de SyncUp" },
			{ href: "https://syncup.tv/extension", label: "extension SyncUp" },
			{ href: "https://syncup.tv/plus", label: "SyncUp Plus" },
			TELEPARTY_SUPPORT,
			{ href: "https://rave.io/faq", label: "FAQ de Rave" },
			{ href: "https://rave.io/", label: "site de Rave (message sur l’App Store)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord : FAQ de Watch Together (en anglais)" },
		],
		checked: "entre le 19 novembre et le 17 décembre 2026",
		anchor: "Watch2Gether",
		breadcrumbName: "Watch2Gether",
		worksOn: ["Netflix", "Crunchyroll", "YouTube", "Prime Video", "Disney+", "HBO Max"],
		notAffiliated: "Watch2Gether, ni à Kosmi, ni à SyncUp, ni à Teleparty, ni à Rave, ni à Discord",
	},

	"hbo-max": {
		en: "/hbo-max-watch-party",
		name: "HBO Max",
		title: "HBO Max watch party : regarder HBO Max entre amis",
		description:
			"HBO Max watch party : SharePlay ne marche que sur Apple et sans pub. Pour regarder HBO Max ensemble dans Chrome, avec toutes les offres, il y a AniDachi.",
		h1: "HBO Max Watch Party",
		heroLead: "Regardez HBO Max ensemble dans Chrome sur ordinateur, avec toutes les offres. AniDachi synchronise les lecteurs et garde la discussion dans le salon.",
		cta: "Lancer une HBO Max watch party",
		answer: {
			strong:
				"Pour faire une HBO Max watch party sur ordinateur, on passe par une extension comme AniDachi : chacun lance le titre sur son propre compte dans Chrome, et la lecture reste synchronisée. L’option d’HBO Max, SharePlay, ne marche que sur les appareils Apple et sans publicités.",
			rest: "AniDachi marche avec toutes les offres, publicités comprises. Le salon a un chat, des réactions et des appels audio et vidéo, et tes amis entrent gratuitement.",
		},
		howto: {
			heading: "Regarder HBO Max entre amis : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre le titre sur hbomax.com", text: "Connecte-toi à ton compte sur hbomax.com, dans Chrome, et lance le film ou l’épisode pour que le lecteur s’affiche." },
				createRoom,
				invite("le même titre"),
			],
		},
		before: [
			{
				id: "france",
				heading: "HBO Max est-il disponible en France ?",
				toc: "HBO Max en France",
				paras: [
					"Oui. HBO Max est arrivé en France le 11 juin 2024, et en Suisse le 13 janvier 2026. AniDachi fonctionne sur hbomax.com dans tous les pays où HBO Max est proposé.",
					"Le catalogue n’est pas le même partout. Si un ami regarde depuis un autre pays, vérifiez avant la soirée qu’il peut ouvrir le même film ou le même épisode.",
				],
			},
			{
				id: "own-feature",
				heading: "HBO Max a-t-il sa propre watch party ?",
				toc: "La watch party d’HBO Max",
				paras: [
					"Seulement sur les appareils Apple, avec SharePlay. D’après l’aide d’HBO Max, chaque personne de la séance a besoin d’un iPhone, d’un iPad, d’une Apple TV ou d’un Apple Vision Pro, d’une offre sans publicités et d’un profil adulte. Une séance accueille jusqu’à 32 personnes. Les commandes de lecture sont partagées ; le volume et les sous-titres restent propres à chacun.",
					"SharePlay ne marche donc pas sur ordinateur, sur un téléphone Android, ni avec une offre avec publicités. AniDachi couvre l’ordinateur : il fonctionne sur hbomax.com dans Chrome et garde le salon synchronisé pendant les publicités.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, SharePlay ou Discord pour HBO Max ?",
				toc: "Comparatif",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "SharePlay d’HBO Max" },
						{ id: "discord", label: "Écran sur Discord" },
					],
					rows: [
						{ feature: "Où ça marche", values: { anidachi: "Chrome sur ordinateur", teleparty: "Extension ; applis pour téléphone", own: "iPhone, iPad, Apple TV, Vision Pro", discord: "Appel sur ordinateur" } },
						{ feature: "Offres avec publicités", values: { anidachi: "yes", teleparty: "yes", own: "Non (offres sans publicités seulement)", discord: "yes" } },
						{ feature: "Image d’HBO Max", values: { anidachi: "Le lecteur de chacun", teleparty: "Le lecteur de chacun", own: "Le lecteur de chacun", discord: discordScreen } },
						{ feature: "Appels audio et vidéo", values: { anidachi: "Inclus dans le salon", teleparty: "Seulement avec Premium", own: "Dans FaceTime", discord: "Oui, dans l’appel" } },
						{ feature: "Personnes", values: { anidachi: "{ROOMS}", teleparty: "Plus de 1 000", own: "Jusqu’à 32", discord: "Jusqu’à 50 par diffusion Go Live" } },
						{ feature: "Prix pour l’hôte", values: { anidachi: "{FREE}", teleparty: "Gratuit ; Premium 6,59 $ par mois", own: "Inclus dans HBO Max sans publicités", discord: "Gratuit ; Nitro pour une meilleure qualité" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty sur HBO Max",
				toc: "Teleparty",
				paras: [
					"Teleparty synchronise aussi HBO Max dans sa version gratuite, avec un chat écrit. Les appels audio et vidéo demandent Teleparty Premium : 6,59 $ par mois ou 47,88 $ par an, d’après sa FAQ consultée le 17 décembre 2026.",
					"Teleparty convient mieux si quelqu’un regarde sur téléphone ou si vous êtes très nombreux. AniDachi convient mieux si vous voulez vous voir et vous entendre sans payer plus. Réglages et problèmes courants : [Teleparty sur HBO Max (en anglais)](/guides/teleparty-hbo-max).",
				],
			},
			{
				id: "account",
				heading: "Faut-il un compte HBO Max chacun ?",
				toc: "Faut-il un compte ?",
				paras: [
					"Oui. AniDachi relie des lecteurs séparés et n’envoie la vidéo de personne aux autres. Chaque ami a donc besoin d’HBO Max et du même titre dans son pays. Toutes les offres fonctionnent, publicités comprises.",
				],
				grid: [
					{ title: "Toutes les offres", body: "Les amis avec publicités regardent dans le même salon que ceux qui n’en ont pas." },
					{ title: "Appels inclus", body: "Le chat, les réactions, la voix et la vidéo sont à côté du lecteur, sans formule supplémentaire." },
					{ title: "Tes amis entrent gratuitement", body: "C’est la formule de l’hôte qui fixe la taille du salon. Chaque ami a besoin de son propre HBO Max." },
				],
			},
			{
				id: "not-working",
				heading: "La HBO Max watch party ne marche pas ?",
				toc: "Si ça ne marche pas",
				bullets: [
					{ title: "Un ami ne trouve pas le titre", body: "Le catalogue d’HBO Max change d’un pays à l’autre. Choisissez un titre que tout le monde peut ouvrir, ou un autre programme." },
					{ title: "Les publicités", body: "Les coupures ne tombent pas toujours au même moment. Attendez la fin de la publicité : le salon se resynchronise ensuite." },
					{ title: "Un lecteur est en décalage", body: "L’hôte met en pause, puis relance la lecture. Le lecteur de chacun suit." },
					{ title: "Profil", body: "Vérifiez qu’aucun profil enfant ou contrôle parental ne bloque le titre." },
					{ title: "La capsule n’apparaît pas", body: "Vérifie qu’AniDachi est activé dans Chrome et recharge l’onglet hbomax.com. AniDachi ne marche pas dans les applis HBO Max." },
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "HBO Max sur Discord",
				toc: "HBO Max sur Discord",
				paras: [
					"Si tu partages HBO Max dans un appel Discord, tes amis voient souvent un écran noir, même s’ils entendent le son. C’est le DRM qui protège la vidéo. Vous pouvez rester sur Discord pour parler et lancer le titre chacun sur votre compte, synchronisé avec AniDachi.",
					`Les étapes et les réglages à essayer sont dans [stream Netflix sur Discord](${DISCORD_GUIDE}). Pour chaque service, voir [Discord watch party](/fr/discord-watch-party#hbo-max).`,
				],
			},
		],
		ctaBand: {
			heading: "Regardez ensemble votre prochain épisode HBO Max",
			body: "Ouvre le salon sur le film ou l’épisode choisi et envoie l’invitation à tes amis.",
		},
		faq: [
			{
				question: "HBO Max a-t-il une watch party ?",
				answer: "Seulement avec SharePlay d’Apple : il faut un iPhone, un iPad, une Apple TV ou un Apple Vision Pro, une offre sans publicités et un profil adulte. Sur ordinateur, ou avec une offre avec publicités, on utilise une extension comme AniDachi.",
			},
			{
				question: "La HBO Max watch party marche-t-elle avec les publicités ?",
				answer: "Oui. AniDachi garde le salon synchronisé avec les offres HBO Max avec publicités. SharePlay, l’option d’HBO Max, demande une offre sans publicités.",
			},
			{
				question: "Peut-on regarder HBO Max ensemble depuis deux pays ?",
				answer: "Oui, si HBO Max est proposé dans les deux pays et si chacun peut ouvrir le même titre. AniDachi ne change pas le catalogue de chaque pays.",
			},
			{
				question: "Teleparty marche-t-il sur HBO Max ?",
				answer: "Oui. La version gratuite de Teleparty synchronise HBO Max avec un chat écrit. Les appels audio et vidéo demandent Teleparty Premium. Avec AniDachi, les appels sont inclus dans chaque salon.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://help.hbomax.com/us/Answer/Detail/000002582", label: "Aide d’HBO Max : SharePlay (en anglais)" },
			{ href: "https://www.engadget.com/maxs-shareplay-feature-for-ios-is-now-available-to-all-ad-free-subscribers-040624031.html", label: "Engadget : SharePlay pour les offres sans publicités (en anglais)" },
			TELEPARTY_SUPPORT,
		],
		checked: "entre le 30 novembre et le 18 décembre 2026",
		anchor: "HBO Max watch party",
		notAffiliated: "HBO Max, ni à Warner Bros. Discovery, ni à Apple, ni à Teleparty",
	},

	hulu: {
		en: "/hulu-watch-party",
		name: "Hulu",
		title: "Hulu watch party : regarder Hulu ensemble sur Disney+",
		description:
			"Hulu watch party : Hulu n’est pas vendu en France, mais ses titres sont dans Disney+. Chacun ouvre Disney+ et AniDachi synchronise.",
		h1: "Hulu Watch Party",
		heroLead: "Hulu n’est pas vendu en France. Ses films et séries sont dans la vignette Hulu de Disney+, et AniDachi les synchronise dans Chrome.",
		cta: "Lancer une Hulu watch party",
		answer: {
			strong:
				"En France, une Hulu watch party passe par Disney+. Hulu n’y est pas vendu comme service à part, mais depuis le 8 octobre 2025, ses titres sont dans la vignette Hulu de Disney+. AniDachi synchronise ces titres dans Chrome sur ordinateur, et chacun regarde sur son propre compte Disney+.",
			rest: "La Watch Party de Hulu n’existe plus. Le salon AniDachi a un chat, des réactions et des appels audio et vidéo, et tes amis entrent gratuitement.",
		},
		howto: {
			heading: "Regarder Hulu entre amis : étape par étape",
			toc: "Étape par étape",
			steps: [
				install,
				{ name: "Ouvre la vignette Hulu dans Disney+", text: "Connecte-toi sur disneyplus.com dans Chrome, ouvre la vignette Hulu et lance le film ou l’épisode pour que le lecteur s’affiche." },
				createRoom,
				invite("le même titre dans Disney+"),
			],
		},
		before: [
			{
				id: "france",
				heading: "Peut-on regarder Hulu en France ?",
				toc: "Hulu en France",
				paras: [
					"Pas comme un service à part : Hulu n’est pas vendu en France. Le 8 octobre 2025, Disney a remplacé la vignette Star de Disney+ par une vignette Hulu, hors des États-Unis. Le contenu est resté le même ; seul le nom a changé.",
					"Les titres de la vignette Hulu se lisent dans le lecteur Disney+, avec ton compte Disney+.",
				],
			},
			{
				id: "where",
				heading: "Où sont les films et séries Hulu ?",
				toc: "La vignette Hulu",
				paras: [
					"Dans Disney+, sous la vignette Hulu. C’est l’ancienne vignette Star, avec le même catalogue. Sur ordinateur, ouvre disneyplus.com dans Chrome et choisis la vignette Hulu.",
					"Le site hulu.com, lui, n’est pas pris en charge par AniDachi. Le catalogue de la vignette Hulu dépend du pays et de l’abonnement : vérifiez avant la soirée que tout le monde voit le même titre.",
				],
			},
			{
				id: "together",
				heading: "Regarder Hulu ensemble avec AniDachi",
				toc: "Regarder ensemble",
				paras: [
					"AniDachi fonctionne sur Disney+ dans Chrome, donc aussi sur les titres de la vignette Hulu. Chacun ouvre le même titre sur son propre compte Disney+, et AniDachi garde les lecteurs au même moment. Quand l’hôte met en pause ou revient en arrière, le lecteur de tout le monde suit.",
					"Chaque personne a besoin de son abonnement Disney+ et du même titre dans son pays. Les offres avec publicités fonctionnent : le salon se resynchronise après les coupures. Les réglages et les problèmes courants sont sur la page [watch party Disney Plus](/fr/disney-plus-watch-party).",
				],
				grid: roomGrid,
			},
			{
				id: "own-feature",
				heading: "Qu’est devenue la Watch Party de Hulu ?",
				toc: "La Watch Party de Hulu",
				paras: [
					"Elle n’existe plus : nous l’avons vérifié avec un compte Hulu le 25 novembre 2026. Hulu l’avait lancée en mai 2020 pour son offre sans publicités, puis ouverte à tous les abonnés en décembre 2020. Elle synchronisait jusqu’à huit personnes sur ordinateur, avec un chat commun mais sans voix ni vidéo.",
					"Disney+ a aussi retiré son GroupWatch en 2023. Aucun des deux services n’a donc de bouton pour regarder ensemble aujourd’hui, et les groupes utilisent une extension.",
				],
			},
			{
				id: "not-working",
				heading: "La Hulu watch party ne marche pas ?",
				toc: "Si ça ne marche pas",
				bullets: [
					{ title: "Pas de vignette Hulu", body: "Vérifie le pays et le profil de ton compte Disney+. Un profil enfant peut masquer certains titres." },
					{ title: "Un ami ne trouve pas le titre", body: "Le catalogue change d’un pays à l’autre. Choisissez un titre que tout le monde peut ouvrir dans Disney+." },
					{ title: "Tu es sur hulu.com", body: "Ouvre le titre dans Disney+, sur disneyplus.com. AniDachi ne fonctionne pas sur hulu.com." },
					{ title: "La capsule n’apparaît pas", body: "Vérifie qu’AniDachi est activé dans Chrome et recharge l’onglet Disney+. AniDachi ne marche pas dans les applis Disney+." },
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "Hulu sur Discord",
				toc: "Hulu sur Discord",
				paras: [
					"Si tu partages un titre Hulu dans un appel Discord, tes amis voient souvent un écran noir, même s’ils entendent le son. C’est le DRM qui protège la vidéo. Restez sur Discord pour parler et lancez le titre chacun sur votre compte Disney+, synchronisé avec AniDachi.",
					`Les étapes sont dans [stream Netflix sur Discord](${DISCORD_GUIDE}) et dans [Discord watch party](/fr/discord-watch-party#hbo-max).`,
				],
			},
		],
		ctaBand: {
			heading: "Regardez ensemble votre prochaine série Hulu",
			body: "Ouvre l’épisode dans Disney+, crée le salon et envoie l’invitation à tes amis.",
		},
		faq: [
			{
				question: "Peut-on regarder Hulu en France ?",
				answer: "Pas comme un service à part. Depuis le 8 octobre 2025, les titres Hulu sont dans la vignette Hulu de Disney+, qui a remplacé la vignette Star.",
			},
			{
				question: "La Watch Party de Hulu existe-t-elle encore ?",
				answer: "Non. Elle n’est plus disponible (vérifié avec un compte Hulu le 25 novembre 2026). Pour regarder Hulu ensemble aujourd’hui, on utilise une extension comme AniDachi.",
			},
			{
				question: "Faut-il un abonnement Hulu ?",
				answer: "Non, il faut Disney+. Chaque personne ouvre le titre dans la vignette Hulu de son propre Disney+. Le titre doit être proposé dans son pays.",
			},
			{
				question: "Est-ce que ça marche avec les publicités ?",
				answer: "Oui. AniDachi garde le salon synchronisé pendant les coupures, donc les amis avec et sans publicités regardent ensemble.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://techcrunch.com/2020/05/28/hulu-launches-a-new-watch-party-feature-for-virtual-viewing-parties-and-chat/", label: "TechCrunch : Hulu lance Watch Party, mai 2020 (en anglais)" },
			{ href: "https://www.macrumors.com/2020/12/02/hulu-watch-party-now-available/", label: "MacRumors : Watch Party pour tous les abonnés, décembre 2020 (en anglais)" },
			{ href: "https://www.tvinsider.com/1243201/when-is-hulu-shutting-down-2026/", label: "TV Insider : Hulu et Disney+ réunis (en anglais)" },
		],
		checked: "entre le 25 novembre et le 18 décembre 2026",
		anchor: "Hulu watch party",
		worksOn: ["Hulu sur Disney+", "Disney+", "Netflix", "Crunchyroll", "YouTube", "Prime Video", "HBO Max"],
		notAffiliated: "Hulu, ni à Disney, ni à Disney+",
	},

	discord: {
		en: "/guides/how-to-screen-share-netflix-on-discord",
		name: "Netflix",
		title: "Comment stream Netflix sur Discord sans écran noir",
		description:
			"Comment stream Netflix sur Discord étape par étape, pourquoi l’écran reste noir et comment regarder le film ensemble tout en parlant sur Discord.",
		h1: "Comment stream Netflix sur Discord",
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
				heading: "Et l’activité Watch Together de Discord ?",
				toc: "Watch Together",
				paras: [
					"Discord propose une activité pour regarder des vidéos à plusieurs, Watch Together, mais elle ne lit que YouTube. Elle n’utilise pas ton compte YouTube : tu verras donc des publicités même avec Premium.",
					"Pour une vidéo YouTube, c’est le plus rapide. Pour un film Netflix, gardez Discord pour parler et ouvrez un salon AniDachi pour la vidéo. Commencez par la [watch party Netflix](/fr/netflix-watch-party).",
					"Pour comparer Watch Together, Go Live et AniDachi sur tous les services, lis le [guide de la Discord watch party](/fr/discord-watch-party).",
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
			frScreenQuestion,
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
		anchor: "Comment stream Netflix sur Discord",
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
				question: "Existe-t-il une extension de watch party pour tous les services ?",
				answer: "Pas encore. AniDachi fonctionne avec Netflix, Prime Video, Disney+, HBO Max, YouTube et Crunchyroll, ainsi qu’avec les titres Hulu dans Disney+. La même extension sert partout.",
			},
			{
				question: "AniDachi fonctionne-t-il avec les offres avec publicité ?",
				answer: "Oui, sur Prime Video, Disney+ et HBO Max. Les publicités peuvent commencer à des moments différents ; le salon se resynchronise à la fin de la coupure.",
			},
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
