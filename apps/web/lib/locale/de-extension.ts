import { homePlatformList } from "@/lib/home-platforms";
import { DE_PRICING_FREE20_SUMMARY } from "@/lib/locale/de-copy";

/**
 * German text for the install page (/de/erweiterung). Same order as lib/extension-using-guide.ts
 * and lib/extension-install-faq.ts; keep the facts in step with those files. Button and menu names
 * from the extension are quoted exactly as they appear in it.
 */
export const deExtensionUsingSteps = [
  {
    name: "Kapsel öffnen",
    text: "Klicke auf die Kapsel oben rechts im Player, um die Raum-Steuerung zu öffnen.",
  },
  {
    name: "Raum erstellen",
    text: `Wähle „Raum erstellen“, um deinen Raum zu starten. ${DE_PRICING_FREE20_SUMMARY}`,
  },
  {
    name: "Freunde einladen",
    text: "Über das grüne Linksymbol teilst du den sechsstelligen Code oder den Link. Über das Personensymbol lädst du Freunde und Gruppen direkt ein.",
  },
  {
    name: "Mikrofon- und Kameraplätze",
    text: "Unter „Teilnehmer“ steuert der Gastgeber mit dem runden Knopf, wer Mikrofon und Kamera nutzen darf: weiß heißt an, grau heißt aus. Gäste ohne Freigabe können trotzdem zuhören und chatten. Bis zu vier Kameras können gleichzeitig an sein.",
  },
  {
    name: "Reaktionen",
    text: "Schalte unter „Einstellungen → Reaktionen“ die „Schnellreaktionen“ ein. Drücke 1–9 oder 0, um das passende Emoji zu senden. Klicke auf ein Emoji, um es zu ändern.",
  },
  {
    name: "Nachricht senden",
    text: "Drücke beim Schauen Enter, um das Nachrichtenfeld zu öffnen. Schreib deine Nachricht und drücke noch einmal Enter, um sie zu senden.",
  },
  {
    name: "Layout",
    text: "Zieh unter „Einstellungen → Layout“ die Kameras und den Chat dorthin, wo du sie haben willst. Pass die Größe an und wähle „Übernehmen“, um dein Layout zu speichern.",
  },
  {
    name: "Mikrofon und Kamera",
    text: "Halte V gedrückt, um zu sprechen. Klicke auf das Mikrofon, damit es an bleibt; ein weiterer Klick schaltet zurück. Klicke auf die Kamera, um Video an- oder auszuschalten. Diese Beispiele nutzen nie dein Mikrofon oder deine Kamera.",
  },
  {
    name: "Oberfläche",
    text: "Lege unter „Einstellungen → Anzeige“ fest, wann die Steuerung erscheint. Mit „Automatisch“ erscheint die Kapsel, wenn du den Mauszeiger zum Rand des Players bewegst. „Intelligent“ zeigt die Teilnehmer, wenn jemand spricht oder du über den Rand fährst.",
  },
  {
    name: "Raum",
    text: "Lege unter „Einstellungen → Raum“ fest, wie Mikrofon und Kamera starten. Mit „Zuletzt verwendet“ merkt sich AniDachi deine letzte Wahl, oder du wählst einen festen Modus.",
  },
] as const;

export const deExtensionInstallFaq = [
  {
    question: "Wo gebe ich den Raumcode ein?",
    answer: "Gib die sechs Ziffern im Tab „Raum“ der Erweiterung oder auf der AniDachi-Website ein. Öffne dann die Einladung. Der Code gilt nur, solange der Raum offen ist.",
  },
  {
    question: "Auf welchen Streamingdiensten können wir gemeinsam schauen?",
    answer: `AniDachi unterstützt ${homePlatformList("de")}. Hulu-Titel öffnet ihr in Disney+. Alle brauchen Zugriff auf denselben Titel beim selben Dienst.`,
  },
  {
    question: "Wo kann ich AniDachi installieren?",
    answer:
      "Installiere AniDachi über den offiziellen Eintrag im Chrome Web Store, der auf dieser Seite verlinkt ist. Installiere AniDachi nicht von anderen Seiten.",
  },
  {
    question: "Wie schließe ich die Einrichtung nach der Installation ab?",
    answer:
      "Öffne AniDachi über das Erweiterungsmenü in Chrome und melde dich an. Wenn dich jemand eingeladen hat, öffne den Einladungslink erneut, um beizutreten.",
  },
  {
    question: "Wie bestätige ich die Installation in Chrome?",
    answer:
      "Chrome zeigt beim Hinzufügen einer neuen Erweiterung eventuell eine Bestätigung. Prüfe die angefragten Berechtigungen und wähle „Erweiterung hinzufügen“.",
  },
  {
    question: "Welche Browser funktionieren?",
    answer:
      "Google Chrome ab Version 121 auf dem Computer und Microsoft Edge (Chromium). Die Erweiterung läuft in einem Desktop-Browser.",
  },
  {
    question: "Aktualisiert sich die Erweiterung selbst?",
    answer:
      "Installationen aus dem Chrome Web Store werden automatisch aktualisiert. Lade nach einem Update offene Streamingseiten bei Bedarf neu. Dein AniDachi-Konto bleibt dasselbe.",
  },
  {
    question: "Welche Berechtigungen fragt AniDachi an?",
    answer:
      "AniDachi läuft auf unterstützten Streamingseiten und verbindet sich mit den eigenen Diensten. Es fragt keinen Zugriff auf alle Webseiten an. Die vollständige Liste der Berechtigungen steht auf der Security-Seite.",
  },
];

export const deExtensionHowToSteps = [
  {
    name: "Erweiterung hinzufügen",
    text: "Wähle im Chrome Web Store „Hinzufügen“ und dann „Erweiterung hinzufügen“.",
  },
  {
    name: "AniDachi anheften",
    text: "Öffne das Puzzle-Symbol in der Chrome-Symbolleiste, such AniDachi und klicke auf die Stecknadel.",
  },
  {
    name: "Bei AniDachi anmelden",
    text: "Öffne AniDachi in Chrome und melde dich an.",
  },
];
