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
  DE_FREE_ROOM,
  DE_OG_LOCALE,
  DE_PLUS_ROOM,
  DE_PRICING_FREE20_SUMMARY,
  DE_PRO_ROOM,
} from "@/lib/locale/de-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * German HBO Max hub (ANI-121, 18 Dec 2026). English partner: /hbo-max-watch-party.
 * Keyword Planner exact, German, DE/AT/CH, 17 Dec 2026: "hbo max watch party" 30.
 * Launch facts (web search, 18 Dec 2026): HBO Max started in Germany, Austria and Switzerland on
 * 13 Jan 2026 (Warner Bros. Discovery press release); it is also sold as a Prime Video channel in
 * Germany and Austria, and in a bundle with RTL+ in Germany. No HBO Max prices on this page.
 * SharePlay, Discord and Teleparty facts come from the English page; Teleparty prices checked
 * 17 Dec 2026. Prime Video channels: lib/product-facts.ts (Prime Video scope).
 */
const PAGE_PATH = "/de/hbo-max-watchparty";
const PAGE_TITLE = "HBO Max Watch Party: HBO Max zusammen schauen";
const PAGE_DESCRIPTION =
  "HBO Max Watch Party: So schaut ihr HBO Max zusammen in Chrome, auch im Abo mit Werbung. Jeder im eigenen Konto, synchron, mit Chat und Anruf.";
const CTA_LABEL = "HBO Max Watchparty starten";
const NETFLIX_DISCORD = "/de/netflix-auf-discord-streamen";
const otherPlatforms = homePlatforms.filter(name => name !== "HBO Max").map(name => platformLabel(name, "de"));

/** Card arrays sit above the metadata: the title guard reads the first `title:` after it. */
const accountCards = [
  {
    title: "Jedes Abo",
    body: "Wer ein Abo mit Werbung hat, sitzt im selben Raum wie Freunde ohne Werbung.",
  },
  {
    title: "Anruf inklusive",
    body: "Chat, Reaktionen, Sprache und Video sind direkt neben dem Player.",
  },
  {
    title: "Freunde kostenlos",
    body: "Nur das AniDachi-Abo des Gastgebers bestimmt, wie viele in den Raum passen.",
  },
];

const fixes = [
  {
    title: "Titel fehlt bei einem Freund",
    body: "Das Angebot von HBO Max ist nicht in jedem Land gleich. Wohnt ein Freund woanders, findet er den Film vielleicht nicht. Wählt dann etwas, das alle öffnen können, und prüft das vor dem Abend.",
  },
  {
    title: "Werbung im Abo",
    body: "Im Abo mit Werbung kommen Werbepausen. AniDachi hält den Raum trotzdem synchron, also wartet kurz, bis die Pause vorbei ist.",
  },
  {
    title: "Falsche Seite",
    body: "AniDachi braucht den Player. Wer noch auf der Startseite oder der Infoseite eines Titels ist, drückt zuerst auf Abspielen.",
  },
  {
    title: "Andere Folge",
    body: "Sagt Staffel und Folge laut an. Folge 2 lässt sich nicht mit Folge 3 synchronisieren.",
  },
  {
    title: "Profil",
    body: "Ein Kinderprofil kann Titel ausblenden. Wechselt zu einem Profil, das den Titel zeigt.",
  },
  {
    title: "Player hängt hinterher",
    body: "Lade den HBO-Max-Tab einmal neu und tritt dem Raum über den Link wieder bei. Nutzt Chrome auf dem Computer, nicht Safari oder die HBO-Max-App.",
  },
];

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: languageAlternates({ en: "/hbo-max-watch-party", de: PAGE_PATH }, "de"),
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

/** SharePlay and Teleparty facts from the English page (checked 30 Nov 2026; Teleparty prices 17 Dec 2026). */
const SOURCES = [
  { href: "https://help.hbomax.com/us/Answer/Detail/000002582", label: "HBO-Max-Hilfe: SharePlay (Englisch)" },
  {
    href: "https://www.engadget.com/maxs-shareplay-feature-for-ios-is-now-available-to-all-ad-free-subscribers-040624031.html",
    label: "Engadget: SharePlay für Abos ohne Werbung (Englisch)",
  },
  { href: "https://www.teleparty.com/support", label: "Teleparty Support-FAQ" },
];

const howToSteps = [
  DE_HUB_INSTALL_STEP,
  {
    name: "HBO-Max-Titel öffnen",
    text: "Melde dich in Chrome auf hbomax.com mit deinem eigenen Konto an und starte den Film oder die Folge, sodass der Player zu sehen ist.",
  },
  {
    name: "Raum erstellen",
    text: "Klicke oben rechts im Player auf die AniDachi-Kapsel und wähle „Raum erstellen“.",
  },
  {
    name: "Einladungslink teilen",
    text: "Schick den Link in euren Gruppenchat. Deine Freunde treten kostenlos bei, öffnen denselben Titel in ihrem eigenen HBO Max und schauen synchron mit dir.",
  },
];

const faq = [
  {
    question: "Hat HBO Max eine Watchparty-Funktion?",
    answer:
      "Nur über SharePlay von Apple. Laut der US-Hilfeseite von HBO Max braucht dafür jeder ein iPhone, iPad, Apple TV oder Apple Vision Pro, ein Abo ohne Werbung und ein Erwachsenenprofil. Eine Sitzung fasst bis zu 32 Personen. Am Computer oder im Abo mit Werbung nutzt ihr eine Erweiterung wie AniDachi.",
  },
  {
    question: "Gibt es HBO Max in Deutschland?",
    answer:
      "Ja, seit dem 13. Januar 2026, auch in Österreich und der Schweiz. In Deutschland und Österreich könnt ihr HBO Max auch als Kanal in Prime Video buchen. In Deutschland gibt es außerdem ein Paket mit RTL+.",
  },
  {
    question: "Wie kann man HBO Max mit Freunden online schauen?",
    answer:
      "Installiere AniDachi in Chrome auf dem Computer, öffne den Titel auf hbomax.com, erstelle einen Raum und schick den Link. Jeder spielt den Titel im eigenen Konto ab, und Abspielen, Pause und Spulen bleiben synchron.",
  },
  {
    question: "Funktioniert eine HBO Max Watch Party mit Werbung?",
    answer:
      "Ja. AniDachi hält den Raum auch im HBO-Max-Abo mit Werbung synchron. SharePlay, die Funktion von HBO Max selbst, braucht ein Abo ohne Werbung.",
  },
  {
    question: "Braucht jeder ein eigenes HBO Max?",
    answer:
      "Ja. Jeder Player spielt den Titel selbst ab, deshalb braucht jeder Zuschauer HBO Max und Zugriff auf denselben Titel in seinem Land. Dem AniDachi-Raum treten Freunde kostenlos bei.",
  },
  {
    question: "Funktioniert Teleparty mit HBO Max?",
    answer:
      "Ja. Mit der kostenlosen Version von Teleparty laufen HBO-Max-Partys mit synchroner Wiedergabe und Textchat. Für Sprach- und Videochat braucht der Gastgeber Teleparty Premium: 6,59 $ im Monat oder 47,88 $ im Jahr, Stand 17. Dezember 2026. Bei AniDachi ist der Anruf in jedem Raum dabei.",
  },
  {
    question: "Kann man HBO Max auf Discord streamen?",
    answer:
      "Mit Bild meistens nicht. HBO Max schützt sein Video mit DRM, deshalb sehen Freunde beim Teilen in Discord oft nur ein schwarzes Bild mit Ton. Bleibt für die Stimmen in Discord und lasst jeden den Titel im eigenen Konto abspielen.",
  },
  {
    question: "Kann man HBO Max auf dem Handy zusammen schauen?",
    answer: `Mit AniDachi nicht. ${DE_DESKTOP_ONLY} Auf Apple-Geräten gibt es SharePlay, wenn alle ein Abo ohne Werbung haben.`,
  },
];

const tocHeadings: TocHeading[] = [
  { id: "how-to-watch", label: "HBO Max zusammen schauen", level: 2 },
  { id: "dach", label: "HBO Max in Deutschland", level: 2 },
  { id: "shareplay", label: "Hat HBO Max eine Watchparty?", level: 2 },
  { id: "compare", label: "Im Vergleich", level: 2 },
  { id: "teleparty", label: "Teleparty auf HBO Max", level: 2 },
  { id: "account", label: "Braucht jeder HBO Max?", level: 2 },
  { id: "not-working", label: "Wenn es nicht klappt", level: 2 },
  { id: "discord", label: "HBO Max auf Discord", level: 2 },
  { id: "faq", label: "Häufige Fragen", level: 2 },
];

export default function GermanHboMaxWatchPartyPage() {
  return (
    <>
      <HowToJsonLd
        name="So startest du eine HBO Max Watch Party"
        description="HBO Max in Chrome synchron mit Freunden schauen, jeder mit eigenem HBO-Max-Konto."
        steps={howToSteps}
      />
      <HubLandingLayout
        locale="de"
        breadcrumbs={[
          { name: "Startseite", url: "/de" },
          { name: "HBO Max Watchparty", url: PAGE_PATH },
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
          { name: "Netflix auf Discord streamen", url: NETFLIX_DISCORD, position: 2 },
          { name: "YouTube Watchparty", url: "/de/youtube-watchparty", position: 3 },
        ]}
        h1="HBO Max Watch Party: Serien und Filme zusammen schauen"
        heroLead="HBO Max gibt es jetzt auch bei uns. AniDachi bringt die Watchparty dazu, in Chrome und in jedem Abo."
        heroCtaLabel={CTA_LABEL}
        heroWorksOn={["HBO Max", ...otherPlatforms]}
        answer={
          <>
            <strong>
              Eine HBO Max Watch Party geht mit AniDachi in Chrome auf dem Computer, auch im Abo
              mit Werbung: Jeder schaut im eigenen HBO-Max-Konto, und AniDachi hält alle Player
              synchron. HBO Max selbst bietet nur SharePlay an, und das braucht Apple-Geräte und
              ein Abo ohne Werbung.
            </strong>{" "}
            Im Raum gibt es Chat, Reaktionen, Sprach- und Videoanruf. Freunde treten kostenlos bei.
          </>
        }
        steps={{
          id: "how-to-watch",
          heading: "So schaut ihr HBO Max zusammen",
          intro:
            "Jeder öffnet hbomax.com im eigenen Chrome-Tab und im eigenen Konto. AniDachi sorgt dafür, dass alle an derselben Stelle sind.",
          items: howToSteps,
        }}
      >
        <h2 id="dach" className="scroll-mt-24">
          HBO Max in Deutschland, Österreich und der Schweiz
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          HBO Max ist am 13. Januar 2026 in Deutschland, Österreich und der Schweiz gestartet. Das
          steht in einer Pressemitteilung von Warner Bros. Discovery vom selben Tag.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Es gibt mehrere Wege zum Abo. Ihr könnt HBO Max direkt buchen. In Deutschland und
          Österreich gibt es HBO Max auch als Kanal in Prime Video, und in Deutschland zusätzlich
          ein Paket mit RTL+. Für AniDachi zählt, wo der Titel abspielt: auf hbomax.com oder im
          Prime-Video-Player, beides in Chrome. AniDachi läuft auch bei Kanälen in Prime Video. Am
          einfachsten ist es, wenn alle in der Gruppe denselben Weg nutzen.
        </p>

        <h2 id="shareplay" className="scroll-mt-24">
          Hat HBO Max eine eigene Watchparty?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          <strong>Nur auf Apple-Geräten, über SharePlay.</strong> Die US-Hilfeseite von HBO Max
          sagt: Jeder in einer SharePlay-Sitzung braucht ein iPhone, iPad, Apple TV oder Apple
          Vision Pro, ein Abo ohne Werbung und ein Erwachsenenprofil. Eine Sitzung fasst bis zu 32
          Personen. Abspielen und Pause teilt ihr, Lautstärke und Untertitel stellt jeder selbst
          ein.
        </p>
        <p className="mb-6 leading-relaxed text-ani-muted">
          SharePlay funktioniert also nicht am Computer, nicht auf Android und nicht im Abo mit
          Werbung. Am Computer springt AniDachi ein: Es läuft auf hbomax.com in Chrome, in jedem
          Land, in dem es HBO Max gibt, und bleibt auch während der Werbung synchron.
        </p>

        <h2 id="compare" className="scroll-mt-24">
          AniDachi, Teleparty, SharePlay und Discord im Vergleich
        </h2>
        <ResponsiveCompareTable
          locale="de"
          columns={[
            { id: "anidachi", label: "AniDachi", highlight: true },
            { id: "teleparty", label: "Teleparty" },
            { id: "shareplay", label: "HBO Max SharePlay" },
            { id: "discord", label: "Discord-Bildschirmübertragung" },
          ]}
          rows={[
            {
              feature: "Wo es läuft",
              values: {
                anidachi: "Chrome auf dem Computer",
                teleparty: "Browser-Erweiterung; Apps fürs Handy",
                shareplay: "iPhone, iPad, Apple TV, Vision Pro",
                discord: "Anruf am Computer",
              },
            },
            {
              feature: "Abo mit Werbung",
              values: { anidachi: "yes", teleparty: "yes", shareplay: "Nein, nur ohne Werbung", discord: "yes" },
            },
            {
              feature: "Bild",
              values: {
                anidachi: "Eigener Player jeder Person",
                teleparty: "Eigener Player jeder Person",
                shareplay: "Eigener Player jeder Person",
                discord: "Meist schwarz (Video mit DRM)",
              },
            },
            {
              feature: "Sprach- und Videoanruf",
              values: {
                anidachi: "Im Raum enthalten",
                teleparty: "Nur mit Premium",
                shareplay: "Über FaceTime",
                discord: "Ja, im Anruf",
              },
            },
            {
              feature: "Personen pro Party",
              values: {
                anidachi: `Bis zu ${DE_FREE_ROOM} (Free), ${DE_PLUS_ROOM} (Plus) oder ${DE_PRO_ROOM} (Pro)`,
                teleparty: "Über 1.000",
                shareplay: "Bis zu 32",
                discord: "Bis zu 50 Zuschauer pro Go-Live-Stream",
              },
            },
            {
              feature: "Kosten für den Gastgeber",
              values: {
                anidachi: DE_PRICING_FREE20_SUMMARY,
                teleparty: "Kostenlose Stufe; Premium 6,59 $ im Monat",
                shareplay: "Im HBO-Max-Abo ohne Werbung enthalten",
                discord: "Kostenlos; Nitro für bessere Qualität",
              },
            },
          ]}
        />

        <h2 id="teleparty" className="scroll-mt-24">
          Teleparty auf HBO Max
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Teleparty kann HBO-Max-Partys schon in der kostenlosen Version, mit synchroner
          Wiedergabe und Textchat. Für Sprach- und Videochat braucht der Gastgeber Teleparty
          Premium: 6,59 $ im Monat oder 47,88 $ im Jahr, laut Support-FAQ am 17. Dezember 2026.
          Auch bei Teleparty braucht jeder Teilnehmer ein eigenes HBO-Max-Konto. Teleparty passt
          besser, wenn eure Gruppe am Handy schaut oder sehr groß ist. AniDachi passt besser, wenn
          ihr euch beim Schauen hören und sehen wollt, ohne dafür extra zu zahlen.
        </p>

        <h2 id="account" className="scroll-mt-24">
          Braucht jeder ein eigenes HBO Max?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Ja. AniDachi bringt getrennte Player auf dieselbe Stelle, und niemand bekommt das Video
          eines anderen geschickt. Jeder Freund braucht also HBO Max und denselben Titel in seinem
          Land. Jedes Abo geht, auch eins mit Werbung.
        </p>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Für AniDachi selbst brauchen deine Freunde kein Abo. {DE_PRICING_FREE20_SUMMARY} Alle
          Pläne findest du unter <Link href="/de/preise">Preise</Link>.
        </p>
        <HubFeatureGrid columns={3} items={accountCards} />

        <HubCtaBand
          pagePath={PAGE_PATH}
          href={DE_INSTALL_HUB_PATH}
          ctaLabel={CTA_LABEL}
          heading="Schaut die nächste HBO-Max-Folge zusammen"
          body="Öffne einen Raum auf dem Film oder der Folge, die ihr ausgesucht habt, und schick deinen Freunden den Link."
        />

        <h2 id="not-working" className="scroll-mt-24">
          HBO Max Watch Party klappt nicht?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Meistens liegt es an einer Kleinigkeit. Geht diese Liste durch, bevor jemand etwas neu
          installiert.
        </p>
        <SeoGuideBulletList items={fixes} />

        <h2 id="discord" className="scroll-mt-24">
          HBO Max auf Discord
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Wer HBO Max in einem Discord-Anruf teilt, zeigt den anderen oft nur ein schwarzes Bild,
          während der Ton läuft. Schuld ist der Kopierschutz (DRM), bei Netflix ist es genauso.
          Bleibt einfach für die Stimmen im Discord-Anruf und lasst jeden den Titel im eigenen
          Konto abspielen, synchron über AniDachi. Warum das Bild schwarz bleibt, erklärt{" "}
          <Link href={NETFLIX_DISCORD}>Netflix auf Discord streamen</Link>.
        </p>

        <h2 id="more" className="scroll-mt-24">
          Mehr Watchpartys
        </h2>
        <SeoGuideRelated
          links={[
            { href: "/de/discord-watchparty", label: "Discord Watchparty" },
            { href: "/de/prime-video-watchparty", label: "Prime Video Watchparty" },
            { href: "/de/disney-plus-watchparty", label: "Disney Plus Watchparty" },
            { href: "/de/hulu-watchparty", label: "Hulu Watch Party" },
            { href: "/de/netflix-watchparty", label: "Netflix Watchparty" },
            { href: NETFLIX_DISCORD, label: "Netflix auf Discord streamen" },
            { href: "/de/youtube-watchparty", label: "YouTube Watchparty" },
            { href: "/de/erweiterung", label: "AniDachi zu Chrome hinzufügen" },
            { href: "/de", label: "Watchparty mit AniDachi" },
            { href: "/de/watchparty-app", label: "Filme zusammen schauen online" },
          ]}
        />
        <p className="mt-6 text-sm leading-relaxed text-ani-muted">
          Quellen, geprüft am 30. November 2026 (Teleparty-Preise am 17. Dezember 2026):{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-brand-orange hover:underline">
                {source.label}
              </a>
            </span>
          ))}
          . Start in Deutschland, Österreich und der Schweiz: Pressemitteilung von Warner Bros.
          Discovery, 13. Januar 2026. AniDachi ist nicht mit HBO Max, Warner Bros. Discovery, Apple
          oder Teleparty verbunden.
        </p>
      </HubLandingLayout>
    </>
  );
}
