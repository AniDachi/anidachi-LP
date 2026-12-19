import type { PlatformCopy } from "@/components/localized-platform";
import { DE_HUB_INSTALL_STEP } from "@/components/hub-landing-layout";
import { DE_DESKTOP_ONLY, DE_PRICING_FREE20_SUMMARY } from "./de-copy";

const invite = {
	name: "Freunde einladen",
	text: "Klicke im AniDachi-Menü auf „Raum erstellen“. Über das grüne Linksymbol teilst du den Raumcode oder den Einladungslink. Deine Freunde treten kostenlos bei.",
};
const start = {
	name: "Gemeinsam starten",
	text: "Warte, bis alle im Raum sind. Starte die Wiedergabe. Wenn du als Gastgeber pausierst oder spulst, folgen die anderen Player.",
};
const devices = { question: "Können wir auch auf dem Handy mitmachen?", answer: DE_DESKTOP_ONLY };
const price = { question: "Was kostet AniDachi?", answer: DE_PRICING_FREE20_SUMMARY + " Der Zugang zum Streamingdienst ist nicht enthalten." };

/** Held from search (lib/hreflang.ts) until they get the full treatment in de-hubs.ts. */
export const dePlatforms = {
	"hbo-max": {
		name: "HBO Max",
		title: "HBO Max Watchparty für Filme und Serien",
		description: "Schaut HBO Max synchron auf euren Computern. Erstellt einen Raum im Katalog, wählt eine Folge aus und kehrt nach dem Stöbern zum Video zurück.",
		intro: "Ihr könnt euch schon vor der Filmauswahl in einem Raum treffen. Jeder öffnet HBO Max im eigenen Konto. Sobald der Gastgeber einen Titel startet, folgt die Gruppe.",
		instructions: "So trefft ihr euch auf HBO Max",
		steps: [DE_HUB_INSTALL_STEP, {
			name: "Katalog öffnen",
			text: "Melde dich in Chrome bei HBO Max an und wähle dein Profil. Du kannst bereits im Katalog das AniDachi-Menü öffnen.",
		}, invite, start],
		sections: [
			{ title: "Nach dem Stöbern zurück zur Folge", text: "Du kannst im Katalog nach der nächsten Serie suchen und dabei im Gespräch bleiben. Solange der Gastgeber ein Video geöffnet hat, bringt dich „Zurück zum Video“ neben dem AniDachi-Symbol wieder zur gemeinsamen Folge." },
			{ title: "Die richtige Folge finden", text: "Bei einer Serie führen die Übersichtsseite und die einzelne Folge zu unterschiedlichen Ansichten. Wenn du auf der Übersicht landest, prüfe das ausgewählte Profil und öffne die Einladung erneut. Der Gastgeber sollte die gewünschte Folge bereits gestartet haben." },
		],
		faq: [ { question: "Brauchen alle ein Apple-Gerät?", answer: "Nein. Für eine AniDachi-Watchparty nutzt jeder Chrome am Computer. Kamera und Mikrofon lassen sich einzeln einschalten." }, price, devices ],
	},
	hulu: {
		name: "Hulu",
		title: "Hulu Watchparty über Disney+ starten",
		description: "So schaut ihr Hulu-Titel gemeinsam auf Disney+. Prüft den Zugriff in euren Profilen und verbindet eure Player mit einem AniDachi-Raum.",
		intro: "Für Hulu nutzt ihr den Disney+-Player in Chrome. Entscheidend ist, ob jede Person den ausgewählten Hulu-Titel im eigenen Disney+-Profil abspielen kann.",
		instructions: "So schaut ihr Hulu über Disney+",
		steps: [DE_HUB_INSTALL_STEP, {
			name: "Hulu-Titel auf Disney+ suchen",
			text: "Öffne Disney+ in Chrome. Wähle den Hulu-Bereich oder suche direkt nach dem Titel und öffne die gewünschte Folge.",
		}, invite, start],
		sections: [
			{ title: "Wo finde ich den Hulu-Bereich?", text: "Je nach Land, Abo und Profil kann die Startseite anders aussehen. Suche auf Disney+ nach dem Namen der Serie. Teste die Wiedergabe vor dem Treffen, auch wenn du das Titelbild schon im Katalog siehst." },
			{ title: "Mit Freunden im Ausland schauen", text: "Vergleicht vorab die verfügbaren Folgen. Wenn eine Staffel in einem Land fehlt, wählt einen Titel, den alle regulär öffnen können. Die Einladung teilt den Raum, aber keinen Zugriff auf ein fremdes Konto." },
		],
		faq: [ { question: "Welche Plattform wähle ich in AniDachi?", answer: "Wähle Disney+ für Hulu-Titel. Du kannst den Raum auch direkt im Disney+-Player erstellen." }, price, devices ],
	},
} satisfies Record<string, PlatformCopy>;
