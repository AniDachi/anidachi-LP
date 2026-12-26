import type { Metadata } from "next";
import Link from "next/link";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideOptions } from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { homePlatformList } from "@/lib/home-platforms";
import { languageAlternates } from "@/lib/hreflang";
import { DE_FREE_ROOM, DE_OG_LOCALE, DE_PLUS_ROOM, DE_PRICING_FREE20_SUMMARY, DE_PRO_ROOM } from "@/lib/locale/de-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

const PAGE_PATH = "/de/watch2gether-alternative";
const PAGE_TITLE = "Watch2Gether Alternative für Netflix";
const PAGE_DESCRIPTION =
  "Watch2Gether Alternative gesucht? Für Netflix braucht Watch2Gether eine Erweiterung. AniDachi, Teleparty, Kosmi, SyncUp und Rave im Vergleich.";
const h2Class = "text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24";

// Above the metadata so the title guard reads the page title, not these card titles.
const ALTERNATIVES = [
  {
    title: "AniDachi: Netflix und Crunchyroll mit Anruf im Player",
    highlight: true,
    body: `AniDachi synchronisiert den eigenen Player jeder Person auf ${homePlatformList("de")}, in Chrome auf dem Computer. Freunde treten kostenlos bei, mit Chat, Reaktionen sowie Sprach- und Videoanruf im Player. ${DE_PRICING_FREE20_SUMMARY}`,
  },
  {
    title: "Kosmi: kostenlose Räume mit Videochat",
    body: "Ein Raum, der sich über einen Link öffnet. Laut Kosmi ist er kostenlos und ohne Kreditkarte, Sprache, Video und Chat sind eingebaut. Filmabende mit Netflix, YouTube oder anderen Diensten laufen über einen geteilten Browser. Es gibt eine Handy-App, Kosmi empfiehlt aber Computer oder Tablet. Premium ist optional.",
  },
  {
    title: "SyncUp: kostenlose Web-Räume plus Erweiterung",
    body: "Kostenlose Räume ohne Konto für YouTube, Twitch und andere Webvideos, am Computer und am Handy. Die Erweiterung für den Computer (Chrome, Firefox, Safari, Edge) bringt Netflix, Disney+, HBO Max, Prime Video, Hulu, Paramount+, Peacock, Apple TV+ und Crunchyroll dazu. Sprachchat ist eingebaut, kostenlos eine Stunde am Tag in Räumen mit bis zu 5 Personen. Plus kostet 3,99 $ im Monat oder 39,99 $ im Jahr, hebt das Limit auf und erlaubt bis zu 50 Personen. Videochat beschreibt SyncUp nicht.",
  },
  {
    title: "Teleparty: die meisten Streamingdienste",
    body: "Die Erweiterung hieß früher Netflix Party und läuft in Chrome, Edge, Safari und Opera. Auf Netflix, YouTube, Disney+, Hulu, HBO Max und Prime Video ist sie kostenlos, mit Textchat. Crunchyroll, Paramount+, ESPN+ sowie Sprach- und Videochat brauchen Premium: 6,59 $ im Monat oder 47,88 $ im Jahr laut Support-FAQ am 17. Dezember 2026. Die Handy-Apps können weniger Dienste als die Erweiterung.",
  },
  {
    title: "Rave: eine App für Android und Computer",
    body: "Laut FAQ unterstützt Rave YouTube, Netflix, Prime Video, Disney+, HBO Max, Crunchyroll und mehr, mit Sprach- und Textchat und ohne Grenze für die Gruppengröße. Die App ist kostenlos mit Werbung und läuft auf Android, Windows, Mac, Linux und Chromebook. Laut Hinweis auf rave.io hat Apple Rave aus dem App Store entfernt. Geliehene oder gekaufte Titel von YouTube und Amazon gehen nicht.",
  },
  {
    title: "Discord: der Anruf, nicht das Video",
    body: "Die Aktivität Watch Together von Discord spielt nur YouTube. Wer Netflix oder andere bezahlte Dienste per Go Live teilt, zeigt meist ein schwarzes Bild. Lasst den Anruf auf Discord und synchronisiert das Video mit einer App, die dafür gemacht ist.",
  },
];

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({ en: "/guides/watch2gether-alternatives-for-anime", de: PAGE_PATH }, "de"),
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
    locale: DE_OG_LOCALE,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/opengraph-image.png"],
  },
};

/**
 * Watch2Gether facts on this page, checked on these pages on 12 Nov 2026. The alternatives section
 * (ANI-120, 18 Dec 2026) follows the English partner /guides/watch2gether-alternatives-for-anime and
 * lib/watch-party-apps.ts: each company's own site, checked 23 Nov 2026; Teleparty price 17 Dec 2026.
 */
const SOURCES = [
  { href: "https://w2g.tv/de/", label: "Watch2Gether Startseite" },
  { href: "https://community.w2g.tv/t/how-to-use-w2gsync/8975", label: "Watch2Gether: How to use W2gSync" },
  {
    href: "https://community.w2g.tv/t/faq-what-are-the-limitations-of-watch2gether/148839",
    label: "Watch2Gether: FAQ zu Einschränkungen",
  },
  { href: "https://w2g.tv/en/upgrade/", label: "Watch2Gether: PLUS und PRO" },
];

/** Sources for the alternatives, checked 23 Nov 2026 unless the label gives another date. */
const ALTERNATIVE_SOURCES = [
  { href: "https://kosmi.io/", label: "Kosmi Startseite" },
  { href: "https://syncup.tv/faq", label: "SyncUp FAQ" },
  { href: "https://syncup.tv/extension", label: "SyncUp Erweiterung" },
  { href: "https://syncup.tv/plus", label: "SyncUp Plus" },
  { href: "https://www.teleparty.com/support", label: "Teleparty Support-FAQ (17. Dezember 2026)" },
  { href: "https://rave.io/faq", label: "Rave FAQ" },
  { href: "https://rave.io/", label: "Rave Startseite (Hinweis zum App Store)" },
  {
    href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ",
    label: "Discord Watch Together FAQ (22. November 2026)",
  },
];


const faq = [
  {
    question: "Was ist die beste Watch2Gether Alternative?",
    answer:
      "Für Netflix oder Crunchyroll mit Sprach- und Videoanruf im Player: AniDachi. Für kostenlose Räume mit Videochat auf jedem Gerät: Kosmi. Für kostenlose Web-Räume plus Erweiterung für Streamingdienste: SyncUp. Für die meisten Streamingdienste mit Textchat: Teleparty.",
  },
  {
    question: "Gibt es eine kostenlose Seite wie Watch2Gether?",
    answer:
      "Ja. Kosmi ist kostenlos und hat Sprach- und Videochat. SyncUp hat kostenlose Räume ohne Konto für YouTube und Webvideos. Bei AniDachi treten Freunde kostenlos bei, und ein Gastgeber mit Free hat 30 Minuten am Tag für bis zu 4 Personen.",
  },
  {
    question: "Kann man mit Watch2Gether Netflix schauen?",
    answer:
      "Nur über W2gSync. Laut Watch2Gether lassen sich Netflix, Amazon Prime und Disney+ nicht direkt einbetten. Mit W2gSync braucht jeder die Watch2Gether-Browsererweiterung und ein eigenes Login, und das Video öffnet sich bei jedem in einem eigenen Fenster. Watch2Gether schreibt selbst, dass manche Seiten damit nicht richtig funktionieren.",
  },
  {
    question: "Funktioniert Watch2Gether für YouTube?",
    answer:
      "Ja. Watch2Gether ist eines der beliebtesten kostenlosen Tools, um YouTube live zusammen zu schauen: Raum erstellen, Link einfügen, Raum teilen.",
  },
  {
    question: "Funktioniert Watch2Gether mit Crunchyroll?",
    answer:
      "Watch2Gether nennt Crunchyroll auf seinen Seiten nicht. Lizenzierte Folgen müssen bei jedem im eigenen Crunchyroll-Konto laufen. AniDachi unterstützt Crunchyroll direkt. Rave und die Erweiterung von SyncUp nennen Crunchyroll ebenfalls, bei Teleparty braucht ihr dafür Premium.",
  },
  {
    question: "Ist Watch2Gether kostenlos?",
    answer:
      "Ja, Räume lassen sich ohne Konto erstellen. Die Bezahlstufen PLUS und PRO entfernen vor allem Werbebanner und bringen Extras für Chat und Moderation.",
  },
  {
    question: "Ersetzen Watch2Gether oder AniDachi ein Netflix- oder Crunchyroll-Abo?",
    answer:
      "Nein. Jeder braucht eigenen Zugriff auf den Dienst. AniDachi legt Raum und Synchronisation über den Stream jeder Person, statt Videos neu zu übertragen.",
  },
  {
    question: "Ist AniDachi kostenlos?",
    answer: `Freunde treten kostenlos bei. ${DE_PRICING_FREE20_SUMMARY}`,
  },
];

const headings: TocHeading[] = [
  { id: "answer", label: "Kurz gesagt", level: 2 },
  { id: "tldr", label: "Auf einen Blick", level: 2 },
  { id: "netflix", label: "Watch2Gether und Netflix", level: 2 },
  { id: "feature-comparison", label: "Funktionsvergleich", level: 2 },
  { id: "picks", label: "Die Alternativen", level: 2 },
  { id: "by-platform", label: "Nach Dienst", level: 2 },
  { id: "when-watch2gether", label: "Wann Watch2Gether reicht", level: 2 },
  { id: "when-anidachi", label: "Wann AniDachi besser ist", level: 2 },
  { id: "related", label: "Mehr dazu", level: 2 },
  { id: "sources", label: "Quellen", level: 2 },
  { id: "faq", label: "Häufige Fragen", level: 2 },
];

export default function GermanWatch2GetherAlternativePage() {
  return (
    <SeoPageLayout
      locale="de"
      breadcrumbs={[
        { name: "Startseite", url: "/de" },
        { name: "Watch2Gether Alternative", url: PAGE_PATH },
      ]}
      title="Watch2Gether Alternative"
      description="Netflix, Crunchyroll und YouTube zusammen schauen: AniDachi und Watch2Gether im Vergleich."
      url={PAGE_PATH}
      datePublished="2026-11-12"
      dateModified="2026-12-26"
      faq={faq}
      headings={headings}
      articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
      ctaCopy="compare"
      aboveFoldCta
    >
      <h1 className="text-4xl font-bold text-foreground mb-6">
        Watch2Gether Alternative für Netflix und Crunchyroll
      </h1>

      <h2 id="answer" className="text-2xl font-bold text-foreground mt-8 mb-4 scroll-mt-24">
        Kurz gesagt
      </h2>
      <p className="text-xl text-foreground/80 leading-relaxed mb-6">
        <strong>
          Die Watch2Gether Alternative für Netflix: Mit AniDachi schaut ihr auf {homePlatformList("de")} zusammen. Chat, Reaktionen sowie Sprach- und
          Videoanruf findet ihr direkt im Player. Nutzt Watch2Gether für einen kostenlosen
          YouTube-Raum ohne Installation, wenn alle gleichzeitig schauen.
        </strong>
      </p>

      <h2 id="tldr" className="text-2xl font-bold text-foreground mt-10 mb-3 scroll-mt-24">
        Auf einen Blick
      </h2>
      <p className="text-foreground/80 mb-8">
        <strong>Watch2Gether:</strong> schnelle Räume im Browser, ideal für YouTube mit Freunden;
        Netflix nur über die Zusatzerweiterung W2gSync. <strong>AniDachi:</strong> Chrome-Erweiterung
        für synchrone Watchpartys direkt im Player. Dort könnt ihr chatten, Reaktionen senden und
        per Sprach- oder Videoanruf miteinander sprechen.
      </p>

      <h2 id="netflix" className={h2Class}>
        Watch2Gether und Netflix: wie es funktioniert
      </h2>
      <p className="text-foreground/80 mb-4">
        Watch2Gether wirbt auf seiner Startseite damit, dass auch Netflix, Amazon und Disney+
        unterstützt werden. In der Hilfe steht genauer, wie: Diese Dienste lassen sich nicht in den
        Watch2Gether-Player einbetten, deshalb läuft es über W2gSync. Laut Watch2Gether gilt dabei:
      </p>
      <ul className="list-disc pl-6 text-foreground/80 space-y-2 mb-8">
        <li>Jeder im Raum braucht die Watch2Gether-Browsererweiterung.</li>
        <li>Wenn die Seite ein Login verlangt, braucht jeder im Raum sein eigenes.</li>
        <li>Jeder klickt auf „Open“, und das Video öffnet sich in einem separaten Fenster mit einer Steuerleiste.</li>
        <li>Manche Seiten funktionieren mit W2gSync nicht richtig, schreibt Watch2Gether selbst.</li>
      </ul>
      <p className="text-foreground/80 mb-8">
        Bei AniDachi entfällt der Umweg: Die Erweiterung arbeitet direkt im Netflix-Player, den ihr
        ohnehin öffnet. Wie das aussieht, zeigt die{" "}
        <Link href="/de/netflix-watchparty" className="text-brand-orange hover:underline">
          Netflix Watchparty
        </Link>
        .
      </p>

      <h2 id="feature-comparison" className={h2Class}>
        Funktionsvergleich
      </h2>
      <ResponsiveCompareTable
locale="de"
        columns={[
          { id: "anidachi", label: "AniDachi", highlight: true },
          { id: "w2g", label: "Watch2Gether" },
        ]}
        rows={[
          { feature: "YouTube", values: { anidachi: "yes", w2g: "yes" } },
          { feature: "Netflix", values: { anidachi: "Direkt im Netflix-Player", w2g: "Über W2gSync, eigenes Fenster" } },
          { feature: "Crunchyroll", values: { anidachi: "yes", w2g: "Nicht angegeben" } },
          { feature: "Installation", values: { anidachi: "Chrome-Erweiterung", w2g: "Für YouTube keine, für Netflix Erweiterung" } },
          { feature: "Sprach- und Videoanruf", values: { anidachi: "yes", w2g: "Webcam und Ton, bis zu 10 gleichzeitig" } },
          {
            feature: "Personen pro Raum",
            values: { anidachi: `Bis zu ${DE_FREE_ROOM} (Free), ${DE_PLUS_ROOM} (Plus), ${DE_PRO_ROOM} (Pro)`, w2g: "Große Räume möglich" },
          },
          { feature: "Handy", values: { anidachi: "no", w2g: "Webseite ja, Erweiterung nein" } },
          { feature: "Zeitversetzt nachholen", values: { anidachi: "Bald verfügbar", w2g: "no" } },
          {
            feature: "Kostenlose Stufe",
            values: { anidachi: "30 Minuten am Tag, bis zu 4 Personen; Freunde treten kostenlos bei", w2g: "Ja (Räume); PLUS und PRO ohne Werbebanner" },
          },
        ]}
      />
      <p className="text-sm text-foreground/70 mb-8">
        Angaben zu Watch2Gether laut dessen Webseite und Hilfeseiten, geprüft am 12. November 2026.
      </p>

      <h2 id="picks" className={h2Class}>
        Die Alternativen, und für wen sie passen
      </h2>
      <p className="text-foreground/80 mb-4">
        Bei jedem Tool hier braucht jeder Zuschauer eigenen Zugang zum Streamingdienst. Die
        Unterschiede liegen darin, wo es läuft, welche Dienste es kann und was Anrufe kosten. Alle
        Angaben stammen von den Seiten der Anbieter selbst, geprüft am 23. November 2026.
      </p>
      <SeoGuideOptions options={ALTERNATIVES} />

      <h2 id="by-platform" className={h2Class}>
        Seiten wie Watch2Gether, nach Streamingdienst
      </h2>
      <h3 id="netflix-alternatives" className="text-xl font-semibold text-foreground mt-6 mb-3 scroll-mt-24">
        Netflix
      </h3>
      <p className="text-foreground/80 mb-4">
        Watch2Gether bringt Netflix über seine Erweiterung in den Raum, und jeder braucht ein eigenes
        Konto. Wenn ihr beim Schauen reden wollt, hat AniDachi Sprach- und Videoanruf im Player.
        Teleparty ist auf Netflix kostenlos, mit Textchat. Einrichtung:{" "}
        <Link href="/de/netflix-watchparty" className="text-brand-orange hover:underline">
          Netflix Watchparty
        </Link>
        .
      </p>
      <h3 id="anime" className="text-xl font-semibold text-foreground mt-6 mb-3 scroll-mt-24">
        Crunchyroll und Anime
      </h3>
      <p className="text-foreground/80 mb-4">
        Watch2Gether nennt Crunchyroll nicht. AniDachi synchronisiert den eigenen Crunchyroll-Player
        jeder Person, und Freunde treten kostenlos bei. Rave und die Erweiterung von SyncUp nennen
        Crunchyroll ebenfalls. Einrichtung:{" "}
        <Link href="/de/crunchyroll-watchparty" className="text-brand-orange hover:underline">
          Crunchyroll Watchparty
        </Link>
        .
      </p>
      <h3 id="youtube" className="text-xl font-semibold text-foreground mt-6 mb-3 scroll-mt-24">
        YouTube
      </h3>
      <p className="text-foreground/80 mb-8">
        Für schnelle Playlists ist Watch2Gether kaum zu schlagen, SyncUp kommt kostenlos am nächsten.
        Discord spielt YouTube mit Watch Together direkt im Anruf. AniDachi lässt jeden im eigenen,
        angemeldeten Konto auf youtube.com schauen, YouTube Premium inklusive, mit Anruf im Player.
        Einrichtung:{" "}
        <Link href="/de/youtube-watchparty" className="text-brand-orange hover:underline">
          YouTube Watchparty
        </Link>
        .
      </p>

      <h2 id="when-watch2gether" className={h2Class}>
        Wann Watch2Gether reicht
      </h2>
      <ul className="list-disc pl-6 text-foreground/80 space-y-2 mb-8">
        <li>Ihr wollt schnell zusammen YouTube schauen, ohne etwas zu installieren.</li>
        <li>Eure Gruppe ist sehr groß, oder jemand schaut am Handy mit.</li>
        <li>Ihr braucht kein Netflix oder Crunchyroll.</li>
      </ul>
      <p className="text-foreground/80 mb-8">
        Wenn eure Gruppe vor allem YouTube schaut, kein Konto und keine Installation will und mit
        Textchat und Webcams zufrieden ist, erledigt Watch2Gether das kostenlos, auch am Handy.
      </p>

      <h2 id="when-anidachi" className={h2Class}>
        Wann AniDachi besser ist
      </h2>
      <ul className="list-disc pl-6 text-foreground/80 space-y-2 mb-8">
        <li>Ihr macht regelmäßig Filmabende auf Netflix oder schaut Anime auf Crunchyroll.</li>
        <li>Ihr wollt euch beim Schauen hören oder sehen, ohne zusätzliches Tool.</li>
        <li>Ihr wollt bei verschiedenen Streamingdiensten dieselbe Erweiterung nutzen.</li>
      </ul>

      <h2 id="related" className={h2Class}>
        Mehr dazu
      </h2>
      <ul className="space-y-2 text-brand-orange mb-8">
        <li>
          <Link href="/de/netflix-watchparty" className="hover:underline">
            Netflix Watchparty
          </Link>
        </li>
        <li>
          <Link href="/de/youtube-watchparty" className="hover:underline">
            YouTube Watchparty
          </Link>
        </li>
        <li>
          <Link href="/de/crunchyroll-watchparty" className="hover:underline">
            Crunchyroll Watchparty
          </Link>
        </li>
        <li>
          <Link href="/de/netflix-auf-discord-streamen" className="hover:underline">
            Netflix auf Discord streamen
          </Link>
        </li>
        <li>
          <Link href="/de/watchparty-app" className="hover:underline">
            Watchparty-Apps im Vergleich
          </Link>
        </li>
        <li>
          <Link href="/de/discord-watchparty" className="hover:underline">
            Discord Watch Together
          </Link>
        </li>
        <li>
          <Link href="/de" className="hover:underline">
            Watchparty mit AniDachi
          </Link>
        </li>
        <li>
          <Link href="/de/preise" className="hover:underline">
            Preise: Free, Plus und Pro
          </Link>
        </li>
      </ul>
      <h2 id="sources" className={h2Class}>
        Quellen
      </h2>
      <p className="text-sm text-foreground/70 mb-4">
        Watch2Gether, geprüft am 12. November 2026:{" "}
        {SOURCES.map((source, index) => (
          <span key={source.href}>
            {index > 0 ? ", " : null}
            <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
              {source.label}
            </a>
          </span>
        ))}
        .
      </p>
      <p className="text-sm text-foreground/70 mb-8">
        Alternativen, geprüft am 23. November 2026, sofern kein anderes Datum steht:{" "}
        {ALTERNATIVE_SOURCES.map((source, index) => (
          <span key={source.href}>
            {index > 0 ? ", " : null}
            <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
              {source.label}
            </a>
          </span>
        ))}
        . AniDachi ist nicht mit Watch2Gether, Kosmi, SyncUp, Teleparty, Rave oder Discord verbunden.
      </p>
    </SeoPageLayout>
  );
}
