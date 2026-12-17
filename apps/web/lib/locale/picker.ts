import type { Movie } from "../movie-picker";
import type { Series } from "../anime-picker";
import { PRICING_FREE20_SUMMARY } from "../pricing-copy";
import { DE_PRICING_FREE20_SUMMARY } from "./de-copy";

// Only picker pages load this copy. Filter values and share IDs are language independent.
const deLabels: Record<string, string> = {
  Family: "Familie", "Sci-fi": "Science-Fiction", "War/Western": "Krieg/Western",
  Adventure: "Abenteuer", Comedy: "Komödie", "Thriller/Crime": "Thriller/Krimi",
  Romance: "Romantik", Sports: "Sport", "Live action": "Realfilm",
  "Disney animation": "Disney-Animation", "Before 1990": "Vor 1990",
  "Under 90 min": "Unter 90 Min.", "90 to 120 min": "90 bis 120 Min.", "Over 120 min": "Über 120 Min.",
  "Up to 13 episodes": "Bis 13 Folgen", "14 to 26 episodes": "14 bis 26 Folgen",
  "27 to 100 episodes": "27 bis 100 Folgen", "Over 100 episodes": "Über 100 Folgen",
  "G only": "Nur G", "PG or lower": "Bis PG", "PG-13 or lower": "Bis PG-13",
};
function deLabel(value: string) {
  return deLabels[value] ?? value.replace(/^(\d{4})s$/, "$1er");
}
function episodeCount(series: Series) {
  return series.episodes.toLocaleString("de-DE") + (series.ongoing ? "+" : "") +
    (series.episodes === 1 && !series.ongoing ? " Folge" : " Folgen");
}

const summaries: Record<string, string> = {
  q208108: "Ein Jugendlicher gibt sich als Pilot, Arzt und Anwalt aus. Ein FBI-Agent kommt dem Betrüger auf die Spur.",
  q170035: "Eine kochbegabte Ratte und ein Küchenjunge werden in einem berühmten Pariser Restaurant zum Team.",
  q111433290: "Ein Monsterjäger und ein Mädchen, das als blinder Passagier mitreist, suchen auf hoher See nach riesigen Wesen.",
  t209867: "Eine Elfe überlebt ihre Freunde. Auf einer neuen Reise versucht sie zu verstehen, wer ihre Gefährten waren.",
};

const en = {
  option: (value: string) => value,
  onlyMatch: "This is the only match. Try a wider filter.",
  accept: (name: string) => "I'm in for " + name + ". Let's watch it.",
  offer: (name: string, invite: string) => invite + ": " + name + ". Keep it or veto it.",
  accepted: "Copied. Paste it in your chat so they know you're in.",
  copied: (noun: string) => "Copied with the " + noun + " name. Friends can keep this pick or veto it.",
  manual: "Copy this and send it to your friends:",
  watchTogether: "Watch it with friends", watch: "Watch", startOver: "Start over",
  again: "Roll again", roll: "Roll the dice", keep: "Keep it and send back", send: "Send to friends",
  collection: "Collection", anyGenre: "Any genre", anyCollection: "Any collection",
  decade: "Decade", anyDecade: "Any decade", length: "Length", anyLength: "Any length",
  age: "Age rating", rating: "Rating", anyRating: "Any rating",
  kept: "Your friend kept this pick", offered: "A friend sent you this pick",
  result: "You should watch", prompt: "What should we watch?",
  empty: (noun: string) => "No " + noun + " fits",
  widen: (noun: string) => "Widen a filter, or start over with every " + noun + " back in.",
  failed: (noun: string) => "The " + noun + " list did not load. Reload the page to try again.",
  link: "Link to this pick", hidden: "Movies with no US rating in our list are hidden while this filter is on.",
  vetoed: "Vetoed", clear: "Clear vetoes",
  watchTitle: (title: string) => "Watch " + title + " with friends",
  price: PRICING_FREE20_SUMMARY + " Only the host needs a plan; friends join free.",
  plans: "See plans", where: "Where will you watch it?",
  access: (platform: string, anime: boolean) => "We don't track where " + (anime ? "shows" : "movies") + " stream, so check that everyone can open it on " + platform + " first.",
  install: "Add AniDachi to Chrome on a computer.",
  open: (title: string, platform: string, hulu: boolean) => "Open " + title + (hulu ? " in the Hulu hub inside Disney+" : " on " + platform) + ". Each person uses their own access.",
  create: "Create a room on the player and send your friends the invite link. AniDachi keeps everyone in sync.",
  cta: (label: string) => label,
};

const de: typeof en = {
  option: deLabel,
  onlyMatch: "Das ist der einzige Treffer. Lockere einen Filter.",
  accept: (name) => "Bei " + name + " bin ich dabei. Lass uns zusammen schauen!",
  offer: (name) => "Mein Vorschlag für heute Abend: " + name + ". Bist du dabei oder legst du ein Veto ein?",
  accepted: "Zusage kopiert. Schick sie in euren Chat.",
  copied: () => "Vorschlag mit Titel kopiert. Deine Freunde können zustimmen oder ein Veto einlegen.",
  manual: "Kopiere diese Nachricht und schick sie deinen Freunden:",
  watchTogether: "Zusammen schauen", watch: "Ansehen", startOver: "Neu starten",
  again: "Neu würfeln", roll: "Würfeln", keep: "Zusagen und antworten", send: "Teilen",
  collection: "Reihe", anyGenre: "Alle Genres", anyCollection: "Alle Reihen",
  decade: "Jahrzehnt", anyDecade: "Alle Jahre", length: "Länge", anyLength: "Alle Längen",
  age: "US-Freigabe", rating: "Alter", anyRating: "Alle Freigaben",
  kept: "Dein Vorschlag wurde angenommen", offered: "Ein Vorschlag für dich",
  result: "Unser Tipp für euch", prompt: "Was schauen wir heute?",
  empty: () => "Kein Treffer", widen: () => "Lockere einen Filter oder starte mit allen Titeln neu.",
  failed: () => "Die Liste konnte nicht geladen werden. Lade die Seite neu.",
  link: "Link zu diesem Vorschlag", hidden: "Dieser Filter blendet Filme ohne bekannte US-Altersfreigabe aus.",
  vetoed: "Abgelehnt", clear: "Vetos löschen",
  watchTitle: (title) => title + " mit Freunden schauen",
  price: DE_PRICING_FREE20_SUMMARY + " Freunde treten kostenlos bei.",
  plans: "Tarife ansehen", where: "Wo wollt ihr schauen?",
  access: (platform) => "Wir prüfen die Verfügbarkeit nicht. Schaut zuerst nach, ob alle den Titel bei " + platform + " öffnen können.",
  install: "Installiert AniDachi in Chrome auf dem Computer.",
  open: (title, platform, hulu) => "Öffnet " + title + (hulu ? " im Hulu-Bereich von Disney+" : " bei " + platform) + ". Alle nutzen ihren eigenen Zugang.",
  create: "Erstelle im Player einen Raum und verschicke den Einladungslink. AniDachi hält die Wiedergabe synchron.",
  cta: () => "AniDachi installieren",
};

export const pickerCopy = { en, de };
export type PickerLocale = keyof typeof pickerCopy;

export const movieDe = {
  nouns: ["Film", "Filme"] as [string, string],
  facts: (m: Movie) => [m.year, m.minutes + " Min.", m.rating, deLabel(m.genre)],
  announce: (m: Movie) => "Vorschlag: " + m.title + " (" + m.year + ")",
  runtime: (m: Movie) => "Der Film dauert " + m.minutes + " Minuten.",
  summary: (m: Movie) => {
    const hours = Math.floor(m.minutes / 60);
    const minutes = m.minutes % 60;
    const duration = [hours && hours + " Std.", minutes && minutes + " Min."].filter(Boolean).join(" ");
    return summaries[m.id] ?? "Plant für diesen Film " + duration + " ein.";
  },
};
export const animeDe = {
  nouns: ["Anime", "Anime"] as [string, string],
  facts: (s: Series) => [s.year, episodeCount(s), s.genres.map(deLabel).join(", ")],
  announce: (s: Series) => "Vorschlag: " + s.title + " (" + s.year + "), " + episodeCount(s),
  runtime: () => "Die meisten Anime-Folgen dauern etwa 24 Minuten.",
  summary: (s: Series) => summaries[s.id] ?? (s.ongoing ? "Die Serie läuft noch oder weitere Folgen sind angekündigt." : "Bei drei Folgen pro Abend braucht ihr für die Serie " + Math.ceil(s.episodes / 3) + (s.episodes > 3 ? " Abende." : " Abend.")),
  guide: () => undefined,
};
