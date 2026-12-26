import type { Metadata } from "next";
import Link from "next/link";
import { HubCtaBand } from "@/components/hub-cta-band";
import { DE_HUB_INSTALL_STEP, HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideBulletList, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { homePlatforms, platformLabel } from "@/lib/home-platforms";
import { languageAlternates } from "@/lib/hreflang";
import { DE_INSTALL_HUB_PATH } from "@/lib/install-cta";
import {
  DE_DESKTOP_ONLY,
  DE_FREE_ROOM,
  DE_OG_LOCALE,
  DE_PRICING_FREE20_SUMMARY,
  DE_ROOM_SIZES,
} from "@/lib/locale/de-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * German watch party app page (ANI-120, 18 Dec 2026). English partner: /watch-party-app; Spanish
 * model: esPages.app. Keyword Planner exact, German, DE/AT/CH, 17 Dec 2026: "filme zusammen schauen
 * online" 50, "watch party app" 40, "filme zusammen schauen app" 30. The top ten for the primary
 * search are tool roundups, so the page compares apps. Competitor facts come from the English pages
 * (each company's own site, checked 23 Nov 2026; Teleparty price checked 17 Dec 2026).
 */
const PAGE_PATH = "/de/watchparty-app";
const PAGE_TITLE = "Filme zusammen schauen online: Watchparty-Apps";
const PAGE_DESCRIPTION =
  "Filme zusammen schauen online: Welche Watch Party App passt zu euch? AniDachi, Teleparty, Watch2Gether, Rave und Kosmi im Vergleich.";
const CTA_LABEL = "Filmabend starten";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({ en: "/watch-party-app", de: PAGE_PATH }, "de"),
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
    name: "Film öffnen",
    text: "Öffne den Film oder die Folge bei deinem Streamingdienst in Chrome auf dem Computer.",
  },
  {
    name: "Raum erstellen",
    text: "Klicke oben rechts im Player auf die AniDachi-Kapsel und wähle „Raum erstellen“.",
  },
  {
    name: "Link teilen",
    text: "Schick den Einladungslink oder den sechsstelligen Code in euren Gruppenchat. Deine Freunde treten kostenlos bei und öffnen denselben Titel im eigenen Konto.",
  },
];

const SOURCES = [
  { href: "https://www.teleparty.com/support", label: "Teleparty Support-FAQ (17. Dezember 2026)" },
  { href: "https://w2g.tv/de/", label: "Watch2Gether" },
  { href: "https://rave.io/faq", label: "Rave FAQ" },
  { href: "https://rave.io/", label: "Rave Startseite (Hinweis zum App Store)" },
  { href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi" },
];

const faq = [
  {
    question: "Welche App ist die beste, um Filme zusammen zu schauen?",
    answer:
      "Das hängt von eurer Gruppe ab. Am Computer, mit Netflix, Prime Video, Disney+, HBO Max, YouTube oder Crunchyroll und mit Anrufen im Raum: AniDachi. Am Handy: Kosmi oder Rave für Android. Nur YouTube, ohne etwas zu installieren: Watch2Gether.",
  },
  {
    question: "Wie kann man online zusammen Filme schauen?",
    answer:
      "Mit einer Watchparty-App. Bei AniDachi installiert jeder die Chrome-Erweiterung, der Gastgeber öffnet den Film und erstellt einen Raum, und die anderen treten über den Link bei. Jeder schaut im eigenen Konto, und die App hält Abspielen, Pause und Spulen gleich.",
  },
  {
    question: "Gibt es eine App, um am Handy Filme zusammen zu schauen?",
    answer:
      "AniDachi läuft nur in Chrome auf dem Computer. Kosmi öffnet sich im Handy-Browser, und Rave hat eine App für Android. Laut Webseite von Rave hat Apple die App aus dem App Store entfernt (geprüft am 23. November 2026).",
  },
  {
    question: "Muss jeder für den Streamingdienst bezahlen?",
    answer:
      "Jeder braucht eigenen Zugang zum Dienst, und der Titel muss im eigenen Land verfügbar sein. Das AniDachi-Konto ist für Gäste kostenlos.",
  },
  {
    question: "Ist AniDachi kostenlos?",
    answer: `Freunde treten kostenlos bei. ${DE_PRICING_FREE20_SUMMARY}`,
  },
  {
    question: "Bleibt der Film synchron, wenn jemand ein Abo mit Werbung hat?",
    answer:
      "Ja. Bei Prime Video, Disney+, HBO Max und Hulu über Disney+ bleibt der Raum auch während der Werbepausen synchron. Freunde mit und ohne Werbung können also zusammen schauen.",
  },
  {
    question: "Kann ich mir einen Dienst wünschen, den AniDachi noch nicht kann?",
    answer:
      "Ja. Weitere Dienste sind geplant, zum Beispiel Paramount+. Welchen Dienst ihr euch wünscht, könnt ihr über das Formular unter anidachi.app/feature-requests sagen.",
  },
  {
    question: "Überträgt AniDachi meinen Bildschirm?",
    answer:
      "Nein. Jeder Browser spielt das Video direkt beim Streamingdienst ab. AniDachi gleicht nur die Wiedergabe ab und ergänzt Chat, Reaktionen und Anrufe.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "step-by-step", label: "Filme zusammen schauen", level: 2 },
  { id: "how-it-works", label: "Wie es funktioniert", level: 2 },
  { id: "services", label: "Welche Dienste?", level: 2 },
  { id: "compare", label: "Apps im Vergleich", level: 2 },
  { id: "checklist", label: "Worauf achten?", level: 2 },
  { id: "no-install", label: "Ohne Installation", level: 2 },
  { id: "by-group", label: "Je nach Gruppe", level: 2 },
  { id: "price", label: "Kostenlos?", level: 2 },
  { id: "phone", label: "Handy oder Fernseher", level: 2 },
  { id: "faq", label: "Häufige Fragen", level: 2 },
];

export default function GermanWatchPartyAppPage() {
  return (
    <>
      <HowToJsonLd
        name="So schaut ihr online zusammen Filme"
        description="Filme und Serien in Chrome synchron mit Freunden schauen, jeder im eigenen Konto."
        steps={howToSteps}
      />
      <HubLandingLayout
        locale="de"
        breadcrumbs={[
          { name: "Startseite", url: "/de" },
          { name: "Watchparty-App", url: PAGE_PATH },
        ]}
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-12-17"
        dateModified="2026-12-26"
        faq={faq}
        headings={tocHeadings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        h1="Filme zusammen schauen online mit einer Watchparty-App"
        heroLead="Netflix, Prime Video, Disney+, HBO Max, YouTube und Crunchyroll zusammen schauen. Jeder im eigenen Konto, alle synchron."
        heroCtaLabel={CTA_LABEL}
        heroWorksOn={homePlatforms.map(name => platformLabel(name, "de"))}
        answer={
          <>
            <strong>
              Filme zusammen schauen online geht am einfachsten mit einer Watchparty-App. AniDachi ist
              eine Erweiterung für Chrome auf dem Computer. Sie hält Netflix, Prime Video, Disney+, HBO
              Max, YouTube und Crunchyroll bei allen synchron, mit Chat sowie Sprach- und Videoanruf.
            </strong>{" "}
            Wenn eure Gruppe am Handy schaut, probiert Kosmi oder Rave (für Android). Für YouTube ohne
            Installation ist Watch2Gether eine gute Wahl.
          </>
        }
        steps={{
          id: "step-by-step",
          heading: "So schaut ihr online zusammen Filme",
          intro: "Jeder öffnet den Film im eigenen Tab, und AniDachi hält alle auf derselben Stelle.",
          items: howToSteps,
        }}
      >
        <h2 id="how-it-works" className="scroll-mt-24">
          Wie eine Watchparty-App funktioniert
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          In einer Watchparty schaut jeder auf dem eigenen Bildschirm, im eigenen Konto beim
          Streamingdienst. Die App gleicht nur die Wiedergabe ab: Wenn der Gastgeber pausiert, wartet
          der Film bei allen. Wenn er spult, springen alle mit. Niemand muss seinen Bildschirm
          übertragen, deshalb bleibt das Bild scharf, und es gibt kein schwarzes Bild wie beim Teilen in
          einem Anruf.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Im Raum könnt ihr chatten, Reaktionen schicken und euch per Sprach- oder Videoanruf hören und
          sehen. In einen Raum passen {DE_ROOM_SIZES}. Einladungen könnt ihr am Handy lesen, zum
          Mitschauen öffnet ihr den Link am Computer.
        </p>

        <h2 id="services" className="scroll-mt-24">
          Welche Streamingdienste funktionieren?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">Ihr nutzt dieselbe Erweiterung für alle:</p>
        <SeoGuideBulletList
          separator=": "
          items={[
            {
              title: "Netflix",
              body: (
                <>
                  Filme und Serienfolgen im Netflix-Player. Anleitung:{" "}
                  <Link href="/de/netflix-watchparty">Netflix Watchparty</Link>.
                </>
              ),
            },
            {
              title: "Crunchyroll",
              body: (
                <>
                  Anime mit jedem Abo. Einigt euch vorher auf dieselbe Folge und Fassung. Anleitung:{" "}
                  <Link href="/de/crunchyroll-watchparty">Crunchyroll Watchparty</Link>.
                </>
              ),
            },
            {
              title: "Prime Video",
              body: (
                <>
                  Auch mit Werbung, Leihfilmen und Channels, solange alle Zugang haben. Anleitung:{" "}
                  <Link href="/de/prime-video-watchparty">Prime Video Watchparty</Link>.
                </>
              ),
            },
            {
              title: "Disney+",
              body: (
                <>
                  Filme und Serien, auch in Abos mit Werbung, dazu Hulu-Titel über Disney+. Anleitung:{" "}
                  <Link href="/de/disney-plus-watchparty">Disney Plus Watchparty</Link>.
                </>
              ),
            },
            {
              title: "HBO Max",
              body: (
                <>
                  Auf hbomax.com mit eigenem Zugang. Anleitung:{" "}
                  <Link href="/de/hbo-max-watchparty">HBO Max Watchparty</Link>.
                </>
              ),
            },
            {
              title: "YouTube",
              body: (
                <>
                  Normale Videos auf youtube.com/watch. Shorts und eingebettete Videos gehen nicht.
                  Anleitung: <Link href="/de/youtube-watchparty">YouTube Watchparty</Link>.
                </>
              ),
            },
          ]}
        />

        <h2 id="compare" className="scroll-mt-24">
          Watchparty-Apps im Vergleich
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Wir vergleichen die Dienste, die jede App auf ihren eigenen Seiten nennt. „Nicht genannt“
          heißt, dass wir den Dienst dort nicht gefunden haben. Bei jeder App braucht jeder Zuschauer
          eigenen Zugang zum Streamingdienst.
        </p>
        <ResponsiveCompareTable
          locale="de"
          columns={[
            { id: "anidachi", label: "AniDachi", highlight: true },
            { id: "teleparty", label: "Teleparty" },
            { id: "w2g", label: "Watch2Gether" },
            { id: "rave", label: "Rave" },
            { id: "kosmi", label: "Kosmi" },
          ]}
          rows={[
            {
              feature: "So läuft es",
              values: {
                anidachi: "Chrome-Erweiterung, eigener Player jeder Person",
                teleparty: "Erweiterung; Apps fürs Handy",
                w2g: "Webseite; Erweiterung für manche Dienste",
                rave: "App für Handy und Computer",
                kosmi: "Webseite mit geteiltem Browser",
              },
            },
            {
              feature: "Handy",
              values: { anidachi: "no", teleparty: "Apps mit weniger Diensten", w2g: "yes", rave: "Android; aus dem App Store entfernt", kosmi: "yes" },
            },
            { feature: "Netflix", values: { anidachi: "yes", teleparty: "yes", w2g: "Mit Erweiterung", rave: "yes", kosmi: "yes" } },
            { feature: "Prime Video", values: { anidachi: "yes", teleparty: "yes", w2g: "Mit Erweiterung", rave: "yes", kosmi: "yes" } },
            { feature: "Disney+", values: { anidachi: "yes", teleparty: "yes", w2g: "Mit Erweiterung", rave: "yes", kosmi: "yes" } },
            { feature: "HBO Max", values: { anidachi: "yes", teleparty: "yes", w2g: "Nicht genannt", rave: "yes", kosmi: "yes" } },
            { feature: "YouTube", values: { anidachi: "yes", teleparty: "yes", w2g: "yes", rave: "yes", kosmi: "yes" } },
            { feature: "Crunchyroll", values: { anidachi: "yes", teleparty: "Nur mit Premium", w2g: "Nicht genannt", rave: "yes", kosmi: "Nicht genannt" } },
            {
              feature: "Sprach- und Videoanruf",
              values: { anidachi: "Im Raum enthalten", teleparty: "Nur mit Premium", w2g: "Textchat und Webcams", rave: "Sprache und Text", kosmi: "Kostenlos" },
            },
            {
              feature: "Preis",
              values: {
                anidachi: `Free: 30 Min. am Tag für bis zu ${DE_FREE_ROOM} Personen; Plus und Pro ohne Tageslimit`,
                teleparty: "Kostenlos; Premium 6,59 $ im Monat oder 47,88 $ im Jahr",
                w2g: "Kostenlos, ohne Konto",
                rave: "Kostenlos mit Werbung; Premium ohne Werbung",
                kosmi: "Kostenlos; Premium optional",
              },
            },
          ]}
        />
        <p className="mb-6 leading-relaxed text-ani-muted">
          Kurz gesagt: Teleparty, früher Netflix Party, ist auf Netflix kostenlos, aber Anrufe und
          Crunchyroll kosten Premium. Rave hat die meisten Dienste am Handy, ist aber für iPhone nicht
          mehr im App Store. Watch2Gether und Kosmi laufen im Browser. AniDachi hat Anrufe im Raum und
          Crunchyroll ohne Aufpreis, braucht aber Chrome auf dem Computer. Mehr zu Watch2Gether steht
          unter <Link href="/de/watch2gether-alternative">Watch2Gether Alternative</Link>.
        </p>

        <h2 id="checklist" className="scroll-mt-24">
          Worauf ihr bei einer Watch Party App achten solltet
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Diese Fragen helfen euch, die passende App für euren Filmabend zu finden:
        </p>
        <SeoGuideBulletList
          separator=": "
          items={[
            {
              title: "Euer Dienst",
              body: "Prüft zuerst, ob die App den Dienst nennt, auf dem ihr schaut. Manche Apps können Netflix nur über eine Zusatzerweiterung oder Crunchyroll nur mit Premium.",
            },
            {
              title: "Reden während des Films",
              body: "Wollt ihr euch hören und sehen, oder reicht ein Textchat? Bei manchen Apps kosten Anrufe extra. Wenn ihr sowieso auf Discord redet, braucht die App keine Anrufe.",
            },
            {
              title: "Die Geräte eurer Freunde",
              body: "Wenn alle am Computer sitzen, passt eine Erweiterung. Wenn jemand nur ein Handy hat, braucht ihr eine App, die dort läuft, oft mit weniger Diensten.",
            },
            {
              title: "Die Bildqualität",
              body: "Beim Bildschirmteilen sehen alle den Upload einer Person. Bei einer Erweiterung, die jeden eigenen Player synchronisiert, schaut jeder in der Qualität des eigenen Abos.",
            },
            {
              title: "Wer bezahlt",
              body: "Das Streaming-Abo braucht jeder selbst. Bei der App reicht oft ein Gastgeber, der bezahlt, während die Gäste kostenlos beitreten.",
            },
            {
              title: "Berechtigungen",
              body: "Prüft vor der Installation, wer eine Erweiterung anbietet, wie viele Nutzer sie hat und welche Berechtigungen sie verlangt.",
            },
          ]}
        />

        <h2 id="no-install" className="scroll-mt-24">
          Filme zusammen schauen ohne Installation
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Watch2Gether und Kosmi öffnen sich direkt im Browser. Watch2Gether ist sehr gut für YouTube.
          Kosmi öffnet einen geteilten Browser, also sehen alle denselben Bildschirm. Für Netflix braucht
          ihr bei Watch2Gether trotzdem eine Erweiterung.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Mit einer Erweiterung wie AniDachi sieht jeder den Film im eigenen Player und in der Qualität
          des eigenen Abos. Es wird kein Bildschirm geteilt, deshalb gibt es auch kein schwarzes Bild,
          wie es bei Netflix oder Prime Video im Anruf oft passiert. Wer schon auf Discord ist, liest{" "}
          <Link href="/de/discord-watchparty">Watchparty auf Discord</Link>.
        </p>

        <h2 id="by-group" className="scroll-mt-24">
          Was ihr je nach Gruppe braucht
        </h2>
        <SeoGuideBulletList
          separator=": "
          items={[
            {
              title: "Paar oder Freunde auf Distanz",
              body: (
                <>
                  Ein Free-Raum reicht für zwei bis {DE_FREE_ROOM} Personen. So startet ihr:{" "}
                  <Link href="/de">Watchparty mit AniDachi</Link>.
                </>
              ),
            },
            {
              title: "Anime-Abend",
              body: (
                <>
                  Sucht euch eine neue Folge im{" "}
                  <Link href="/de/tools/crunchyroll-kalender">Crunchyroll Kalender</Link> aus und
                  startet eine <Link href="/de/crunchyroll-watchparty">Crunchyroll Watchparty</Link>.
                </>
              ),
            },
            {
              title: "Gruppe auf Discord",
              body: (
                <>
                  Bleibt im Anruf und spart euch das schwarze Bild:{" "}
                  <Link href="/de/netflix-auf-discord-streamen">Netflix auf Discord streamen</Link>.
                </>
              ),
            },
            {
              title: "Ein ganzer Film",
              body: (
                <>
                  Free hat 30 Minuten am Tag. Für einen ganzen Film seht euch{" "}
                  <Link href="/de/preise">Plus und Pro</Link> an.
                </>
              ),
            },
            {
              title: "Noch kein Film ausgesucht",
              body: (
                <>
                  Teilt einen Vorschlag aus dem{" "}
                  <Link href="/de/tools/zufallsfilm">Film-Zufallsgenerator</Link> oder probiert den{" "}
                  <Link href="/de/tools/zufallsanime">Anime-Zufallsgenerator</Link>.
                </>
              ),
            },
          ]}
        />

        <h2 id="price" className="scroll-mt-24">
          Ist AniDachi kostenlos?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Ja, für den Anfang. {DE_PRICING_FREE20_SUMMARY} Deine Freunde treten kostenlos bei. Das
          Streaming-Abo bezahlt jeder wie gewohnt selbst. Alle Tarife stehen unter{" "}
          <Link href="/de/preise">Preise: Free, Plus und Pro</Link>.
        </p>

        <h2 id="phone" className="scroll-mt-24">
          Geht das auf dem Handy oder Fernseher?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Mit AniDachi nicht. {DE_DESKTOP_ONLY} Wer die Einladung am Handy bekommt, öffnet denselben
          Link am Computer. Wenn eure Gruppe nur am Handy schaut: Kosmi läuft im Handy-Browser, und Rave
          hat eine App für Android. Laut Webseite von Rave hat Apple die App aus dem App Store entfernt.
        </p>

        <HubCtaBand
          pagePath={PAGE_PATH}
          href={DE_INSTALL_HUB_PATH}
          ctaLabel={CTA_LABEL}
          heading="Schaut den nächsten Film zusammen"
          body="AniDachi installieren, Film öffnen, Link schicken. 30 Minuten am Tag kostenlos, Freunde treten kostenlos bei."
        />

        <p className="mb-6 text-sm leading-relaxed text-ani-muted">
          Quellen, geprüft am 23. November 2026, sofern kein anderes Datum steht:{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
                {source.label}
              </a>
            </span>
          ))}
          . AniDachi ist nicht mit Teleparty, Watch2Gether, Rave oder Kosmi verbunden.
        </p>

        <h2 id="more" className="scroll-mt-24">
          Mehr Watchpartys
        </h2>
        <SeoGuideRelated
          links={[
            { href: "/de", label: "Watchparty mit AniDachi" },
            { href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
            { href: "/de/prime-video-watchparty", label: "Prime Video Watchparty" },
            { href: "/de/disney-plus-watchparty", label: "Disney Plus Watchparty" },
            { href: "/de/crunchyroll-watchparty", label: "Crunchyroll Watchparty" },
            { href: "/de/youtube-watchparty", label: "YouTube Watchparty" },
            { href: "/de/discord-watchparty", label: "Watchparty auf Discord" },
          ]}
        />
      </HubLandingLayout>
    </>
  );
}
