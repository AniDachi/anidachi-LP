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

const PAGE_PATH = "/de/youtube-watchparty";
const PAGE_TITLE = "YouTube Watch Together & Watchparty";
const PAGE_DESCRIPTION =
  "YouTube Watch Together und Watchparty in Chrome: Videos synchron zusammen schauen, jeder im eigenen Tab, mit Chat und Videoanruf. Freunde treten kostenlos bei.";
const CTA_LABEL = "YouTube Watchparty starten";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({ en: "/watch-youtube-together", de: PAGE_PATH }, "de"),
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
    name: "YouTube-Video öffnen",
    text: "Öffne das Video auf youtube.com, sodass in der Adresszeile youtube.com/watch steht. Shorts, eingebettete Videos und die Startseite werden nicht unterstützt.",
  },
  {
    name: "Raum erstellen",
    text: "Klicke oben rechts im Player auf die AniDachi-Kapsel und wähle „Raum erstellen“.",
  },
  {
    name: "Link teilen",
    text: "Schick den Einladungslink in euren Chat. Deine Freunde treten kostenlos bei und sehen das Video in ihrem eigenen YouTube-Player, synchron mit dir.",
  },
];

const faq = [
  {
    question: "Hat YouTube eine Watchparty-Funktion?",
    answer:
      "Auf iPhone und iPad unterstützt YouTube SharePlay; die Person, die startet, braucht YouTube Premium. Auf dem Computer gibt es für normale Videos keinen Knopf zum gemeinsamen Schauen. Dafür nutzt man Tools wie AniDachi, Watch2Gether oder Teleparty.",
  },
  {
    question: "Wie kann man YouTube zusammen schauen?",
    answer:
      "Installiere AniDachi und öffne ein Video auf youtube.com/watch. Erstelle über die AniDachi-Kapsel einen Raum und teile den Link. Deine Freunde treten kostenlos bei und schauen im eigenen YouTube-Player, synchron und mit Chat.",
  },
  {
    question: "Braucht man YouTube Premium für eine Watchparty mit AniDachi?",
    answer:
      "Nein. Normale YouTube-Videos laufen ohne Premium. Jeder sieht das Video im eigenen YouTube-Player, so wie sonst auch.",
  },
  {
    question: "Welche YouTube-Videos funktionieren?",
    answer:
      "Normale Videos auf youtube.com/watch. Shorts, auf anderen Webseiten eingebettete Videos und die Startseite werden nicht unterstützt.",
  },
  {
    question: "Ist die YouTube Watchparty kostenlos?",
    answer: `Freunde treten kostenlos bei. ${DE_PRICING_FREE20_SUMMARY}`,
  },
  {
    question: "Geht das auch am Handy?",
    answer: `Mit AniDachi nicht. ${DE_DESKTOP_ONLY} Auf iPhone und iPad gibt es SharePlay mit YouTube Premium.`,
  },
  {
    question: "Funktioniert Teleparty mit YouTube?",
    answer:
      "Ja, auch in der kostenlosen Version: Teleparty synchronisiert das Video und hat einen Textchat. Für Sprach- und Videoanrufe braucht man Teleparty Premium (6,59 $ im Monat laut FAQ von Teleparty, geprüft am 17. Dezember 2026). Bei AniDachi sind Anrufe in jedem Raum enthalten.",
  },
  {
    question: "Braucht jeder ein YouTube-Konto?",
    answer:
      "Nein. Die meisten öffentlichen Videos laufen auch ohne Anmeldung. Jeder öffnet die Videoseite aber im eigenen Tab, denn AniDachi streamt das Video nicht weiter. Wer angemeldet ist, behält seine Einstellungen und YouTube Premium.",
  },
  {
    question: "Was ist der Unterschied zu Watch2Gether?",
    answer:
      "Watch2Gether ist eine kostenlose Webseite, auf der man YouTube-Links in einen gemeinsamen Raum einfügt. AniDachi ist eine Chrome-Erweiterung, die das Video bei jedem auf youtube.com synchronisiert und auch mit anderen Streamingdiensten funktioniert.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "step-by-step", label: "YouTube zusammen schauen", level: 2 },
  { id: "own-feature", label: "Hat YouTube eine Watchparty?", level: 2 },
  { id: "what-works", label: "Was funktioniert", level: 2 },
  { id: "vs-watch2gether", label: "AniDachi vs. Watch2Gether", level: 2 },
  { id: "compare", label: "Vergleich", level: 2 },
  { id: "teleparty", label: "Teleparty auf YouTube", level: 2 },
  { id: "extension", label: "Erweiterung für YouTube", level: 2 },
  { id: "account", label: "Braucht man ein Konto?", level: 2 },
  { id: "not-working", label: "Wenn es nicht synchron läuft", level: 2 },
  { id: "phone", label: "Handy oder Fernseher", level: 2 },
  { id: "discord", label: "YouTube auf Discord", level: 2 },
  { id: "ideas", label: "Ideen für den Abend", level: 2 },
  { id: "faq", label: "Häufige Fragen", level: 2 },
];

export default function GermanYouTubeWatchPartyPage() {
  return (
    <>
      <HowToJsonLd
        name="So startest du eine YouTube Watchparty"
        description="YouTube-Videos in Chrome synchron mit Freunden schauen, jeder im eigenen YouTube-Player."
        steps={howToSteps}
      />
      <HubLandingLayout
        locale="de"
        breadcrumbs={[
          { name: "Startseite", url: "/de" },
          { name: "YouTube Watchparty", url: PAGE_PATH },
        ]}
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-11-12"
        dateModified="2026-12-26"
        faq={faq}
        headings={tocHeadings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        h1="YouTube Watch Together: YouTube zusammen schauen"
        heroLead="Videos gemeinsam schauen und darüber reden, als würdet ihr nebeneinander sitzen."
        heroCtaLabel={CTA_LABEL}
        heroWorksOn={["YouTube", ...homePlatforms.filter(name => name !== "YouTube").map(name => platformLabel(name, "de"))]}
        answer={
          <>
            <strong>
              YouTube Watch Together mit AniDachi: Ihr schaut YouTube-Videos zusammen und synchron in
              Chrome. Jeder sieht das Video im eigenen YouTube-Player, und AniDachi hält Abspielen,
              Pause und Spulen gleich.
            </strong>{" "}
            Im Raum gibt es Chat, Reaktionen sowie Sprach- und Videoanruf. Freunde treten kostenlos
            bei.
          </>
        }
        steps={{
          id: "step-by-step",
          heading: "So schaut ihr YouTube zusammen",
          intro:
            "Jeder öffnet das Video auf youtube.com im eigenen Tab, und AniDachi hält alle auf derselben Stelle.",
          items: howToSteps,
        }}
      >
        <h2 id="own-feature" className="scroll-mt-24">
          Hat YouTube eine eigene Watchparty-Funktion?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Nur auf Apple-Geräten. Auf iPhone und iPad unterstützt YouTube SharePlay in einem
          FaceTime-Anruf, und wer die Sitzung startet, braucht YouTube Premium. Am Computer gibt es für
          normale Videos keinen Knopf zum gemeinsamen Schauen. Dafür nutzt man eine Erweiterung wie
          AniDachi oder Teleparty oder eine Webseite wie Watch2Gether.
        </p>
        <h2 id="what-works" className="scroll-mt-24">
          Was bei YouTube funktioniert
        </h2>
        <ResponsiveCompareTable
locale="de"
          columns={[{ id: "status", label: "AniDachi auf YouTube", highlight: true }]}
          rows={[
            { feature: "Normale Videos (youtube.com/watch)", values: { status: "yes" } },
            { feature: "Synchrones Abspielen, Pause und Spulen", values: { status: "yes" } },
            { feature: "Chat, Reaktionen, Sprach- und Videoanruf", values: { status: "yes" } },
            { feature: "Shorts", values: { status: "no" } },
            { feature: "Eingebettete Videos auf anderen Seiten", values: { status: "no" } },
            { feature: "Handy und Tablet", values: { status: "no" } },
          ]}
        />
        <p className="mb-6 leading-relaxed text-ani-muted">
          In einen Raum passen {DE_ROOM_SIZES}. Der Gastgeber steuert die Wiedergabe für alle.
        </p>
        <h2 id="vs-watch2gether" className="scroll-mt-24">
          AniDachi oder Watch2Gether für YouTube?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Watch2Gether ist kostenlos und braucht für YouTube keine Installation: Man fügt einen Link
          in einen Raum ein, und alle sehen ihn im Watch2Gether-Player. Das ist praktisch für eine
          schnelle Runde. AniDachi läuft dagegen direkt auf youtube.com, hat Sprach- und Videoanruf
          im Raum und funktioniert auch mit Netflix und Crunchyroll, wo Watch2Gether nur über eine
          Zusatzerweiterung weiterhilft. Den vollständigen Vergleich findest du unter{" "}
          <Link href="/de/watch2gether-alternative">Watch2Gether Alternative</Link>.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Die kostenlose Version von Watch2Gether zeigt eigene Werbung. Laut seiner Webseite kann
          YouTube-Werbung auch mit dem bezahlten Abo erscheinen, weil das Video im eingebetteten
          Player läuft. Bei AniDachi schaut jeder mit dem eigenen YouTube-Konto, YouTube Premium
          bleibt also aktiv. Die Seiten von Watch2Gether haben wir am 19. November 2026 geprüft.
        </p>

        <h2 id="compare" className="scroll-mt-24">
          AniDachi, Watch2Gether und Teleparty im Vergleich
        </h2>
        <ResponsiveCompareTable
          locale="de"
          columns={[
            { id: "anidachi", label: "AniDachi", highlight: true },
            { id: "w2g", label: "Watch2Gether" },
            { id: "teleparty", label: "Teleparty" },
          ]}
          rows={[
            { feature: "Wo es läuft", values: { anidachi: "Chrome auf dem Computer", w2g: "Browser, ohne Installation", teleparty: "Erweiterung für den Computer" } },
            { feature: "Konto und YouTube Premium", values: { anidachi: "Jeder mit eigenem Konto", w2g: "Eingebetteter Player im Raum", teleparty: "Jeder mit eigenem Konto" } },
            { feature: "Sprach- und Videoanruf", values: { anidachi: "Im Raum enthalten", w2g: "Webcam und Sprache enthalten", teleparty: "Nur mit Premium" } },
            { feature: "Preis für den Gastgeber", values: { anidachi: "30 Min. am Tag kostenlos, Plus und Pro ohne Limit", w2g: "Kostenlos mit Werbung, bezahlte Abos", teleparty: "Kostenlos, Premium 6,59 $ im Monat" } },
          ]}
        />

        <h2 id="teleparty" className="scroll-mt-24">
          Teleparty auf YouTube
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Teleparty, früher Netflix Party, funktioniert auch in der kostenlosen Version mit YouTube:
          Das Video läuft synchron, und es gibt einen Textchat. Für Sprach- und Videoanrufe braucht man
          Teleparty Premium, laut FAQ von Teleparty am 17. Dezember 2026 für 6,59 $ im Monat oder
          47,88 $ im Jahr. Für sehr große Gruppen, die nur schreiben, passt Teleparty. Wenn ihr euch
          sehen und hören wollt, ohne für Anrufe zu zahlen, nehmt AniDachi.
        </p>

        <h2 id="extension" className="scroll-mt-24">
          Gibt es eine Erweiterung für YouTube Watchpartys?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Ja. AniDachi ist eine Erweiterung aus dem Chrome Web Store. Sie synchronisiert normale
          YouTube-Videoseiten und auch Netflix, Crunchyroll, Prime Video, Disney+ und HBO Max.
          Teleparty ist eine weitere bekannte Erweiterung. Im Store gibt es außerdem kleine
          Erweiterungen mit Namen wie „YouTube Watch Party“. Prüfe vor der Installation, wer sie
          anbietet, wie viele Nutzer sie hat und welche Berechtigungen sie verlangt.
        </p>

        <h2 id="account" className="scroll-mt-24">
          Braucht jeder ein YouTube-Konto oder YouTube Premium?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Nein. Die meisten öffentlichen Videos laufen ohne Anmeldung. AniDachi streamt das Video nicht
          weiter, deshalb öffnet jeder die Videoseite im eigenen Tab. Wer angemeldet ist, behält seine
          Einstellungen, Untertitel und Qualität, und mit YouTube Premium schaut man weiter ohne
          Werbung.
        </p>

        <h2 id="not-working" className="scroll-mt-24">
          Wenn die YouTube Watchparty nicht synchron läuft
        </h2>
        <SeoGuideBulletList
          separator=": "
          items={[
            { title: "Die Seite", body: "Prüfe, ob die Adresse mit youtube.com/watch beginnt. Shorts und eingebettete Videos auf anderen Seiten werden nicht synchronisiert." },
            { title: "Das Video", body: "Vergleicht die Video-ID in der Adresse. Vielleicht hat jemand ein anderes Video mit ähnlichem Titel geöffnet." },
            { title: "Einschränkungen", body: "Prüft, ob das Video eine Altersgrenze hat, privat ist oder nur in bestimmten Ländern läuft." },
            { title: "Werbung", body: "Wenn bei jemandem Werbung läuft, wartet, bis sie vorbei ist. Danach läuft das Video wieder synchron." },
            { title: "Der Browser", body: "Nutze Chrome auf dem Computer, mit aktivierter Erweiterung und angemeldet bei AniDachi." },
          ]}
        />

        <h2 id="phone" className="scroll-mt-24">
          Geht das am Handy oder Fernseher?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          {DE_DESKTOP_ONLY} Wer die Einladung am Handy bekommt, öffnet denselben Link am Computer. Auf
          iPhone und iPad gibt es SharePlay mit YouTube Premium, allerdings nur zwischen Apple-Geräten.
        </p>

        <h2 id="discord" className="scroll-mt-24">
          YouTube zusammen auf Discord schauen
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Discord hat die Aktivität Watch Together, mit der ihr in einem Anruf gemeinsam YouTube schaut.
          Das ist der schnellste Weg, wenn ihr nur YouTube-Videos schaut. Sie nutzt aber nicht euer
          eigenes YouTube-Konto, deshalb kommt auch mit Premium Werbung. Wenn jeder mit dem eigenen
          Konto schauen soll, bleibt für die Stimmen auf Discord und synchronisiert das Video mit
          AniDachi. Wenn Freunde beim Teilen von Netflix nur Schwarz sehen, hilft{" "}
          <Link href="/de/netflix-auf-discord-streamen">Netflix auf Discord streamen</Link>.
        </p>
        <p className="mb-6 text-sm leading-relaxed text-ani-muted">
          Quellen, geprüft zwischen dem 19. November und dem 17. Dezember 2026:{" "}
          <a href="https://www.teleparty.com/support" target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">FAQ von Teleparty</a>,{" "}
          <a href="https://w2g.tv" target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">Watch2Gether</a>,{" "}
          <a href="https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ" target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
            Discord Watch Together FAQ (Englisch)
          </a>
          . AniDachi ist nicht mit YouTube, Watch2Gether oder Teleparty verbunden.
        </p>

        <h2 id="ideas" className="scroll-mt-24">
          Ideen für eure YouTube Watchparty
        </h2>
        <HubFeatureGrid
          items={[
            {
              title: "Fernbeziehung",
              body: "Zusammen ein Video oder eine Doku schauen und euch dabei sehen und hören, mit dem Videoanruf im Raum.",
            },
            {
              title: "Freundesabend",
              body: "Musikvideos, Reaktionsvideos oder alte Lieblingsclips der Reihe nach schauen und im Chat kommentieren.",
            },
            {
              title: "Lernen und Arbeiten",
              body: "Vorträge, Tutorials oder Präsentationen gemeinsam durchgehen und an wichtigen Stellen pausieren.",
            },
            {
              title: "Anime und Filme",
              body: (
                <>
                  Wenn ihr danach weiterschauen wollt: Dieselbe Erweiterung kann{" "}
                  <Link href="/de/netflix-watchparty">Netflix</Link> und{" "}
                  <Link href="/de/crunchyroll-watchparty">Crunchyroll</Link>.
                </>
              ),
            },
          ]}
        />

        <HubCtaBand
          pagePath={PAGE_PATH}
          href={DE_INSTALL_HUB_PATH}
          ctaLabel={CTA_LABEL}
          heading="Starte deine YouTube Watchparty"
          body="AniDachi installieren, Video öffnen, Link schicken. 30 Minuten am Tag kostenlos, Freunde treten kostenlos bei."
        />

        <h2 id="more" className="scroll-mt-24">
          Mehr Watchpartys
        </h2>
        <SeoGuideRelated links={[
            { href: "/de", label: "Watchparty mit AniDachi" },
            { href: "/de/watchparty-app", label: "Watchparty-App im Vergleich" },
            { href: "/de/discord-watchparty", label: "Watchparty auf Discord starten" },
            { href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
            { href: "/de/crunchyroll-watchparty", label: "Crunchyroll Watchparty" },
            { href: "/de/watch2gether-alternative", label: "Watch2Gether Alternative" },
            { href: "/de/netflix-auf-discord-streamen", label: "Netflix auf Discord streamen" },
            { href: "/de/tools/crunchyroll-kalender", label: "Crunchyroll Kalender: neue Folgen" },
          ]} />
      </HubLandingLayout>
    </>
  );
}
