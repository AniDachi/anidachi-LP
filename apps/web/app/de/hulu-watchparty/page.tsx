import type { Metadata } from "next";
import Link from "next/link";
import { HubCtaBand } from "@/components/hub-cta-band";
import { DE_HUB_INSTALL_STEP, HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { SeoGuideBulletList, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { homePlatforms, platformLabel } from "@/lib/home-platforms";
import { languageAlternates } from "@/lib/hreflang";
import { DE_INSTALL_HUB_PATH } from "@/lib/install-cta";
import { DE_DESKTOP_ONLY, DE_OG_LOCALE, DE_PRICING_FREE20_SUMMARY } from "@/lib/locale/de-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * German Hulu page (ANI-121, 18 Dec 2026). English partner: /hulu-watch-party, but this page does
 * a different job: Hulu isn't sold on its own in Germany, Austria or Switzerland, and its titles sit
 * in the Hulu tile inside Disney+ (Disney replaced the Star tile with Hulu outside the US on
 * 8 Oct 2025). Keyword Planner exact, German, DE/AT/CH, 17 Dec 2026: "hulu watch party" ~10.
 * Hulu Watch Party facts come from the English page (checked with a Hulu account, 25 Nov 2026).
 */
const PAGE_PATH = "/de/hulu-watchparty";
const PAGE_TITLE = "Hulu Watch Party in Deutschland: über Disney+";
const PAGE_DESCRIPTION =
  "Hulu Watch Party: Hulu gibt es bei uns nur als Bereich in Disney+. So schaut ihr Hulu-Serien zusammen, synchron mit AniDachi in Chrome.";
const CTA_LABEL = "Hulu Watchparty starten";
const DISNEY_HUB = "/de/disney-plus-watchparty";
const NETFLIX_DISCORD = "/de/netflix-auf-discord-streamen";
const otherPlatforms = homePlatforms.filter(name => name !== "Hulu").map(name => platformLabel(name, "de"));

/** Card arrays sit above the metadata: the title guard reads the first `title:` after it. */
const accountCards = [
  {
    title: "Eigenes Disney+",
    body: "Jeder braucht ein Disney+-Abo, in dem der Hulu-Titel abspielt. Auch Abos mit Werbung gehen.",
  },
  {
    title: "Freunde kostenlos",
    body: "Dem AniDachi-Raum treten Freunde kostenlos bei. Nur der Gastgeber braucht für längere Abende Plus oder Pro.",
  },
  {
    title: "Anruf inklusive",
    body: "Chat, Reaktionen, Sprache und Video sind direkt neben dem Disney+-Player.",
  },
];

const fixes = [
  {
    title: "Keine Hulu-Kachel",
    body: "Sucht in Disney+ direkt nach dem Namen der Serie. Ein Kinderprofil kann Titel ausblenden, wechselt dann das Profil.",
  },
  {
    title: "Titel fehlt bei einem Freund",
    body: "Das Angebot ist nicht in jedem Land gleich. Wählt etwas, das alle in ihrem Disney+ öffnen können, und prüft das vor dem Abend.",
  },
  {
    title: "Andere Folge",
    body: "Sagt Staffel und Folge laut an, bevor der Gastgeber startet.",
  },
  {
    title: "Browser",
    body: "Nutzt Chrome auf dem Computer. Die Disney+-App auf Handy oder Fernseher geht nicht.",
  },
];

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({ en: "/hulu-watch-party", de: PAGE_PATH }, "de"),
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

const howToSteps = [
  DE_HUB_INSTALL_STEP,
  {
    name: "Hulu-Titel in Disney+ öffnen",
    text: "Melde dich in Chrome bei Disney+ an, öffne die Kachel „Hulu“ oder such nach der Serie und starte die Folge, sodass der Player zu sehen ist.",
  },
  {
    name: "Raum erstellen",
    text: "Klicke oben rechts im Player auf die AniDachi-Kapsel und wähle „Raum erstellen“.",
  },
  {
    name: "Einladungslink teilen",
    text: "Schick den Link an deine Freunde. Sie treten kostenlos bei, öffnen denselben Titel in ihrem eigenen Disney+ und schauen synchron mit dir.",
  },
];

const faq = [
  {
    question: "Gibt es Hulu in Deutschland?",
    answer:
      "Nicht als eigenen Dienst. Seit dem 8. Oktober 2025 heißt die frühere Kachel „Star“ in Disney+ „Hulu“. Die Titel darin sind geblieben, nur der Name ist neu. Ihr schaut sie mit eurem Disney+-Abo.",
  },
  {
    question: "Kann man in Deutschland eine Hulu Watch Party machen?",
    answer:
      "Ja, über Disney+. Öffnet den Hulu-Titel in Disney+ in Chrome auf dem Computer, erstellt einen AniDachi-Raum und schickt den Link. Jeder schaut im eigenen Disney+-Konto, synchron.",
  },
  {
    question: "Gibt es Hulu Watch Party noch?",
    answer:
      "Nein. Hulus eigene Watch Party gibt es nicht mehr. Das haben wir am 25. November 2026 mit einem Hulu-Konto geprüft. Zum Zusammenschauen braucht ihr heute eine Erweiterung wie AniDachi.",
  },
  {
    question: "Braucht jeder ein eigenes Disney+?",
    answer:
      "Ja. Jeder spielt den Titel in seinem eigenen Disney+ ab, AniDachi hält nur die Player synchron. Dem AniDachi-Raum treten Freunde kostenlos bei.",
  },
  {
    question: "Funktioniert eine Hulu Watch Party mit Werbung?",
    answer:
      "Ja. AniDachi hält den Raum auch bei Werbung synchron. Freunde mit und ohne Werbe-Abo können zusammen schauen.",
  },
  {
    question: "Funktioniert Teleparty mit Hulu?",
    answer:
      "Teleparty nennt Hulu unter den Diensten der kostenlosen Version, mit Textchat. In Deutschland liegen die Titel aber in Disney+, das Teleparty ebenfalls unterstützt. Sprach- und Videochat brauchen Teleparty Premium; bei AniDachi sind Anrufe in jedem Raum dabei.",
  },
  {
    question: "Kann man Hulu-Titel auf Discord streamen?",
    answer:
      "Meist ohne Bild. Die Titel sind mit DRM geschützt, deshalb sehen Freunde bei Go Live oft nur Schwarz und hören den Ton. Redet über Discord, und jeder spielt den Titel im eigenen Konto ab.",
  },
  {
    question: "Kann man Hulu-Titel auf dem Handy zusammen schauen?",
    answer: `Mit AniDachi nicht. ${DE_DESKTOP_ONLY}`,
  },
];

const tocHeadings: TocHeading[] = [
  { id: "how-to-watch", label: "Hulu-Titel zusammen schauen", level: 2 },
  { id: "hulu-tile", label: "Wo sind die Hulu-Serien?", level: 2 },
  { id: "account", label: "Braucht jeder Disney+?", level: 2 },
  { id: "what-happened", label: "Hulu Watch Party", level: 2 },
  { id: "not-working", label: "Wenn es nicht klappt", level: 2 },
  { id: "faq", label: "Häufige Fragen", level: 2 },
];

export default function GermanHuluWatchPartyPage() {
  return (
    <>
      <HowToJsonLd
        name="So startest du eine Hulu Watch Party über Disney+"
        description="Hulu-Titel in Disney+ synchron mit Freunden schauen, jeder mit eigenem Disney+-Konto."
        steps={howToSteps}
      />
      <HubLandingLayout
        locale="de"
        breadcrumbs={[
          { name: "Startseite", url: "/de" },
          { name: "Hulu Watchparty", url: PAGE_PATH },
        ]}
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-12-17"
        dateModified="2026-12-26"
        faq={faq}
        headings={tocHeadings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        itemList={[
          { name: "Netflix Watchparty", url: "/de/netflix-watchparty", position: 1 },
          { name: "YouTube Watchparty", url: "/de/youtube-watchparty", position: 2 },
          { name: "Crunchyroll Watchparty", url: "/de/crunchyroll-watchparty", position: 3 },
        ]}
        h1="Hulu Watch Party: Hulu-Titel in Disney+ zusammen schauen"
        heroLead="Hulu gibt es bei uns nicht als eigenen Dienst. Die Serien stecken in Disney+, und dort hält AniDachi eure Player synchron."
        heroCtaLabel={CTA_LABEL}
        heroWorksOn={[platformLabel("Hulu", "de"), ...otherPlatforms]}
        answer={
          <>
            <strong>
              Eine Hulu Watch Party geht in Deutschland nur über Disney+. Hulu wird bei uns nicht
              als eigener Dienst verkauft. Seit dem 8. Oktober 2025 stecken die Hulu-Titel in der
              Kachel „Hulu“ in Disney+, und dort synchronisiert AniDachi sie in Chrome auf dem
              Computer.
            </strong>{" "}
            Jeder schaut im eigenen Disney+-Konto, mit Chat, Reaktionen, Sprach- und Videoanruf.
          </>
        }
        steps={{
          id: "how-to-watch",
          heading: "So schaut ihr Hulu-Titel zusammen",
          intro:
            "Jeder öffnet Disney+ im eigenen Chrome-Tab und im eigenen Konto. AniDachi sorgt dafür, dass alle an derselben Stelle sind.",
          items: howToSteps,
        }}
      >
        <h2 id="hulu-tile" className="scroll-mt-24">
          Wo sind die Hulu-Serien in Deutschland?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          In Disney+. Am 8. Oktober 2025 hat Disney außerhalb der USA die Kachel „Star“ in Disney+
          durch eine Kachel „Hulu“ ersetzt. Die Filme und Serien darin sind dieselben geblieben,
          nur der Name hat sich geändert. Wer früher bei Star geschaut hat, findet die Titel jetzt
          unter Hulu.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Für euch heißt das: Ihr braucht
          kein Hulu-Konto und keine Hulu-App, sondern ein Disney+-Abo. Wie sich eure Startseite
          genau zeigt, hängt von Land, Abo und Profil ab.
        </p>

        <h2 id="account" className="scroll-mt-24">
          Braucht jeder ein eigenes Disney+?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Ja. AniDachi schickt niemandem ein Video. Jeder spielt die Folge in seinem eigenen
          Disney+ ab, und AniDachi hält alle Player auf derselben Stelle. Deshalb braucht jeder
          Zugriff auf denselben Hulu-Titel in seinem Land. {DE_PRICING_FREE20_SUMMARY} Alle Pläne findest du unter{" "}
          <Link href="/de/preise">Preise</Link>.
        </p>
        <HubFeatureGrid columns={3} items={accountCards} />
        <p className="mb-4 leading-relaxed text-ani-muted">
          Hulu-Titel laufen im selben Player wie alle anderen Disney+-Filme und -Serien. Alles zu
          Disney+, von Werbung im Abo bis zu Filmabenden mit Freunden im Ausland, steht auf der
          Disney+-Seite:
        </p>
        <SeoGuideRelated links={[{ href: DISNEY_HUB, label: "Disney Plus Watchparty" }]} />

        <h2 id="what-happened" className="scroll-mt-24">
          Was ist aus Hulu Watch Party geworden?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          <strong>Die eigene Watch Party von Hulu gibt es nicht mehr.</strong> Das haben wir am 25.
          November 2026 mit einem Hulu-Konto geprüft. Hulu hatte die Funktion im Mai 2020
          gestartet und im Dezember 2020 für alle Abos freigeschaltet. Sie lief am Computer für bis
          zu acht Personen, mit Textchat, aber ohne Sprache oder Video.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Disney+ hat sein eigenes GroupWatch 2023 abgeschafft. Heute hat also keiner der beiden
          Dienste einen Knopf zum Zusammenschauen, und Gruppen nutzen eine Erweiterung wie
          AniDachi.
        </p>

        <HubCtaBand
          pagePath={PAGE_PATH}
          href={DE_INSTALL_HUB_PATH}
          ctaLabel={CTA_LABEL}
          heading="Schaut die nächste Hulu-Serie zusammen"
          body="Öffne die Folge in Disney+, erstelle einen Raum und schick deinen Freunden den Link."
        />

        <h2 id="not-working" className="scroll-mt-24">
          Hulu Watch Party klappt nicht?
        </h2>
        <SeoGuideBulletList items={fixes} />
        <p className="mb-6 leading-relaxed text-ani-muted">
          Ihr wolltet über Discord teilen? Hulu-Titel sind kopiergeschützt (DRM), deshalb
          sehen die anderen dort meist nur ein schwarzes Bild, genau wie bei Netflix. Warum das so ist, erklärt{" "}
          <Link href={NETFLIX_DISCORD}>Netflix auf Discord streamen</Link>.
        </p>

        <h2 id="more" className="scroll-mt-24">
          Mehr Watchpartys
        </h2>
        <SeoGuideRelated
          links={[
            { href: DISNEY_HUB, label: "Disney Plus Watchparty" },
            { href: "/de/hbo-max-watchparty", label: "HBO Max Watch Party" },
            { href: "/de/prime-video-watchparty", label: "Prime Video Watchparty" },
            { href: "/de/discord-watchparty", label: "Discord Watchparty" },
            { href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
            { href: "/de/youtube-watchparty", label: "YouTube Watchparty" },
            { href: "/de/erweiterung", label: "AniDachi zu Chrome hinzufügen" },
            { href: "/de", label: "Watchparty mit AniDachi" },
          ]}
        />
        <p className="mt-6 text-sm leading-relaxed text-ani-muted">
          Hulu Watch Party geprüft am 25. November 2026 mit einem Hulu-Konto. Hulu-Kachel in
          Disney+: Ankündigung von Disney zum 8. Oktober 2025. AniDachi ist nicht mit Hulu, Disney
          oder Disney+ verbunden.
        </p>
      </HubLandingLayout>
    </>
  );
}
