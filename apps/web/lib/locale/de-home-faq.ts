import { homePlatformList } from "@/lib/home-platforms";
import { getPlanPolicy } from "@anidachi/protocol";
import { DE_PRICING_FREE20_SUMMARY } from "@/lib/locale/de-copy";

/**
 * German homepage FAQ for /de, in the same order as lib/home-faq.ts (core product questions
 * first). Keep the facts in step with the English answers in lib/home-faq.ts and lib/pricing-copy.ts.
 */
export const deHomeFAQ = [
  {
    question: "Ist AniDachi kostenlos?",
    answer: `Ja. ${DE_PRICING_FREE20_SUMMARY} Freunde können deinem Raum kostenlos beitreten. Für Free brauchst du keine Kreditkarte.`,
  },
  {
    question: "Wie funktionieren meine kostenlosen Minuten?",
    answer:
      "Deine Minuten laufen, solange du und mindestens ein Gast in deinem Raum seid, auch wenn das Video pausiert ist. Allein warten kostet keine Zeit. Du teilst dir ein Kontingent über alle Räume und Geräte. Es wird jeden Tag um 00:00 UTC zurückgesetzt (in Deutschland um 1 Uhr, im Sommer um 2 Uhr); übrige Minuten verfallen. Wer dem Raum eines anderen beitritt, verbraucht keine eigenen Minuten.",
  },
  {
    question: "Welche Streamingdienste unterstützt AniDachi?",
    answer:
      `${homePlatformList("de")} in Chrome auf dem Computer. AniDachi synchronisiert den Player jeder Person und ergänzt Chat, Reaktionen, Sprach- und Videoanruf. YouTube Shorts und eingebettete Videos werden nicht unterstützt.`,
  },
  {
    // "crunchyroll watchparty" 110 searches a month (Keyword Planner, DE/AT/CH, 16 Dec 2026); the
    // "mit Freunden schauen" phrasing has none (ANI-113).
    question: "Wie starte ich eine Crunchyroll-Watchparty?",
    answer:
      "Installiere AniDachi in Chrome auf dem Computer und öffne eine Folge auf Crunchyroll. Öffne das AniDachi-Panel, klicke auf „Raum erstellen“ und teile den Einladungslink. Deine Freunde brauchen die Erweiterung und eigenen Zugriff auf die Folge.",
  },
  {
    question: "Brauchen alle meine Freunde ein AniDachi-Abo?",
    answer:
      "Nein. Freunde treten deinem Raum kostenlos bei. Dein Plan bestimmt die Raumgröße. Jeder braucht die Erweiterung und eigenen Zugriff auf das Video. Den eigenen Schaufortschritt speichern kann nur, wer selbst Plus oder Pro hat.",
  },
  {
    question: "Was ist der Unterschied zwischen Plus und Pro?",
    answer: `Plus erlaubt bis zu ${getPlanPolicy("plus").maxParticipants} Personen, Pro bis zu ${getPlanPolicy("pro").maxParticipants}, jeweils inklusive Gastgeber. Beide haben kein tägliches Zeitlimit und speichern deinen persönlichen Schauverlauf. Pro hat außerdem mehr Mikrofone und bevorzugten Support. Beide gibt es monatlich oder jährlich.`,
  },
  {
    question: "Kann ich mit AniDachi YouTube zusammen schauen?",
    answer:
      "Ja. Öffne ein Video auf youtube.com/watch in Chrome auf dem Computer. Ein Gastgeber mit Free, Plus oder Pro erstellt den Raum und teilt den Link; Freunde treten kostenlos bei und schauen im eigenen YouTube-Player. Shorts, eingebettete Videos und die Handy-Apps werden nicht unterstützt.",
  },
  {
    question: "Kann man Anime mit Freunden auch zeitversetzt schauen?",
    answer:
      "Noch nicht. AniDachi unterstützt derzeit Live-Räume, in denen ihr gleichzeitig schaut und chattet. Zeitversetztes Nachholen kommt bald.",
  },
  {
    question: "Brauchen alle meine Freunde ein Crunchyroll-Konto?",
    answer:
      "Für Anime auf Crunchyroll braucht jeder ein eigenes Crunchyroll-Konto. Bei YouTube nutzt jeder seine eigene YouTube-Sitzung. Bei Netflix braucht jeder eigenen Zugriff auf denselben Titel. AniDachi kümmert sich um Synchronisation, Raum und Chat.",
  },
  {
    question: "Hat Crunchyroll eine eingebaute Watchparty-Funktion?",
    answer:
      "Nur auf Apple-Geräten. Die Crunchyroll-Apps für iPhone, iPad und Apple TV unterstützen SharePlay in einem FaceTime-Anruf, und auf der Crunchyroll-Webseite gibt es keinen Watchparty-Button. Am Computer synchronisiert die Chrome-Erweiterung von AniDachi die Wiedergabe im Crunchyroll-Konto jeder Person und ergänzt Chat, Reaktionen, Sprach- und Videoanruf.",
  },
  {
    question: "Was unterscheidet AniDachi von Teleparty?",
    answer:
      "Teleparty ist auf Netflix, YouTube und den meisten anderen Diensten kostenlos und hat einen Textchat. Für Crunchyroll sowie Sprach- und Videochat braucht ihr Teleparty Premium. Bei AniDachi sind Chat, Reaktionen und Anrufe in jedem Raum dabei, auch mit Free.",
  },
  {
    question: "Was ist eine Watchparty?",
    answer:
      "Bei einer Watchparty schaut ihr denselben Film oder dieselbe Folge gleichzeitig, jeder bei sich zu Hause und im eigenen Konto. Viele sagen dazu auch Watch Together. Ein Tool wie AniDachi hält Abspielen, Pause und Spulen synchron, und ihr redet oder chattet nebenbei.",
  },
  {
    question: "Haben Netflix, Prime Video und Disney+ eine eigene Watchparty?",
    answer:
      "Heute nicht. Netflix hatte nie eine. Prime Video hat seine Watch Party 2024 entfernt, Disney+ hat GroupWatch im September 2023 beendet. AniDachi funktioniert mit allen drei Diensten in Chrome auf dem Computer.",
  },
  {
    question: "Funktioniert AniDachi auf dem Handy?",
    answer:
      "Auf der Webseite kannst du am Handy dein Konto und deinen gespeicherten Schauverlauf verwalten. Für Live-Räume brauchst du Chrome auf dem Computer mit der AniDachi-Erweiterung.",
  },
];
