import { getPlanPolicy } from "@anidachi/protocol";
import { itScreenQuestion } from "./it-home";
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
	modified: "2026-12-26",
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
	// Each page answers its own questions, as the English hubs do.
	faq: [],
	more: {
		heading: "Altri modi per guardare insieme",
		intro:
			"AniDachi funziona anche con Disney+, HBO Max e YouTube. Se è la prima volta, parti da come [organizzare una watch party a distanza](/it).",
	},
	links: [
		{ href: "/it/netflix-watch-party", label: "Watch party Netflix" },
		{ href: "/it/prime-video-watch-party", label: "Watch party Prime Video" },
		{ href: "/it/crunchyroll-watch-party", label: "Crunchyroll party" },
		{ href: "/it/youtube-watch-party", label: "YouTube watch party" },
		{ href: "/it/disney-plus-watch-party", label: "Watch party Disney Plus" },
		{ href: "/it/hbo-max-watch-party", label: "HBO Max watch party" },
		{ href: "/it/hulu-watch-party", label: "Hulu watch party" },
		{ href: DISCORD_GUIDE, label: "Come streammare Netflix su Discord" },
		{ href: "/it/app-per-vedere-film-insieme", label: "App per vedere film insieme" },
		{ href: "/it/discord-watch-party", label: "Discord watch party" },
		{ href: "/it/alternative-a-watch2gether", label: "Watch2Gether e le alternative" },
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
			"Crea una watch party Netflix in Chrome per guardare Netflix insieme, ognuno con il proprio account, con chat e chiamate. I tuoi amici entrano gratis.",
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
			{
				question: "Quante persone possono entrare in una watch party Netflix?",
				answer:
					`Fino a ${FREE_ROOM} persone, host compreso, con Free, ${PLUS_ROOM} con Plus e ${PRO_ROOM} con Pro. I tuoi amici entrano gratis. Si possono accendere fino a quattro videocamere insieme.`,
			},
			{
				question: "Si può guardare Netflix insieme in videochiamata?",
				answer:
					"Sì. Le stanze di AniDachi hanno chiamate audio e video accanto al lettore sincronizzato, così vi vedete e vi sentite mentre scorre il film.",
			},
			{
				question: "I miei amici possono mettere in pausa il film?",
				answer:
					"In AniDachi è l’host a controllare play, pausa e avanzamento per tutta la stanza. I tuoi amici possono chiedere una pausa in chat o in chiamata, e l’host mette in pausa per tutti.",
			},
			{
				question: "Un gruppo può usare un solo account Netflix?",
				answer:
					"Solo se vive nella stessa casa. Il Centro assistenza di Netflix dice che un account non si può condividere fuori dal proprio nucleo domestico, e ogni piano limita gli schermi in contemporanea. Gli amici che vivono altrove usano ognuno il proprio Netflix.",
			},
			{
				question: "Serve Netflix a tutti per usare Teleparty?",
				answer:
					"Sì. Le FAQ di Teleparty dicono che ogni partecipante deve avere accesso a un account del servizio usato, più l’estensione o l’app di Teleparty. Con AniDachi vale la stessa regola.",
			},
			{
				question: "Perché Netflix diventa nero quando condivido lo schermo?",
				answer:
					"Netflix protegge il video dalla cattura. Per questo, se condividi lo schermo su Discord, Zoom o app simili, gli altri vedono spesso un riquadro nero. Se ognuno usa il proprio lettore Netflix, sincronizzato, il problema non c’è.",
			},
			{
				question: "Netflix Party era di Netflix? Dove trovo l’estensione?",
				answer:
					"No. Netflix Party era un’estensione di un’altra azienda e oggi si chiama Teleparty. Cerca Teleparty sul Chrome Web Store: la scheda si intitola «Netflix Party is now Teleparty». Altre estensioni con nomi simili sono di altri sviluppatori, quindi controlla che la scheda rimandi a teleparty.com. AniDachi è un’estensione diversa.",
			},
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
			{
				question: "Funziona con la pubblicità?",
				answer: "Sì. La pubblicità può iniziare in momenti diversi per ognuno. Quando finisce, AniDachi risincronizza il film o l’episodio.",
			},
			{
				question: "Un gruppo può usare un solo account Amazon?",
				answer: "In due sì. Prime Video permette fino a tre riproduzioni in contemporanea per account, ma lo stesso titolo solo su due dispositivi. La terza persona ha bisogno del proprio account.",
			},
			{
				question: "Si può trasmettere Prime Video su Discord?",
				answer: "Puoi condividere lo schermo, ma gli amici lo vedono spesso nero perché il video è protetto da DRM. Usate Discord per parlare e aprite il titolo ognuno con il proprio account.",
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
			{
				id: "not-working",
				heading: "Il Crunchyroll party non si sincronizza?",
				toc: "Se non funziona",
				bullets: [
					{ title: "Un altro episodio", body: "Confrontate stagione e numero. La stessa serie può avere più versioni nel catalogo." },
					{ title: "Doppiaggio e sottotitoli", body: "Le versioni non durano sempre uguale. Se la scena non coincide, scegliete tutti la stessa." },
					{ title: "Un altro Paese", body: "L’episodio può mancare nel Paese di un amico. Sceglietene uno che tutti possono aprire." },
					{ title: "Un’altra estensione", body: "Se avete un’altra estensione per watch party, disattivatene una e ricaricate la scheda di Crunchyroll." },
					{ title: "La capsula non compare", body: "Controlla che AniDachi sia attiva in Chrome e ricarica la scheda di Crunchyroll. AniDachi non funziona nelle app di Crunchyroll." },
				],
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
			{
				question: "Si può usare SharePlay con Crunchyroll?",
				answer: "Sì, sui dispositivi Apple. Avvia una chiamata FaceTime, apri l’app Crunchyroll su iPhone, iPad o Apple TV e scegli l’episodio. Ognuno ha bisogno del proprio abbonamento. SharePlay non funziona su Windows, su Android né nel browser.",
			},
			{
				question: "Si può guardare Crunchyroll in due con un solo account?",
				answer: "Per una watch party è meglio non contarci. L’account vale per un solo nucleo domestico e Crunchyroll limita gli schermi in contemporanea in base al piano. Ogni amico apre l’episodio con il proprio account.",
			},
			{
				question: "Si può guardare Crunchyroll insieme gratis?",
				answer: "La parte di AniDachi sì: Free include 30 minuti al giorno e gli ospiti entrano gratis. Ognuno ha però bisogno del proprio abbonamento Crunchyroll per aprire l’episodio.",
			},
			{
				question: "Perché Teleparty non si sincronizza su Crunchyroll?",
				answer: "Controlla prima che l’host abbia Teleparty Premium, obbligatorio per Crunchyroll. Poi confrontate l’episodio aperto da ognuno, disattivate le altre estensioni per lo streaming e ricaricate la scheda.",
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

	youtube: {
		en: "/watch-youtube-together",
		name: "YouTube",
		title: "YouTube Watch Party: guardare YouTube insieme",
		description:
			"Fai una YouTube watch party in Chrome: guardare YouTube insieme agli amici, in sincrono, con chat e chiamate. AniDachi, Watch2Gether e Teleparty a confronto.",
		h1: "YouTube Watch Party",
		heroLead: "Ognuno guarda il video nella propria scheda di YouTube. AniDachi sincronizza riproduzione, pause e salti, e vi dà chat e chiamate.",
		cta: "Crea una YouTube party",
		answer: {
			strong:
				"Per fare una YouTube watch party, installa AniDachi in Chrome sul computer, apri un video su youtube.com/watch, fai clic su «Crea stanza» e manda l’invito. I tuoi amici entrano gratis e guardano il video nel proprio lettore, in sincrono con te.",
			rest: "Se nessuno vuole installare niente, anche un sito come Watch2Gether permette di guardare YouTube insieme (YouTube together) dal browser.",
		},
		howto: {
			heading: "Come guardare YouTube insieme: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri il video su YouTube", text: "Usa la pagina completa del video, con youtube.com/watch nell’indirizzo. Shorts, video incorporati in altri siti e la home di YouTube non funzionano." },
				createRoom,
				invite("lo stesso video"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "YouTube ha una funzione watch party?",
				toc: "YouTube ha una watch party?",
				paras: [
					"Solo sui dispositivi Apple. Su iPhone e iPad YouTube supporta SharePlay durante una chiamata FaceTime, e chi avvia la sessione deve avere YouTube Premium. Sul computer non c’è un pulsante per guardare insieme i video normali: si usa un’estensione come AniDachi o Teleparty, oppure un sito come Watch2Gether.",
				],
			},
			{
				id: "with-friends",
				heading: "Guardare YouTube con gli amici a distanza",
				toc: "Con gli amici a distanza",
				paras: [
					"Tutti aprono lo stesso video su youtube.com/watch, in Chrome sul computer. Una persona crea la stanza e manda il link o il codice di sei cifre; gli altri entrano gratis. L’host controlla la riproduzione: se mette in pausa per commentare, la pausa vale per tutti. Intanto potete scrivere in chat, mandare reazioni o parlare in voce e in video.",
					"Va bene per un videoclip, un documentario lungo, una lezione o una lista di video da commentare. Per passare al video successivo, l’host lo apre e gli altri lo seguono nella stessa stanza.",
				],
			},
			{
				id: "watch2gether",
				heading: "Watch2Gether o AniDachi per guardare YouTube insieme",
				toc: "Watch2Gether o AniDachi",
				paras: [
					"Entrambi sincronizzano i video di YouTube. Watch2Gether è più comodo se qualcuno non vuole installare niente: la stanza si apre nel browser, senza account, con webcam e voce. La versione gratuita mostra le pubblicità di Watch2Gether, e il suo sito avverte che con il piano a pagamento possono restare quelle di YouTube. Abbiamo controllato le sue pagine il 19 novembre 2026.",
					"AniDachi è la scelta migliore se tutti usano Chrome sul computer. Ognuno guarda YouTube nella propria scheda e con il proprio account, quindi tiene le sue impostazioni e il suo YouTube Premium. Con la stessa estensione potete fare una [Netflix watch party](/it/netflix-watch-party) o una [Crunchyroll watch party](/it/crunchyroll-watch-party).",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Watch2Gether e Teleparty per YouTube",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "teleparty", label: "Teleparty" },
					],
					rows: [
						{ feature: "Dove funziona", values: { anidachi: "Chrome sul computer", w2g: "Browser, niente da installare", teleparty: "Estensione per computer" } },
						{ feature: "Account e YouTube Premium", values: { anidachi: "Quelli di ognuno", w2g: "Lettore dentro la stanza", teleparty: "Quelli di ognuno" } },
						{ feature: "Chiamate vocali e video", values: { anidachi: "Incluse nella stanza", w2g: "Webcam e voce incluse", teleparty: "Solo con Premium" } },
						{ feature: "Prezzo per l’host", values: { anidachi: "{FREE}", w2g: "Gratis con pubblicità; piani a pagamento", teleparty: "Gratis; Premium 6,59 $ al mese" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty su YouTube",
				toc: "Teleparty",
				paras: [
					"Teleparty, nato come Netflix Party, funziona con YouTube anche nella versione gratuita: sincronizza il video e ha una chat scritta. Le chiamate vocali e video richiedono Teleparty Premium, che costa 6,59 $ al mese o 47,88 $ all’anno secondo le sue FAQ del 17 dicembre 2026. Scegli Teleparty per gruppi molto grandi che scrivono soltanto. Scegli AniDachi se volete vedervi e sentirvi senza pagare per le chiamate.",
				],
			},
			{
				id: "extension",
				heading: "Esiste un’estensione per fare watch party su YouTube?",
				toc: "Estensione per YouTube",
				paras: [
					"Sì. AniDachi è un’estensione del Chrome Web Store che sincronizza le pagine complete di YouTube e anche Netflix, Crunchyroll, Prime Video, Disney+, Hulu su Disney+ e HBO Max. Teleparty è un’altra estensione nota. Nello store ci sono anche piccole estensioni chiamate «YouTube Watch Party»; prima di installarne una, guarda chi la pubblica, quanti utenti ha e quali permessi chiede.",
				],
			},
			{
				id: "account",
				heading: "Serve un account YouTube o YouTube Premium?",
				toc: "Serve un account?",
				paras: [
					"Non è obbligatorio. La maggior parte dei video pubblici si guarda senza accedere. AniDachi non ritrasmette il video: ognuno apre la pagina del video nella propria scheda. Se avete fatto l’accesso, ognuno tiene le sue impostazioni, e chi ha YouTube Premium continua a guardare senza pubblicità.",
				],
				grid: [{ title: "Il tuo account, le tue impostazioni", body: "Ognuno guarda YouTube con il proprio account, i propri sottotitoli e la propria qualità. YouTube Premium resta attivo." }, ...roomGrid.slice(1)],
			},
			{
				id: "not-working",
				heading: "Se la YouTube party non si sincronizza",
				toc: "Se non funziona",
				bullets: [
					{ title: "La pagina", body: "Controlla che l’indirizzo inizi con youtube.com/watch. Shorts e video incorporati in altri siti non si sincronizzano." },
					{ title: "Il video", body: "Confronta l’ID del video nell’indirizzo. Potrebbe essere un altro video con un titolo simile." },
					{ title: "Le limitazioni", body: "Verifica se il video ha limiti di età, è privato o si può vedere solo in alcuni Paesi." },
					{ title: "La pubblicità", body: "Se qualcuno vede una pubblicità, aspettate che finisca. Poi la riproduzione torna in sincrono." },
					{ title: "Il browser", body: "Usa Chrome sul computer, con l’estensione attiva e l’accesso ad AniDachi fatto." },
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "Guardare YouTube insieme su Discord",
				toc: "YouTube su Discord",
				paras: [
					"Discord ha l’attività Watch Together per guardare YouTube in gruppo durante una chiamata. È il modo più veloce se guardate solo video di YouTube, ma non usa il tuo account YouTube, quindi le pubblicità compaiono anche se hai Premium.",
					"Se preferite che ognuno guardi con il proprio account, usate Discord solo per parlare e sincronizzate il video con AniDachi. Se i tuoi amici vedono nero quando condividi Netflix, leggi [come streammare Netflix su Discord](/it/come-streammare-netflix-su-discord).",
				],
			},
		],
		ctaBand: {
			heading: "Guardate insieme il prossimo video di YouTube",
			body: "Apri il video, crea la stanza e manda l’invito.",
		},
		faq: [
			{
				question: "Quali video di YouTube possiamo guardare insieme?",
				answer: "I video normali che si aprono su una pagina youtube.com/watch. AniDachi non funziona con gli Shorts, con i video incorporati in altri siti né con la home di YouTube.",
			},
			{
				question: "Si può guardare YouTube insieme senza installare niente?",
				answer: "Sì, con un sito come Watch2Gether, che funziona nel browser. AniDachi richiede l’estensione in Chrome sul computer, ma ognuno guarda YouTube con il proprio account.",
			},
			{
				question: "Serve YouTube Premium?",
				answer: "No. I video normali si guardano senza Premium, ognuno nel proprio lettore. Chi ha Premium continua a guardare senza pubblicità.",
			},
			{
				question: "La mia cronologia di YouTube viene salvata quando entro in una stanza?",
				answer: "Entrare in una stanza non attiva la cronologia di YouTube. Per salvare i tuoi progressi in AniDachi servono Plus o Pro, il salvataggio della cronologia e l’opzione per YouTube.",
			},
			{
				question: "Qual è l’app migliore per guardare YouTube con gli amici?",
				answer: "Dipende dal gruppo. In Chrome sul computer AniDachi sincronizza il video sull’account di ognuno, chiamate incluse. Per non installare nulla, Watch2Gether si apre nel browser. Su iPhone e iPad YouTube supporta SharePlay, e chi avvia la sessione deve avere YouTube Premium.",
			},
			{
				question: "Teleparty funziona con YouTube?",
				answer: "Sì. La versione gratuita sincronizza il video e aggiunge una chat scritta. Le chiamate audio e video richiedono Teleparty Premium. Con AniDachi sono incluse in ogni stanza.",
			},
			hostQuestion,
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: FAQ di Watch Together (in inglese)" },
		],
		checked: "tra il 19 novembre e il 17 dicembre 2026",
		anchor: "YouTube watch party",
		worksOn: ["YouTube", "Netflix", "Crunchyroll", "Prime Video", "Disney+"],
		notAffiliated: "YouTube, Watch2Gether e Teleparty",
	},

	"disney-plus": {
		en: "/disney-plus-watch-party",
		name: "Disney+",
		title: "Watch Party Disney Plus: guardare Disney+ insieme",
		description:
			"Il GroupWatch di Disney+ è finito nel 2023. Crea una watch party Disney Plus in Chrome: ognuno sul suo account, in sincrono, con chat e chiamate.",
		h1: "Watch Party Disney Plus",
		heroLead: "Disney+ ha tolto GroupWatch nel 2023. Con AniDachi potete di nuovo guardare Disney+ insieme, in Chrome sul computer.",
		cta: "Crea una watch party Disney Plus",
		answer: {
			strong:
				"Disney+ ha tolto GroupWatch nel 2023. Per una watch party Disney Plus oggi, AniDachi sincronizza il film o l’episodio in Chrome sul computer, e ognuno guarda con il proprio account.",
			rest: "La stanza resta sincronizzata durante la pubblicità e ha chat, reazioni e chiamate audio e video.",
		},
		howto: {
			heading: "Come guardare Disney+ insieme: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri il titolo su Disney+", text: "Accedi su disneyplus.com e scegli un film o un episodio che tutti possono guardare." },
				createRoom,
				invite("lo stesso titolo"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Che fine ha fatto il GroupWatch di Disney+?",
				toc: "GroupWatch",
				paras: [
					"Disney+ ha tolto GroupWatch il 18 settembre 2023, in tutti i Paesi. La funzione era arrivata nel 2020 e permetteva a sette persone al massimo di avviare un titolo insieme e mandare reazioni. Disney non ha dato un motivo pubblico e GroupWatch non è tornato.",
					"AniDachi sincronizza i lettori come faceva GroupWatch. In più le stanze hanno una chat scritta e chiamate audio e video, e possono entrare anche amici con un piano con pubblicità.",
				],
			},
			{
				id: "with-friends",
				heading: "Guardare Disney+ con gli amici online",
				toc: "Con gli amici online",
				paras: [
					"Ognuno apre Disney+ nella propria scheda di Chrome, con il proprio account, e AniDachi tiene i lettori allo stesso punto. Nessuno guarda una copia compressa dello schermo di un altro. Quando l’host mette in pausa o torna indietro, il lettore di tutti lo segue.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty o Discord per Disney+?",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "own", label: "GroupWatch di Disney+" },
						{ id: "discord", label: "Schermo su Discord" },
					],
					rows: [
						{ feature: "Disponibile oggi", values: { anidachi: "yes", teleparty: "yes", own: "No (tolto il 18/9/2023)", discord: "yes" } },
						{ feature: "Immagine di Disney+", values: { anidachi: "Il lettore di ognuno", teleparty: "Il lettore di ognuno", own: "Il lettore di ognuno, fino alla chiusura", discord: discordScreen } },
						{ feature: "Chiamate e videochiamate", values: { anidachi: "Incluse nella stanza", teleparty: "Solo Premium", own: "no", discord: "Sì, nella chiamata" } },
						{ feature: "Persone", values: { anidachi: "{ROOMS}", teleparty: "Oltre 1.000", own: "Fino a 7, fino alla chiusura", discord: "Fino a 50 per diretta Go Live" } },
						{ feature: "Prezzo per l’host", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium 6,59 $ al mese", own: "Era incluso in Disney+", discord: "Gratis; Nitro per una qualità migliore" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty per Disney+",
				toc: "Teleparty",
				paras: [
					"Anche Teleparty sincronizza Disney+ nella versione gratuita, con una chat scritta. Per chiamate e videochiamate serve Teleparty Premium: 6,59 $ al mese o 47,88 $ all’anno, secondo le sue FAQ consultate il 17 dicembre 2026. Se vi basta scrivere, Teleparty va bene. Se volete parlarvi e vedervi, AniDachi lo include senza pagare di più. Configurazione e problemi comuni: [Teleparty per Disney+ (in inglese)](/guides/teleparty-disney-plus).",
				],
			},
			{
				id: "account",
				heading: "Serve un account Disney+ a testa?",
				toc: "Serve un account?",
				paras: [
					"Sì. L’estensione avvia il titolo nel lettore di ognuno, quindi tutti hanno bisogno di Disney+ e dello stesso titolo nel proprio Paese. I piani con pubblicità funzionano: AniDachi tiene unita la stanza durante le interruzioni.",
				],
				grid: [
					{ title: "Con pubblicità", body: "Gli amici con un piano con pubblicità guardano nella stessa stanza di chi non ne ha." },
					{ title: "Chiamate incluse", body: "Chat, reazioni, voce e video sono accanto al lettore, senza un piano in più." },
					{ title: "I tuoi amici entrano gratis", body: "È il piano dell’host a decidere quante persone entrano. Ogni amico ha bisogno del proprio Disney+." },
				],
			},
			{
				id: "hulu",
				heading: "I titoli Hulu dentro Disney+",
				toc: "Hulu su Disney+",
				paras: [
					"AniDachi funziona con i titoli Hulu che trovi dentro Disney+. Se il tuo abbonamento include contenuti Hulu, aprili in Disney+ e crea la stanza come al solito. Il catalogo dipende dal Paese e dall’abbonamento.",
				],
			},
			{
				id: "not-working",
				heading: "La watch party Disney Plus non funziona?",
				toc: "Non funziona?",
				bullets: [
					{ title: "Profilo", body: "Controllate se un profilo bambini o il controllo genitori blocca il titolo." },
					{ title: "Versione diversa", body: "Contenuti extra, trailer e versioni alternative hanno durate diverse. Confrontate la durata con l’host." },
					{ title: "Altro Paese", body: "Il catalogo di Disney+ cambia da Paese a Paese. Controllate prima che tutti riescano ad aprire il titolo." },
					{ title: "La capsula non compare", body: "Controlla che AniDachi sia attivo in Chrome e ricarica la scheda di Disney+. AniDachi non funziona nelle app di Disney+." },
				],
			},
		],
		after: [discordBlock("Disney+")],
		ctaBand: {
			heading: "Guardate insieme il prossimo film su Disney+",
			body: "Apri la stanza sul film o sull’episodio scelto e manda l’invito ai tuoi amici.",
		},
		faq: [
			{
				question: "Il GroupWatch di Disney+ esiste ancora?",
				answer: "No. Disney+ ha tolto GroupWatch il 18 settembre 2023, in tutti i Paesi, e non è tornato. Per guardare Disney+ insieme oggi si usa un’estensione come AniDachi o Teleparty.",
			},
			{
				question: "Funziona con il piano con pubblicità?",
				answer: "Sì. AniDachi tiene la stanza sincronizzata durante la pubblicità.",
			},
			{
				question: "Si può guardare Hulu in una watch party Disney Plus?",
				answer: "Sì. I titoli Hulu si guardano dentro Disney+ e AniDachi li sincronizza come gli altri. Ognuno deve avere il titolo sul proprio account Disney+.",
			},
			{
				question: "Teleparty funziona con Disney+?",
				answer: "Sì. La versione gratuita sincronizza Disney+ e aggiunge una chat scritta. Le chiamate audio e video richiedono Teleparty Premium. Con AniDachi sono incluse in ogni stanza.",
			},
			{
				question: "Si può trasmettere Disney+ su Discord?",
				answer: "Puoi condividere lo schermo, ma gli amici lo vedono spesso nero, con l’audio, perché il video è protetto da DRM. Usate Discord per parlare e aprite il titolo ognuno con il proprio account.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features", label: "TechRadar: Disney+ toglie GroupWatch (in inglese)" },
			{ href: "https://thestreamable.com/disney-plus-discontinues-groupwatch-feature-is-move-intended-to-get-more-customers-on-disney-plus-basic", label: "The Streamable: la fine di GroupWatch (in inglese)" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "Watch party Disney Plus",
	},

	"discord-party": {
		en: "/discord-watch-party",
		name: "Discord",
		title: "Discord Watch Party: Watch Together e film insieme",
		description:
			"Discord watch together, Go Live o AniDachi: come fare una watch party su Discord e guardare film insieme, ognuno con il proprio account.",
		h1: "Discord Watch Party",
		heroLead: "Tenete Discord per parlare. AniDachi sincronizza il video, e ognuno guarda con il proprio account.",
		cta: "Sincronizza la Discord watch party",
		answer: {
			strong:
				"Ci sono tre modi per fare una Discord watch party: l’attività Watch Together per YouTube, la condivisione dello schermo con Go Live, oppure la chiamata Discord per parlare e AniDachi per sincronizzare il video. Netflix e Crunchyroll in Go Live di solito si vedono neri, quindi AniDachi sincronizza il lettore di ognuno in Chrome sul computer.",
			rest: "Discord porta le voci. L’account di ognuno porta l’immagine.",
		},
		howto: {
			heading: "Come fare una Discord watch party con il video sincronizzato",
			toc: "Passo per passo",
			steps: [
				install,
				{
					name: "Entrate nella chiamata Discord",
					text: "Entrate in un canale vocale o avviate una chiamata privata o di gruppo. Tenete spento il microfono di AniDachi, così le voci non si sentono due volte.",
				},
				{
					name: "Aprite lo stesso titolo",
					text: "Ognuno apre lo stesso episodio o film, sullo stesso servizio, con il proprio account, in Chrome sul computer.",
				},
				{
					name: "Crea la stanza e incolla l’invito",
					text: "L’host crea la stanza dalla capsula AniDachi sul lettore e incolla l’invito nella chat di Discord. I tuoi amici entrano gratis.",
				},
			],
		},
		before: [
			{
				id: "three-ways",
				heading: "Watch Together, Go Live o AniDachi: il confronto",
				toc: "Tre modi a confronto",
				paras: [
					"Quasi tutti i gruppi sono già su Discord. La vera domanda è cosa porta il video. Discord ha due strumenti suoi, e tutti e due hanno dei limiti per un episodio intero o un film. La tabella li mette accanto alla terza strada: Discord per parlare e l’account di ognuno per l’immagine.",
					"Watch Together e Go Live funzionano anche sul telefono. AniDachi funziona solo in Chrome sul computer, ma ognuno usa il proprio account.",
				],
				compare: {
					columns: [
						{ id: "activity", label: "Attività Watch Together" },
						{ id: "golive", label: "Go Live" },
						{ id: "anidachi", label: "Voce su Discord + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "Cosa potete guardare", values: { activity: "Solo YouTube", golive: "Qualsiasi finestra o schermo", anidachi: "Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu su Disney+ e HBO Max" } },
						{ feature: "Netflix e Crunchyroll", values: { activity: "no", golive: "Di solito nero (DRM)", anidachi: "yes" } },
						{ feature: "Da dove arriva il video", values: { activity: "Il lettore di YouTube incorporato", golive: "La trasmissione di chi condivide", anidachi: "L’account di ognuno" } },
						{ feature: "Qualità", values: { activity: "Quella del lettore incorporato", golive: "Fino a 720p e 30 fps; con Nitro fino a 4K e 60 fps", anidachi: "Quella di ognuno" } },
						{ feature: "Limiti di tempo", values: { activity: "180 minuti a testa in gruppo (30 da soli), poi 10 minuti di pausa", golive: "Nessuno indicato", anidachi: "30 minuti al giorno con Free; nessuno con Plus e Pro" } },
						{ feature: "Persone", values: { activity: "Non indicato", golive: "50 spettatori più chi trasmette", anidachi: "{ROOMS}" } },
						{ feature: "Prezzo", values: { activity: "Discord non cita costi", golive: "Gratis; Nitro per una qualità migliore", anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "which",
				heading: "Quale scegliere",
				toc: "Quale scegliere",
				bullets: [
					{
						title: "Video brevi e musica su YouTube: Watch Together",
						body: "È dentro Discord, funziona anche sul telefono e tutti possono aggiungere video alla stessa playlist. Non apre altri siti, e le serate lunghe arrivano al limite di 180 minuti. Come si usa è spiegato qui sotto.",
					},
					{
						title: "Mostrare qualcosa al volo: Go Live",
						body: "Va bene per un gioco, un sito o una clip breve senza DRM. Tutti guardano la trasmissione di una persona, quindi qualità e ritardo dipendono dalla sua connessione.",
					},
					{
						title: "Anime, film e video interi: Discord più AniDachi",
						body: "Ognuno avvia lo stesso titolo con il proprio account in Chrome, e AniDachi tiene i lettori insieme. Le voci restano su Discord. Dei tre modi è l’unico che funziona con Crunchyroll e Netflix. AniDachi è un’[app per vedere film insieme](/it/app-per-vedere-film-insieme), quindi la stessa stanza funziona anche senza Discord.",
					},
				],
			},
			{
				id: "watch-together",
				heading: "Discord Watch Together: come funziona l’attività",
				toc: "Watch Together",
				paras: [
					"Watch Together è una delle Attività di Discord, piccole app che si aprono dentro una chiamata. Serve a guardare YouTube con altre persone: tutti costruiscono una sola playlist e Discord tiene play e pausa allo stesso punto, sul computer e sul telefono. Per avviarla:",
				],
				steps: [
					{
						name: "Entra in una chiamata vocale",
						text: "Entra in un canale vocale del server o avvia una chiamata privata o di gruppo. Sul computer, l’accelerazione hardware deve essere attiva in Impostazioni utente > Avanzate: Discord la chiede per ogni Attività. Se l’avevi spenta per lo schermo nero, riaccendila.",
					},
					{
						name: "Apri il menu delle app",
						text: "Premi il pulsante delle app (App Launcher) in basso nella chiamata e scegli Watch Together. La prima volta Discord ti chiede di autorizzarla.",
					},
					{
						name: "Aggiungi video alla playlist",
						text: "Cerca su YouTube dalla barra dell’Attività, oppure incolla un link, e premi + per aggiungerlo. I video partono nell’ordine della playlist.",
					},
					{
						name: "Fai entrare gli amici",
						text: "Chi è nella stessa chiamata entra nell’Attività che hai aperto e la autorizza la prima volta.",
					},
				],
				note: "Ci sono due modalità. In «Hosting» chi avvia Watch Together controlla play, pausa, salti e ordine della playlist; gli altri possono solo aggiungere video. In «Sharing» tutti controllano tutto, e quello che fa uno vale per tutti. Discord consiglia Hosting per i gruppi grandi e Sharing per quelli piccoli.",
				bullets: [
					{
						title: "Si ferma dopo un po’",
						body: "Il limite è di 180 minuti a testa in gruppo, o 30 da soli, poi 10 minuti di pausa. Se l’host finisce il tempo, Discord passa il ruolo a chi ha ancora minuti, e l’host di prima non lo riprende. La sessione va anche in pausa dopo 30 minuti senza nessuna azione.",
					},
					{
						title: "Pubblicità anche con YouTube Premium",
						body: "Watch Together usa il lettore di YouTube incorporato e non permette di accedere al tuo account. I vantaggi di Premium quindi non valgono dentro l’Attività.",
					},
					{
						title: "Senti gli amici ma non il video",
						body: "L’Attività usa l’uscita audio del sistema. Se Discord usa un altro dispositivo per le voci, cambia l’uscita del sistema, non quella di Discord.",
					},
					{
						title: "Il pulsante non c’è",
						body: "Forse un amministratore ha tolto il permesso «Usare le Attività» al tuo ruolo, al canale o alla sua categoria.",
					},
				],
			},
			{
				id: "movies",
				heading: "Come guardare film insieme su Discord",
				toc: "Film su Discord",
				paras: [
					"Con i film gli strumenti di Discord finiscono presto. Watch Together riproduce solo YouTube. Go Live di un servizio di streaming di solito mostra uno schermo nero, perché Netflix e Crunchyroll proteggono il video con il DRM. Go Live va bene invece per un file video sul tuo computer.",
					"Per un film su un servizio di streaming, dividete i compiti come per gli episodi. Tutti restano nella chiamata Discord per parlare, ognuno avvia lo stesso film con il proprio account in Chrome e AniDachi tiene i lettori allo stesso punto. Ognuno ha bisogno dell’accesso al film nel proprio Paese. Perché lo schermo diventa nero e cosa provare: [come streammare Netflix su Discord](/it/come-streammare-netflix-su-discord).",
				],
			},
			{
				id: "checklist",
				heading: "Cosa serve a ognuno, e chi paga",
				toc: "Chi paga",
				paras: [
					"Una watch party su Discord ha due costi diversi, che spesso si confondono: l’accesso al video e lo strumento che lo sincronizza. Le chiamate di Discord e Go Live sono gratis, Nitro alza solo la qualità della condivisione, e le FAQ di Watch Together non citano costi. Il video dipende dal servizio.",
					"Esempio: cinque amici che guardano Crunchyroll pagano cinque account Crunchyroll, e l’host di AniDachi ha bisogno di Plus o Pro. Free arriva a {FREE_ROOM} persone, host compreso, quindi per cinque non basta. Per una serata YouTube con Watch Together non pagate niente, ma con i limiti dell’Attività. Prezzi e dimensioni delle stanze sono nei [piani di AniDachi](/it/prezzi).",
				],
				grid: [
					{ title: "L’accesso al servizio", body: "Su Netflix e Crunchyroll ognuno accede con il proprio account, e il titolo deve essere disponibile nel suo Paese. Quasi tutti i video di YouTube non richiedono abbonamenti." },
					{ title: "Chrome sul computer, per AniDachi", body: "AniDachi è un’estensione di Chrome per computer. Chi è al telefono resta nella chiamata, ma non entra nella stanza sincronizzata." },
				],
			},
			{
				id: "setup",
				heading: "Come prepararsi, servizio per servizio",
				toc: "Servizio per servizio",
				paras: [
					"Su Discord si fa sempre lo stesso: entrate in un canale vocale o avviate una chiamata. Cambia solo dove si trova il video. Prima della prima serata, chiedete a tutti di [aggiungere AniDachi a Chrome](/it/estensione), così nessuno installa qualcosa mentre parte la sigla.",
				],
				subs: [
					{
						id: "crunchyroll",
						heading: "Crunchyroll su Discord",
						paras: [
							"Go Live del lettore di solito si vede nero, e Watch Together non apre Crunchyroll. Ognuno apre lo stesso episodio con il proprio account in Chrome; l’host crea la stanza AniDachi e incolla l’invito su Discord. Basta l’abbonamento Fan. Guida: [Crunchyroll party](/it/crunchyroll-watch-party).",
						],
					},
					{
						id: "youtube",
						heading: "YouTube su Discord",
						paras: [
							"Usate Watch Together per una playlist di video brevi. Passate ad AniDachi per le pagine youtube.com/watch complete: il tuo account, la tua qualità e nessun limite di 180 minuti. Shorts, video incorporati e l’app per telefono non funzionano. Guida: [YouTube watch party](/it/youtube-watch-party).",
						],
					},
					{
						id: "netflix",
						heading: "Netflix su Discord",
						paras: [
							"Netflix diventa nero nella condivisione dal computer, e dall’app per telefono non si può condividere. Ognuno guarda il proprio Netflix in Chrome. Passaggi: [come streammare Netflix su Discord](/it/come-streammare-netflix-su-discord) e [watch party Netflix](/it/netflix-watch-party).",
						],
					},
					{
						id: "prime-video",
						heading: "Prime Video su Discord",
						paras: [
							"Anche Prime Video protegge il video, quindi la condivisione di solito è nera. Ognuno apre il titolo su primevideo.com con il proprio account; i film a noleggio li noleggia ognuno per sé. Guida: [watch party Prime Video](/it/prime-video-watch-party).",
						],
					},
					{
						id: "disney-plus",
						heading: "Disney+ su Discord",
						paras: [
							"Disney+ ha tolto GroupWatch nel 2023 e nella condivisione diventa nero. Ognuno avvia il titolo sul proprio Disney+, anche con un piano con pubblicità. Guida: [watch party Disney Plus](/it/disney-plus-watch-party).",
						],
					},
					{
						id: "hbo-max",
						heading: "HBO Max e Hulu su Discord",
						paras: [
							"Tutti e due diventano neri nella condivisione. HBO Max si guarda su hbomax.com, e i titoli Hulu si aprono dentro Disney+.",
						],
					},
				],
			},
		],
		after: [
			{
				id: "server-events",
				heading: "Consigli per una watch party su un server Discord",
				toc: "Consigli per i server",
				paras: ["Una serata anime fissa su un server va meglio con un po’ di ordine. Ecco cosa va storto più spesso e come evitarlo."],
				bullets: [
					{ title: "Crea un evento su Discord", body: "Con gli Eventi programmati i membri vedono l’ora e ricevono un avviso quando inizia. Un evento in un canale vocale arriva a 99 partecipanti, e serve il permesso per creare eventi." },
					{ title: "Una stanza della misura giusta", body: "Una stanza AniDachi tiene {ROOMS}. Per una serata più grande usate due stanze con due host sullo stesso episodio, oppure tenete la stanza per il gruppo principale." },
					{ title: "Controllate l’accesso il giorno prima", body: "Ognuno ha bisogno del proprio account sul servizio, e i cataloghi cambiano da Paese a Paese. Scrivete prima titolo ed episodio esatti, così tutti verificano che parta." },
					{ title: "Un solo canale per le voci", body: "Se parlate su Discord, tenete spento il microfono di AniDachi. Se usate le chiamate di AniDachi, il push-to-talk (tieni premuto V) tiene fuori i rumori nelle scene silenziose." },
					{ title: "Usate le cuffie", body: "Con le casse l’audio del film entra nel microfono, e tutti lo sentono due volte, un po’ fuori tempo." },
					{ title: "Prima controlla i permessi", body: "Go Live richiede il permesso Video nel canale vocale, e Watch Together il permesso per usare le Attività. Se qualcuno non vede il pulsante, guarda il suo ruolo prima di tutto il resto." },
				],
			},
		],
		ctaBand: {
			heading: "Sincronizza la prossima Discord watch party",
			body: "Restate nella chiamata Discord. Installa AniDachi, apri l’episodio e incolla l’invito. 30 minuti gratis al giorno, e i tuoi amici entrano gratis.",
		},
		faq: [
			{
				question: "Come si fa una watch party su Discord?",
				answer: "Ci sono tre modi. Per YouTube, l’attività Watch Together in una chiamata vocale. Per mostrare qualsiasi cosa sullo schermo, Go Live. Per film e serie in streaming, restate nella chiamata Discord per parlare e sincronizzate il lettore di ognuno con AniDachi in Chrome sul computer.",
			},
			{
				question: "Come si guardano film insieme su Discord?",
				answer: "Restate in una chiamata Discord e avviate tutti lo stesso film con il proprio account in Chrome sul computer. AniDachi tiene i lettori sincronizzati. Go Live di un film su Netflix o Crunchyroll di solito si vede nero, e Watch Together riproduce solo YouTube.",
			},
			{
				question: "Cos’è Discord Watch Together?",
				answer: "È l’Attività di Discord per guardare YouTube con altre persone in una chiamata vocale, privata o di gruppo. Tutti possono aggiungere video a una playlist comune, e Discord sincronizza la riproduzione.",
			},
			{
				question: "Discord Watch Together è gratis?",
				answer: "Le FAQ di Discord non citano costi. Riproduce YouTube con il lettore incorporato, si ferma dopo 180 minuti a testa in gruppo e non permette di accedere a YouTube, quindi chi ha Premium vede comunque la pubblicità.",
			},
			{
				question: "Quante persone possono entrare in una watch party su Discord?",
				answer: `Una diretta Go Live accetta 50 spettatori più chi trasmette, e un evento in un canale vocale arriva a 99 partecipanti. Una stanza AniDachi tiene fino a ${FREE_ROOM} persone con Free, ${PLUS_ROOM} con un host Plus o ${PRO_ROOM} con un host Pro, host compreso.`,
			},
			{
				question: "Dobbiamo uscire dalla chiamata Discord per usare AniDachi?",
				answer: "No. Restate nella chiamata Discord se è lì che parlate, e tenete spento il microfono di AniDachi per non sentire le voci due volte. AniDachi si occupa della sincronizzazione, della chat sul lettore e delle reazioni.",
			},
			{
				question: "AniDachi funziona dentro l’app di Discord?",
				answer: "No. AniDachi è un’estensione di Chrome, non un’Attività né un bot di Discord. Il video parte nella scheda di Chrome di ognuno, e Discord resta aperto accanto per le voci.",
			},
		],
		sources: [
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: FAQ di Watch Together (in inglese)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26593412574359-How-to-Use-Apps", label: "Discord: come usare le app (in inglese)" },
			{ href: "https://support.discord.com/hc/it/articles/360040816151", label: "Discord: Go Live e condivisione dello schermo" },
			{ href: "https://support.discord.com/hc/it/articles/360058862134", label: "Discord: condivisione dello schermo da telefono" },
			{ href: "https://support.discord.com/hc/en-us/articles/4409494125719-Scheduled-Events", label: "Discord: eventi programmati (in inglese)" },
		],
		checked: "il 30 novembre 2026",
		anchor: "Discord watch party",
		breadcrumbName: "Discord watch party",
		phone: false,
		worksOn: ["la tua chiamata Discord", "Netflix", "Crunchyroll", "YouTube", "Prime Video", "Disney+", "HBO Max"],
		worksOnLabel: "Funziona con",
		notAffiliated: "Discord né ai servizi di streaming citati",
		more: {
			heading: "Altre guide",
			intro: "Lo schermo nero e i passaggi per Netflix sono in [come streammare Netflix su Discord](/it/come-streammare-netflix-su-discord). Per scegliere lo strumento, guarda le [app per vedere film insieme](/it/app-per-vedere-film-insieme). Se è la prima volta, parti da come [organizzare una watch party a distanza](/it).",
			links: [
				{ href: DISCORD_GUIDE, label: "Come streammare Netflix su Discord" },
				{ href: "/it/netflix-watch-party", label: "Watch party Netflix" },
				{ href: "/it/crunchyroll-watch-party", label: "Crunchyroll party" },
				{ href: "/it/youtube-watch-party", label: "YouTube watch party" },
				{ href: "/it/app-per-vedere-film-insieme", label: "App per vedere film insieme" },
			],
		},
		itemList: [
			{ name: "Come streammare Netflix su Discord", url: DISCORD_GUIDE },
			{ name: "Crunchyroll party", url: "/it/crunchyroll-watch-party" },
			{ name: "YouTube watch party", url: "/it/youtube-watch-party" },
		],
	},

	watch2gether: {
		en: "/guides/watch2gether-alternatives-for-anime",
		name: "Watch2Gether",
		title: "Watch2Gether: alternative per Netflix e anime",
		description:
			"Watch2Gether va bene per YouTube. Le alternative a Watch2Gether per Netflix e Crunchyroll: AniDachi, Kosmi, SyncUp, Teleparty e Rave.",
		h1: "Watch2Gether: alternative per Netflix e anime",
		heroLead: "Cosa fa bene Watch2Gether, dove si ferma e quale alternativa scegliere per Netflix, Crunchyroll e YouTube.",
		cta: "Prova AniDachi",
		answer: {
			strong:
				"Watch2Gether è un sito gratuito per guardare YouTube insieme: crei una stanza senza account e mandi il link. Netflix funziona solo con la sua estensione, e Crunchyroll non è tra i servizi che cita. Per un anime o un film con chiamate vocali e video, AniDachi è l’alternativa a Watch2Gether più adatta.",
			rest: "Per videochiamate gratis su ogni dispositivo c’è Kosmi, per stanze web gratis con un’estensione per lo streaming c’è SyncUp. Tutti i dati sui concorrenti vengono dai loro siti, consultati il 23 novembre 2026 se non c’è un’altra data.",
		},
		howto: {
			heading: "Come guardare Netflix o un anime insieme con AniDachi",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri il titolo", text: "Avvia l’episodio o il film su Netflix, Crunchyroll, YouTube o un altro servizio supportato, in Chrome sul computer." },
				createRoom,
				invite("lo stesso titolo"),
			],
		},
		before: [
			{
				id: "what",
				heading: "Cos’è Watch2Gether e cosa fa bene",
				toc: "Cos’è Watch2Gether",
				paras: [
					"Su Watch2Gether crei una stanza senza registrarti, condividi il link e mettete in coda video di YouTube, Vimeo e altri siti. Ci sono una chat scritta e le webcam. Si apre nel browser, anche sul telefono, ed è gratis.",
					"Il sito dice che con la sua estensione per Chrome, Firefox, Opera ed Edge funzionano anche Netflix, Amazon e Disney+. Ognuno ha bisogno del proprio account.",
				],
				bullets: [
					{ title: "Niente da installare per YouTube", body: "Basta il link. È la strada più rapida se qualcuno non vuole installare nulla." },
					{ title: "Nessun account", body: "Gli amici entrano nella stanza senza registrarsi." },
					{ title: "Funziona sul telefono", body: "La stanza si apre nel browser del telefono." },
				],
			},
			{
				id: "limits",
				heading: "Dove Watch2Gether si ferma",
				toc: "I limiti",
				bullets: [
					{ title: "Crunchyroll", body: "Il sito di Watch2Gether non cita Crunchyroll. Per gli anime serve un altro strumento." },
					{ title: "Netflix e servizi a pagamento", body: "Netflix, Amazon e Disney+ funzionano solo con l’estensione. HBO Max non è citato." },
					{ title: "Pubblicità", body: "Il sito gratuito mostra banner di Watch2Gether. La sua pagina dei piani avverte che nelle stanze può partire la pubblicità di YouTube anche con il piano a pagamento (consultata il 19 novembre 2026)." },
					{ title: "Video con limiti di età", body: "Una pagina di aiuto del 2021 dice che i video di YouTube con limiti di età non partono nel lettore incorporato senza il componente W2gSync." },
				],
			},
			{
				id: "compared",
				heading: "Watch2Gether e le alternative a confronto",
				toc: "Confronto",
				paras: [
					"Con tutti questi strumenti ognuno ha bisogno del proprio accesso al servizio di streaming. Cambiano dove funzionano, quali servizi coprono e quanto costano le chiamate.",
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
						{ feature: "Come funziona", values: { anidachi: "Estensione per Chrome, il lettore di ognuno", kosmi: "Sito con un browser condiviso", syncup: "Sito; estensione per lo streaming", teleparty: "Estensione; app per telefono", w2g: "Sito, senza account" } },
						{ feature: "Telefono", values: { anidachi: "no", kosmi: "yes", syncup: "Sì, per YouTube e video web", teleparty: "App con meno servizi", w2g: "Nel browser" } },
						{ feature: "Netflix", values: { anidachi: "yes", kosmi: "Dice ogni servizio di streaming", syncup: "Con l’estensione", teleparty: "Gratis", w2g: "Con l’estensione" } },
						{ feature: "Crunchyroll", values: { anidachi: "yes", kosmi: "Non citato", syncup: "Con l’estensione", teleparty: "Solo Premium", w2g: "Non citato" } },
						{ feature: "Voce e video", values: { anidachi: "Voce e video sul lettore", kosmi: "Voce e video, gratis", syncup: "Voce, 1 ora al giorno gratis", teleparty: "Solo Premium", w2g: "Webcam e chat scritta" } },
						{ feature: "Prezzo", values: { anidachi: "{FREE}", kosmi: "Gratis; Premium facoltativo", syncup: "Gratis; Plus 3,99 $ al mese", teleparty: "Gratis; Premium 6,59 $ al mese", w2g: "Gratis" } },
					],
				},
			},
			{
				id: "picks",
				heading: "Le alternative, e a chi vanno bene",
				toc: "Le alternative",
				bullets: [
					{
						title: "AniDachi: chiamate sul lettore, e Crunchyroll",
						body: "Sincronizza il lettore di ognuno su Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu su Disney+ e HBO Max, in Chrome sul computer. Gli amici entrano gratis, con chat, reazioni e chiamate vocali e video sul lettore. {FREE}.",
					},
					{
						title: "Kosmi: stanze gratis con videochiamata",
						body: "Una stanza che si apre da un link. Kosmi dice di essere gratis senza carta di credito, con voce, video e messaggi inclusi, e di permettere serate film con Netflix, YouTube o ogni servizio tramite il suo browser condiviso. Ha un’app per telefono ma consiglia computer o tablet. Premium è facoltativo.",
					},
					{
						title: "SyncUp: stanze web gratis più un’estensione",
						body: "Stanze gratis senza account per YouTube, Twitch e altri video web, su computer e telefono. L’estensione per computer aggiunge Netflix, Disney+, HBO Max, Prime Video, Crunchyroll e altri servizi. Con il piano gratuito la voce dura un’ora al giorno e le stanze arrivano a 5 persone; Plus (3,99 $ al mese o 39,99 $ all’anno) toglie il limite alla voce e porta le stanze a 50. Non parla di videochiamate.",
					},
					{
						title: "Teleparty: il maggior numero di servizi",
						body: "L’estensione che si chiamava Netflix Party. È gratis su Netflix, YouTube, Disney+, Hulu, HBO Max e Prime Video con la chat scritta. Crunchyroll e le chiamate vocali e video richiedono Premium: 6,59 $ al mese o 47,88 $ all’anno secondo le sue FAQ del 17 dicembre 2026. Le app per telefono hanno meno servizi dell’estensione.",
					},
					{
						title: "Rave: un’app per Android e computer",
						body: "Le FAQ di Rave citano YouTube, Netflix, Prime Video, Disney+, HBO Max, Crunchyroll e altri, con voce e chat scritta e un’app gratis con pubblicità. Un avviso su rave.io dice che Apple ha tolto Rave dall’App Store. I titoli YouTube e Amazon noleggiati o comprati non sono supportati.",
					},
					{
						title: "Discord: la chiamata, non il video",
						body: "Watch Together di Discord riproduce solo YouTube, e Go Live di Netflix o di altri servizi a pagamento di solito si vede nero. Tenete la chiamata su Discord e sincronizzate il video con uno strumento fatto apposta: [Discord watch party](/it/discord-watch-party).",
					},
				],
			},
			{
				id: "by-platform",
				heading: "Siti come Watch2Gether, servizio per servizio",
				toc: "Servizio per servizio",
				subs: [
					{
						id: "netflix",
						heading: "Netflix",
						paras: [
							"Watch2Gether dice che Netflix funziona con la sua estensione, e ognuno ha bisogno del proprio account. Se volete parlare mentre guardate, AniDachi mette chiamate vocali e video sul lettore. Teleparty è gratis su Netflix con la chat scritta. Guida: [watch party Netflix](/it/netflix-watch-party).",
						],
					},
					{
						id: "anime",
						heading: "Crunchyroll e anime",
						paras: [
							"Watch2Gether non cita Crunchyroll. AniDachi sincronizza il lettore Crunchyroll di ognuno e gli amici entrano gratis; anche Rave e l’estensione di SyncUp lo citano. Guida: [Crunchyroll party](/it/crunchyroll-watch-party).",
						],
					},
					{
						id: "youtube",
						heading: "YouTube",
						paras: [
							"Per una playlist al volo Watch2Gether è difficile da battere, e SyncUp è l’alternativa gratis più simile. Watch Together di Discord riproduce YouTube dentro una chiamata. AniDachi tiene ognuno sulla propria pagina youtube.com/watch, con il proprio account e il proprio Premium, e con le chiamate sul lettore. Guida: [YouTube watch party](/it/youtube-watch-party).",
						],
					},
				],
			},
			{
				id: "stay",
				heading: "Quando restare su Watch2Gether",
				toc: "Quando restare",
				paras: [
					"Se il vostro gruppo guarda soprattutto YouTube, non vuole account né installazioni e gli bastano chat scritta e webcam, Watch2Gether fa già il suo lavoro, gratis e anche sul telefono. Cambiate strumento quando volete guardare Crunchyroll o un film su un servizio a pagamento, ognuno con il proprio account e con le chiamate sul lettore.",
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "Guardate insieme il prossimo anime",
			body: "Apri l’episodio su Crunchyroll o il film su Netflix, crea la stanza e manda l’invito.",
		},
		faq: [
			{
				question: "Qual è la migliore alternativa a Watch2Gether?",
				answer: "Per Netflix o Crunchyroll con chiamate vocali e video sul lettore, AniDachi. Per stanze gratis con videochiamata su ogni dispositivo, Kosmi. Per stanze web gratis più un’estensione per lo streaming, SyncUp. Per il maggior numero di servizi con chat scritta, Teleparty.",
			},
			{
				question: "Watch2Gether funziona con Netflix?",
				answer: "Watch2Gether dice che Netflix, Amazon e Disney+ funzionano con la sua estensione per il browser (consultato il 23 novembre 2026). Ognuno ha bisogno del proprio account Netflix. Anche AniDachi, Teleparty e l’estensione di SyncUp sincronizzano Netflix.",
			},
			{
				question: "Si possono guardare anime su Watch2Gether?",
				answer: "Il sito di Watch2Gether non cita Crunchyroll. Per Crunchyroll, AniDachi sincronizza il lettore di ognuno e gli amici entrano gratis. Anche Rave e l’estensione di SyncUp citano Crunchyroll, mentre Teleparty lo offre solo con Premium.",
			},
			{
				question: "Esiste un sito gratis come Watch2Gether?",
				answer: "Sì. Kosmi è gratis con voce e videochiamata, e SyncUp ha stanze gratis per YouTube e video web, senza account. Su AniDachi gli amici entrano gratis e un host Free ha 30 minuti al giorno per un massimo di {FREE_ROOM} persone.",
			},
		],
		sources: [
			{ href: "https://w2g.tv/en/", label: "Watch2Gether" },
			{ href: "https://w2g.tv/en/upgrade/", label: "Watch2Gether: piani (19 novembre)" },
			{ href: "https://community.w2g.tv/t/faq-why-wont-age-restricted-content-play-in-w2g/149401", label: "Watch2Gether: video con limiti di età (19 novembre)" },
			{ href: "https://kosmi.io/", label: "Kosmi" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi: alternativa a Teleparty" },
			{ href: "https://syncup.tv/faq", label: "FAQ di SyncUp" },
			{ href: "https://syncup.tv/extension", label: "SyncUp: estensione" },
			{ href: "https://syncup.tv/plus", label: "SyncUp Plus" },
			TELEPARTY_SUPPORT,
			{ href: "https://rave.io/faq", label: "FAQ di Rave" },
			{ href: "https://rave.io/", label: "sito di Rave (avviso sull’App Store)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "Discord: FAQ di Watch Together (in inglese)" },
		],
		checked: "tra il 19 novembre e il 17 dicembre 2026",
		anchor: "Watch2Gether",
		breadcrumbParent: { name: "App per vedere film insieme", url: "/it/app-per-vedere-film-insieme" },
		breadcrumbName: "Alternative a Watch2Gether",
		worksOn: ["Netflix", "Crunchyroll", "YouTube", "Prime Video", "Disney+", "HBO Max"],
		notAffiliated: "Watch2Gether, Kosmi, SyncUp, Teleparty, Rave e Discord",
		more: {
			heading: "Altre guide",
			intro: "Per un confronto più ampio guarda le [app per vedere film insieme](/it/app-per-vedere-film-insieme). Se siete già su Discord, parti dalla [Discord watch party](/it/discord-watch-party).",
			links: [
				{ href: "/it/app-per-vedere-film-insieme", label: "App per vedere film insieme" },
				{ href: "/it/youtube-watch-party", label: "YouTube watch party" },
				{ href: "/it/crunchyroll-watch-party", label: "Crunchyroll party" },
				{ href: "/it/netflix-watch-party", label: "Watch party Netflix" },
				{ href: "/it/discord-watch-party", label: "Discord watch party" },
			],
		},
		itemList: [
			{ name: "AniDachi", url: "/it/estensione" },
			{ name: "App per vedere film insieme", url: "/it/app-per-vedere-film-insieme" },
			{ name: "Discord watch party", url: "/it/discord-watch-party" },
		],
	},

	"hbo-max": {
		en: "/hbo-max-watch-party",
		name: "HBO Max",
		title: "HBO Max Watch Party: guardare HBO Max insieme",
		description:
			"HBO Max watch party: HBO Max è in Italia dal 13 gennaio 2026. Per guardarlo insieme in Chrome ognuno usa il suo account, anche con pubblicità.",
		h1: "HBO Max Watch Party",
		heroLead: "Guardate HBO Max insieme in Chrome sul computer, con qualsiasi piano. AniDachi sincronizza i lettori e vi lascia parlare nella stanza.",
		cta: "Crea una HBO Max watch party",
		answer: {
			strong:
				"HBO Max è arrivato in Italia il 13 gennaio 2026. Per una HBO Max watch party, AniDachi sincronizza il film o l’episodio su hbomax.com in Chrome sul computer, con qualsiasi piano, anche con pubblicità.",
			rest: "Ognuno guarda con il proprio account. Nella stanza avete chat, reazioni e chiamate audio e video.",
		},
		howto: {
			heading: "Come guardare HBO Max insieme: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri il titolo su HBO Max", text: "Accedi al tuo account su hbomax.com in Chrome e avvia il film o l’episodio, così il lettore compare sullo schermo." },
				createRoom,
				invite("lo stesso titolo"),
			],
		},
		before: [
			{
				id: "italy",
				heading: "HBO Max si può vedere in Italia?",
				toc: "HBO Max in Italia",
				paras: [
					"Sì, da poco. HBO Max è arrivato in Italia il 13 gennaio 2026, secondo il comunicato di Warner Bros. Discovery di quel giorno. Puoi abbonarti direttamente, aggiungerlo come canale dentro Prime Video oppure averlo con TIMVISION, se sei cliente TIM.",
					"AniDachi funziona su hbomax.com in Chrome, in tutti i Paesi dove HBO Max è disponibile. Questa guida parte quindi da hbomax.com.",
				],
			},
			{
				id: "own-feature",
				heading: "HBO Max ha una watch party?",
				toc: "HBO Max ha una watch party?",
				paras: [
					"Solo sui dispositivi Apple, con SharePlay. Il Centro assistenza di HBO Max dice che tutti nella sessione hanno bisogno di un iPhone, un iPad, una Apple TV o un Apple Vision Pro, di un piano senza pubblicità e di un profilo adulto. In una sessione entrano fino a 32 persone. I comandi sono in comune, mentre volume e sottotitoli restano di ognuno.",
					"Per questo SharePlay non funziona sul computer, sui telefoni Android né con i piani con pubblicità. AniDachi copre il computer: funziona su hbomax.com in Chrome e tiene la stanza sincronizzata anche durante la pubblicità.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty, SharePlay o Discord per HBO Max?",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "shareplay", label: "SharePlay di HBO Max" },
						{ id: "discord", label: "Schermo su Discord" },
					],
					rows: [
						{ feature: "Dove funziona", values: { anidachi: "Chrome sul computer", teleparty: "Estensione; app per telefono", shareplay: "iPhone, iPad, Apple TV, Vision Pro", discord: "Chiamata dal computer" } },
						{ feature: "Piani con pubblicità", values: { anidachi: "yes", teleparty: "yes", shareplay: "No (solo senza pubblicità)", discord: "yes" } },
						{ feature: "Immagine di HBO Max", values: { anidachi: "Il lettore di ognuno", teleparty: "Il lettore di ognuno", shareplay: "Il lettore di ognuno", discord: discordScreen } },
						{ feature: "Chiamate e videochiamate", values: { anidachi: "Incluse nella stanza", teleparty: "Solo Premium", shareplay: "In FaceTime", discord: "Sì, nella chiamata" } },
						{ feature: "Persone", values: { anidachi: "{ROOMS}", teleparty: "Oltre 1.000", shareplay: "Fino a 32", discord: "Fino a 50 per diretta Go Live" } },
						{ feature: "Prezzo per l’host", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium 6,59 $ al mese", shareplay: "Incluso in HBO Max senza pubblicità", discord: "Gratis; Nitro per una qualità migliore" } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "Teleparty su HBO Max",
				toc: "Teleparty",
				paras: [
					"Teleparty funziona con HBO Max anche nella versione gratuita: sincronizza il video e ha una chat scritta. Anche qui ognuno ha bisogno del proprio abbonamento a HBO Max. Per chiamate e videochiamate serve Teleparty Premium: 6,59 $ al mese o 47,88 $ all’anno, secondo le sue FAQ consultate il 17 dicembre 2026. Scegli Teleparty se nel gruppo qualcuno guarda dal telefono o se siete in tantissimi. Scegli AniDachi se volete le chiamate senza pagare di più. Configurazione e problemi comuni: [Teleparty per HBO Max (in inglese)](/guides/teleparty-hbo-max).",
				],
			},
			{
				id: "account",
				heading: "Serve un account HBO Max a testa?",
				toc: "Serve un account?",
				paras: [
					"Sì. AniDachi allinea lettori separati e non manda il video di nessuno agli altri. Quindi ogni amico ha bisogno di HBO Max e dello stesso titolo nel proprio Paese. Va bene qualsiasi piano, anche con pubblicità.",
				],
				grid: [
					{ title: "Qualsiasi piano", body: "Gli amici con un piano con pubblicità guardano nella stessa stanza di chi non ne ha." },
					{ title: "Chiamate incluse", body: "Chat, reazioni, voce e video sono accanto al lettore, senza un piano in più." },
					{ title: "I tuoi amici entrano gratis", body: "È il piano dell’host a decidere quante persone entrano. Ogni amico ha bisogno del proprio HBO Max." },
				],
			},
			{
				id: "not-working",
				heading: "La HBO Max watch party non funziona?",
				toc: "Non funziona?",
				bullets: [
					{ title: "Il titolo manca a un amico", body: "Il catalogo di HBO Max cambia da Paese a Paese. Se un amico vive all’estero, controllate prima che riesca ad aprire lo stesso titolo. AniDachi non cambia le restrizioni del servizio." },
					{ title: "La pubblicità", body: "Se qualcuno vede una pubblicità, aspettate che finisca. Poi la stanza torna in sincrono." },
					{ title: "Versione diversa", body: "Trailer, riepiloghi e versioni alternative hanno durate diverse. Confrontate la durata con l’host e aspettate l’inizio del programma." },
					{ title: "Il profilo", body: "Controllate se un profilo bambini o il controllo genitori blocca il titolo." },
					{ title: "La capsula non compare", body: "Controlla che AniDachi sia attivo in Chrome e ricarica la scheda di hbomax.com. AniDachi non funziona nelle app per telefono o TV." },
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "HBO Max su Discord",
				toc: "HBO Max su Discord",
				paras: [
					"Se condividi HBO Max in una chiamata Discord, i tuoi amici vedono spesso uno schermo nero, anche se sentono l’audio. Dipende dal DRM che protegge il video. Potete restare su Discord per parlare e aprire il titolo ognuno con il proprio account, sincronizzato con AniDachi.",
					"Le impostazioni da provare sono in [come streammare Netflix su Discord](/it/come-streammare-netflix-su-discord). Per organizzare la serata con il vostro server, leggi [Discord watch party](/it/discord-watch-party).",
				],
			},
		],
		ctaBand: {
			heading: "Guardate insieme il prossimo episodio su HBO Max",
			body: "Apri la stanza sul film o sull’episodio scelto e manda l’invito ai tuoi amici.",
		},
		faq: [
			{
				question: "HBO Max ha una watch party?",
				answer: "Solo con SharePlay di Apple: tutti hanno bisogno di un iPhone, un iPad, una Apple TV o un Apple Vision Pro, di un piano senza pubblicità e di un profilo adulto. Sul computer, o con un piano con pubblicità, si usa un’estensione come AniDachi.",
			},
			{
				question: "La HBO Max watch party funziona con la pubblicità?",
				answer: "Sì. AniDachi tiene la stanza sincronizzata con i piani di HBO Max con pubblicità. SharePlay, l’opzione di HBO Max, richiede un piano senza pubblicità.",
			},
			{
				question: "Possiamo guardare insieme da due Paesi diversi?",
				answer: "Sì, se ognuno può aprire lo stesso titolo su HBO Max nel proprio Paese. Il catalogo cambia da Paese a Paese, quindi controllate prima di iniziare.",
			},
			{
				question: "Teleparty funziona con HBO Max?",
				answer: "Sì. La versione gratuita di Teleparty sincronizza HBO Max con una chat scritta. Le chiamate richiedono Teleparty Premium, 6,59 $ al mese secondo le sue FAQ del 17 dicembre 2026. AniDachi include le chiamate in ogni stanza.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://help.hbomax.com/us/Answer/Detail/000002582", label: "Assistenza HBO Max: SharePlay (in inglese)" },
			{ href: "https://www.engadget.com/maxs-shareplay-feature-for-ios-is-now-available-to-all-ad-free-subscribers-040624031.html", label: "Engadget: SharePlay per i piani senza pubblicità (in inglese)" },
			TELEPARTY_SUPPORT,
		],
		checked: "tra il 30 novembre e il 18 dicembre 2026",
		anchor: "HBO Max watch party",
		notAffiliated: "HBO Max, Warner Bros. Discovery, Apple e Teleparty",
	},

	hulu: {
		en: "/hulu-watch-party",
		name: "Hulu",
		title: "Hulu Watch Party: guardare Hulu insieme su Disney+",
		description:
			"Hulu watch party: in Italia Hulu è una sezione di Disney+. Aprite i titoli in Disney+ su Chrome e sincronizzateli con AniDachi.",
		h1: "Hulu Watch Party",
		heroLead: "In Italia Hulu non si vende a parte: i suoi titoli sono dentro Disney+. AniDachi li sincronizza lì, in Chrome sul computer.",
		cta: "Crea una Hulu watch party",
		answer: {
			strong:
				"In Italia Hulu non si vende come servizio a parte. Dall’8 ottobre 2025 i suoi titoli sono nella sezione Hulu dentro Disney+, che prima si chiamava Star. Per una Hulu watch party, AniDachi sincronizza questi titoli su Disney+ in Chrome sul computer.",
			rest: "Ognuno guarda con il proprio abbonamento Disney+. Nella stanza avete chat, reazioni e chiamate audio e video.",
		},
		howto: {
			heading: "Come guardare Hulu insieme: passo per passo",
			toc: "Passo per passo",
			steps: [
				install,
				{ name: "Apri il titolo nella sezione Hulu", text: "Accedi su disneyplus.com in Chrome, apri la sezione Hulu e avvia il film o l’episodio, così il lettore compare sullo schermo." },
				createRoom,
				invite("lo stesso titolo in Disney+"),
			],
		},
		before: [
			{
				id: "italy",
				heading: "Si può guardare Hulu in Italia?",
				toc: "Hulu in Italia",
				paras: [
					"Non come servizio separato. Hulu si vende da solo negli Stati Uniti. In Italia i suoi titoli sono dentro Disney+.",
					"L’8 ottobre 2025 Disney ha sostituito la sezione Star di Disney+ con una sezione chiamata Hulu, nei Paesi fuori dagli Stati Uniti. I contenuti sono rimasti gli stessi: è cambiato solo il nome. Se cercavi una serie che prima era su Star, ora la trovi sotto Hulu.",
				],
			},
			{
				id: "together",
				heading: "Come guardare insieme i titoli Hulu",
				toc: "Guardare insieme",
				paras: [
					"Dato che i titoli Hulu si aprono nel lettore di Disney+, li guardate insieme come qualsiasi film di Disney+. AniDachi funziona su Disney+ in Chrome sul computer: tiene i lettori allo stesso punto e, quando l’host mette in pausa, la pausa vale per tutti. Ognuno ha bisogno del proprio abbonamento Disney+. Il catalogo dipende dal Paese e dall’abbonamento.",
					"Tutti i dettagli, dalla pubblicità ai problemi più comuni, sono nella guida alla [watch party Disney Plus](/it/disney-plus-watch-party).",
				],
				grid: [
					{ title: "Un abbonamento a testa", body: "Ognuno apre il titolo nel proprio Disney+. Nessuno guarda una copia dello schermo di un altro." },
					{ title: "Con pubblicità", body: "Gli amici con un piano con pubblicità guardano nella stessa stanza di chi non ne ha." },
					{ title: "I tuoi amici entrano gratis", body: "È il piano dell’host a decidere quante persone entrano nella stanza." },
				],
			},
			{
				id: "what-happened",
				heading: "Che fine ha fatto Hulu Watch Party?",
				toc: "Hulu Watch Party",
				paras: [
					"Non c’è più. Lo abbiamo verificato con un account Hulu il 25 novembre 2026. Hulu l’aveva lanciata a maggio 2020 per il piano senza pubblicità e l’aveva aperta a tutti gli abbonati a dicembre 2020. Sincronizzava fino a otto persone sul computer, con una chat in comune ma senza voce né video.",
					"Anche Disney+ ha tolto il suo GroupWatch nel 2023. Oggi quindi nessuno dei due servizi ha un pulsante per guardare insieme, e i gruppi usano un’estensione.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty o Discord per i titoli Hulu?",
				toc: "Confronto",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "hulu", label: "Hulu Watch Party" },
						{ id: "discord", label: "Schermo su Discord" },
					],
					rows: [
						{ feature: "Disponibile oggi", values: { anidachi: "yes", teleparty: "yes", hulu: "No (verificato il 25/11/2026)", discord: "yes" } },
						{ feature: "Immagine", values: { anidachi: "Il lettore di ognuno", teleparty: "Il lettore di ognuno", hulu: "Il lettore di ognuno, fino alla chiusura", discord: discordScreen } },
						{ feature: "Chiamate e videochiamate", values: { anidachi: "Incluse nella stanza", teleparty: "Solo Premium", hulu: "no", discord: "Sì, nella chiamata" } },
						{ feature: "Persone", values: { anidachi: "{ROOMS}", teleparty: "Oltre 1.000", hulu: "Fino a 8, fino alla chiusura", discord: "Fino a 50 per diretta Go Live" } },
						{ feature: "Prezzo per l’host", values: { anidachi: "{FREE}", teleparty: "Gratis; Premium 6,59 $ al mese", hulu: "Era incluso in Hulu", discord: "Gratis; Nitro per una qualità migliore" } },
					],
				},
				paras: [
					"Oggi la scelta è tra un’estensione e la condivisione dello schermo. Teleparty funziona con Disney+, con una chat scritta nella versione gratuita. Per le chiamate serve Teleparty Premium: 6,59 $ al mese o 47,88 $ all’anno, secondo le sue FAQ consultate il 17 dicembre 2026.",
				],
			},
		],
		after: [discordBlock("Hulu")],
		ctaBand: {
			heading: "Guardate insieme la prossima serie della sezione Hulu",
			body: "Apri la stanza sull’episodio scelto in Disney+ e manda l’invito ai tuoi amici.",
		},
		faq: [
			{
				question: "Hulu Watch Party esiste ancora?",
				answer: "No. La Watch Party di Hulu non c’è più: lo abbiamo verificato con un account Hulu il 25 novembre 2026. Per guardare insieme i titoli Hulu oggi si usa un’estensione come AniDachi.",
			},
			{
				question: "Dove trovo Hulu in Italia?",
				answer: "Dentro Disney+, nella sezione Hulu. Dall’8 ottobre 2025 ha preso il posto della sezione Star, con gli stessi contenuti.",
			},
			{
				question: "Serve un abbonamento a Hulu?",
				answer: "No. In Italia i titoli Hulu sono inclusi in Disney+. Ognuno ha bisogno del proprio abbonamento Disney+ e dello stesso titolo nel proprio Paese.",
			},
			{
				question: "Posso aprire direttamente hulu.com?",
				answer: "No. Apri il titolo nella sezione Hulu di Disney+, in Chrome sul computer. È lì che AniDachi sincronizza i titoli Hulu.",
			},
			{
				question: "Funziona con il piano con pubblicità?",
				answer: "Sì. AniDachi tiene la stanza sincronizzata durante la pubblicità di Disney+.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://techcrunch.com/2020/05/28/hulu-launches-a-new-watch-party-feature-for-virtual-viewing-parties-and-chat/", label: "TechCrunch: Hulu lancia Watch Party (in inglese)" },
			{ href: "https://www.macrumors.com/2020/12/02/hulu-watch-party-now-available/", label: "MacRumors: Watch Party per tutti gli abbonati (in inglese)" },
			{ href: "https://www.tvinsider.com/1243201/when-is-hulu-shutting-down-2026/", label: "TV Insider: Hulu e Disney+ in un’unica app (in inglese)" },
			TELEPARTY_SUPPORT,
		],
		checked: "tra il 25 novembre e il 18 dicembre 2026",
		anchor: "Hulu watch party",
		worksOn: ["Hulu su Disney+", "Disney+", "Netflix", "Crunchyroll", "YouTube", "Prime Video", "HBO Max"],
		notAffiliated: "Hulu, Disney, Disney+ e Teleparty",
	},

	discord: {
		en: "/guides/how-to-screen-share-netflix-on-discord",
		name: "Netflix",
		title: "Come streammare Netflix su Discord senza schermo nero",
		description:
			"Come streammare Netflix su Discord, perché lo schermo diventa nero quando provi a condividere Netflix su Discord e come evitarlo guardando insieme.",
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
				heading: "E l’attività Watch Together di Discord?",
				toc: "Watch Together",
				paras: [
					"Discord ha un’attività per guardare video in gruppo, Watch Together, ma riproduce solo YouTube. Non usa il tuo account YouTube, quindi vedrai la pubblicità anche se hai Premium.",
					"Per un video di YouTube è la strada più veloce. Per un film su Netflix, tenete Discord per parlare e aprite una stanza AniDachi per il video. Partite dalla [watch party Netflix](/it/netflix-watch-party).",
					"Per confrontare Watch Together, Go Live e AniDachi su ogni servizio, leggi la [guida alla Discord watch party](/it/discord-watch-party).",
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
			itScreenQuestion,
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
			"Come guardare un film insieme a distanza? App per vedere film insieme a confronto: AniDachi, Teleparty, Watch2Gether, Rave e Kosmi.",
		h1: "App per vedere film insieme a distanza",
		heroLead: "Netflix, Prime Video, Disney+, HBO Max, YouTube o Crunchyroll: ognuno guarda con il proprio account, tutti nello stesso momento.",
		cta: "Aggiungi a Chrome",
		answer: {
			strong:
				"Tra le app per vedere film insieme a distanza, AniDachi sincronizza Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll in Chrome sul computer. Ognuno guarda con il proprio account, con chat, chiamate e videochiamate.",
			rest: "Se il tuo gruppo guarda dal telefono, prova Kosmi o Rave (su Android). Per YouTube senza installare nulla, Watch2Gether è una buona scelta.",
		},
		howto: {
			heading: "Come guardare un film insieme a distanza: passo per passo",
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
			{
				question: "Esiste un’estensione watch party per tutti i servizi?",
				answer: "Non ancora. AniDachi funziona con Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll, e con i titoli Hulu dentro Disney+. L’estensione è la stessa ovunque.",
			},
			{
				question: "AniDachi funziona con i piani con pubblicità?",
				answer: "Sì, su Prime Video, Disney+ e HBO Max. La pubblicità può iniziare in momenti diversi; la stanza si risincronizza quando finisce.",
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
