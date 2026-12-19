import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { languageAlternates } from "@/lib/hreflang";
import { DE_PRICING_FREE20_SUMMARY } from "@/lib/locale/de-copy";

const path = "/de/nutzungsbedingungen";
const title = "Nutzungsbedingungen";
const description = "Bedingungen für die Nutzung von AniDachi, der Chrome-Erweiterung, der gemeinsamen Räume und der Abonnements.";
export const metadata = {
	title: title,
	description,
	alternates: languageAlternates({ en: "/terms", de: path }, "de"),
	openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
	return (
		<MarketingArticle path={path} title={title} updated="6. November 2026" locale="de">
			<p><strong>Diese Seite ist eine Übersetzung, die dir das Lesen erleichtern soll. Rechtlich maßgeblich sind die <Link href="/terms" lang="en">englischen Nutzungsbedingungen</Link>. Weichen beide Fassungen voneinander ab, gilt die englische.</strong></p>
			<h2>1. Zustimmung zu den Bedingungen</h2>
			<p>Indem du auf AniDachi (den „Dienst“) zugreifst oder den Dienst nutzt, einschließlich unserer Website <Link href="/de">anidachi.app</Link> und der Chrome-Erweiterung von AniDachi, erklärst du dich mit diesen Nutzungsbedingungen einverstanden. Wenn du nicht einverstanden bist, nutze den Dienst bitte nicht.</p>
			<h2>2. Beschreibung des Dienstes</h2>
			<p>AniDachi bietet über eine Chrome-Erweiterung und eine Website Räume zum synchronen Schauen auf <Link href={localizedPath("/watch-party-app", "de")}>unterstützten Streamingdiensten</Link> sowie Chat, Reaktionen und weitere soziale Funktionen. {DE_PRICING_FREE20_SUMMARY}</p>
			<p>Deine Minuten zählen, solange du mit mindestens einem Gast in deinem Raum bist, auch wenn das Video pausiert. Wenn du allein wartest, verbrauchst du keine Zeit. Das Kontingent gilt gemeinsam für alle deine Räume und Geräte. Es wird täglich um 00:00 UTC zurückgesetzt. Ungenutzte Minuten verfallen. Der Beitritt zum Raum einer anderen Person verbraucht keine deiner Minuten. Freunde treten kostenlos bei.</p>
			<p>Zum Speichern und Bearbeiten deines persönlichen Wiedergabefortschritts brauchst du einen eigenen Plus- oder Pro-Zugang. Das Speichern setzt auch deine Erlaubnis in der Erweiterung voraus, für YouTube gibt es eine eigene Einstellung. Mit Free kannst du deinen gespeicherten Verlauf weiterhin ansehen, die Wiedergabe fortsetzen und Einträge löschen. Geplante Funktionen können als demnächst verfügbar angekündigt werden. Bis zur Veröffentlichung sind sie nicht garantiert.</p>
			<p>Installiere die Erweiterung über den offiziellen Eintrag im Chrome Web Store, den du auf unserer <Link href="/de/erweiterung">Installationsseite</Link> findest. Lade sie nur von AniDachi oder über diesen Eintrag herunter.</p>
			<h2>3. Verfügbarkeit der Plattform</h2>
			<p>AniDachi ist ein Produkt im laufenden Betrieb. Funktionen können sich ohne Vorankündigung ändern oder vorübergehend ausfallen. Mit der Nutzung erkennst du dies an und akzeptierst, dass die Plattform in ihrem jeweiligen Zustand bereitgestellt wird.</p>
			<h2>4. Konten</h2>
			<p>Du bist dafür verantwortlich, deine Zugangsdaten vertraulich zu behandeln. Für die Nutzung von AniDachi musst du mindestens 13 Jahre alt sein. Du verpflichtest dich, dein Konto nicht zu teilen und anderen keinen Zugriff auf den Dienst über dein Konto zu ermöglichen.</p>
			<h2>5. Abonnements und Zahlungen</h2>
			<p>Plus- und Pro-Abos werden je nach deiner Wahl monatlich oder jährlich über Stripe abgerechnet und verlängern sich automatisch, sofern du die Verlängerung nicht kündigst. Free-Konten sind kostenlos. Preise und Tarifgrenzen findest du auf der <Link href="/de/preise">Preisseite</Link>.</p>
			<p>Für einen bereits bestätigten Zugang gelten das vereinbarte Enddatum und die vereinbarten Zahlungsbedingungen. Ein Zugang ohne Verlängerung endet ohne automatische Abbuchung. Eine gespeicherte Karte allein aktiviert keine Verlängerung.</p>
			<p>Bevor du die Verlängerung aktivierst, prüfst du Tarif, Abrechnungszeitraum, Preis und Datum der ersten Zahlung. Mit deiner Bestätigung ermächtigst du Stripe, dich an diesem Datum zu belasten und das Abo anschließend zu verlängern, sofern du die Verlängerung nicht kündigst. Ein Tarifwechsel oder ein Wechsel des Abrechnungszeitraums verlängert keinen bestehenden Aktionszeitraum.</p>
			<p>Du kannst die Verlängerung unter <Link href="/account/billing">Konto → Abonnement</Link> kündigen. Dein Zugang bleibt bis zum im Konto angezeigten Enddatum bestehen. Für Erstattungsanfragen schreibe an <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
			<h2>6. Zulässige Nutzung</h2>
			<p>Du verpflichtest dich, Folgendes zu unterlassen.</p>
			<ul className="list-disc space-y-2 pl-6"><li>Urheberrechtlich geschützte Inhalte ohne entsprechende Berechtigung über den Dienst verbreiten.</li><li>Andere Nutzer im Raumchat belästigen, beleidigen oder bedrohen.</li><li>Versuchen, den Dienst zurückzuentwickeln, zu hacken oder zu stören.</li><li>Bots oder automatisierte Werkzeuge zur Interaktion mit dem Dienst verwenden.</li><li>Gegen geltende Gesetze oder Vorschriften verstoßen.</li></ul>
			<h2>7. Geistiges Eigentum</h2>
			<p>Der Name AniDachi, das Logo, die Website und die Erweiterung gehören uns. Du behältst die Rechte an deinen eigenen Inhalten wie Chatnachrichten. Durch die Veröffentlichung räumst du uns eine Lizenz ein, diese Inhalte innerhalb des Dienstes anzuzeigen. AniDachi ist mit Crunchyroll, Sony, YouTube, Google, Netflix oder anderen Streamingplattformen nicht verbunden.</p>
			<h2>8. Gewährleistungsausschluss</h2>
			<p>Der Dienst wird im jeweiligen Zustand und nach Verfügbarkeit bereitgestellt. Es bestehen keine ausdrücklichen oder stillschweigenden Gewährleistungen, insbesondere hinsichtlich der Marktgängigkeit, der Eignung für einen bestimmten Zweck oder der Nichtverletzung von Rechten Dritter.</p>
			<h2>9. Haftungsbeschränkung</h2>
			<p>Soweit gesetzlich zulässig, haftet AniDachi nicht für mittelbare Schäden, beiläufig entstandene Schäden, besondere Schäden oder Folgeschäden aus der Nutzung des Dienstes. Unsere Gesamthaftung übersteigt nicht den Betrag, den du in den zwölf Monaten vor Geltendmachung des Anspruchs an uns gezahlt hast.</p>
			<h2>10. Beendigung</h2>
			<p>Bei einem Verstoß gegen diese Bedingungen können wir deinen Zugang jederzeit aussetzen oder beenden. Du kannst dein Konto jederzeit durch Kontaktaufnahme mit uns kündigen. Mit der Beendigung erlischt dein Recht zur Nutzung des Dienstes sofort.</p>
			<h2>11. Änderungen dieser Bedingungen</h2>
			<p>Wir können diese Bedingungen gelegentlich aktualisieren. Über wesentliche Änderungen informieren wir registrierte Nutzer per E-Mail. Mit der weiteren Nutzung nach einer Änderung stimmst du ihr zu.</p>
			<h2>12. Kontakt</h2>
			<p>Fragen zu diesen Nutzungsbedingungen kannst du an <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a> richten.</p>
			<p><Link href="/de/datenschutz">Datenschutz</Link> · <Link href="/de/sicherheit">Sicherheit</Link> · <Link href="/terms" lang="en">English</Link></p>
		</MarketingArticle>
	);
}
