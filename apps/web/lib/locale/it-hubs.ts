import { getPlanPolicy } from "@anidachi/protocol";
import { itHomeFAQ } from "./it-home";
import type { LandingBlock, LandingLocale, LandingPage } from "./landing";

/**
 * Italian platform hubs, the Netflix on Discord guide and the films page, on the same blocks as the
 * French and Brazilian pages. Targets: lib/seo-onpage/targets.ts. Keyword Planner exact, Italian,
 * Italy, 17 Dec 2026: people search the English "watch party" wording. Facts come from the English
 * partner of each page (checked 30 Nov and 1 Dec 2026); the Teleparty price was checked again on
 * 17 Dec 2026. "netflix party" stays out of titles and H1s (ANI-37). amazon.it isn't supported by
 * the extension, so Prime Video copy names primevideo.com only.
 */
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const install = {
	name: "Installa AniDachi",
	text: "Aggiungi l’estensione a Chrome sul computer e accedi ad AniDachi. I tuoi amici fanno lo stesso.",
};
const createRoom = {
	name: "Crea la stanza",
	text: "Fai clic sulla capsula AniDachi, in alto a destra nel lettore, poi su «Crea stanza».",
};
const invite = (title: string) => ({
	name: "Manda l’invito",
	text: `Condividi il link o il codice di sei cifre. I tuoi amici entrano gratis, aprono ${title} con il proprio account e guardano in contemporanea con te.`,
});

const TELEPARTY_SUPPORT = { href: "https://www.teleparty.com/support", label: "FAQ di Teleparty" };
const DISCORD_GUIDE = "/it/come-streammare-netflix-su-discord";
const CHECKED = "tra il 30 novembre e il 17 dicembre 2026";

const discordScreen = "Spesso nera (video con DRM)";
const hostQuestion = {
	question: "Chi controlla la riproduzione?",
	answer:
		"L’host. Quando avvia il video, lo mette in pausa o va avanti, succede lo stesso per tutta la stanza. Gli ospiti possono chiedere una pausa in chat o durante la chiamata.",
};
const roomGrid = [
	{ title: "Ognuno con il suo account", body: "Nessuno riceve una copia dello schermo di un altro. Ogni lettore mostra il video originale." },
	{ title: "Chiamate incluse", body: "Chat, reazioni, voce e video sono accanto al lettore, senza un piano in più." },
	{ title: "I tuoi amici entrano gratis", body: "È il piano dell’host a decidere quante persone possono entrare nella stanza." },
];

export const itLanding: LandingLocale = {
	locale: "it",
	home: "Home",
	faqLabel: "Domande frequenti",
	date: "2026-12-17",
	rooms: `Fino a ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) o ${PRO_ROOM} (Pro)`,
	free: `Free: 30 minuti al giorno per un massimo di ${FREE_ROOM} persone; Plus e Pro senza limite giornaliero`,
	price: {
		id: "price",
		heading: "AniDachi è gratis?",
		toc: "È gratis?",
		paras: [
			"Sì, per iniziare. Con Free crei stanze per un massimo di {FREE_ROOM} persone, te compreso, e guardate insieme per 30 minuti al giorno. Gli ospiti entrano gratis. Con Plus o Pro non c’è un limite giornaliero. [Confronta i piani](/it/prezzi).",
		],
	},
	phone: {
		id: "phone",
		heading: "Funziona sul telefono o sulla TV?",
		toc: "Telefono o TV",
		paras: [
			"Con AniDachi no. L’estensione funziona in Chrome sul computer e non esiste un’app per telefono o TV. Se qualcuno riceve l’invito sul telefono, può aprire lo stesso link dal computer.",
		],
	},
	faq: [itHomeFAQ[5], itHomeFAQ[7], itHomeFAQ[8]],
	more: {
		heading: "Altri modi per guardare insieme",
		intro:
			"AniDachi funziona anche con Disney+, HBO Max e YouTube. Se è la prima volta, parti da come [guardare film, serie e anime insieme](/it).",
	},
	links: [
		{ href: "/it/netflix-watch-party", label: "Watch party Netflix" },
		{ href: "/it/prime-video-watch-party", label: "Watch party Prime Video" },
		{ href: "/it/crunchyroll-watch-party", label: "Crunchyroll party" },
		{ href: DISCORD_GUIDE, label: "Come streammare Netflix su Discord" },
		{ href: "/it/app-per-vedere-film-insieme", label: "App per vedere film insieme" },
		{ href: "/it/strumenti/calendario-crunchyroll", label: "Calendario Crunchyroll" },
	],
	huluLabel: "Hulu su Disney+",
	sources: (checked) => `Fonti consultate ${checked}:`,
	disclaimer: (names) => `AniDachi non è affiliato a ${names}.`,
	affiliates: (name) => `${name} né a Teleparty`,
};

const discordBlock = (service: string): LandingBlock => ({
	id: "discord",
	heading: `${service} su Discord`,
	toc: `${service} su Discord`,
	paras: [
		`Se condividi ${service} in una chiamata Discord, i tuoi amici vedono spesso uno schermo nero, anche se sentono l’audio. Dipende dal DRM che protegge il video. Potete restare su Discord per parlare e aprire il titolo ognuno con il proprio account, sincronizzato con AniDachi.`,
		`I passaggi e le impostazioni da provare sono in [come streammare Netflix su Discord](${DISCORD_GUIDE}).`,
	],
});

export const itPages = {
	netflix: {
		en: "/netflix-watch-party",
		name: "Netflix",
		title: "Watch Party Netflix: guardare Netflix insieme a distanza",
		description:
			"Crea una watch party Netflix in Chrome: ognuno guarda con il proprio account, in contemporanea, con chat e chiamate. I tuoi amici entrano gratis.",
		h1: "Watch Party Netflix",
		heroLead: "Netflix non ha un pulsante per le watch party. AniDachi lo aggiunge, così potete guardare Netflix insieme a distanza.",
		cta: "Crea una watch party Netflix",
		answer: {
			strong:
				"Netflix non ha una watch party integrata. Per guardare Netflix insieme a distanza, AniDachi sincronizza il film o l’episodio in Chrome sul computer: ognuno guarda con il proprio account Netflix.",
			rest: "Nella stanza trovate chat, reazioni, chiamate e videochiamate. I tuoi amici entrano gratis.",
		},
		howto: {
			heading: "Come guardare Netflix insieme: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{
					name: "Apri il titolo su Netflix",
					text: "Accedi al tuo account Netflix e avvia il film o l’episodio. L’indirizzo deve contenere netflix.com/watch/ seguito da un numero.",
				},
				createRoom,
				invite("lo stesso titolo"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Netflix ha una watch party?",
				toc: "Netflix ha una watch party?",
				paras: [
					"No. Il 30 novembre 2026 abbiamo controllato il Centro assistenza di Netflix: non citava nessuna funzione per guardare in gruppo o sincronizzare la riproduzione. Serve quindi uno strumento a parte, come AniDachi o Teleparty, oppure la condivisione dello schermo in chiamata.",
				],
			},
			{
				id: "with-friends",
				heading: "Guardare Netflix a distanza con gli amici",
				toc: "A distanza",
				paras: [
					"Ognuno apre lo stesso titolo con il proprio account Netflix, in Chrome sul computer. Una persona crea la stanza e manda l’invito. Da lì in poi tutti i lettori restano nello stesso punto del film.",
					"Potete parlare nella chiamata della stanza o restare su Discord. Una stanza Free ospita fino a {FREE_ROOM} persone, host compreso. Se vivete in fusi orari diversi, fissate un’ora e aprite il titolo qualche minuto prima.",
				],
			},
			{
				id: "account",
				heading: "Serve un account Netflix a testa?",
				toc: "Serve un account?",
				paras: [
					"Sì. Le estensioni che sincronizzano Netflix funzionano tutte così: il browser di ogni persona riproduce il titolo direttamente da Netflix. Vale per AniDachi e per Teleparty.",
					"E prestare la password? Il Centro assistenza di Netflix dice che un account è riservato a chi vive nella stessa casa. Gli amici che abitano altrove hanno bisogno del loro. L’account AniDachi è un’altra cosa: gli ospiti entrano nella stanza con un account Free.",
				],
				grid: roomGrid,
			},
			{
				id: "not-working",
				heading: "La watch party Netflix non funziona?",
				toc: "Non funziona?",
				paras: ["Di solito qualcuno è su un’altra pagina o su un altro episodio. Controllate questo elenco prima di reinstallare qualcosa."],
				bullets: [
					{ title: "Pagina sbagliata", body: "AniDachi funziona nel lettore, su netflix.com/watch/. Dalla home o dalla scheda del titolo bisogna prima avviare la riproduzione." },
					{ title: "Episodio diverso", body: "Dite ad alta voce stagione ed episodio. L’episodio 3 non si può sincronizzare con il 4." },
					{ title: "Catalogo di un altro Paese", body: "I titoli di Netflix cambiano da Paese a Paese. Se qualcuno non trova il film, sceglietene uno che tutti possono aprire." },
					{ title: "Profilo", body: "Un profilo Bambini o un limite di età può nascondere il titolo. Passate a un profilo che lo mostra." },
					{ title: "Browser", body: "Usate Chrome sul computer. AniDachi non funziona in Safari, in Firefox e nelle app di Netflix." },
					{ title: "La capsula non compare", body: "Controlla che l’estensione sia attiva in Chrome, poi ricarica la scheda di Netflix." },
				],
			},
			{
				id: "netflix-party",
				heading: "Che fine ha fatto Netflix Party?",
				toc: "Netflix Party",
				paras: [
					"Netflix Party si chiama Teleparty da ottobre 2020, quando l’estensione si è aperta ad altri servizi. Non è mai stata di Netflix: era un’estensione per Chrome di un altro sviluppatore, con una chat accanto al lettore. La sua pagina sul Chrome Web Store si intitola ancora «Netflix Party is now Teleparty».",
					"Oggi puoi organizzare un Netflix party con Teleparty o con AniDachi. In entrambi i casi ognuno guarda con il proprio account Netflix e la riproduzione è sincronizzata.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty o Discord per Netflix?",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "discord", label: "Schermo su Discord" },
					],
					rows: [
						{ feature: "Dove funziona", values: { anidachi: "Chrome sul computer", teleparty: "Browser; app per telefono", discord: "Chiamata dal computer" } },
						{ feature: "Immagine di Netflix", values: { anidachi: "Il lettore di ognuno", teleparty: "Il lettore di ognuno", discord: discordScreen } },
						{ feature: "Chiamate e videochiamate", values: { anidachi: "Incluse nella stanza", teleparty: "Solo Premium", discord: "Sì, nella chiamata" } },
						{ feature: "Persone per sessione", values: { anidachi: "{ROOMS}", teleparty: "Oltre 1.000", discord: "Fino a 50 per diretta Go Live" } },
						{ feature: "Prezzo per l’host", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium 6,59 $ al mese", discord: "Gratis; Nitro per una qualità migliore" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty per Netflix",
				toc: "Teleparty",
				paras: [
					"La versione gratuita di Teleparty sincronizza Netflix e aggiunge una chat scritta. Per chiamate e videochiamate serve Teleparty Premium: 6,59 $ al mese o 47,88 $ all’anno, secondo le sue FAQ consultate il 17 dicembre 2026. Scegli Teleparty se qualcuno guarda dal telefono o se siete tantissimi. Scegli AniDachi se volete vedervi e sentirvi senza pagare per le chiamate. Altri dettagli in [Teleparty è gratis e sicuro? (in inglese)](/guides/is-teleparty-free).",
				],
			},
		],
		after: [discordBlock("Netflix")],
		ctaBand: {
			heading: "Guardate insieme il prossimo film su Netflix",
			body: "Apri la stanza sul film o sull’episodio che avete scelto, poi manda l’invito.",
		},
		faq: [
			{
				question: "Netflix Party esiste ancora?",
				answer:
					"Non con quel nome. Netflix Party era un’estensione per Chrome di un altro sviluppatore, che dal 2020 si chiama Teleparty. Per un Netflix party puoi usare Teleparty o AniDachi: ognuno guarda con il proprio account Netflix e la riproduzione è sincronizzata.",
			},
			{
				question: "Si può fare una watch party Netflix dal telefono?",
				answer:
					"Con AniDachi no: l’estensione funziona in Chrome sul computer. Teleparty ha app per Android e iOS, secondo la sua pagina di assistenza, se il tuo gruppo guarda dal telefono.",
			},
			hostQuestion,
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://chromewebstore.google.com/detail/netflix-party-is-now-tele/oocalimimngaihdkbihfgmpkcpnmlaoa", label: "Teleparty sul Chrome Web Store" },
			{ href: "https://help.netflix.com/it/node/123277", label: "Centro assistenza Netflix: condivisione dell’account" },
		],
		checked: CHECKED,
		anchor: "Watch party Netflix",
	},

	"prime-video": {
		en: "/prime-video-watch-party",
		name: "Prime Video",
		title: "Watch Party Prime Video: guardare film insieme",
		description:
			"La Watch Party di Amazon non c’è più dal 2024. Ecco come creare oggi una watch party Prime Video in Chrome, ognuno con il proprio account.",
		h1: "Watch Party Prime Video",
		heroLead: "Amazon ha tolto la Watch Party da Prime Video. Con AniDachi potete guardare ancora insieme, in Chrome.",
		cta: "Crea una watch party Prime Video",
		answer: {
			strong:
				"Amazon ha tolto la sua Watch Party da Prime Video nel 2024. Oggi per una watch party Prime Video serve un’estensione come AniDachi: ognuno avvia il film con il proprio account e la riproduzione resta sincronizzata.",
			rest: "Nella stanza trovate chat, reazioni, chiamate e videochiamate. I tuoi amici entrano gratis.",
		},
		howto: {
			heading: "Come guardare Prime Video insieme: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri il titolo su primevideo.com", text: "Accedi a Prime Video da primevideo.com in Chrome e avvia il film o l’episodio. Per le serie controllate stagione ed episodio, per i film la durata." },
				createRoom,
				invite("lo stesso titolo"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "La Watch Party di Amazon esiste ancora?",
				toc: "La Watch Party di Amazon",
				paras: [
					"No. Con la Watch Party chi aveva Prime poteva avviare un titolo insieme agli amici e chattare. Amazon l’ha chiusa nel 2024 senza annunciarlo: secondo le notizie dell’epoca è sparita il 2 aprile 2024, insieme alle pagine di assistenza. Finora non è tornata.",
					"Qualche mese prima anche Disney+ aveva tolto il suo GroupWatch. Per questo oggi serve lo strumento di un altro sviluppatore.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty o Discord per Prime Video?",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "Watch Party di Amazon" },
						{ id: "discord", label: "Schermo su Discord" },
					],
					rows: [
						{ feature: "Disponibile oggi", values: { anidachi: "yes", teleparty: "yes", own: "No (tolta nel 2024)", discord: "yes" } },
						{ feature: "Immagine di Prime Video", values: { anidachi: "Il lettore di ognuno", teleparty: "Il lettore di ognuno", own: "Il lettore di ognuno, fino alla chiusura", discord: discordScreen } },
						{ feature: "Chiamate e videochiamate", values: { anidachi: "Incluse nella stanza", teleparty: "Solo Premium", own: "no", discord: "Sì, nella chiamata" } },
						{ feature: "Persone", values: { anidachi: "{ROOMS}", teleparty: "Oltre 1.000", own: "Fino a 100, fino alla chiusura", discord: "Fino a 50 per diretta Go Live" } },
						{ feature: "Prezzo per l’host", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium 6,59 $ al mese", own: "Era incluso in Prime", discord: "Gratis; Nitro per una qualità migliore" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty per Prime Video",
				toc: "Teleparty",
				paras: [
					"Teleparty una volta si chiamava Netflix Party. La versione gratuita sincronizza anche Prime Video e ha una chat scritta. Per chiamate e videochiamate serve Teleparty Premium: 6,59 $ al mese o 47,88 $ all’anno, secondo le sue FAQ consultate il 17 dicembre 2026.",
					"Teleparty va meglio se qualcuno guarda dal telefono o se siete tantissimi. AniDachi va meglio se volete vedervi e sentirvi senza pagare di più. Configurazione e problemi comuni: [Teleparty per Prime Video (in inglese)](/guides/teleparty-prime-video).",
				],
			},
			{
				id: "options",
				heading: "Cosa potete usare oggi",
				toc: "Le opzioni",
				grid: [
					{ title: "Un’estensione", body: "AniDachi tiene sincronizzati i lettori di tutti e aggiunge chat e chiamate." },
					{ title: "Conto alla rovescia", body: "Tutti aprono lo stesso titolo e premono play al tre. È gratis e va bene anche sulla TV, ma a ogni pausa si ricomincia a contare." },
					{ title: "Condividere lo schermo", body: "Una persona condivide lo schermo in chiamata. Con Prime Video l’immagine resta quasi sempre nera per via del DRM." },
				],
			},
			{
				id: "account",
				heading: "Serve un account Prime a testa?",
				toc: "Serve un account?",
				paras: [
					"Ognuno deve poter aprire lo stesso titolo su Prime Video. AniDachi collega lettori separati e non trasmette il video agli altri.",
					"Condividere un account Amazon aiuta solo in parte. Secondo le regole di Prime Video si possono avere fino a tre riproduzioni insieme, ma lo stesso video solo su due dispositivi. In due potete quindi usare un solo account, alla terza persona serve il suo.",
				],
			},
			{
				id: "rentals",
				heading: "Film a noleggio, canali e pubblicità",
				toc: "Noleggi e canali",
				paras: [
					"AniDachi funziona su primevideo.com. Vanno bene anche film a noleggio, film acquistati, canali ed eventi in diretta. Un noleggio vale solo per l’account che lo ha pagato, quindi ognuno noleggia il film per sé. Per un canale serve l’abbonamento a quel canale.",
					"La pubblicità non vi separa: quando finisce, la stanza riparte sincronizzata.",
				],
			},
			{
				id: "not-working",
				heading: "La watch party Prime Video non funziona?",
				toc: "Non funziona?",
				bullets: [
					{ title: "Sito sbagliato", body: "Aprite Prime Video da primevideo.com, non dal negozio amazon.it. Accedi e fai clic di nuovo sul link di invito." },
					{ title: "Versione diversa", body: "Alcuni film compaiono più volte. Confrontate anno, durata e lingua con l’host." },
					{ title: "Altro Paese", body: "Il catalogo cambia da Paese a Paese. Prima della serata controllate che tutti riescano ad aprire il titolo." },
					{ title: "La capsula non compare", body: "Controlla che AniDachi sia attivo in Chrome e ricarica la scheda. AniDachi non funziona in Firefox, in Safari e nelle app di Prime Video." },
				],
			},
		],
		after: [discordBlock("Prime Video")],
		ctaBand: {
			heading: "Guardate insieme il prossimo film su Prime Video",
			body: "Apri il film, crea una stanza e manda il link ai tuoi amici.",
		},
		faq: [
			{
				question: "C’è ancora la Watch Party di Amazon Prime?",
				answer: "No. Amazon l’ha tolta da Prime Video nel 2024 senza un annuncio ufficiale. Oggi per una watch party su Prime Video si usa un’estensione come AniDachi o Teleparty.",
			},
			{
				question: "Funziona con i film a noleggio?",
				answer: "Sì, e anche con quelli acquistati. Ogni persona deve però noleggiare o comprare il film con il proprio account.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.howtogeek.com/prime-video-watch-party-shutdown/", label: "How-To Geek: la Watch Party tolta da Prime Video" },
			{ href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Regole di utilizzo di Prime Video" },
			TELEPARTY_SUPPORT,
		],
		checked: "tra l’11 novembre e il 17 dicembre 2026",
		anchor: "Watch party Prime Video",
	},

	crunchyroll: {
		en: "/watch-crunchyroll-together",
		name: "Crunchyroll",
		title: "Crunchyroll Party: guardare anime insieme a distanza",
		description:
			"Crea un Crunchyroll party in Chrome: guardate anime insieme, ognuno con il proprio account, con chat e chiamate. Funziona anche con Free.",
		h1: "Crunchyroll Party",
		heroLead: "Guardate anime insieme in Chrome sul computer. AniDachi sincronizza l’episodio e vi dà un posto per commentarlo.",
		cta: "Crea un Crunchyroll party",
		answer: {
			strong:
				"Per un Crunchyroll party sul computer usate AniDachi in Chrome: ognuno guarda l’episodio con il proprio account Crunchyroll, in contemporanea, con chat, reazioni e chiamate.",
			rest: "La soluzione di Crunchyroll è SharePlay, che funziona solo su iPhone, iPad e Apple TV durante una chiamata FaceTime.",
		},
		howto: {
			heading: "Come guardare Crunchyroll insieme: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri l’episodio su Crunchyroll", text: "Accedi al tuo account e avvia l’episodio. Mettetevi d’accordo prima su stagione e numero." },
				createRoom,
				invite("lo stesso episodio"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Crunchyroll ha una watch party?",
				toc: "Crunchyroll ha una watch party?",
				paras: [
					"Nel browser no. Le app di Crunchyroll per iPhone, iPad e Apple TV supportano SharePlay durante una chiamata FaceTime. Tutti devono quindi avere un dispositivo Apple e il proprio abbonamento. Sul computer serve un’estensione per Chrome come AniDachi.",
				],
			},
			{
				id: "crunchyroll-party",
				heading: "Che fine ha fatto l’estensione Crunchyroll Party?",
				toc: "L’estensione Crunchyroll Party",
				paras: [
					"Crunchyroll Party non è mai stato un prodotto di Crunchyroll. Più estensioni non ufficiali hanno usato questo nome. La più nota, con circa 10.000 utenti, è uscita dal Chrome Web Store il 29 marzo 2025, e Chrome-Stats indica un malware come motivo. Restano estensioni più piccole con nomi simili: controlla chi le pubblica prima di installarle.",
					"Anche AniDachi sincronizza Crunchyroll e ha una chat. Chiamate e videochiamate sono incluse.",
				],
			},
			{
				id: "with-friends",
				heading: "Guardare anime insieme a distanza",
				toc: "A distanza",
				paras: [
					"Tutti aprono lo stesso episodio con il proprio account Crunchyroll, in Chrome sul computer. Una persona crea la stanza e manda l’invito. Se l’host mette in pausa per commentare una scena, la pausa vale per tutti.",
					"Ognuno sceglie l’audio e i sottotitoli disponibili nel proprio Paese. Se alcuni guardano doppiato e altri con i sottotitoli, confrontate la durata dell’episodio prima di iniziare. Per vedere cosa esce questa settimana c’è il [calendario Crunchyroll](/it/strumenti/calendario-crunchyroll).",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, SharePlay o Discord per Crunchyroll?",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "shareplay", label: "SharePlay" },
						{ id: "discord", label: "Schermo su Discord" },
					],
					rows: [
						{ feature: "Dove funziona", values: { anidachi: "Chrome sul computer", teleparty: "Estensione, solo Premium", shareplay: "iPhone, iPad e Apple TV con FaceTime", discord: "Chiamata dal computer" } },
						{ feature: "Immagine di Crunchyroll", values: { anidachi: "Il lettore di ognuno", teleparty: "Il lettore di ognuno", shareplay: "Il lettore di ognuno", discord: discordScreen } },
						{ feature: "Chiamate e videochiamate", values: { anidachi: "Incluse nella stanza", teleparty: "Solo Premium", shareplay: "Con FaceTime", discord: "Sì, nella chiamata" } },
						{ feature: "Prezzo per l’host", values: { anidachi: "{FREE}", teleparty: "Premium 6,59 $ al mese", shareplay: "L’abbonamento Crunchyroll di ognuno", discord: "Gratis; Nitro per una qualità migliore" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty per Crunchyroll",
				toc: "Teleparty",
				paras: [
					"Teleparty funziona con Crunchyroll solo se l’host paga Teleparty Premium: 6,59 $ al mese o 47,88 $ all’anno, secondo le sue FAQ consultate il 17 dicembre 2026. Gli ospiti entrano gratis. AniDachi funziona con Crunchyroll già con il piano Free, chiamate comprese.",
				],
			},
			{
				id: "account",
				heading: "Serve un abbonamento Crunchyroll a testa?",
				toc: "Serve un abbonamento?",
				paras: [
					"Sì. AniDachi sincronizza lettori separati e nessuno riceve il video di un altro. Ogni amico ha bisogno del proprio abbonamento Crunchyroll, e l’episodio deve essere disponibile nel suo Paese. Basta Fan, l’abbonamento più economico.",
				],
				grid: [{ title: "Basta l’abbonamento Fan", body: "Per usare la stanza non serve un abbonamento Crunchyroll superiore." }, ...roomGrid.slice(1)],
			},
		],
		after: [discordBlock("Crunchyroll")],
		ctaBand: {
			heading: "Guardate insieme il prossimo episodio",
			body: "Apri la stanza sull’episodio che avete scelto, poi manda l’invito.",
		},
		faq: [
			{
				question: "Serve Teleparty Premium per guardare Crunchyroll insieme?",
				answer: "Solo se usi Teleparty, che riserva Crunchyroll al piano Premium. Con AniDachi puoi creare la stanza con Free e gli ospiti entrano gratis.",
			},
			{
				question: "Si può guardare doppiato o con i sottotitoli?",
				answer: "Sì. Ognuno sceglie l’audio e i sottotitoli che Crunchyroll offre nel suo Paese. Controllate che le versioni abbiano la stessa durata.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.crunchyroll.com/news/latest/2022/2/28/crunchyroll-ios-app-lets-you-watch-together-with-shareplay-support", label: "Crunchyroll News: supporto a SharePlay" },
			TELEPARTY_SUPPORT,
			{ href: "https://chrome-stats.com/d/doiccohjdlfcjejcpoddcolekfgipkna", label: "Chrome-Stats: l’estensione Crunchyroll Party rimossa" },
		],
		checked: CHECKED,
		anchor: "Crunchyroll party",
	},

	discord: {
		en: "/guides/how-to-screen-share-netflix-on-discord",
		name: "Netflix",
		title: "Come streammare Netflix su Discord senza schermo nero",
		description:
			"Come streammare Netflix su Discord passo per passo, perché lo schermo resta nero e come guardare il film in contemporanea parlando su Discord.",
		h1: "Come streammare Netflix su Discord",
		heroLead: "Su Discord Netflix si vede spesso come uno schermo nero. Tenete Discord per parlare e guardate il film in contemporanea, ognuno con il proprio account.",
		cta: "Guarda Netflix insieme",
		answer: {
			strong:
				"Per streammare Netflix su Discord, apri il film in Chrome e condividi la finestra con Go Live. Il video di Netflix è protetto da DRM, quindi i tuoi amici vedono spesso uno schermo nero. Disattivare l’accelerazione hardware a volte aiuta, ma non sempre.",
			rest: "La soluzione senza condividere lo schermo: restate in chiamata su Discord e guardate il film ognuno con il proprio account Netflix, sincronizzato con AniDachi in Chrome.",
		},
		howto: {
			heading: "Guardare Netflix su Discord senza schermo nero: passo per passo",
			toc: "Passo per passo",
			steps: [
				{
					name: "Restate in chiamata su Discord",
					text: "Tenete il vostro canale vocale, la chiamata privata o il gruppo di sempre. Non condividete la scheda di Netflix: Discord serve solo per le voci.",
				},
				install,
				{
					name: "Aprite lo stesso titolo, ognuno con il proprio account",
					text: "Ognuno accede al proprio account Netflix in Chrome e apre lo stesso film o episodio.",
				},
				{
					name: "Crea la stanza e incolla l’invito su Discord",
					text: "Fai clic sulla capsula AniDachi, in alto a destra nel lettore, poi su «Crea stanza». Incolla il link nella chat di Discord. I tuoi amici entrano gratis e il video è sincronizzato.",
				},
			],
		},
		before: [
			{
				id: "why-black",
				heading: "Perché Discord mostra lo schermo nero",
				toc: "Perché lo schermo è nero",
				paras: [
					"Quando condividi lo schermo, Discord riprende l’immagine di una finestra e la manda agli altri. Con un gioco o un sito funziona bene.",
					"Netflix protegge il suo video. In Chrome usa un modulo chiamato Widevine, e il video protetto non compare nella cattura dello schermo. Discord riprende quello che c’è intorno, come sottotitoli, barra di avanzamento e cursore, e lascia un rettangolo nero al posto del film. L’audio passa per un’altra strada: per questo i tuoi amici spesso sentono il film senza vederlo.",
					"Non è un bug di Discord né un problema della scheda grafica. Con Prime Video, Disney+, HBO Max e Crunchyroll succede lo stesso.",
				],
			},
			{
				id: "go-live",
				heading: "Come condividere Netflix su Discord con Go Live",
				toc: "Go Live",
				paras: ["Go Live funziona allo stesso modo in un canale vocale e in una chiamata privata. Usa l’app di Discord su Windows o macOS, così i tuoi amici sentono il film."],
				steps: [
					{ name: "Entra in un canale vocale o avvia una chiamata", text: "Su un server, entra in un canale vocale dove puoi trasmettere. Nei messaggi privati, avvia la chiamata con l’icona del telefono o della videocamera." },
					{ name: "Apri Netflix in Chrome", text: "Avvia il film o l’episodio in una finestra di Chrome." },
					{ name: "Fai clic sull’icona per condividere lo schermo", text: "Su un server è nel pannello vocale, in basso a sinistra. In una chiamata privata è tra i comandi della chiamata." },
					{ name: "Scegli la finestra di Chrome e trasmetti", text: "Scegli la finestra o lo schermo intero, poi la qualità. Senza Nitro il massimo è 720p a 30 fotogrammi al secondo." },
				],
			},
			{
				id: "fix-black-screen",
				heading: "Togliere lo schermo nero: l’accelerazione hardware",
				toc: "Togliere lo schermo nero",
				paras: [
					"Se i tuoi amici vedono un rettangolo nero, di solito si prova a disattivare due impostazioni: l’accelerazione grafica di Chrome e l’accelerazione hardware di Discord. Ad alcune persone l’immagine torna.",
				],
				steps: [
					{ name: "Disattiva l’accelerazione in Chrome", text: "Apri le Impostazioni, vai su Sistema, disattiva l’accelerazione grafica e riavvia Chrome." },
					{ name: "Disattiva l’accelerazione in Discord", text: "Apri le impostazioni utente con l’icona dell’ingranaggio, vai su Voce e video e disattiva l’accelerazione hardware." },
					{ name: "Condividi di nuovo la finestra", text: "Avvia il film, condividi ancora la finestra di Chrome e chiedi se l’immagine si vede." },
					{ name: "Riattiva l’impostazione di Chrome", text: "Alla fine del film riattivala. Chrome funziona meglio con l’accelerazione." },
				],
				note: "Non funziona sempre. Dipende dal browser, dal computer e dalla scheda grafica, e un aggiornamento può cambiare tutto. Anche quando l’immagine si vede, i tuoi amici guardano una copia un po’ in ritardo e solo chi trasmette può mettere in pausa. Le Condizioni di utilizzo di Netflix, inoltre, riservano l’account a chi vive con te.",
			},
			{
				id: "compare",
				heading: "Condividere lo schermo o usare Discord con AniDachi?",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "share", label: "Schermo condiviso" },
						{ id: "anidachi", label: "Voce su Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Immagine di Netflix", values: { share: "Spesso nera; a volte si vede senza accelerazione", anidachi: "Il lettore Netflix di ognuno" } },
						{ feature: "Qualità", values: { share: "Fino a 720p e 30 fps; con Nitro fino a 4K e 60 fps", anidachi: "Quella dell’abbonamento e della connessione di ognuno" } },
						{ feature: "Ritardo", values: { share: "I tuoi amici vedono una copia in ritardo", anidachi: "Tutti i lettori nello stesso punto" } },
						{ feature: "Serve Netflix a testa?", values: { share: "Le condizioni di Netflix limitano l’account a una casa", anidachi: "Sì, ognuno usa il proprio account" } },
						{ feature: "Persone", values: { share: "Fino a 50 per diretta Go Live", anidachi: "{ROOMS}" } },
						{ feature: "Prezzo", values: { share: "Gratis; Nitro per una qualità migliore", anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "mobile",
				heading: "Si può streammare Netflix su Discord dal telefono?",
				toc: "Dal telefono",
				paras: [
					"No. La guida di Discord sulla condivisione dello schermo da telefono dice che Netflix non permette di condividere né l’immagine né l’audio dell’app.",
					"Neanche AniDachi ha un’app per telefono. Potete però usare due dispositivi: la chiamata Discord sul telefono e il film sul computer, sincronizzato con AniDachi.",
				],
			},
			{
				id: "movies",
				heading: "Come guardare un film su Discord",
				toc: "Un film su Discord",
				paras: [
					"Discord ha un’attività per guardare video in gruppo, Watch Together, ma riproduce solo YouTube. Non usa il tuo account YouTube, quindi vedrai la pubblicità anche se hai Premium.",
					"Per un video di YouTube è la strada più veloce. Per un film su Netflix, tenete Discord per parlare e aprite una stanza AniDachi per il video. Partite dalla [watch party Netflix](/it/netflix-watch-party).",
				],
			},
		],
		after: [],
		phone: false,
		ctaBand: {
			heading: "Guardate Netflix insieme, senza schermo nero",
			body: "Restate su Discord per parlare e aprite una stanza AniDachi sul film.",
		},
		faq: [
			{
				question: "Perché Netflix è nero su Discord?",
				answer: "Netflix protegge il video con Widevine. Discord cattura la finestra, ma non il video protetto. I tuoi amici vedono quindi un rettangolo nero, anche se sentono l’audio.",
			},
			{
				question: "Disattivare l’accelerazione hardware toglie lo schermo nero?",
				answer: "A volte. Dipende dal browser, dal computer e dalla scheda grafica, e un aggiornamento può annullare l’effetto. Dopo il film riattiva l’impostazione di Chrome.",
			},
			{
				question: "È illegale trasmettere Netflix su Discord?",
				answer: "Non diamo consulenza legale. Le Condizioni di utilizzo di Netflix riservano il servizio all’uso personale, in casa propria, e vietano di aggirare la protezione dei contenuti. Se ognuno guarda con il proprio account, non serve condividere lo schermo.",
			},
			{
				question: "Tutti devono avere Netflix?",
				answer: "Sì, per guardare in contemporanea. Ognuno ha bisogno del proprio account Netflix e il titolo deve essere disponibile nel suo Paese. La stanza AniDachi è gratis per gli ospiti.",
			},
		],
		sources: [
			{ href: "https://support.discord.com/hc/it/articles/360040816151", label: "Discord: Go Live e condivisione dello schermo" },
			{ href: "https://support.discord.com/hc/it/articles/360058862134", label: "Discord: condivisione dello schermo da telefono" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: Watch Together FAQ" },
			{ href: "https://help.netflix.com/legal/termsofuse", label: "Condizioni di utilizzo di Netflix" },
			{ href: "https://help.netflix.com/it/node/27451", label: "Assistenza Netflix: errore M7701-1003 (Widevine in Chrome)" },
		],
		checked: "il 1º dicembre 2026",
		anchor: "Come streammare Netflix su Discord",
		breadcrumbParent: { name: "Watch Party Netflix", url: "/it/netflix-watch-party" },
		worksOn: ["la tua chiamata Discord", "Netflix"],
		worksOnLabel: "Funziona con",
		notAffiliated: "Netflix né a Discord",
	},

	films: {
		en: "/watch-party-app",
		name: "AniDachi",
		title: "App per vedere film insieme a distanza: quale scegliere",
		description:
			"App per vedere film insieme a distanza: AniDachi, Teleparty, Watch2Gether, Rave e Kosmi a confronto per servizi, chiamate e prezzo.",
		h1: "App per vedere film insieme a distanza",
		heroLead: "Netflix, Prime Video, Disney+, HBO Max, YouTube o Crunchyroll: ognuno guarda con il proprio account, tutti nello stesso momento.",
		cta: "Aggiungi a Chrome",
		answer: {
			strong:
				"Tra le app per vedere film insieme a distanza, AniDachi sincronizza Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll in Chrome sul computer. Ognuno guarda con il proprio account, con chat, chiamate e videochiamate.",
			rest: "Se il tuo gruppo guarda dal telefono, prova Kosmi o Rave (su Android). Per YouTube senza installare nulla, Watch2Gether è una buona scelta.",
		},
		howto: {
			heading: "Come vedere un film insieme a distanza: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri il film", text: "Accedi al tuo servizio di streaming e avvia il film o l’episodio in Chrome." },
				createRoom,
				invite("lo stesso titolo"),
			],
		},
		before: [
			{
				id: "services",
				heading: "Con quali servizi funziona AniDachi",
				toc: "Servizi",
				paras: ["La stessa estensione funziona con tutti:"],
				bullets: [
					{ title: "Netflix", body: "Nel lettore, su netflix.com/watch/. Guida: [watch party Netflix](/it/netflix-watch-party)." },
					{ title: "Prime Video", body: "Su primevideo.com, anche con pubblicità, noleggi e canali. Guida: [watch party Prime Video](/it/prime-video-watch-party)." },
					{ title: "Crunchyroll", body: "Con tutti gli abbonamenti, a partire da Fan. Guida: [Crunchyroll party](/it/crunchyroll-watch-party)." },
					{ title: "Disney+", body: "Film e serie, anche con un abbonamento con pubblicità. I titoli Hulu funzionano dove sono disponibili." },
					{ title: "HBO Max", body: "Su hbomax.com, con tutti gli abbonamenti." },
					{ title: "YouTube", body: "I video su youtube.com/watch. Gli Shorts non sono compatibili." },
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, Watch2Gether, Rave e Kosmi: confronto",
				toc: "Confronto",
				paras: ["Confrontiamo i servizi che ogni app cita sulle proprie pagine. «Non citato» vuol dire che non abbiamo trovato quel servizio."],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "rave", label: "Rave" },
						{ id: "kosmi", label: "Kosmi" },
					],
					rows: [
						{ feature: "Come funziona", values: { anidachi: "Estensione per Chrome, il lettore di ognuno", teleparty: "Estensione; app per telefono", w2g: "Sito; estensione per alcuni servizi", rave: "App per telefono e computer", kosmi: "Sito con browser condiviso" } },
						{ feature: "Telefono", values: { anidachi: "no", teleparty: "App con meno servizi", w2g: "yes", rave: "Android; tolta dall’App Store", kosmi: "yes" } },
						{ feature: "Netflix", values: { anidachi: "yes", teleparty: "yes", w2g: "Con l’estensione", rave: "yes", kosmi: "yes" } },
						{ feature: "Prime Video", values: { anidachi: "yes", teleparty: "yes", w2g: "Con l’estensione", rave: "yes", kosmi: "yes" } },
						{ feature: "Disney+", values: { anidachi: "yes", teleparty: "yes", w2g: "Con l’estensione", rave: "yes", kosmi: "yes" } },
						{ feature: "HBO Max", values: { anidachi: "yes", teleparty: "yes", w2g: "Non citato", rave: "yes", kosmi: "yes" } },
						{ feature: "YouTube", values: { anidachi: "yes", teleparty: "yes", w2g: "yes", rave: "yes", kosmi: "yes" } },
						{ feature: "Crunchyroll", values: { anidachi: "yes", teleparty: "Solo Premium", w2g: "Non citato", rave: "yes", kosmi: "Non citato" } },
						{ feature: "Voce e video", values: { anidachi: "Inclusi, accanto al lettore", teleparty: "Solo Premium", w2g: "Chat scritta e videocamera", rave: "Voce e testo", kosmi: "Gratis" } },
						{ feature: "Prezzo", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium 6,59 $ al mese o 47,88 $ all’anno", w2g: "Gratis, senza account", rave: "Gratis con pubblicità; Premium senza pubblicità", kosmi: "Gratis; Premium facoltativo" } },
					],
				},
			},
			{
				id: "site",
				heading: "Vedere film insieme online senza installare nulla",
				toc: "Senza installare nulla",
				paras: [
					"Watch2Gether e Kosmi si aprono nel browser. Watch2Gether è perfetto per YouTube. Kosmi apre un browser condiviso: tutti vedono lo stesso schermo.",
					"Con un’estensione come AniDachi ognuno guarda il film nel proprio lettore, con la qualità del proprio abbonamento. Nessuno condivide lo schermo, quindi si evita il rettangolo nero che capita spesso con Netflix o Prime Video.",
				],
			},
			{
				id: "occasions",
				heading: "Per ogni tipo di serata",
				toc: "Per ogni serata",
				bullets: [
					{ title: "In coppia o tra amici", body: "Una stanza Free basta per due, e arriva fino a {FREE_ROOM}. Ecco come [iniziare con AniDachi](/it)." },
					{ title: "Serata anime", body: "Scegliete un’uscita dal [calendario Crunchyroll](/it/strumenti/calendario-crunchyroll), poi aprite un [Crunchyroll party](/it/crunchyroll-watch-party)." },
					{ title: "Gruppo su Discord", body: "Restate in chiamata ed evitate lo schermo nero: [come streammare Netflix su Discord](/it/come-streammare-netflix-su-discord)." },
					{ title: "Un film intero", body: "Free include 30 minuti al giorno. Per un film completo guarda i [piani Plus e Pro](/it/prezzi)." },
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "Guardate insieme il prossimo film",
			body: "Installa AniDachi, apri il film e manda l’invito ai tuoi amici.",
		},
		faq: [
			{
				question: "Qual è l’app migliore per vedere film insieme?",
				answer: "Dipende dal gruppo. Sul computer, con Netflix, Prime Video, Disney+, HBO Max, YouTube o Crunchyroll e le chiamate incluse, AniDachi. Dal telefono Kosmi, oppure Rave su Android. Solo per YouTube, senza installare nulla, Watch2Gether.",
			},
			{
				question: "Si può vedere un film insieme dal telefono?",
				answer: "AniDachi funziona solo in Chrome sul computer. Kosmi si apre nel browser del telefono e Rave ha un’app per Android. Il sito di Rave dice che Apple ha tolto la sua app dall’App Store (consultato il 23 novembre 2026).",
			},
			{
				question: "Tutti devono pagare il servizio di streaming?",
				answer: "Ognuno deve avere accesso al servizio e allo stesso titolo nel proprio Paese. L’account AniDachi degli ospiti è gratis.",
			},
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://rave.io/faq", label: "FAQ di Rave" },
			{ href: "https://rave.io/", label: "sito di Rave (avviso sull’App Store)" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi" },
		],
		checked: "tra il 19 novembre e il 17 dicembre 2026",
		anchor: "App per vedere film insieme",
		worksOn: ["Netflix", "Prime Video", "Disney+", "HBO Max", "YouTube", "Crunchyroll", "Hulu su Disney+"],
		notAffiliated: "Teleparty, Watch2Gether, Rave e Kosmi",
	},
} satisfies Record<string, LandingPage>;
