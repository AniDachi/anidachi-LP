import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/tools";
const title = "Tools für euren Filmabend";
const description = "Findet gemeinsam einen Film, wählt einen Anime oder schaut nach, wann die nächste Folge erscheint.";
export const metadata = {
	title: title,
	description,
	alternates: languageAlternates({ en: "/tools", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="26. Dezember 2026" locale="de">
			<h2>Einen Film auswählen</h2>
			<p>Ihr habt wenig Zeit oder könnt euch nicht einigen? Filtert erst nach der Länge und würfelt dann. Ein Veto nimmt einen Titel aus der laufenden Runde. Teilt den Vorschlag, damit eure Freunde mitentscheiden können.</p>
			<ul><li><Link href="/de/tools/zufallsfilm">Film-Zufallsgenerator</Link> nach Genre, Länge und US-Altersfreigabe.</li><li><Link href="/de/tools/netflix-zufallsfilm">Netflix Roulette</Link> mit Netflix-Originalen, für einen Abend mit begrenzter Zeit.</li><li><Link href="/de/tools/disney-zufallsfilm">Disney-Zufallsgenerator</Link> nach Reihe und Jahrzehnt.</li></ul>
			<h2>Anime entdecken und planen</h2>
			<p>Mit dem <Link href="/de/tools/zufallsanime">Anime-Zufallsgenerator</Link> kannst du die Zahl der Folgen eingrenzen. Im <Link href="/de/tools/crunchyroll-kalender">Crunchyroll Kalender</Link> findest du die nächsten Termine.</p>
			<h2>Vom Vorschlag zum gemeinsamen Abend</h2>
			<p>Der Vorschlagslink zeigt allen denselben Titel. Sobald ihr euch entschieden habt, prüft die Verfügbarkeit in euren Konten und <Link href="/de/anleitungen">erstellt einen gemeinsamen Raum</Link>.</p>
		</MarketingArticle>
	);
}
