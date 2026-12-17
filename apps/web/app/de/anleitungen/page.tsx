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

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="17. Dezember 2026" locale="de">
			<h2>Eure erste Watchparty</h2>
			<p>Installiert die <Link href="/de/erweiterung">Erweiterung für Chrome</Link> auf euren Computern. Jeder meldet sich bei AniDachi und beim gewünschten Streamingdienst an. Öffne das Video und wähle „Raum erstellen“. Den Einladungslink und den Code findest du im Player oder in der Erweiterung im Tab „Raum“.</p>
			<p>Wer einen Link hat, öffnet ihn am Computer. Wer einen Code hat, kann <Link href="/room-code">hier beitreten</Link>. Gib alle sechs Ziffern ein, auch Nullen am Anfang. Teile Einladungen nur mit deiner Gruppe.</p>
			<h2>Anleitungen nach Plattform</h2>
			<ul><li><Link href="/de/netflix-watchparty">Netflix gemeinsam schauen</Link></li><li><Link href="/de/prime-video-watchparty">Prime Video mit Freunden</Link></li><li><Link href="/de/disney-plus-watchparty">Disney+ synchron starten</Link> und <Link href="/de/hulu-watchparty">Hulu über Disney+ nutzen</Link></li><li><Link href="/de/hbo-max-watchparty">HBO Max zusammen schauen</Link></li><li><Link href="/de/crunchyroll-watchparty">Anime bei Crunchyroll</Link></li><li><Link href="/de/youtube-watchparty">YouTube-Videos synchronisieren</Link></li></ul>
			<h2>Bild, Ton und Wiedergabe</h2>
			<p>Siehst du das Video allein, während im Discord-Anruf alles schwarz bleibt? Lies die <Link href="/de/netflix-auf-discord-streamen">Anleitung zu Netflix und Discord</Link>. Wenn ihr schon im Sprachkanal seid, könnt ihr <Link href="/de/discord-watchparty">Discord und AniDachi zusammen verwenden</Link>.</p>
			<p>Bei doppeltem Ton wähle nur einen Sprachchat und nutze Kopfhörer. Falls Kamera oder Mikrofon fehlen, prüfe die Berechtigungen im Browser und im Betriebssystem. Unter <Link href="/de/erweiterung#using">Steuerung im Player</Link> siehst du, wo du Geräte und Einstellungen findest.</p>
			<p>Wenn eine Folge bei jemandem fehlt, vergleicht Staffel, Folge, Fassung und den Zugang des jeweiligen Kontos. Öffnet das Video zuerst einzeln. Klappt das, folgt der Einladung noch einmal. Wenn das Problem bleibt, <Link href="/contact">schreib uns</Link>. Schicke keine Anmeldecodes oder privaten Raumlinks.</p>
			<h2>Was schauen wir heute?</h2>
			<p>Hier findest du eine <Link href="/de/watch2gether-alternative">Alternative zu Watch2Gether für Anime</Link>, den <Link href="/de/tools/crunchyroll-kalender">Crunchyroll-Kalender</Link> und unsere <Link href="/de/tools">Zufallsgeneratoren</Link>. Wenn ihr euch schon auf einen Dienst geeinigt habt, könnt ihr direkt einen <Link href="/de/tools/disney-zufallsfilm">Disney-Film</Link> oder einen <Link href="/de/tools/netflix-zufallsfilm">Netflix-Film</Link> auslosen.</p>
		</MarketingArticle>
	);
}
