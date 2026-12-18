import { localizedPath } from "@/lib/hreflang";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/ueber-uns";
const title = "Über AniDachi";
const description = "Wer hinter AniDachi steht, welche Streamingdienste unterstützt werden und wie du uns erreichst.";
export const metadata = {
	title: { absolute: "Über AniDachi" },
	description,
	alternates: languageAlternates({ en: "/about", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="1. Oktober 2026" locale="de">
			<p>AniDachi (アニ友) ist eine Chrome-Erweiterung mit zugehöriger Website für gemeinsame Filmabende. Lies in unseren <Link href={localizedPath("/guides", "de")}>Anleitungen</Link>, wie du einen Raum erstellst und synchron mit deinen Freunden schaust. Ihr könnt in Echtzeit chatten, Reaktionen senden und per Sprache und Video miteinander reden.</p>
			<p>Jeder nutzt seinen eigenen Zugang beim Streamingdienst. Mit Free, Plus und Pro kannst du Räume erstellen. Freunde können mit Free einem aktiven Raum beitreten. Für die Aufzeichnung deines persönlichen Verlaufs brauchst du einen eigenen Plus- oder Pro-Zugang und musst zustimmen. Die Aufzeichnung für YouTube schaltest du separat ein. Zeitversetztes Aufholen und gemeinsamer Gruppenfortschritt sind geplant.</p>
			<h2>Wer betreibt AniDachi?</h2>
			<p>Das AniDachi-Team betreibt das Produkt und veröffentlicht die Hilfeseiten. Als Autor nennen wir das Team und verlinken auf diese Seite. Wir verwenden keine erfundenen Autorenprofile. Wie wir recherchieren und Beiträge korrigieren, steht in unseren <Link href="/de/redaktionsrichtlinien">Redaktionsrichtlinien</Link>.</p>
			<h2>Unabhängigkeit</h2>
			<p>AniDachi ist unabhängig von Crunchyroll, Sony, YouTube, Google, Netflix und den anderen Streamingdiensten. Fremde Markennamen dienen der Beschreibung der Kompatibilität.</p>
			<h2>Wo funktioniert AniDachi?</h2>
			<p>In Chrome auf dem Computer könnt ihr über den Crunchyroll-Katalog, Netflix-Filme und Serienfolgen sowie normale YouTube-Videos auf <code>youtube.com/watch</code> zusammen schauen. YouTube Shorts, eingebettete Player, Feeds und mobile Apps sind ausgenommen. Außerdem unterstützen wir Prime Video, HBO Max, Disney+ und Hulu über Disney+. Alle brauchen Zugriff auf denselben Titel beim selben Dienst. <Link href={localizedPath("/watch-party-app", "de")}>Alle Plattformen im Überblick</Link></p>
			<h2>Kontakt und Community</h2>
			<p>Für Fragen erreichst du uns über das <Link href="/contact">Kontaktformular</Link> oder per E-Mail an <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
			<ul>{PUBLIC_SOCIAL_LINKS.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>
			<h2>Rechtliches</h2>
			<p><Link href="/de/datenschutz">Datenschutz</Link> · <Link href="/de/nutzungsbedingungen">Nutzungsbedingungen</Link> · <Link href="/de/sicherheit">Sicherheit und Berechtigungen der Erweiterung</Link></p>
		</MarketingArticle>
	);
}
