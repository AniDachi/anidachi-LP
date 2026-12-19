import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/redaktionsrichtlinien";
const title = "Redaktionsrichtlinien";
const description = "Wie das AniDachi-Team Quellen auswählt, Inhalte überprüft, Seiten aktuell hält und Fehler korrigiert.";
export const metadata = {
	title: title,
	description,
	alternates: languageAlternates({ en: "/editorial-policy", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="15. September 2026" locale="de">
			<p>Diese Richtlinien gelten für die öffentlichen Produkt- und Hilfeseiten auf <Link href="/de">anidachi.app</Link>, darunter Anleitungen, Vergleiche, Glossareinträge und Produkterklärungen. Unsere Inhalte sollen Menschen verlässliche Antworten geben. Wir veröffentlichen keine Seiten allein zur Beeinflussung der Suchergebnisse.</p>
			<h2>Wer schreibt die Beiträge?</h2>
			<p>Beiträge stammen vom <Link href="/de/ueber-uns">AniDachi-Team</Link>. Wir verlinken unsere Teamseite und verwenden keine erfundenen Expertenprofile.</p>
			<h2>Wie wählen wir Quellen aus?</h2>
			<ol><li>Für AniDachi prüfen wir zuerst das tatsächliche Verhalten in Chrome auf dem Computer.</li><li>Für Aussagen zu anderen Anbietern nutzen wir Primärquellen wie offizielle Hilfeseiten, Store-Einträge und Preislisten und nennen das Prüfdatum.</li><li>Bewertungen, Episodenzahlen und Poster aus dem Anime-Katalog beziehen wir, wo angegeben, über die Jikan-API von MyAnimeList.</li></ol>
			<p>Angaben zu Funktionen, Preisen, Verfügbarkeit und Geschichte anderer Produkte benötigen eine Primärquelle und ein Prüfdatum. Aussagen wie „das einzige“, „das beste“ oder „ohne Spoiler“ müssen belegt oder entsprechend eingeschränkt werden.</p>
			<h2>Aktualisierungen und Korrekturen</h2>
			<p>Bei inhaltlichen Änderungen, relevanten Linkänderungen oder neuen Produktinformationen aktualisieren wir das sichtbare Datum und <code>dateModified</code>. Rein optische Änderungen rechtfertigen kein neues Datum.</p>
			<p>Schicke Fehler mit der Seitenadresse und dem Korrekturvorschlag an <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>. Wir korrigieren sachliche Fehler auf der Seite und kennzeichnen wesentliche Berichtigungen, wenn sie eine Empfehlung verändern.</p>
			<h2>Einsatz von KI</h2>
			<p>Für Gliederungen und Textentwürfe können wir KI-Werkzeuge verwenden. Vor der Veröffentlichung prüfen wir die Inhalte anhand des aktuellen Produkts, der Preise und der Grenzen der jeweiligen Plattform.</p>
			<h2>Kommerzielle Interessen</h2>
			<p>AniDachi bietet Free sowie die kostenpflichtigen Tarife Plus und Pro an. Produktseiten können zur <Link href="/de/erweiterung">Installation</Link> und zu den <Link href="/de/preise">Preisen</Link> führen. Wir lehnen bezahlte Platzierungen ab, die Wettbewerber oder die Kompatibilität falsch darstellen. Geplante Funktionen wie zeitversetztes Aufholen kennzeichnen wir als geplant.</p>
			<p><Link href="/de/ueber-uns">Über uns</Link> · <Link href="/contact">Kontakt</Link> · <Link href="/de/sicherheit">Sicherheit</Link> · <Link href="/de/datenschutz">Datenschutz</Link></p>
		</MarketingArticle>
	);
}
