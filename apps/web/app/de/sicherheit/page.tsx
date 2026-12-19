import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/sicherheit";
const title = "Sicherheit und Berechtigungen";
const description = "Welche Berechtigungen AniDachi für Chrome braucht, wie Räume und Anrufe funktionieren und wie du Sicherheitsprobleme melden kannst.";
export const metadata = {
	title: title,
	description,
	alternates: languageAlternates({ en: "/security", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="17. Oktober 2026" locale="de">
			<h2>Überblick</h2>
			<p>AniDachi trennt die Anmeldung bei Streamingdiensten von deinem AniDachi-Konto. Du bleibst mit deinem eigenen Streamingkonto in Chrome angemeldet. Wir fragen dich nicht nach Passwörtern für diese Plattformen.</p>
			<h2>Konten und Zahlungen</h2>
			<p>Für dein AniDachi-Konto nutzt du unser Anmeldesystem mit den auf der Website angebotenen Optionen per E-Mail oder OAuth. Zahlungen für Abos verarbeitet Stripe. Wir speichern keine vollständigen Kartennummern. Einzelheiten findest du in der <Link href="/de/datenschutz">Datenschutzerklärung</Link>.</p>
			<h2>Chrome-Erweiterung</h2>
			<p>Über die <Link href="/de/erweiterung">Installationsseite</Link> kommst du zum offiziellen Eintrag im Chrome Web Store. Bevorzuge diesen Eintrag gegenüber Downloads von Drittanbietern.</p>
			<p>Die Erweiterung blendet auf unterstützten Seiten die Raumsteuerung ein und erkennt den Wiedergabestatus, damit ihr synchron schauen könnt. Store-Versionen nutzen seitenspezifische Berechtigungen für die <Link href={localizedPath("/watch-party-app", "de")}>unterstützten Streamingdienste</Link>, die AniDachi-Website und unsere Worker-Hosts.</p>
			<p>Zur Synchronisierung liest die Erweiterung Angaben zu Titel, Folge und Wiedergabe. Wenn du das Speichern des persönlichen Verlaufs einschaltest und einen eigenen Plus- oder Pro-Zugang hast, sendet sie unterstützte Fortschrittsdaten auch beim alleinigen Schauen und in Räumen an dein AniDachi-Konto. Für YouTube gibt es einen eigenen Schalter in den Einstellungen. Die Erweiterung darf niemals Service-Role-Schlüssel, OAuth-Client-Geheimnisse, Stripe-Geheimnisse oder TURN-Geheimnisse erhalten.</p>
			<h2>Räume in Echtzeit</h2>
			<p>Den aktuellen Raumstatus und die Signalisierung verwaltet unser API-Worker mit Durable Objects. Für Medien zwischen Freunden verwenden wir, soweit verfügbar, WebRTC. Zur Verbindung können wir ICE- und TURN-Zugang bereitstellen. Raumtoken sind kurz gültig und nur für den Raum bestimmt, dem du beitrittst.</p>
			<h2>Eine Sicherheitslücke melden</h2>
			<p>Schreibe an <a href="mailto:anidachi.app@gmail.com?subject=Security%20report">anidachi.app@gmail.com</a> und verwende „Security“ im Betreff. Beschreibe, wie sich das Problem reproduzieren lässt, welche URL oder Erweiterungsversion betroffen ist und welche Auswirkungen es hat. Bitte gib uns vor einer Veröffentlichung angemessen Zeit für eine Antwort.</p>
			<p>Für allgemeine Produktfragen nutze bitte das <Link href="/contact">Kontaktformular</Link>.</p>
			<p><Link href="/de/datenschutz">Datenschutz</Link> · <Link href="/de/nutzungsbedingungen">Nutzungsbedingungen</Link> · <Link href="/security" lang="en">English</Link></p>
		</MarketingArticle>
	);
}
