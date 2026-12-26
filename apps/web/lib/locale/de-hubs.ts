import { DE_HUB_INSTALL_STEP } from "@/components/hub-landing-layout";
import { DE_DESKTOP_ONLY, DE_FREE_ROOM, DE_PLUS_ROOM, DE_PRICING_FREE20_SUMMARY, DE_PRO_ROOM } from "./de-copy";
import type { LandingBlock, LandingLocale, LandingPage } from "./landing";

/**
 * German Prime Video and Disney+ hubs, on the same blocks as the Brazilian pages. The older German
 * hubs (Netflix, YouTube, Crunchyroll) keep their own page files. Targets:
 * lib/seo-onpage/targets.ts. Keyword Planner exact, German, 17 Dec 2026. Facts come from the
 * English partner of each page (checked 11 and 30 Nov 2026); the Teleparty price was checked again
 * on 17 Dec 2026.
 */
const createRoom = {
	name: "Raum erstellen",
	text: "Klicke oben rechts im Player auf die AniDachi-Kapsel und wähle „Raum erstellen“.",
};
const invite = (service: string) => ({
	name: "Einladungslink teilen",
	text: `Schick den Link oder den sechsstelligen Code in euren Gruppenchat. Deine Freunde treten kostenlos bei und öffnen denselben Titel in ihrem eigenen ${service}-Konto.`,
});
const TELEPARTY_SUPPORT = { href: "https://www.teleparty.com/support", label: "Teleparty Support-FAQ" };
const DISCORD_GUIDE = "/de/netflix-auf-discord-streamen";

export const deLanding: LandingLocale = {
	locale: "de",
	home: "Startseite",
	faqLabel: "Häufige Fragen",
	date: "2026-12-17",
	modified: "2026-12-26",
	rooms: `Bis zu ${DE_FREE_ROOM} (Free), ${DE_PLUS_ROOM} (Plus) oder ${DE_PRO_ROOM} (Pro)`,
	free: `Free: 30 Minuten am Tag für bis zu ${DE_FREE_ROOM} Personen; Plus und Pro ohne Tageslimit`,
	price: {
		id: "price",
		heading: "Ist AniDachi kostenlos?",
		toc: "Kostenlos?",
		paras: [`Ja, für den Anfang. ${DE_PRICING_FREE20_SUMMARY} Deine Freunde treten kostenlos bei. Das Streaming-Abo bezahlt jeder wie gewohnt selbst. [Tarife vergleichen](/de/preise).`],
	},
	phone: {
		id: "phone",
		heading: "Geht das auf dem Handy oder Fernseher?",
		toc: "Handy oder TV",
		paras: [`Mit AniDachi nicht. ${DE_DESKTOP_ONLY} Wer die Einladung auf dem Handy bekommt, öffnet denselben Link einfach am Computer.`],
	},
	// Each page answers its own questions, as the English hubs do.
	faq: [],
	more: {
		heading: "Mehr Watchpartys",
		intro: "Mit derselben Erweiterung schaut ihr auch bei anderen Diensten zusammen. Die Grundlagen stehen unter [Watchparty mit AniDachi](/de).",
	},
	links: [
		{ href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
		{ href: "/de/prime-video-watchparty", label: "Prime Video Watchparty" },
		{ href: "/de/disney-plus-watchparty", label: "Disney Plus Watchparty" },
		{ href: "/de/hbo-max-watchparty", label: "HBO Max Watchparty" },
		{ href: "/de/hulu-watchparty", label: "Hulu über Disney+" },
		{ href: "/de/crunchyroll-watchparty", label: "Crunchyroll Watchparty" },
		{ href: "/de/youtube-watchparty", label: "YouTube Watchparty" },
		{ href: DISCORD_GUIDE, label: "Netflix auf Discord streamen" },
		{ href: "/de/discord-watchparty", label: "Discord Watch Together" },
		{ href: "/de/watchparty-app", label: "Filme zusammen schauen online" },
		{ href: "/de/watch2gether-alternative", label: "Watch2Gether Alternative" },
		{ href: "/de/tools/crunchyroll-kalender", label: "Crunchyroll Kalender" },
	],
	huluLabel: "Hulu über Disney+",
	sources: (checked) => `Quellen, geprüft ${checked}:`,
	disclaimer: (names) => `AniDachi ist nicht mit ${names} verbunden.`,
	affiliates: (name) => `${name} oder Teleparty`,
};

const teleparty = (service: string, guide: string): LandingBlock => ({
	id: "teleparty",
	heading: `Teleparty für ${service}`,
	toc: "Teleparty",
	paras: [
		`Teleparty hieß früher Netflix Party. Die kostenlose Version synchronisiert auch ${service} und hat einen Textchat. Für Sprach- und Videochat braucht ihr Teleparty Premium: 6,59 $ im Monat oder 47,88 $ im Jahr, laut Support-FAQ am 17. Dezember 2026.`,
		`Teleparty passt besser, wenn jemand am Handy schaut oder eure Gruppe sehr groß ist. AniDachi passt besser, wenn ihr euch sehen und hören wollt, ohne extra dafür zu bezahlen. Einrichtung und Fehlerhilfe: [Teleparty für ${service} (auf Englisch)](${guide}).`,
	],
});
const discord = (service: string): LandingBlock => ({
	id: "discord",
	heading: `${service} auf Discord streamen`,
	toc: "Discord",
	paras: [
		`Wenn du ${service} in einem Discord-Anruf teilst, sehen deine Freunde oft nur ein schwarzes Bild und hören den Ton. Der Grund ist der Kopierschutz (DRM) des Videos. Bleibt für das Gespräch auf Discord und spielt den Titel jeweils im eigenen Konto ab. Warum das Bild schwarz bleibt, steht unter [Netflix auf Discord streamen](${DISCORD_GUIDE}); bei ${service} ist es dasselbe.`,
	],
});
const compareRows = (service: string, own: { available: string; picture: string; people: string; price: string }) => [
	{ feature: "Heute verfügbar", values: { anidachi: "yes", teleparty: "yes", own: own.available, discord: "yes" } },
	{ feature: `Bild von ${service}`, values: { anidachi: "Eigener Player jeder Person", teleparty: "Eigener Player jeder Person", own: own.picture, discord: "Oft schwarz (DRM)" } },
	{ feature: "Sprach- und Videoanrufe", values: { anidachi: "Im Raum enthalten", teleparty: "Nur mit Premium", own: "no", discord: "Ja, im Anruf" } },
	{ feature: "Personen", values: { anidachi: "{ROOMS}", teleparty: "Über 1.000", own: own.people, discord: "Bis zu 50 pro Go-Live-Stream" } },
	{ feature: "Kosten für den Gastgeber", values: { anidachi: "{FREE}", teleparty: "Kostenlos; Premium 6,59 $ im Monat", own: own.price, discord: "Kostenlos; Nitro für bessere Qualität" } },
];
const columns = (own: string) => [
	{ id: "anidachi", label: "AniDachi", highlight: true },
	{ id: "teleparty", label: "Teleparty" },
	{ id: "own", label: own },
	{ id: "discord", label: "Discord-Stream" },
];

export const dePages = {
	"prime-video": {
		en: "/prime-video-watch-party",
		name: "Prime Video",
		title: "Amazon Prime Video Watchparty mit Freunden starten",
		description:
			"Die Amazon Watchparty gibt es seit 2024 nicht mehr. So startet ihr heute eine Prime Video Watchparty in Chrome: synchron, jeder im eigenen Konto.",
		h1: "Prime Video Watchparty",
		heroLead: "Amazon hat die Watch Party aus Prime Video entfernt. Mit AniDachi schaut ihr in Chrome trotzdem zusammen.",
		cta: "Prime Video Watchparty starten",
		answer: {
			strong:
				"Amazon hat die eigene Watch Party 2024 aus Prime Video entfernt. Eine Amazon Prime Watchparty startet ihr heute mit einer Erweiterung wie AniDachi: Jeder spielt den Film im eigenen Konto ab, und die Wiedergabe läuft synchron.",
			rest: "Im Raum habt ihr Chat, Reaktionen, Sprach- und Videoanrufe. Deine Freunde treten kostenlos bei.",
		},
		howto: {
			heading: "So schaut ihr Prime Video zusammen",
			toc: "Anleitung",
			steps: [
				DE_HUB_INSTALL_STEP,
				{ name: "Titel bei Prime Video öffnen", text: "Melde dich in Chrome bei Prime Video an und starte den Film oder die Folge. Vergleicht bei Serien Staffel und Folge, bei Filmen die Laufzeit." },
				createRoom,
				invite("Prime-Video"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Gibt es noch eine Amazon Watchparty?",
				toc: "Amazon Watch Party",
				paras: [
					"Nicht von Amazon selbst. Mit der Watch Party konnten Prime-Mitglieder einen Titel gemeinsam starten und nebenbei chatten. Amazon hat sie 2024 ohne Ankündigung eingestellt. Berichten zufolge verschwand sie am 2. April 2024, und auch die Hilfeseiten wurden entfernt. Zurückgekommen ist sie bisher nicht.",
					"Ein halbes Jahr vorher hatte schon Disney+ sein GroupWatch gestrichen. Wer heute eine Amazon Watchparty starten will, braucht deshalb ein Tool von einem anderen Anbieter.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty oder Discord für Prime Video?",
				toc: "Vergleich",
				compare: {
					columns: columns("Amazon Watch Party"),
					rows: compareRows("Prime Video", {
						available: "Nein (2024 entfernt)",
						picture: "Eigener Player jeder Person, bis zum Aus",
						people: "Bis zu 100, bis zum Aus",
						price: "War in Prime enthalten",
					}),
				},
			},
			teleparty("Prime Video", "/guides/teleparty-prime-video"),
			{
				id: "options",
				heading: "Welche Möglichkeiten habt ihr heute?",
				toc: "Möglichkeiten",
				grid: [
					{ title: "Erweiterung", body: "AniDachi hält die Prime-Video-Player aller Personen synchron und bringt Chat und Anrufe mit." },
					{ title: "Countdown", body: "Alle öffnen denselben Titel und drücken auf drei auf Play. Das kostet nichts und geht auch am Fernseher. Nach jeder Pause müsst ihr aber neu zählen." },
					{ title: "Bildschirm teilen", body: "Eine Person teilt ihren Bildschirm im Anruf. Bei Prime Video bleibt das Bild wegen des Kopierschutzes meistens schwarz." },
				],
			},
			{
				id: "account",
				heading: "Braucht jeder ein eigenes Prime-Konto?",
				toc: "Eigenes Konto?",
				paras: [
					"Jeder braucht Zugriff auf denselben Titel bei Prime Video. AniDachi verbindet getrennte Player und schickt kein Video an andere.",
					"Ein Amazon-Konto zu teilen hilft nur begrenzt. Laut den Nutzungsregeln von Prime Video sind bis zu drei Streams gleichzeitig erlaubt, dasselbe Video aber nur auf zwei Geräten. Zwei Personen können einen Film also über ein Konto schauen, die dritte braucht ein eigenes.",
				],
			},
			{
				id: "rentals",
				heading: "Leihfilme, Channels und Werbung",
				toc: "Leihfilme und Channels",
				paras: [
					"AniDachi läuft auf primevideo.com und amazon.de. Leihfilme, gekaufte Filme, Channels und Live-Events funktionieren auch. Eine Ausleihe gilt nur für das jeweilige Konto. Jede Person leiht den Film deshalb selbst aus. Bei einem Channel braucht jeder das passende Abo.",
					"Werbung bringt euch nicht auseinander: Danach läuft der Raum wieder synchron weiter.",
				],
			},
			{
				id: "not-working",
				heading: "Prime Video Watchparty klappt nicht?",
				toc: "Probleme lösen",
				bullets: [
					{ title: "Falscher Katalog", body: "Öffne die Prime-Video-Seite, auf der du sonst schaust, und melde dich an. Klicke dann noch einmal auf die Einladung." },
					{ title: "Andere Fassung", body: "Manche Filme gibt es mehrfach. Vergleicht Erscheinungsjahr, Laufzeit und Sprache mit dem Gastgeber." },
					{ title: "Anderes Land", body: "Das Angebot ist je nach Land verschieden. Prüft vor dem Filmabend, ob alle den Titel öffnen können." },
					{ title: "Kapsel fehlt", body: "Prüfe, ob AniDachi in Chrome aktiviert ist, und lade den Tab neu. In Firefox, Safari und den Prime-Video-Apps läuft AniDachi nicht." },
				],
			},
		],
		after: [discord("Prime Video")],
		ctaBand: {
			heading: "Schaut euren nächsten Film auf Prime Video zusammen",
			body: "Öffne den Film, erstelle einen Raum und schick deinen Freunden den Link.",
		},
		faq: [
			{
				question: "Gibt es die Amazon Watch Party noch?",
				answer: "Nein. Amazon hat sie 2024 ohne offizielle Ankündigung aus Prime Video entfernt. Für eine Amazon Watchparty nutzt ihr heute eine Erweiterung wie AniDachi oder Teleparty.",
			},
			{
				question: "Funktioniert es mit Leihfilmen?",
				answer: "Ja, auch mit gekauften Filmen. Jede Person muss den Film aber im eigenen Konto ausleihen oder kaufen.",
			},
			{
				question: "Wie kann man Prime Video heute mit Freunden schauen?",
				answer: "Installiert AniDachi in Chrome auf dem Computer, öffnet den Titel bei Prime Video und erstellt einen Raum. Schickt den Link herum. Jeder spielt denselben Titel im eigenen Konto ab, und der Gastgeber steuert die Wiedergabe.",
			},
			{
				question: "Können wir uns ein Amazon-Konto teilen?",
				answer: "Zu zweit ja. Prime Video erlaubt bis zu drei Streams gleichzeitig pro Konto, denselben Titel aber nur auf zwei Geräten. Die dritte Person braucht einen eigenen Zugang.",
			},
			{
				question: "Funktioniert die Prime Video Watchparty mit Werbung?",
				answer: "Ja. Nach der Werbung läuft der Raum wieder synchron weiter.",
			},
			{
				question: "Kann man Prime Video auf Discord streamen?",
				answer: "Ihr könnt den Bildschirm teilen, aber das Bild bleibt wegen des Kopierschutzes (DRM) oft schwarz. Redet über Discord, und jeder öffnet den Titel im eigenen Konto.",
			},
		],
		sources: [
			{ href: "https://www.howtogeek.com/prime-video-watch-party-shutdown/", label: "How-To Geek: Watch Party aus Prime Video entfernt" },
			{ href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Nutzungsregeln von Prime Video" },
			TELEPARTY_SUPPORT,
		],
		checked: "zwischen 11. November und 17. Dezember 2026",
		anchor: "Prime Video Watchparty",
	},

	"disney-plus": {
		en: "/disney-plus-watch-party",
		name: "Disney+",
		title: "Disney Plus Watchparty: zusammen schauen ohne GroupWatch",
		description:
			"GroupWatch gibt es seit 2023 nicht mehr. So startet ihr heute eine Disney Plus Watchparty in Chrome: synchron, jeder im eigenen Konto, mit Anrufen.",
		h1: "Disney Plus Watchparty",
		heroLead: "Disney+ hat GroupWatch 2023 eingestellt. Mit AniDachi schaut ihr in Chrome wieder zusammen.",
		cta: "Disney Plus Watchparty starten",
		answer: {
			strong:
				"Disney+ hat GroupWatch 2023 entfernt. Für eine Disney Plus Watchparty synchronisiert AniDachi heute den Film oder die Folge in Chrome am Computer, und jeder schaut im eigenen Disney+-Konto.",
			rest: "Auch mit Werbung bleibt der Raum zusammen. Chat, Reaktionen, Sprach- und Videoanrufe sind dabei.",
		},
		howto: {
			heading: "So schaut ihr Disney+ zusammen",
			toc: "Anleitung",
			steps: [
				DE_HUB_INSTALL_STEP,
				{ name: "Titel bei Disney+ öffnen", text: "Melde dich in Chrome bei Disney+ an, wähle dein Profil und starte den Film oder die Folge." },
				createRoom,
				invite("Disney+"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Was wurde aus GroupWatch?",
				toc: "GroupWatch",
				paras: [
					"Disney+ hat GroupWatch am 18. September 2023 in allen Ländern abgeschaltet. Seit 2020 konnten damit bis zu sieben Personen einen Titel gemeinsam starten und Reaktionen schicken. Einen öffentlichen Grund nannte Disney nicht, und zurückgekommen ist GroupWatch auch nicht.",
					"AniDachi hält eure Player ähnlich wie GroupWatch auf derselben Stelle. Dazu kommen Textchat und Anrufe.",
				],
			},
			{
				id: "with-friends",
				heading: "Disney+ mit Freunden an anderen Orten schauen",
				toc: "Mit Freunden",
				paras: [
					"Jeder öffnet Disney+ im eigenen Chrome-Tab. Niemand schaut eine Kopie vom Bildschirm eines anderen, deshalb bekommt jeder die Bildqualität des eigenen Abos. Wenn der Gastgeber pausiert oder zurückspult, machen alle Player mit.",
					"Ton und Untertitel stellt jede Person im eigenen Player ein. Eine kann den Originalton hören, eine andere die deutsche Fassung.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Teleparty oder Discord für Disney+?",
				toc: "Vergleich",
				compare: {
					columns: columns("Disney+ GroupWatch"),
					rows: compareRows("Disney+", {
						available: "Nein (am 18.9.2023 entfernt)",
						picture: "Eigener Player jeder Person, bis zum Aus",
						people: "Bis zu 7, bis zum Aus",
						price: "War in Disney+ enthalten",
					}),
				},
			},
			teleparty("Disney+", "/guides/teleparty-disney-plus"),
			{
				id: "hulu",
				heading: "Hulu-Titel in Disney+",
				toc: "Hulu in Disney+",
				paras: [
					"Seit Oktober 2025 heißt die frühere Kachel „Star“ in Disney+ „Hulu“. AniDachi funktioniert mit diesen Titeln genauso: Öffnet die Serie in Disney+ und erstellt einen Raum. Mehr dazu steht unter [Hulu Watch Party in Deutschland](/de/hulu-watchparty).",
				],
			},
			{
				id: "account",
				heading: "Braucht jeder ein eigenes Disney+-Konto?",
				toc: "Eigenes Konto?",
				paras: ["Ja. Jeder spielt den Titel im eigenen Player ab und braucht dafür Disney+ und denselben Titel im eigenen Land. Abos mit Werbung funktionieren auch."],
				grid: [
					{ title: "Mit oder ohne Werbung", body: "Freunde mit Werbe-Abo können im selben Raum schauen wie Freunde ohne Werbung." },
					{ title: "Anrufe inklusive", body: "Chat, Reaktionen, Sprache und Video sind direkt neben dem Player." },
					{ title: "Freunde zahlen nichts", body: "Die Raumgröße hängt nur vom AniDachi-Tarif des Gastgebers ab." },
				],
			},
			{
				id: "not-working",
				heading: "Disney Plus Watchparty klappt nicht?",
				toc: "Probleme lösen",
				bullets: [
					{ title: "Film fehlt im Profil", body: "Ein Kinderprofil oder eine Altersfreigabe kann den Titel ausblenden. Wechselt zu einem Profil, das ihn anzeigt." },
					{ title: "Anderes Land", body: "Nicht jeder Titel läuft in jedem Land. Wählt etwas, das alle öffnen können." },
					{ title: "Andere Folge", body: "Vergleicht Staffel und Folge, bevor ihr startet." },
					{ title: "Kapsel fehlt", body: "Prüfe, ob AniDachi in Chrome aktiviert ist, und lade den Disney+-Tab neu." },
				],
			},
		],
		after: [discord("Disney+")],
		ctaBand: {
			heading: "Schaut euren nächsten Disney+-Film zusammen",
			body: "Öffne den Film, erstelle einen Raum und schick deinen Freunden den Link.",
		},
		faq: [
			{
				question: "Gibt es GroupWatch bei Disney+ noch?",
				answer: "Nein. Disney+ hat GroupWatch am 18. September 2023 in allen Ländern entfernt. Zusammen schauen könnt ihr heute mit einer Erweiterung wie AniDachi oder Teleparty.",
			},
			{
				question: "Funktioniert es mit dem Werbe-Abo von Disney+?",
				answer: "Ja. Nach der Werbung läuft der Raum wieder synchron weiter.",
			},
			{
				question: "Braucht jeder Disney+ für eine Watchparty?",
				answer: "Ja. Jeder spielt den Titel im eigenen Disney+-Konto ab. Dem AniDachi-Raum treten Freunde kostenlos bei.",
			},
			{
				question: "Kann man Hulu-Titel in einer Disney Plus Watchparty schauen?",
				answer: "Ja. In Deutschland liegen die Hulu-Titel direkt in Disney+. Öffnet den Titel dort und erstellt den Raum wie gewohnt.",
			},
			{
				question: "Funktioniert Teleparty mit Disney+?",
				answer: "Ja. Die kostenlose Version synchronisiert Disney+ und hat einen Textchat. Sprach- und Videochat brauchen Teleparty Premium. Bei AniDachi sind Anrufe in jedem Raum dabei.",
			},
			{
				question: "Kann man Disney+ auf Discord streamen?",
				answer: "Ihr könnt den Bildschirm teilen, aber oft hört man nur den Ton, und das Bild bleibt wegen des Kopierschutzes (DRM) schwarz. Redet über Discord, und jeder öffnet den Titel im eigenen Konto.",
			},
		],
		sources: [
			{ href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features", label: "TechRadar: Disney+ entfernt GroupWatch" },
			{ href: "https://thestreamable.com/disney-plus-discontinues-groupwatch-feature-is-move-intended-to-get-more-customers-on-disney-plus-basic", label: "The Streamable: Aus für GroupWatch" },
			TELEPARTY_SUPPORT,
		],
		checked: "zwischen 30. November und 17. Dezember 2026",
		anchor: "Disney Plus Watchparty",
	},
} satisfies Record<string, LandingPage>;
