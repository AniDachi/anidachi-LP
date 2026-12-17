import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/discord-watchparty";
const title = "Watchparty auf Discord starten";
const description = "So schaut ihr gemeinsam YouTube auf Discord oder synchronisiert Filme und Serien in Chrome, während ihr im Sprachkanal bleibt.";
export const metadata = {
	title: title,
	description,
	alternates: languageAlternates({ en: "/discord-watch-party", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="17. Dezember 2026" locale="de">
			<p>Ihr seid schon im Sprachkanal und wollt gemeinsam etwas schauen? Für einen YouTube-Abend könnt ihr die Aktivität „Watch Together“ ausprobieren. Für einen Film bei einem Streamingdienst könnt ihr im Anruf bleiben und das Video direkt beim Anbieter synchronisieren.</p>
			<h2>YouTube mit Watch Together</h2>
			<p>Tritt dem Sprachkanal bei, öffne die Aktivitäten und wähle „Watch Together“, falls die Aktivität verfügbar ist. Suche ein Video oder füge einen YouTube-Link ein. Deine Freunde treten derselben Aktivität bei. Ihr könnt Titel zur Warteschlange hinzufügen und zusammen abspielen.</p>
			<p>Manche Videos laufen nur auf YouTube selbst. Öffnet dann die normale Videoseite in Chrome und startet eine <Link href="/de/youtube-watchparty">YouTube-Watchparty</Link>.</p>
			<h2>Filme schauen und im Discord-Anruf bleiben</h2>
			<p>Installiert alle <Link href="/de/erweiterung">AniDachi in Chrome</Link> auf dem Computer. Öffne den Film und wähle im AniDachi-Menü „Raum erstellen“. Kopiere die Einladung und poste sie in einem privaten Discord-Chat. Deine Freunde öffnen den Link am Computer oder geben den <Link href="/room-code">Raumcode</Link> ein.</p>
			<p>Jeder braucht Zugriff auf denselben Titel beim selben Dienst. Nutzt für eure Unterhaltung entweder Discord oder den Raum. Wenn ihr ein Echo hört, schaltet das Mikrofon in einer der beiden Apps aus.</p>
			<h2>Warum sehen die anderen nur einen schwarzen Bildschirm?</h2>
			<p>Geschützte Videos können in einer Bildschirmübertragung schwarz bleiben, obwohl du den Film selbst siehst. Beim synchronen Schauen spielt jeder die eigene Kopie direkt beim Anbieter ab. Unser <Link href="/de/netflix-auf-discord-streamen">Leitfaden zu Netflix und Discord</Link> erklärt den Ablauf im Detail.</p>
			<h2>Was ist mit der Bildschirmfreigabe?</h2>
			<p>Für ein eigenes Video oder eine Präsentation kannst du das entsprechende Fenster im Anruf freigeben. Prüfe vorab, welches Fenster und welchen Ton andere sehen und hören dürfen. Für Streamingdienste findest du hier die <Link href="/de/watchparty-app">Liste der unterstützten Player</Link>.</p>
		</MarketingArticle>
	);
}
