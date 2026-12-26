import { GuideDirectory, type GuideDirectoryGroup } from "@/components/guide-directory";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/anleitungen";
const title = "Anleitungen für deine Watchparty";
const description = "So erstellst du einen Raum, lädst Freunde ein und löst Probleme mit Bild, Ton oder Wiedergabe.";
export const metadata = {
	title: title,
	description,
	alternates: languageAlternates({ en: "/guides", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

const GROUPS: GuideDirectoryGroup[] = [
	{
		heading: "Anleitungen nach Plattform",
		items: [
			{ href: "/de/netflix-watchparty", label: "Netflix Watchparty", text: "Netflix mit Freunden in anderen Wohnungen schauen, was aus Netflix Party wurde und was hilft, wenn es nicht synchron läuft." },
			{ href: "/de/prime-video-watchparty", label: "Prime Video Watchparty", text: "das Ende der Amazon Watch Party und wie ihr Prime Video heute zusammen schaut, auch Leihfilme." },
			{ href: "/de/disney-plus-watchparty", label: "Disney Plus Watchparty", text: "das Ende von GroupWatch und wie ihr Disney+ zusammen schaut, mit oder ohne Werbung." },
			{ href: "/de/hulu-watchparty", label: "Hulu über Disney+", text: "Hulu-Titel in Disney+ öffnen und im selben Raum schauen." },
			{ href: "/de/hbo-max-watchparty", label: "HBO Max Watchparty", text: "SharePlay oder AniDachi, und wie ihr HBO Max in jedem Abo zusammen schaut." },
			{ href: "/de/crunchyroll-watchparty", label: "Crunchyroll Watchparty", text: "Anime zusammen schauen, jeder im eigenen Konto, auch mit dem kostenlosen Plan." },
			{ href: "/de/youtube-watchparty", label: "YouTube Watchparty", text: "YouTube zusammen schauen und wann Watch2Gether, Teleparty oder Discord besser passt." },
			{ href: "/de/discord-watchparty", label: "Discord Watch Together", text: "Discord zum Reden nutzen und das Video mit AniDachi synchronisieren." },
		],
	},
	{
		heading: "Weitere Anleitungen",
		items: [
			{ href: "/de/netflix-auf-discord-streamen", label: "Netflix auf Discord streamen", text: "warum das Bild schwarz bleibt und welche Einstellungen ihr probieren könnt." },
			{ href: "/de/watch2gether-alternative", label: "Watch2Gether Alternative", text: "was ihr nehmt, wenn Watch2Gether Crunchyroll oder Netflix nicht öffnet." },
			{ href: "/de/watchparty-app", label: "Filme zusammen schauen online", text: "auf welchen Diensten AniDachi läuft und wo ihr jeden Film oder jede Serie öffnet." },
		],
	},
	{
		heading: "Tools: Was schauen wir heute?",
		items: [
			{ href: "/de/tools/crunchyroll-kalender", label: "Crunchyroll Kalender", text: "die neuen Folgen der Woche, mit Uhrzeit in deiner Zeitzone." },
			{ href: "/de/tools/zufallsanime", label: "Anime-Zufallsgenerator", text: "ein Anime per Zufall, nach Genre und Länge." },
			{ href: "/de/tools/zufallsfilm", label: "Film-Zufallsgenerator", text: "ein Film per Zufall für euren Filmabend." },
			{ href: "/de/tools/netflix-zufallsfilm", label: "Netflix Roulette", text: "ein Netflix-Original-Film per Zufall." },
			{ href: "/de/tools/disney-zufallsfilm", label: "Disney-Zufallsgenerator", text: "ein Disney-Film per Zufall." },
		],
	},
	{
		heading: "Bevor ihr loslegt",
		items: [
			{ href: "/de/erweiterung", label: "Chrome-Erweiterung", text: "AniDachi installieren und die Steuerung im Player finden." },
			{ href: "/de/preise", label: "Preise", text: "was der Free-Plan enthält und wann sich Plus oder Pro lohnt." },
		],
	},
];

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="26. Dezember 2026" locale="de">
			<h2>Eure erste Watchparty</h2>
			<p>Installiert die <Link href="/de/erweiterung">Erweiterung für Chrome</Link> auf euren Computern. Jeder meldet sich bei AniDachi und beim gewünschten Streamingdienst an. Öffne das Video und wähle „Raum erstellen“. Den Einladungslink und den Code findest du im Player oder in der Erweiterung im Tab „Raum“.</p>
			<p>Wer einen Link hat, öffnet ihn am Computer. Wer einen Code hat, kann <Link href="/room-code">hier beitreten</Link>. Gib alle sechs Ziffern ein, auch Nullen am Anfang. Teile Einladungen nur mit deiner Gruppe.</p>
			<GuideDirectory groups={GROUPS.slice(0, 2)} />
			<h2>Bild, Ton und Wiedergabe</h2>
			<p>Siehst du das Video allein, während im Discord-Anruf alles schwarz bleibt? Lies die <Link href="/de/netflix-auf-discord-streamen">Anleitung zu Netflix und Discord</Link>. Wenn ihr schon im Sprachkanal seid, könnt ihr <Link href="/de/discord-watchparty">Discord und AniDachi zusammen verwenden</Link>.</p>
			<p>Bei doppeltem Ton wähle nur einen Sprachchat und nutze Kopfhörer. Falls Kamera oder Mikrofon fehlen, prüfe die Berechtigungen im Browser und im Betriebssystem. Unter <Link href="/de/erweiterung#using">Steuerung im Player</Link> siehst du, wo du Geräte und Einstellungen findest.</p>
			<p>Wenn eine Folge bei jemandem fehlt, vergleicht Staffel, Folge, Fassung und den Zugang des jeweiligen Kontos. Öffnet das Video zuerst einzeln. Klappt das, folgt der Einladung noch einmal. Wenn das Problem bleibt, <Link href="/contact">schreib uns</Link>. Schicke keine Anmeldecodes oder privaten Raumlinks.</p>
			<GuideDirectory groups={GROUPS.slice(2)} />
		</MarketingArticle>
	);
}
