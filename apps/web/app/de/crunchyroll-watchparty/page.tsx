import type { Metadata } from "next";
import Link from "next/link";
import { HubCtaBand } from "@/components/hub-cta-band";
import { DE_HUB_INSTALL_STEP, HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideBulletList, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { homePlatforms, platformLabel } from "@/lib/home-platforms";
import { languageAlternates } from "@/lib/hreflang";
import { DE_INSTALL_HUB_PATH } from "@/lib/install-cta";
import {
  DE_DESKTOP_ONLY,
  DE_OG_LOCALE,
  DE_PRICING_FREE20_SUMMARY,
  DE_ROOM_SIZES,
} from "@/lib/locale/de-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

const PAGE_PATH = "/de/crunchyroll-watchparty";
const PAGE_TITLE = "Crunchyroll Watchparty & Watch Together";
const PAGE_DESCRIPTION =
  "Crunchyroll hat keine Watchparty, die bekannte Erweiterung Crunchyroll Party ist weg. Mit AniDachi schaut ihr synchron in Chrome, jeder im eigenen Konto.";
const CTA_LABEL = "Crunchyroll Watchparty starten";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({ en: "/watch-crunchyroll-together", de: PAGE_PATH }, "de"),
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
    name: "Folge auf Crunchyroll öffnen",
    text: "Melde dich mit deinem eigenen Crunchyroll-Konto an und starte die Folge.",
  },
  {
    name: "Raum erstellen",
    text: "Klicke oben rechts im Player auf die AniDachi-Kapsel und wähle „Raum erstellen“.",
  },
  {
    name: "Link teilen",
    text: "Schick den Einladungslink an deine Freunde oder in euren Discord-Server. Sie öffnen dieselbe Folge im eigenen Konto und schauen synchron mit dir.",
  },
];

const faq = [
  {
    question: "Hat Crunchyroll eine Watchparty-Funktion?",
    answer:
      "Nur auf Apple-Geräten. Die Crunchyroll-Apps für iPhone, iPad und Apple TV unterstützen SharePlay in einem FaceTime-Anruf; auf der Crunchyroll-Webseite gibt es keine Watchparty. Am Computer nutzt jeder eine Chrome-Erweiterung wie AniDachi oder Teleparty (auf Crunchyroll nur mit Premium) im eigenen Crunchyroll-Konto.",
  },
  {
    question: "Wie schaut man Crunchyroll mit Freunden zusammen?",
    answer:
      "Installiere AniDachi aus dem Chrome Web Store und öffne eine Folge in Chrome auf dem Computer. Erstelle einen Raum und teile den Link. Deine Freunde öffnen dieselbe Folge im eigenen Konto, und alles läuft synchron mit Chat.",
  },
  {
    question: "Brauchen alle Freunde ein Crunchyroll-Konto?",
    answer:
      "Ja. Jeder streamt über das eigene Crunchyroll-Konto. Laut der Abo-Seite von Crunchyroll (geprüft am 20. Oktober 2026) gibt es nur noch kostenpflichtige Abos, mit einer kostenlosen Testphase für neue Abonnenten. AniDachi fügt Synchronisation, Raum und Chat hinzu.",
  },
  {
    question: "Können zwei Personen mit einem Konto gleichzeitig schauen?",
    answer:
      "Nicht zuverlässig. Crunchyroll begrenzt die gleichzeitigen Streams je Abo, und laut den Nutzungsbedingungen ist ein Konto für einen Haushalt gedacht. Für eine Watchparty öffnet jeder die Folge im eigenen Konto.",
  },
  {
    question: "Ist die Crunchyroll Watchparty kostenlos?",
    answer: `Bei AniDachi ja, zum Ausprobieren. ${DE_PRICING_FREE20_SUMMARY} Freunde treten kostenlos bei. Ein eigenes Crunchyroll-Abo braucht trotzdem jeder.`,
  },
  {
    question: "Kann man Crunchyroll auf Discord streamen?",
    answer:
      "Beim Bildschirmteilen sehen Freunde oft nur ein schwarzes Bild, weil Crunchyroll sein Video schützt. Nutzt Discord für die Stimmen und AniDachi für das Video, dann schaut jeder in voller Qualität.",
  },
  {
    question: "Funktioniert Teleparty mit Crunchyroll?",
    answer:
      "Nur mit Teleparty Premium: Der Gastgeber zahlt laut FAQ von Teleparty (geprüft am 17. Dezember 2026) 6,59 $ im Monat oder 47,88 $ im Jahr, Gäste treten kostenlos bei. Mit AniDachi geht Crunchyroll schon im kostenlosen Plan, Anrufe inklusive.",
  },
  {
    question: "Gibt es die Erweiterung Crunchyroll Party noch?",
    answer:
      "Die bekannteste Erweiterung mit diesem Namen ist seit dem 29. März 2025 nicht mehr im Chrome Web Store. Crunchyroll Party war nie ein Produkt von Crunchyroll. Es gibt noch kleinere Erweiterungen mit ähnlichen Namen; prüfe vor der Installation, wer sie anbietet.",
  },
  {
    question: "Können wir mit Untertiteln und Synchro gemischt schauen?",
    answer:
      "Ja. Jeder wählt Audio und Untertitel, die Crunchyroll in seinem Land anbietet. Prüft vorher, ob alle Fassungen gleich lang sind, sonst laufen die Szenen auseinander.",
  },
  {
    question: "Geht eine Crunchyroll Watchparty am Handy?",
    answer: `Mit AniDachi nicht. ${DE_DESKTOP_ONLY}`,
  },
];

const tocHeadings: TocHeading[] = [
  { id: "step-by-step", label: "Crunchyroll zusammen schauen", level: 2 },
  { id: "own-feature", label: "Hat Crunchyroll eine Watchparty?", level: 2 },
  { id: "crunchyroll-party", label: "Die Erweiterung Crunchyroll Party", level: 2 },
  { id: "what-works", label: "Was funktioniert", level: 2 },
  { id: "compare", label: "Vergleich", level: 2 },
  { id: "teleparty", label: "Teleparty", level: 2 },
  { id: "account", label: "Braucht jeder ein Abo?", level: 2 },
  { id: "not-working", label: "Wenn es nicht synchron läuft", level: 2 },
  { id: "phone", label: "Handy oder Fernseher", level: 2 },
  { id: "discord", label: "Crunchyroll auf Discord", level: 2 },
  { id: "weekly", label: "Jede Woche die neue Folge", level: 2 },
  { id: "faq", label: "Häufige Fragen", level: 2 },
];

export default function GermanCrunchyrollWatchPartyPage() {
  return (
    <>
      <HowToJsonLd
        name="So startest du eine Crunchyroll Watchparty"
        description="Anime auf Crunchyroll in Chrome synchron mit Freunden schauen, jeder im eigenen Crunchyroll-Konto."
        steps={howToSteps}
      />
      <HubLandingLayout
        locale="de"
        breadcrumbs={[
          { name: "Startseite", url: "/de" },
          { name: "Crunchyroll Watchparty", url: PAGE_PATH },
        ]}
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-11-12"
        dateModified="2026-12-26"
        faq={faq}
        headings={tocHeadings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        h1="Crunchyroll Watchparty: Crunchyroll zusammen schauen"
        heroLead="Die neue Folge zusammen schauen, auch wenn ihr in verschiedenen Städten wohnt."
        heroCtaLabel={CTA_LABEL}
        heroWorksOn={["Crunchyroll", ...homePlatforms.filter(name => name !== "Crunchyroll").map(name => platformLabel(name, "de"))]}
        answer={
          <>
            <strong>
              Auf der Crunchyroll-Webseite gibt es keine Watchparty. Mit AniDachi schaut ihr Anime auf
              Crunchyroll synchron in Chrome: Jeder streamt im eigenen Konto, und AniDachi hält
              Abspielen, Pause und Spulen bei allen gleich.
            </strong>{" "}
            Im Raum gibt es Chat, Reaktionen sowie Sprach- und Videoanruf. Freunde treten kostenlos
            bei.
          </>
        }
        steps={{
          id: "step-by-step",
          heading: "So schaut ihr Crunchyroll zusammen",
          intro:
            "Jeder öffnet die Folge im eigenen Chrome-Tab und im eigenen Crunchyroll-Konto, und AniDachi hält alle auf derselben Stelle.",
          items: howToSteps,
        }}
      >
        <h2 id="own-feature" className="scroll-mt-24">
          Hat Crunchyroll eine eigene Watchparty?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Im Browser nicht. Die Crunchyroll-Apps für iPhone, iPad und Apple TV unterstützen SharePlay in
          einem FaceTime-Anruf. Dafür braucht jeder ein Apple-Gerät und ein eigenes Crunchyroll-Abo. Am
          Computer gibt es keinen Knopf zum gemeinsamen Schauen, dort braucht ihr eine
          Chrome-Erweiterung wie AniDachi.
        </p>

        <h2 id="crunchyroll-party" className="scroll-mt-24">
          Was ist aus Crunchyroll Party geworden?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Crunchyroll Party war der Name mehrerer inoffizieller Erweiterungen. Von Crunchyroll selbst
          kam keine davon. Die bekannteste, mit rund 10.000 Nutzern, verschwand am 29. März 2025 aus dem
          Chrome Web Store; Chrome-Stats nennt Malware als Grund. Es gibt noch kleinere Erweiterungen mit
          ähnlichen Namen. Prüfe vor der Installation, wer sie anbietet und welche Berechtigungen sie
          verlangt. AniDachi synchronisiert Crunchyroll ebenfalls und hat Chat, dazu Sprach- und
          Videoanrufe im Raum.
        </p>

        <h2 id="what-works" className="scroll-mt-24">
          Was bei Crunchyroll funktioniert
        </h2>
        <ResponsiveCompareTable
locale="de"
          columns={[{ id: "status", label: "AniDachi auf Crunchyroll", highlight: true }]}
          rows={[
            { feature: "Folgen im eigenen Crunchyroll-Konto", values: { status: "yes" } },
            { feature: "Synchrones Abspielen, Pause und Spulen", values: { status: "yes" } },
            { feature: "Chat, Reaktionen, Sprach- und Videoanruf", values: { status: "yes" } },
            { feature: "Chrome auf dem Computer", values: { status: "yes" } },
            { feature: "Handy, Tablet, Smart-TV", values: { status: "no" } },
          ]}
        />
        <HubFeatureGrid
          items={[
            {
              title: "Raumgröße",
              body: `In einen Raum passen ${DE_ROOM_SIZES}.`,
            },
            {
              title: "Untertitel oder Synchro",
              body: "Einigt euch vor dem Start auf eine Version. Alle sollten dieselbe Folge in derselben Sprachfassung öffnen, damit die Zeiten übereinstimmen.",
            },
          ]}
        />
        <h2 id="compare" className="scroll-mt-24">
          AniDachi, Teleparty, SharePlay oder Discord für Crunchyroll?
        </h2>
        <ResponsiveCompareTable
          locale="de"
          columns={[
            { id: "anidachi", label: "AniDachi", highlight: true },
            { id: "teleparty", label: "Teleparty" },
            { id: "shareplay", label: "SharePlay" },
            { id: "discord", label: "Discord Go Live" },
          ]}
          rows={[
            { feature: "Wo es läuft", values: { anidachi: "Chrome auf dem Computer", teleparty: "Erweiterung, nur mit Premium", shareplay: "iPhone, iPad und Apple TV in FaceTime", discord: "Anruf am Computer" } },
            { feature: "Bild von Crunchyroll", values: { anidachi: "Eigener Player bei jedem", teleparty: "Eigener Player bei jedem", shareplay: "Eigener Player bei jedem", discord: "Oft schwarz (Video mit DRM)" } },
            { feature: "Sprach- und Videoanruf", values: { anidachi: "Im Raum enthalten", teleparty: "Nur mit Premium", shareplay: "Über FaceTime", discord: "Ja, im Anruf" } },
            { feature: "Preis für den Gastgeber", values: { anidachi: "30 Min. am Tag kostenlos, Plus und Pro ohne Limit", teleparty: "Premium 6,59 $ im Monat", shareplay: "Crunchyroll-Abo von jedem", discord: "Kostenlos, Nitro für bessere Qualität" } },
          ]}
        />

        <h2 id="teleparty" className="scroll-mt-24">
          Teleparty für Crunchyroll
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Teleparty funktioniert mit Crunchyroll nur, wenn der Gastgeber Teleparty Premium bezahlt: laut
          FAQ von Teleparty am 17. Dezember 2026 6,59 $ im Monat oder 47,88 $ im Jahr. Gäste treten
          kostenlos bei. AniDachi funktioniert mit Crunchyroll schon im kostenlosen Plan, und Sprach-
          und Videoanrufe sind im Raum enthalten.
        </p>

        <h2 id="account" className="scroll-mt-24">
          Braucht jeder ein eigenes Crunchyroll-Abo?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Ja. AniDachi synchronisiert getrennte Player, niemand bekommt das Video eines anderen
          weitergeleitet. Jeder braucht deshalb ein eigenes Crunchyroll-Abo, und die Folge muss in
          seinem Land verfügbar sein. Das günstigste Abo, Fan, reicht aus. Ein Konto für zwei Personen
          funktioniert nicht zuverlässig, weil Crunchyroll die gleichzeitigen Streams je Abo begrenzt.
        </p>

        <h2 id="not-working" className="scroll-mt-24">
          Crunchyroll Watchparty läuft nicht synchron?
        </h2>
        <SeoGuideBulletList
          items={[
            { title: "Andere Folge", body: "Vergleicht Staffel und Folge. Manche Serien stehen in mehreren Fassungen im Katalog." },
            { title: "Untertitel und Synchro", body: "Die Fassungen sind nicht immer gleich lang. Passt die Szene nicht, wählt alle dieselbe." },
            { title: "Anderes Land", body: "Die Folge kann im Land eines Freundes fehlen. Nehmt eine, die alle öffnen können." },
            { title: "Andere Erweiterung", body: "Läuft noch eine zweite Watchparty-Erweiterung? Schaltet eine davon aus und ladet den Crunchyroll-Tab neu." },
            { title: "Kapsel fehlt", body: "Prüfe, ob AniDachi in Chrome aktiviert ist, und lade den Tab neu. In den Crunchyroll-Apps läuft AniDachi nicht." },
          ]}
        />

        <h2 id="phone" className="scroll-mt-24">
          Geht das am Handy oder Fernseher?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          {DE_DESKTOP_ONLY} Wer die Einladung am Handy bekommt, öffnet denselben Link am Computer. Wenn
          alle ein iPhone, iPad oder Apple TV haben, könnt ihr stattdessen SharePlay in FaceTime
          nutzen.
        </p>

        <h2 id="discord" className="scroll-mt-24">
          Crunchyroll auf Discord streamen
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Viele Anime-Gruppen treffen sich auf Discord und versuchen, Crunchyroll per Go Live zu
          teilen. Weil Crunchyroll sein Video schützt, sehen die anderen oft nur ein schwarzes Bild,
          und wenn es klappt, ist das Bild komprimiert. Besser: Bleibt im Discord-Sprachkanal, und
          jeder schaut die Folge im eigenen Konto, synchronisiert mit AniDachi. Wie das bei Netflix
          aussieht, steht unter{" "}
          <Link href="/de/netflix-auf-discord-streamen">Netflix auf Discord streamen</Link>; bei Crunchyroll
          funktioniert es genauso.
        </p>
        <SeoGuideBulletList
          items={[
            {
              title: "Link im Server posten",
              body: "Der Gastgeber postet den Einladungslink im Textkanal, und wer mitschauen will, tritt bei.",
            },
            {
              title: "Stimmen über Discord",
              body: "Ihr bleibt im gewohnten Sprachkanal. AniDachi kümmert sich nur um das Video.",
            },
            {
              title: "Volle Qualität",
              body: "Jeder sieht die Folge direkt von Crunchyroll, ohne verwaschenes Bild.",
            },
          ]}
        />

        <h2 id="weekly" className="scroll-mt-24">
          Jede Woche die neue Folge zusammen schauen
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Gruppen, die eine Season verfolgen, treffen sich am besten zu einer festen Zeit, ein paar
          Stunden nach Erscheinen der Folge. Wann welche Simulcast-Folge in deutscher Zeit kommt,
          zeigt der <Link href="/de/tools/crunchyroll-kalender">Crunchyroll Kalender</Link>.
        </p>

        <p className="mb-6 text-sm leading-relaxed text-ani-muted">
          Quellen, geprüft zwischen dem 30. November und dem 17. Dezember 2026:{" "}
          <a href="https://www.crunchyroll.com/news/latest/2022/2/28/crunchyroll-ios-app-lets-you-watch-together-with-shareplay-support" target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
            Crunchyroll News zu SharePlay (Englisch)
          </a>
          ,{" "}
          <a href="https://www.teleparty.com/support" target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">FAQ von Teleparty</a>,{" "}
          <a href="https://chrome-stats.com/d/doiccohjdlfcjejcpoddcolekfgipkna" target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
            Chrome-Stats zur entfernten Erweiterung Crunchyroll Party
          </a>
          . AniDachi ist nicht mit Crunchyroll oder Teleparty verbunden.
        </p>
        <HubCtaBand
          pagePath={PAGE_PATH}
          href={DE_INSTALL_HUB_PATH}
          ctaLabel={CTA_LABEL}
          heading="Starte deine Crunchyroll Watchparty"
          body="AniDachi installieren, Folge öffnen, Link schicken. 30 Minuten am Tag kostenlos, Freunde treten kostenlos bei."
        />

        <h2 id="more" className="scroll-mt-24">
          Mehr Watchpartys
        </h2>
        <SeoGuideRelated links={[
            { href: "/de", label: "Watchparty mit AniDachi" },
            { href: "/de/tools/zufallsanime", label: "Anime-Zufallsgenerator" },
            { href: "/de/tools/crunchyroll-kalender", label: "Crunchyroll Kalender" },
            { href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
            { href: "/de/youtube-watchparty", label: "YouTube Watchparty" },
            { href: "/de/discord-watchparty", label: "Discord Watchparty" },
            { href: "/de/watchparty-app", label: "Watchparty-App im Vergleich" },
          ]} />
      </HubLandingLayout>
    </>
  );
}
