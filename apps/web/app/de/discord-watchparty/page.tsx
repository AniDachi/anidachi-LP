import type { Metadata } from "next";
import Link from "next/link";
import { HubCtaBand } from "@/components/hub-cta-band";
import { DE_HUB_INSTALL_STEP, HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideOptions, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { homePlatforms, platformLabel } from "@/lib/home-platforms";
import { languageAlternates } from "@/lib/hreflang";
import { DE_INSTALL_HUB_PATH } from "@/lib/install-cta";
import {
  DE_DESKTOP_ONLY,
  DE_FREE_ROOM,
  DE_OG_LOCALE,
  DE_PLUS_ROOM,
  DE_PRICING_FREE20_SUMMARY,
  DE_PRO_ROOM,
  DE_ROOM_SIZES,
} from "@/lib/locale/de-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * German Discord watch party hub (ANI-120, 18 Dec 2026). English partner: /discord-watch-party.
 * Keyword Planner exact, German, DE/AT/CH, 17 Dec 2026: "discord watch together" 70,
 * "discord watch party" 50, "filme auf discord streamen" 10. The black screen and Netflix streaming
 * belong to /de/netflix-auf-discord-streamen; this page owns Watch Together and the choice of method.
 * Discord facts come from the English page (Discord help pages checked 30 Nov 2026).
 */
const PAGE_PATH = "/de/discord-watchparty";
const PAGE_TITLE = "Discord Watch Together & Watchparty";
const PAGE_DESCRIPTION =
  "Discord Watch Together, Go Live oder AniDachi: So startet ihr eine Watchparty und könnt Filme auf Discord streamen, jeder im eigenen Player.";
const CTA_LABEL = "Discord Watchparty starten";
const NETFLIX_DISCORD = "/de/netflix-auf-discord-streamen";
const ROOM_LIST = `${DE_FREE_ROOM} (Free), ${DE_PLUS_ROOM} (Plus) oder ${DE_PRO_ROOM} (Pro), inklusive Gastgeber`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({ en: "/discord-watch-party", de: PAGE_PATH }, "de"),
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
    name: "Dem Discord-Anruf beitreten",
    text: "Geht in einen Sprachkanal oder startet einen Anruf in einer Direktnachricht oder Gruppe. Lass das Mikrofon in AniDachi aus, damit niemand die Stimmen doppelt hört.",
  },
  {
    name: "Denselben Titel öffnen",
    text: "Jeder öffnet dieselbe Folge oder denselben Film beim selben Dienst, im eigenen Konto und in Chrome auf dem Computer.",
  },
  {
    name: "Raum erstellen und Link posten",
    text: "Der Gastgeber klickt im Player auf die AniDachi-Kapsel, wählt „Raum erstellen“ und postet den Einladungslink im Discord-Chat. Freunde treten kostenlos bei.",
  },
];

/** Discord's own Watch Together activity, from Discord's Watch Together FAQ and How to Use Apps. */
const watchTogetherSteps = [
  {
    name: "Einem Sprachanruf beitreten",
    text: "Geh in einen Sprachkanal auf eurem Server oder starte einen Anruf in einer Direktnachricht oder Gruppe. Am Computer muss vorher die Hardwarebeschleunigung unter Einstellungen > Erweitert an sein. Discord braucht sie für jede Aktivität.",
  },
  {
    name: "Den App Launcher öffnen",
    text: "Klicke unten im Anruf auf den Knopf für den App Launcher und wähle Watch Together. Beim ersten Mal fragt Discord nach deiner Erlaubnis.",
  },
  {
    name: "Videos zur Playlist hinzufügen",
    text: "Such über die Suchleiste der Aktivität auf YouTube oder füge einen YouTube-Link ein und klicke auf +. Die Videos laufen in der Reihenfolge der Playlist.",
  },
  {
    name: "Freunde dazuholen",
    text: "Wer im selben Anruf ist, tritt der Aktivität bei und gibt beim ersten Mal ebenfalls die Erlaubnis.",
  },
];

const SOURCES = [
  {
    href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ",
    label: "Discord: Watch Together FAQ (Englisch)",
  },
  {
    href: "https://support-apps.discord.com/hc/en-us/articles/26593412574359-How-to-Use-Apps",
    label: "Discord: How to Use Apps (Englisch)",
  },
  {
    href: "https://support.discord.com/hc/de/articles/360040816151",
    label: "Discord: Go Live und Bildschirmübertragung",
  },
  {
    href: "https://support.discord.com/hc/de/articles/360058862134",
    label: "Discord: FAQ zur Bildschirmübertragung am Handy",
  },
  {
    href: "https://support.discord.com/hc/de/articles/4409494125719",
    label: "Discord: Geplante Events",
  },
];

const faq = [
  {
    question: "Wie macht man eine Watchparty auf Discord?",
    answer:
      "Es gibt drei Wege. Für YouTube startet ihr die Aktivität Watch Together in einem Sprachanruf. Um etwas vom eigenen Bildschirm zu zeigen, nutzt ihr Go Live. Für Filme und Serien bei Streamingdiensten bleibt ihr im Discord-Anruf und synchronisiert den Player jeder Person mit AniDachi in Chrome auf dem Computer.",
  },
  {
    question: "Was ist Discord Watch Together?",
    answer:
      "Watch Together ist eine Aktivität, die Discord selbst anbietet. Ihr schaut damit in einem Sprachanruf, einer Direktnachricht oder einer Gruppe zusammen YouTube. Jeder kann Videos zu einer gemeinsamen Playlist hinzufügen, und Discord hält die Wiedergabe gleich.",
  },
  {
    question: "Wie startet man Watch Together auf Discord?",
    answer:
      "Tritt einem Sprachanruf bei, klicke unten im Anruf auf den App Launcher, wähle Watch Together und gib die Erlaubnis. Dann suchst du auf YouTube oder fügst einen Link ein. Freunde im selben Anruf treten der Aktivität bei.",
  },
  {
    question: "Ist Discord Watch Together kostenlos?",
    answer:
      "In der Watch Together FAQ von Discord steht nichts von einer Gebühr. Die Aktivität spielt YouTube im eingebetteten Player, begrenzt die Wiedergabe in der Gruppe auf 180 Minuten pro Person und lässt keine Anmeldung bei YouTube zu. Auch mit YouTube Premium seht ihr deshalb Werbung.",
  },
  {
    question: "Warum hört Watch Together plötzlich auf?",
    answer:
      "Discord begrenzt die Wiedergabe auf 180 Minuten pro Person in der Gruppe oder 30 Minuten allein. Danach folgen 10 Minuten Pause. Eine Sitzung pausiert außerdem, wenn 30 Minuten lang niemand die Aktivität benutzt.",
  },
  {
    question: "Warum höre ich in Watch Together keinen Ton?",
    answer:
      "Watch Together spielt den Ton über die Audioausgabe deines Betriebssystems ab. Die kann ein anderes Gerät sein als das, das Discord für Stimmen nutzt. Stell die Ausgabe über das Lautsprechersymbol in der Windows-Taskleiste oder in den Systemeinstellungen am Mac um.",
  },
  {
    question: "Wie schaut man Filme zusammen auf Discord?",
    answer:
      "Bleibt im Discord-Anruf und spielt denselben Film jeweils im eigenen Streaming-Konto in Chrome ab. AniDachi hält die Player synchron. Go Live von Netflix oder Crunchyroll zeigt meist nur ein schwarzes Bild, und Watch Together spielt nur YouTube.",
  },
  {
    question: "Kann man Netflix oder Crunchyroll auf Discord streamen?",
    answer:
      "Nicht zuverlässig. Beide Dienste schützen ihr Video mit DRM, deshalb bleibt die Übertragung meist schwarz. Laut Discord lässt sich Netflix in der Handy-App gar nicht teilen. Wenn jeder im eigenen Player schaut, tritt das Problem nicht auf.",
  },
  {
    question: "Wie viele Leute passen in eine Watchparty auf Discord?",
    answer: `Ein Go-Live-Stream erlaubt 50 Zuschauer plus die Person, die streamt. Ein geplantes Event in einem Sprachkanal ist auf 99 Teilnehmer begrenzt. In einen AniDachi-Raum passen ${DE_ROOM_SIZES}.`,
  },
  {
    question: "Müssen wir den Discord-Anruf verlassen, um AniDachi zu nutzen?",
    answer:
      "Nein. Bleibt im Discord-Anruf, wenn eure Gruppe dort redet, und lasst das Mikrofon in AniDachi aus. AniDachi kümmert sich dann nur um die Synchronisation, den Chat und die Reaktionen im Player.",
  },
  {
    question: "Läuft AniDachi in der Discord-App?",
    answer:
      "Nein. AniDachi ist eine Chrome-Erweiterung, keine Discord-Aktivität und kein Bot. Das Video läuft im Chrome-Tab jeder Person, und Discord bleibt daneben für die Stimmen offen.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "step-by-step", label: "Watchparty auf Discord", level: 2 },
  { id: "three-ways", label: "Drei Wege im Vergleich", level: 2 },
  { id: "which", label: "Welcher Weg passt?", level: 2 },
  { id: "watch-together", label: "Discord Watch Together", level: 2 },
  { id: "movies", label: "Filme auf Discord", level: 2 },
  { id: "checklist", label: "Wer braucht was?", level: 2 },
  { id: "setup", label: "Nach Dienst", level: 2 },
  { id: "server-events", label: "Tipps für Server", level: 2 },
  { id: "phone", label: "Handy", level: 2 },
  { id: "sources", label: "Quellen", level: 2 },
  { id: "faq", label: "Häufige Fragen", level: 2 },
];

export default function GermanDiscordWatchPartyPage() {
  return (
    <>
      <HowToJsonLd
        name="So startet ihr eine Watchparty auf Discord"
        description="Discord für die Stimmen nutzen und die Streaming-Player in Chrome mit AniDachi synchron halten."
        steps={howToSteps}
      />
      <HubLandingLayout
        locale="de"
        breadcrumbs={[
          { name: "Startseite", url: "/de" },
          { name: "Discord Watchparty", url: PAGE_PATH },
        ]}
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-12-17"
        dateModified="2026-12-18"
        faq={faq}
        headings={tocHeadings}
        articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
        h1="Discord Watch Together: Watchparty auf Discord"
        heroLead="Discord bleibt für die Stimmen. AniDachi hält das Video synchron."
        heroCtaLabel={CTA_LABEL}
        heroWorksOn={["eurem Discord-Anruf", ...homePlatforms.map(name => platformLabel(name, "de"))]}
        answer={
          <>
            <strong>
              Discord Watch Together ist die eingebaute Aktivität für YouTube. Für eine Watchparty auf
              Discord gibt es noch zwei Wege: Go Live, also Bildschirm teilen, oder Discord für die
              Stimmen und eine Erweiterung, die das Video synchron hält.
            </strong>{" "}
            Für Filme und Serien bei Netflix oder Crunchyroll nehmt ihr den dritten Weg: AniDachi hält
            in Chrome den Player jeder Person auf derselben Stelle, und ihr redet weiter auf Discord.
          </>
        }
        steps={{
          id: "step-by-step",
          heading: "So startet ihr eine Watchparty auf Discord",
          intro: "Discord trägt die Stimmen. Das Bild kommt aus dem eigenen Konto jeder Person.",
          items: howToSteps,
        }}
      >
        <h2 id="three-ways" className="scroll-mt-24">
          Watch Together, Go Live oder AniDachi im Vergleich
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Die meisten Gruppen sind sowieso auf Discord. Die Frage ist also, wie das Video zu allen
          kommt. Discord hat zwei eigene Wege, und beide haben Grenzen, die bei einer ganzen Folge oder
          einem Film wichtig werden. Die Tabelle vergleicht sie mit dem dritten Weg: Discord zum Reden,
          und jeder schaut im eigenen Streaming-Konto.
        </p>
        <ResponsiveCompareTable
          locale="de"
          columns={[
            { id: "activity", label: "Aktivität Watch Together" },
            { id: "golive", label: "Go Live" },
            { id: "anidachi", label: "Discord-Stimmen + AniDachi", highlight: true },
          ]}
          rows={[
            {
              feature: "Was ihr schauen könnt",
              values: {
                activity: "Nur YouTube",
                golive: "Jedes Fenster oder den ganzen Bildschirm",
                anidachi: "Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu über Disney+ und HBO Max",
              },
            },
            { feature: "Netflix und Crunchyroll", values: { activity: "no", golive: "Meist schwarz (DRM)", anidachi: "yes" } },
            {
              feature: "Woher das Video kommt",
              values: { activity: "Eingebetteter YouTube-Player", golive: "Upload der Person, die streamt", anidachi: "Eigenes Konto jeder Person" },
            },
            {
              feature: "Bildqualität",
              values: { activity: "Eingebetteter Player", golive: "Bis 720p und 30 fps, mit Nitro bis 4K und 60 fps", anidachi: "Eigener Stream jeder Person" },
            },
            {
              feature: "Zeitlimit",
              values: {
                activity: "180 Min. pro Person in der Gruppe (30 allein), dann 10 Min. Pause",
                golive: "Keines angegeben",
                anidachi: "Free: 30 Min. am Tag für den Gastgeber; Plus und Pro ohne Limit",
              },
            },
            {
              feature: "Personen",
              values: { activity: "Nicht angegeben", golive: "50 Zuschauer plus die Person, die streamt", anidachi: ROOM_LIST },
            },
            {
              feature: "Kosten",
              values: {
                activity: "Laut Discord keine Gebühr",
                golive: "Kostenlos, Nitro für bessere Qualität",
                anidachi: "Freunde kostenlos; Free mit 30 Min. am Tag, Plus und Pro bezahlt",
              },
            },
          ]}
        />
        <p className="mb-6 text-sm leading-relaxed text-ani-muted">
          Gut zu wissen: Watch Together kann sich nicht bei YouTube anmelden, deshalb seht ihr auch mit
          Premium Werbung. Die Aktivität läuft in Discord am Computer, im Browser und am Handy. Go Live
          geht ebenfalls auf allen drei, und nur die Person, die streamt, meldet sich beim Dienst an.
          Bei AniDachi nutzt jeder sein eigenes Login, allerdings nur in Chrome auf dem Computer.
        </p>

        <h2 id="which" className="scroll-mt-24">
          Welcher Weg passt zu eurem Abend?
        </h2>
        <SeoGuideOptions
          options={[
            {
              title: "YouTube-Clips und Musikvideos: Watch Together",
              body: (
                <>
                  Die Aktivität ist in Discord eingebaut, läuft auch am Handy, und jeder kann Videos zur
                  gemeinsamen Playlist hinzufügen. Andere Seiten kann sie nicht öffnen, und lange Abende
                  stoßen an das Limit von 180 Minuten. Einrichtung und Hilfe stehen{" "}
                  <a href="#watch-together">weiter unten</a>.
                </>
              ),
            },
            {
              title: "Schnell etwas zeigen: Go Live",
              body: (
                <>
                  Gut für ein Spiel, eine Webseite oder einen kurzen Clip ohne Kopierschutz. Alle sehen
                  den Upload einer Person, also hängen Bild und Verzögerung von deren Verbindung ab.
                </>
              ),
            },
            {
              title: "Anime, Filme und ganze YouTube-Videos: Discord plus AniDachi",
              body: (
                <>
                  Jeder spielt denselben Titel im eigenen Konto in Chrome ab, und AniDachi hält die
                  Player zusammen. Geredet wird weiter auf Discord. Nur dieser Weg funktioniert mit
                  Netflix und Crunchyroll. AniDachi ist eine{" "}
                  <Link href="/de/watchparty-app">Watchparty-App</Link>, derselbe Raum geht also auch
                  ohne Discord.
                </>
              ),
              highlight: true,
            },
          ]}
        />
        <p className="mb-6 leading-relaxed text-ani-muted">
          Für den synchronen Raum braucht jeder Chrome auf dem Computer und eigenen Zugang zum Titel.{" "}
          {DE_PRICING_FREE20_SUMMARY} Freunde am Handy können im Discord-Anruf bleiben und separat
          schauen.
        </p>

        <h2 id="watch-together" className="scroll-mt-24">
          Discord Watch Together: so funktioniert die Aktivität
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Watch Together ist eine der Aktivitäten von Discord. Das sind kleine Apps, die sich direkt im
          Anruf öffnen. Alle bauen zusammen eine YouTube-Playlist, und Discord hält Abspielen und Pause
          gleich, am Computer und am Handy. So startet ihr sie:
        </p>
        <ol className="mb-6 list-decimal space-y-2 pl-6 leading-relaxed text-ani-muted">
          {watchTogetherSteps.map(step => (
            <li key={step.name}>
              <strong className="text-ani-text">{step.name}.</strong> {step.text}
            </li>
          ))}
        </ol>
        <p className="mb-6 leading-relaxed text-ani-muted">
          <strong className="text-ani-text">Hosting oder Sharing.</strong> Wer Watch Together startet,
          ist Host und steuert Abspielen, Pause, Spulen, Überspringen und die Reihenfolge der Playlist.
          Die anderen können trotzdem Videos hinzufügen. Im Modus Sharing steuern alle Playlist und
          Video, und was eine Person macht, gilt für alle. Discord empfiehlt Hosting für große Gruppen
          und Sharing für kleine. Am Handy wechselt der Host den Modus mit dem Schloss-Symbol im Tab
          Playlist.
        </p>
        <HubFeatureGrid
          items={[
            {
              title: "Es hört nach einer Weile auf",
              body: "In der Gruppe ist die Wiedergabe auf 180 Minuten pro Person begrenzt, allein auf 30 Minuten. Danach kommen 10 Minuten Pause. Der Zähler gilt über alle Server und Anrufe hinweg. Wenn der Host keine Zeit mehr hat, gibt Discord die Rolle an jemanden mit Restzeit weiter, und der erste Host bekommt sie nicht zurück. Nach 30 Minuten ohne Eingabe pausiert die Sitzung ebenfalls.",
            },
            {
              title: "Werbung trotz YouTube Premium",
              body: "Watch Together nutzt den eingebetteten YouTube-Player und erlaubt keine Anmeldung bei YouTube. Die Vorteile von Premium gelten in der Aktivität deshalb nicht.",
            },
            {
              title: "Ihr hört euch, aber nicht das Video",
              body: "Die Aktivität spielt den Ton über die Audioausgabe des Betriebssystems ab. Wenn Discord für Stimmen ein anderes Gerät nutzt, stellt die Ausgabe im System um, nicht in Discord.",
            },
            {
              title: "Der Knopf fehlt",
              body: "Vielleicht hat ein Admin die Berechtigung für Aktivitäten (Use Activities) für deine Rolle, den Kanal oder die Kategorie ausgeschaltet. Am Computer braucht Discord außerdem die Hardwarebeschleunigung, bevor eine Aktivität startet.",
            },
          ]}
        />
        <p className="mb-6 leading-relaxed text-ani-muted">
          Nehmt Watch Together für eine Playlist mit kurzen YouTube-Videos. Für ganze Videos auf
          youtube.com, jeder im eigenen angemeldeten Konto und ohne Limit von 180 Minuten, nutzt ihr
          Discord für die Stimmen und einen AniDachi-Raum für das Video. Shorts, eingebettete Videos und
          die YouTube-App gehen damit nicht. Mehr dazu steht unter{" "}
          <Link href="/de/youtube-watchparty">YouTube Watchparty</Link>.
        </p>

        <h2 id="movies" className="scroll-mt-24">
          Filme auf Discord streamen: was wirklich geht
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Beim Filmabend kommen die eingebauten Wege von Discord an ihre Grenzen. Watch Together spielt
          nur YouTube. Go Live von einem Streamingdienst zeigt euren Freunden meist ein schwarzes Bild,
          weil Netflix, Crunchyroll und die anderen großen Dienste ihr Video mit DRM schützen. Warum das
          so ist und was dagegen hilft, erklärt{" "}
          <Link href={NETFLIX_DISCORD}>Netflix auf Discord streamen</Link>. Für eine eigene Videodatei
          oder eine Seite ohne Kopierschutz funktioniert Go Live, in der Qualität des Uploads der Person,
          die streamt.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Für Filme von Streamingdiensten teilt ihr die Arbeit genauso auf wie bei Serien: Alle bleiben
          im Discord-Anruf für die Stimmen, jeder spielt denselben Film im eigenen Konto in Chrome ab,
          und AniDachi hält die Player synchron. Jeder braucht eigenen Zugang zum Film, und der Film muss
          im eigenen Land verfügbar sein. Weil niemand etwas überträgt, sieht jeder das Bild in der
          Qualität seines eigenen Abos.
        </p>

        <HubCtaBand
          pagePath={PAGE_PATH}
          href={DE_INSTALL_HUB_PATH}
          ctaLabel={CTA_LABEL}
          heading="Eure nächste Watchparty auf Discord"
          body="Bleibt im Discord-Anruf. AniDachi installieren, Folge öffnen, Link posten. 30 Minuten am Tag kostenlos, Freunde treten kostenlos bei."
        />

        <h2 id="checklist" className="scroll-mt-24">
          Was jeder braucht und wer was bezahlt
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Bei einer Watchparty auf Discord gibt es zwei getrennte Kosten, die oft verwechselt werden:
          den Zugang zum Video und das Tool, das alles synchron hält. Discord-Anrufe und Go Live sind
          kostenlos, Nitro verbessert nur die Qualität beim Teilen, und in der Watch Together FAQ steht
          nichts von einer Gebühr. Beim Video kommt es auf den Dienst an.
        </p>
        <HubFeatureGrid
          items={[
            {
              title: "Ein Discord-Konto für alle, die reden",
              body: "Die Stimmen laufen gleich, egal welcher Weg das Video trägt. Niemand muss den Server oder Kanal wechseln.",
            },
            {
              title: "Eigener Zugang zum Dienst",
              body: "Bei Netflix und Crunchyroll meldet sich jeder im eigenen Konto an, und der Titel muss im eigenen Land verfügbar sein. Laut Nutzungsbedingungen von Netflix ist ein Konto für einen Haushalt. Die meisten YouTube-Videos brauchen kein Abo.",
            },
            {
              title: "Chrome auf dem Computer für AniDachi",
              body: "AniDachi ist eine Chrome-Erweiterung für den Computer. Freunde am Handy können im Discord-Anruf bleiben, aber dem synchronen Raum nicht vom Handy aus beitreten.",
            },
            {
              title: "Kostenlos starten, oder Plus und Pro",
              body: `${DE_PRICING_FREE20_SUMMARY} Alle anderen treten kostenlos bei und brauchen nur die Erweiterung.`,
            },
          ]}
        />
        <p className="mb-6 leading-relaxed text-ani-muted">
          Für fünf Freunde, die Crunchyroll schauen, heißt das: fünf Crunchyroll-Konten und ein
          AniDachi-Gastgeber mit Plus oder Pro. Free reicht für bis zu {DE_FREE_ROOM} Personen inklusive
          Gastgeber, für diese Gruppe also nicht. Ein YouTube-Abend mit der Aktivität kostet gar nichts,
          mit ihren Grenzen. Preise und Raumgrößen stehen unter{" "}
          <Link href="/de/preise">Preise: Free, Plus und Pro</Link>.
        </p>

        <h2 id="setup" className="scroll-mt-24">
          Watchparty auf Discord nach Streamingdienst
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Auf Discord läuft es jedes Mal gleich: Sprachkanal öffnen oder Anruf in einer Direktnachricht
          oder Gruppe starten. Was sich ändert, ist der Ort, an dem das Video läuft. Am besten fügt jeder
          schon vor dem ersten Abend <Link href="/de/erweiterung">AniDachi zu Chrome hinzu</Link>, damit
          niemand während des Intros noch etwas installiert.
        </p>
        <HubFeatureGrid
          columns={3}
          items={[
            {
              id: "crunchyroll",
              title: "Crunchyroll auf Discord",
              body: (
                <>
                  Go Live zeigt beim Player meist nur Schwarz, und Watch Together kann Crunchyroll nicht
                  öffnen. Jeder öffnet dieselbe Folge im eigenen Konto in Chrome, der Gastgeber erstellt
                  den Raum und postet den Link auf Discord. Mehr:{" "}
                  <Link href="/de/crunchyroll-watchparty">Crunchyroll Watchparty</Link>.
                </>
              ),
            },
            {
              id: "youtube",
              title: "YouTube auf Discord",
              body: (
                <>
                  Watch Together passt für eine gemeinsame Playlist mit kurzen Videos. Für ganze Videos
                  auf youtube.com nehmt ihr AniDachi: eigenes Konto, eigene Qualität und kein Limit von
                  180 Minuten. Mehr: <Link href="/de/youtube-watchparty">YouTube Watchparty</Link>.
                </>
              ),
            },
            {
              id: "netflix",
              title: "Netflix auf Discord",
              body: (
                <>
                  Netflix wird beim Teilen am Computer schwarz und lässt sich laut Discord in der
                  Handy-App gar nicht teilen. Also wieder: Discord für die Stimmen, jeder im eigenen
                  Netflix in Chrome, ein AniDachi-Raum. Anleitung:{" "}
                  <Link href={NETFLIX_DISCORD}>Netflix auf Discord streamen</Link>.
                </>
              ),
            },
            {
              id: "prime-video",
              title: "Prime Video auf Discord",
              body: (
                <>
                  Prime Video ist ebenfalls geschützt, das Teilen zeigt meist Schwarz. Jeder öffnet den
                  Titel im eigenen Amazon-Konto, Leihfilme leiht jeder selbst. Mehr:{" "}
                  <Link href="/de/prime-video-watchparty">Prime Video Watchparty</Link>.
                </>
              ),
            },
            {
              id: "disney-plus",
              title: "Disney+ auf Discord",
              body: (
                <>
                  Disney+ hat GroupWatch 2023 eingestellt, und beim Teilen bleibt das Bild schwarz. Jeder
                  spielt den Titel im eigenen Disney+ ab, auch in Abos mit Werbung. Mehr:{" "}
                  <Link href="/de/disney-plus-watchparty">Disney Plus Watchparty</Link>.
                </>
              ),
            },
            {
              id: "hbo-max",
              title: "HBO Max und Hulu auf Discord",
              body: (
                <>
                  Beide werden beim Teilen schwarz. HBO Max läuft auf hbomax.com, Hulu-Titel öffnen sich
                  in Disney+. Mehr: <Link href="/de/hbo-max-watchparty">HBO Max Watchparty</Link> und{" "}
                  <Link href="/de/hulu-watchparty">Hulu Watchparty</Link>.
                </>
              ),
            },
          ]}
        />

        <h2 id="server-events" className="scroll-mt-24">
          Tipps für eine Watchparty auf eurem Discord-Server
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Ein wöchentlicher Anime-Abend auf dem Server läuft besser mit ein bisschen Planung. Das hier
          geht am häufigsten schief, und so beugt ihr vor.
        </p>
        <HubFeatureGrid
          items={[
            {
              title: "Plant den Abend als Discord-Event",
              body: "Mit geplanten Events sehen Mitglieder die Uhrzeit und bekommen eine Nachricht, wenn es losgeht. Events in einem Sprachkanal sind auf 99 Teilnehmer begrenzt, und ihr braucht die Berechtigung, Events zu erstellen (Create Events).",
            },
            {
              title: "Passt den Raum an die Gruppe an",
              body: `In einen AniDachi-Raum passen ${ROOM_LIST}. Für einen größeren Abend startet ihr zwei Räume mit zwei Gastgebern bei derselben Folge.`,
            },
            {
              title: "Prüft den Zugang einen Tag vorher",
              body: "Jeder braucht ein eigenes Konto beim Dienst, und das Angebot ist je nach Land anders. Postet Titel und Folge vorher, damit alle prüfen können, ob er bei ihnen läuft.",
            },
            {
              title: "Ein Sprachkanal, und dabei bleiben",
              body: "Wenn die Gruppe auf Discord redet, bleibt das Mikrofon in AniDachi aus. Wenn ihr die Anrufe in AniDachi nutzt, hält Push-to-Talk (Taste V gedrückt halten) Nebengeräusche aus leisen Szenen heraus.",
            },
            {
              title: "Kopfhörer nutzen",
              body: "Mit offenen Lautsprechern landet der Ton der Folge im Mikrofon, und alle hören ihn doppelt und leicht versetzt.",
            },
            {
              title: "Den Link nur in der Gruppe teilen",
              body: "Postet den Raumlink im Textkanal des Events oder in einem privaten Thread, nicht in einem öffentlichen Ankündigungskanal.",
            },
            {
              title: "Erst die Rollen prüfen",
              body: "Go Live braucht im Sprachkanal die Berechtigung für Video, Watch Together die für Aktivitäten. Wenn jemand den Knopf nicht sieht, prüft zuerst die Rolle.",
            },
            {
              title: "Der Gastgeber gibt das Startsignal",
              body: "Der Gastgeber drückt auf Play, sobald der Raum alle anzeigt. Wer später kommt, öffnet denselben Titel, tritt über den Link bei und landet an der aktuellen Stelle.",
            },
          ]}
        />

        <h2 id="phone" className="scroll-mt-24">
          Watchparty auf Discord am Handy
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Watch Together und Go Live gibt es auch in der Discord-App am Handy. Netflix lässt sich laut
          Discord am Handy aber gar nicht teilen. {DE_DESKTOP_ONLY} Wer am Handy ist, bleibt im
          Discord-Anruf und redet mit. Für das synchrone Bild öffnet er den Einladungslink am Computer.
        </p>

        <h2 id="sources" className="scroll-mt-24">
          Quellen
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-ani-muted">
          Angaben zu Discord laut den Hilfeseiten von Discord, geprüft am 30. November 2026:{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
                {source.label}
              </a>
            </span>
          ))}
          . AniDachi ist nicht mit Discord, Netflix, Crunchyroll oder YouTube verbunden.
        </p>

        <h2 id="more" className="scroll-mt-24">
          Mehr Watchpartys
        </h2>
        <SeoGuideRelated
          links={[
            { href: NETFLIX_DISCORD, label: "Netflix auf Discord streamen" },
            { href: "/de/youtube-watchparty", label: "YouTube Watchparty" },
            { href: "/de/crunchyroll-watchparty", label: "Crunchyroll Watchparty" },
            { href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
            { href: "/de/watchparty-app", label: "Watchparty-App: Filme zusammen schauen" },
            { href: "/de/watch2gether-alternative", label: "Watch2Gether Alternative" },
            { href: "/de", label: "Watchparty mit AniDachi" },
          ]}
        />
      </HubLandingLayout>
    </>
  );
}
