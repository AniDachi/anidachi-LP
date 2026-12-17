import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";
import { DE_PRICING_FREE20_SUMMARY } from "@/lib/locale/de-copy";

const path = "/de/watchparty-app";
const title = "Watchparty-App für Filme, Serien und Anime";
const description = "Schaut gemeinsam in Chrome. Hier siehst du, welche Dienste AniDachi unterstützt, wie du einen Raum erstellst und was deine Freunde brauchen.";
export const metadata = {
	title: title,
	description,
	alternates: languageAlternates({ en: "/watch-party-app", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="17. Dezember 2026" locale="de">
			<p>In einer Watchparty schaut jeder auf seinem eigenen Bildschirm. AniDachi gleicht die Wiedergabe ab. Wenn du pausierst, warten die anderen mit dir. Für Gespräche könnt ihr Chat, Mikrofon, Kamera oder Reaktionen nutzen.</p>
			<h2>Was brauche ich dafür?</h2>
			<p>Ihr braucht jeweils Chrome auf einem Computer, die <Link href="/de/erweiterung">AniDachi-Erweiterung</Link> und Zugang zum selben Titel beim selben Dienst. Das Video kommt direkt vom Anbieter. Niemand muss seinen Bildschirm übertragen. In unseren <Link href="/de/anleitungen">Anleitungen</Link> findest du Hilfe beim Einrichten. Einladungen kannst du auch am Handy lesen. Zum Mitsehen öffnest du den Link am Computer.</p>
			<h2>Welche Dienste funktionieren?</h2>
			<ul><li><Link href="/de/netflix-watchparty">Netflix</Link> für Filme und Serienfolgen.</li><li><Link href="/de/youtube-watchparty">YouTube</Link> für normale Videoseiten. Öffne das Video direkt auf YouTube. Shorts und eingebettete Player werden nicht unterstützt.</li><li><Link href="/de/crunchyroll-watchparty">Crunchyroll</Link> für Anime. Einigt euch auf dieselbe Folge und Fassung.</li><li><Link href="/de/prime-video-watchparty">Prime Video</Link> für Filme und Serien. Prüft bei Leihfilmen und Channels den Zugang für alle.</li><li><Link href="/de/disney-plus-watchparty">Disney+</Link> und <Link href="/de/hulu-watchparty">Hulu über Disney+</Link>, sofern der Titel für euch verfügbar ist.</li><li><Link href="/de/hbo-max-watchparty">HBO Max</Link> mit eigenem Zugang.</li></ul>
			<h2>So kommt ihr in denselben Raum</h2>
			<p>Öffne das Video, klicke im Player auf AniDachi und wähle „Raum erstellen“. Schicke deinen Freunden den Einladungslink oder den sechsstelligen Code. Mit einem Code können sie <Link href="/room-code">direkt beitreten</Link>. Startet die Wiedergabe, sobald alle bereit sind.</p>
			<h2>Was kostet ein Filmabend?</h2>
			<p>{DE_PRICING_FREE20_SUMMARY} Deine Freunde können kostenlos beitreten. Das Abo für einen Streamingdienst ist separat. Hier findest du die <Link href="/de/preise">Tarife und Gruppengrößen</Link>.</p>
			<h2>Wenn ihr noch keinen Film habt</h2>
			<p>Mit dem <Link href="/de/tools/zufallsfilm">Zufallsgenerator für Filme</Link> könnt ihr einen Vorschlag teilen und gemeinsam entscheiden. Lieber eine Serie? Probiert den <Link href="/de/tools/zufallsanime">Anime-Generator</Link>.</p>
		</MarketingArticle>
	);
}
