import type { PickerPages } from "../picker-pages";
import { DE_PRICING_FREE20_SUMMARY } from "../de-copy";
import { DISNEY_MOVIES, MAIN_MOVIES, NETFLIX_MOVIES } from "@/lib/movies";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { filterMovies } from "@/lib/movie-picker";
import { filterSeries } from "@/lib/anime-picker";

// German copy for the four pickers (ANI-122). Counts come from the lists, facts from the English pages.
const PLATFORMS = "Netflix, Crunchyroll, YouTube, Prime Video, Disney+, HBO Max und Hulu über Disney+";
const SPIELFILM = "Ein Spielfilm dauert länger, also plant den Tarif vor dem Abend ein.";

const main = MAIN_MOVIES.length;
const mainShort = filterMovies(MAIN_MOVIES, { length: "short" }).length;
const mainHorror = filterMovies(MAIN_MOVIES, { genre: "Horror" }).length;
const mainUnrated = MAIN_MOVIES.filter((movie) => !movie.rating).length;

const anime = ANIME_SERIES.length;
const animeShort = filterSeries(ANIME_SERIES, { length: "one-season" }).length;
const animeLong = filterSeries(ANIME_SERIES, { length: "long" }).length;
const animeRomance = filterSeries(ANIME_SERIES, { genre: "Romance" }).length;

const netflix = NETFLIX_MOVIES.length;
const netflixComedy = filterMovies(NETFLIX_MOVIES, { genre: "Comedy" }).length;
const netflixShort = filterMovies(NETFLIX_MOVIES, { length: "short" }).length;

const disney = DISNEY_MOVIES.length;
const disneyOf = (genre: string) => filterMovies(DISNEY_MOVIES, { genre }).length;
const disneyG = DISNEY_MOVIES.filter((movie) => movie.rating === "G").length;
const disneyUnrated = DISNEY_MOVIES.filter((movie) => !movie.rating).length;

export const dePickerPages: PickerPages = {
  main: {
    sections: [
      {
        id: "so-gehts",
        heading: "So funktioniert der Film-Zufallsgenerator",
        paras: [
          `Dieser Film-Zufallsgenerator wählt aus ${main} Filmen. Stell ein Genre, eine Länge oder eine US-Altersfreigabe ein, klick auf „Würfeln“ und schick den Zufallsfilm an deine Freunde. Sie können zusagen oder ein Veto einlegen.`,
          `Die Würfel mischen die Genres mit Absicht. Horror- und Disney-Filme sind die größten Gruppen in der Liste. Deshalb kommen sie etwas seltener dran, damit die anderen Genres eine faire Chance haben. Denselben Film bekommst du nicht zweimal hintereinander, außer er ist der einzige Treffer. Wenig Zeit? ${mainShort} Filme sind kürzer als 90 Minuten.`,
          "„Neu würfeln“ lässt den aktuellen Film in der Auswahl. „Veto“ nimmt ihn für diese Runde heraus. Mit „Vetos löschen“ kommen alle abgelehnten Filme zurück.",
          "Wisst ihr schon, wo ihr schauen wollt? Dann probiert das [Netflix Roulette](/de/tools/netflix-zufallsfilm) oder den [Disney-Zufallsgenerator](/de/tools/disney-zufallsfilm).",
        ],
      },
      {
        id: "gruppe",
        heading: "Zufallsfilm für die Gruppe: teilen und Veto einlegen",
        paras: [
          "Würfle einmal und klick auf „Teilen“. Schick den Link in euren Gruppenchat. Wer ihn öffnet, sieht denselben Film. Die Person sagt zu und schickt eine Antwort zurück, oder sie legt ein Veto ein und würfelt neu. Danach geht der Link weiter an die nächste Person.",
          "Abgelehnte Filme reisen mit dem Link mit, bis zu den letzten 20. So taucht derselbe Film nicht wieder auf. Einigt euch vorher auf ein Veto pro Person. Sonst würfelt ihr den ganzen Abend.",
        ],
      },
      {
        id: "roulette",
        heading: "Filmroulette oder Glücksrad?",
        paras: [
          "Beide erledigen dieselbe Aufgabe. Ein Glücksrad für Filme ist am Anfang meist leer. Ihr tragt erst selbst Titel ein und lasst das Rad dann drehen. Das passt gut, wenn eure Gruppe schon eine kurze Liste hat.",
          "Dieser Generator zieht dagegen aus einer festen, ausgewählten Liste. Ihr könnt sie mit Filtern eingrenzen, und jede Person kann ein Veto einlegen. Das hilft vor allem, wenn noch niemand eine Idee hat.",
        ],
      },
      {
        id: "horror",
        heading: "Zufälliger Horrorfilm",
        paras: [
          `Stell das Genre auf Horror und würfle aus ${mainHorror} Horrorfilmen, von Psycho und Shining bis Hereditary und Nope. Die meisten haben in den USA ein R-Rating. Vampire oder Body-Horror sind nicht dein Ding? Leg ein Veto ein, dann würfelt der Generator neu.`,
        ],
      },
      {
        id: "zusammen",
        heading: "Den Film zusammen schauen",
        paras: [
          `Wohnt ihr nicht zusammen? Klick nach dem Würfeln auf „Zusammen schauen“. AniDachi ist eine [Watchparty-Erweiterung](/de/watchparty-app) für Chrome auf dem Computer. Sie hält die Wiedergabe auf ${PLATFORMS} synchron. Jede Person spielt den Film mit ihrem eigenen Zugang ab.`,
          `${DE_PRICING_FREE20_SUMMARY} Freunde treten kostenlos bei. ${SPIELFILM} Für Handy, Tablet und Smart-TV gibt es keine App.`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `Alle ${main} Filme im Zufallsgenerator`,
      intro: "Alle Filme nach Genre, Stand Dezember 2026. Jeder Film steht unter genau einem Genre. Eine Horrorkomödie findest du also zum Beispiel unter Horror.",
    },
    faqHeading: "Häufige Fragen zum Film-Zufallsgenerator",
    faq: [
      {
        question: "Welchen Film soll ich heute Abend schauen?",
        answer: `Stell ein, wie viel Zeit du hast und worauf du Lust hast, dann würfle. Ist alles erlaubt, würfle aus allen ${main} Filmen und nimm den ersten, den du noch nicht kennst.`,
      },
      {
        question: "Kann ich einen Film für Kinder auslosen?",
        answer: `Ja. Stell die US-Freigabe auf „Nur G“ oder „Bis PG“. ${mainUnrated} Filme haben in unserer Liste keine US-Freigabe. Sie sind ausgeblendet, solange der Filter an ist. Die US-Freigaben weichen von der deutschen FSK ab, also prüft die Freigabe selbst, bevor ihr startet.`,
      },
      {
        question: "Zeigt der Generator, wo ein Film läuft?",
        answer: "Nein. Die Angebote der Streamingdienste ändern sich je nach Land und Monat, und wir verfolgen sie nicht. Such den Titel bei deinem Dienst, bevor ihr euch festlegt.",
      },
      {
        question: "Wie legen meine Freunde ein Veto ein?",
        answer: "Klick auf „Teilen“ und schick den Link. Deine Freunde sehen denselben Film. Sie sagen zu und antworten dir, oder sie klicken auf „Veto“ und würfeln einen neuen Film für dich. Die letzten 20 Vetos stecken im Link.",
      },
      {
        question: "Woher stammt die Filmliste?",
        answer: "Titel, Jahre, Längen, Freigaben und Genres basieren auf Wikidata. Die Beschreibungen haben wir selbst geschrieben. Es ist eine feste Liste bekannter Filme, ganz neue Filme fehlen also eventuell.",
      },
    ],
  },

  anime: {
    sections: [
      {
        id: "so-gehts",
        heading: "So funktioniert der Anime-Zufallsgenerator",
        paras: [
          `Dieser Anime-Zufallsgenerator wählt aus ${anime} Serien. Stell ein Genre, eine Länge oder ein Jahrzehnt ein, klick auf „Würfeln“ und schick den Vorschlag an deine Freunde. Sie können zusagen oder ein Veto einlegen.`,
          "Du brauchst nur schnell einen Anime für heute? Lass die Filter weg und würfle. Jede passende Serie hat dieselbe Chance. Eine Serie kann bis zu drei Genres haben. Eine romantische Komödie taucht also unter Romantik und unter Komödie auf. Dieselbe Serie bekommst du nicht zweimal hintereinander, außer sie ist der einzige Treffer.",
          "Die Länge zählt Folgen. Mit „Bis 13 Folgen“ findest du kurze Serien. Ein Pluszeichen hinter der Zahl heißt, dass die Serie weiterläuft oder neue Folgen angekündigt sind. Das Jahrzehnt richtet sich nach dem Start der Serie. Anime-Filme sind nicht in der Liste.",
        ],
      },
      {
        id: "gruppe",
        heading: "Einen Anime mit Freunden auswählen",
        paras: [
          "Würfle einmal und klick auf „Teilen“. Schick den Link in euren Gruppenchat. Die nächste Person sagt zu oder legt ein Veto ein und gibt den Link weiter. Abgelehnte Serien bleiben draußen, bis zu den letzten 20. So kommt dieselbe nicht zurück.",
          "Ein Veto pro Person ist eine gute Regel. Eine Serie dauert länger als ein Film, und alle sollten Lust darauf haben.",
        ],
      },
      {
        id: "gluecksrad",
        heading: "Anime-Glücksrad oder Würfel?",
        paras: [
          "Ein Anime-Glücksrad dreht sich über die Namen, die ihr selbst eintragt. Die meisten Räder haben ein paar Dutzend Felder. Das klappt gut, wenn eure Gruppe schon eine kurze Liste hat.",
          `Diese Würfel ziehen aus einer festen, ausgewählten Liste mit ${anime} Anime. Ihr könnt nach Genre, Länge und Jahrzehnt filtern, und jede Person kann ein Veto einlegen. Das hilft mehr, wenn noch niemand eine Idee hat.`,
        ],
      },
      {
        id: "was-schauen",
        heading: "Welchen Anime soll ich schauen?",
        paras: [
          `Fang mit der Zeit an, die du hast. ${animeShort} Serien haben höchstens 13 Folgen und passen an ein Wochenende. ${animeLong} haben mehr als 100 Folgen. Die plant ihr besser als festen Termin jede Woche. Dann such dir eine Stimmung aus: Es gibt zum Beispiel ${animeRomance} Romance-Serien.`,
          "Lieber etwas Neues? Im [Crunchyroll-Kalender](/de/tools/crunchyroll-kalender) siehst du, welche Folgen diese Woche erscheinen.",
        ],
      },
      {
        id: "zusammen",
        heading: "Den Anime zusammen schauen",
        paras: [
          `Wohnt ihr nicht zusammen? Klick nach dem Würfeln auf „Zusammen schauen“. AniDachi ist eine Erweiterung für Chrome auf dem Computer und hält die Wiedergabe auf ${PLATFORMS} synchron. Jede Person spielt die Folge mit ihrem eigenen Zugang ab.`,
          `${DE_PRICING_FREE20_SUMMARY} Freunde treten kostenlos bei. Wie ihr alles einrichtet, liest du auf der Seite zur [Crunchyroll-Watchparty](/de/crunchyroll-watchparty).`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `Alle ${anime} Anime im Zufallsgenerator`,
      intro: "Alle Serien, Stand Dezember 2026. Jede Serie steht einmal in der Liste, unter ihrem Hauptgenre.",
    },
    faqHeading: "Häufige Fragen zum Anime-Zufallsgenerator",
    faq: [
      {
        question: "Kann ich einen kurzen Anime auslosen?",
        answer: `Ja. Stell die Länge auf „Bis 13 Folgen“ und würfle aus ${animeShort} kurzen Serien. Bei etwa 24 Minuten pro Folge dauern 12 Folgen knapp fünf Stunden.`,
      },
      {
        question: "Zeigt der Generator, wo ein Anime läuft?",
        answer: "Nein. Die Angebote der Streamingdienste ändern sich je nach Land und Monat, und wir verfolgen sie nicht. Such den Titel bei deinem Dienst, bevor ihr euch festlegt.",
      },
      {
        question: "Sind alle Anime in der Liste für Kinder geeignet?",
        answer: "Nein. Die Liste enthält auch brutale Serien und Serien für Erwachsene, und es gibt keinen Altersfilter. Prüft die Altersfreigabe, bevor ihr mit Kindern schaut.",
      },
      {
        question: "Wie legen meine Freunde ein Veto ein?",
        answer: "Klick auf „Teilen“ und schick den Link. Deine Freunde sehen denselben Anime. Sie sagen zu und antworten dir, oder sie klicken auf „Veto“ und würfeln eine neue Serie für dich. Die letzten 20 Vetos stecken im Link.",
      },
      {
        question: "Woher stammt die Anime-Liste?",
        answer: "Wir haben die Serien ausgewählt, die Genres vergeben und die Beschreibungen geschrieben. Jahre, Folgenzahlen und Poster kommen von TMDB. Es ist eine feste Liste bekannter Serien. Filme und ganz neue Serien fehlen.",
      },
    ],
  },

  netflix: {
    sections: [
      {
        id: "roulette",
        heading: "Netflix Roulette nur mit Netflix-Originalen",
        paras: [
          `Dieses Netflix Roulette lost einen Film aus ${netflix} Netflix-Originalen aus. Filtere nach Genre oder Länge, klick auf „Würfeln“ und schick den Vorschlag an deine Freunde. Sie können zusagen oder ein Veto einlegen.`,
          "Viele Netflix-Roulette-Seiten landen bei einem Film, den es in deinem Land gar nicht gibt. Dieser Generator bleibt bei Filmen, die Netflix selbst herausgebracht hat, zum Beispiel Roma, Marriage Story, Bird Box und The Old Guard. Die Liste ist kurz. Dafür würfelst du seltener einen Film, den du nicht öffnen kannst.",
          "Ein Glücksrad funktioniert anders: Es dreht sich über Titel, die ihr vorher selbst eintragt. Hier ist die Liste schon fertig, und eure Gruppe kann per Veto mitentscheiden.",
          "„Neu würfeln“ lässt den aktuellen Film in der Auswahl. „Veto“ nimmt ihn für diese Runde heraus. Mit „Vetos löschen“ kommen alle abgelehnten Filme zurück. Denselben Film bekommst du nicht zweimal hintereinander, außer er ist der einzige Treffer.",
        ],
      },
      {
        id: "filter",
        heading: "Filter im Netflix-Zufallsgenerator",
        paras: [
          `Ihr könnt nach Genre und Länge filtern. Komödie ist die größte Gruppe mit ${netflixComedy} Filmen. Für einen kurzen Abend stellst du die Länge auf „Unter 90 Min.“, das passt bei ${netflixShort} Filmen.`,
          "Einen Altersfilter gibt es hier nicht. Die meisten dieser Filme haben in unseren Daten keine US-Freigabe. Prüft die Altersfreigabe bei Netflix, bevor ihr mit Kindern schaut.",
          "Ihr wollt mehr Auswahl? Der [Film-Zufallsgenerator](/de/tools/zufallsfilm) nimmt Filme von allen Studios.",
        ],
      },
      {
        id: "gruppe",
        heading: "Gemeinsam auslosen mit Veto",
        paras: [
          "Klick nach dem Würfeln auf „Teilen“ und schick den Link in euren Chat. Alle sehen denselben Netflix-Film. Wer zusagt, schickt dir eine Antwort zurück. Wer nicht will, legt ein Veto ein und würfelt neu. Abgelehnte Filme bleiben draußen, bis zu den letzten 20.",
        ],
      },
      {
        id: "zusammen",
        heading: "Zusammen auf Netflix schauen",
        paras: [
          "Freunde in anderen Wohnungen können mit dir auf Play drücken. Startet eine [Netflix-Watchparty](/de/netflix-watchparty) mit AniDachi in Chrome auf dem Computer. Jede Person öffnet den Film im eigenen Netflix-Konto, und der Raum hält alle auf derselben Sekunde.",
          `${DE_PRICING_FREE20_SUMMARY} Freunde treten kostenlos bei. ${SPIELFILM}`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `Alle ${netflix} Netflix-Filme im Roulette`,
      intro: "Alle Filme nach Genre, Stand Dezember 2026. AniDachi gehört nicht zu Netflix und ist nicht mit Netflix verbunden.",
    },
    faqHeading: "Häufige Fragen zum Netflix Roulette",
    faq: [
      {
        question: "Wählt das Netflix Roulette aus allem, was auf Netflix läuft?",
        answer: `Nein. Es wählt aus ${netflix} Filmen, die als Netflix-Originale erschienen sind. Lizenzierte Filme kommen und gehen je nach Land, deshalb haben wir sie weggelassen.`,
      },
      {
        question: "Laufen diese Filme bei Netflix in Deutschland?",
        answer: "Wir prüfen nicht jedes Land. Originale sind meist in mehr Ländern verfügbar als lizenzierte Filme. Such den Titel trotzdem bei Netflix, bevor du andere einlädst.",
      },
      {
        question: "Kann ich auch eine zufällige Netflix-Serie auslosen?",
        answer: "Nein, hier gibt es nur Filme, damit ihr an einem Abend fertig werdet. Für eine Serie probier den Anime-Zufallsgenerator.",
      },
      {
        question: "Wie legen meine Freunde ein Veto ein?",
        answer: "Klick auf „Teilen“ und schick den Link. Deine Freunde sehen denselben Film. Sie sagen zu und antworten dir, oder sie klicken auf „Veto“ und würfeln einen neuen Netflix-Film für dich. Die letzten 20 Vetos stecken im Link.",
      },
      {
        question: "Braucht jeder ein Netflix-Konto, um zusammen zu schauen?",
        answer: "Jede Person braucht ihren eigenen Netflix-Zugang. AniDachi hält die Wiedergabe in Chrome auf dem Computer synchron. Den Film selbst streamt AniDachi nicht an deine Freunde.",
      },
    ],
  },

  disney: {
    sections: [
      {
        id: "gluecksrad",
        heading: "Ein Disney-Glücksrad, schon fertig befüllt",
        paras: [
          `Dieser Disney-Zufallsgenerator wählt aus ${disney} Filmen von Disney, Pixar, Marvel Studios und Lucasfilm. Stell eine Reihe, ein Jahrzehnt oder eine US-Freigabe ein, klick auf „Würfeln“ und lass deine Freunde zusagen oder ein Veto einlegen.`,
          `Bei einem Glücksrad trägst du vor dem ersten Drehen jeden Titel selbst ein. Diese Würfel bringen die Liste schon mit: ${disneyOf("Disney animation")} Animationsfilme von Disney, ${disneyOf("Live action")} Realfilme, ${disneyOf("Pixar")} Filme von Pixar, ${disneyOf("Marvel Studios")} von Marvel Studios und ${disneyOf("Star Wars")} aus Star Wars.`,
          "Einen Längenfilter gibt es hier nicht. Ihr grenzt die Auswahl über Reihe, Jahrzehnt und US-Freigabe ein. „Neu würfeln“ lässt den aktuellen Film in der Auswahl. „Veto“ nimmt ihn für diese Runde heraus, und mit „Vetos löschen“ kommen alle abgelehnten Filme zurück.",
        ],
      },
      {
        id: "jahrzehnt",
        heading: "Nach Jahrzehnt würfeln für einen Filmmarathon",
        paras: [
          "Wähl ein Jahrzehnt und würfle dreimal für einen Themenabend. Die 1990er bringen zum Beispiel Aladdin, Mulan und Der König der Löwen. Manche Titel gibt es doppelt, als Zeichentrickfilm und als Realfilm-Remake. Achte also auf das Jahr unter dem Titel.",
          "Ihr wollt mehr als Disney? Dann nehmt den [Film-Zufallsgenerator](/de/tools/zufallsfilm).",
        ],
      },
      {
        id: "kinder",
        heading: "Einen Disney-Film für Kinder auslosen",
        paras: [
          `Stell die US-Freigabe auf „Nur G“, dann würfelst du aus ${disneyG} Filmen. ${disneyUnrated} Filme haben in unserer Liste keine US-Freigabe. Sie sind ausgeblendet, solange ein Freigabe-Filter an ist. Die US-Freigaben weichen von der deutschen FSK ab. Prüft für einen Familienabend also auch die Altersempfehlung bei Disney+.`,
        ],
      },
      {
        id: "gruppe",
        heading: "Gemeinsam entscheiden mit Veto",
        paras: [
          "Klick nach dem Würfeln auf „Teilen“ und schick den Link in euren Chat. Alle sehen denselben Film. Wer nicht will, legt ein Veto ein und würfelt neu. Gebt jeder Person ein Veto und nehmt den ersten Film, der übrig bleibt.",
        ],
      },
      {
        id: "zusammen",
        heading: "Zusammen auf Disney+ schauen",
        paras: [
          "Die Familie wohnt in einer anderen Stadt? Startet eine [Disney+-Watchparty](/de/disney-plus-watchparty) mit AniDachi in Chrome auf dem Computer. Jeder Haushalt spielt den Film mit dem eigenen Disney+-Zugang ab. Pause, Play und Springen bleiben synchron.",
          `${DE_PRICING_FREE20_SUMMARY} Freunde treten kostenlos bei. ${SPIELFILM}`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `Alle ${disney} Disney-Filme im Zufallsgenerator`,
      intro: "Alle Filme nach Reihe, Stand Dezember 2026. AniDachi gehört nicht zu Disney und ist nicht mit Disney verbunden.",
    },
    faqHeading: "Häufige Fragen zum Disney-Zufallsgenerator",
    faq: [
      {
        question: "Welchen Disney-Film soll ich schauen?",
        answer: "Wähl eine Reihe oder ein Jahrzehnt und würfle. Kann sich eure Gruppe nicht einigen, bekommt jede Person ein Veto. Ihr schaut den ersten Film, der übrig bleibt.",
      },
      {
        question: "Kann ich nur Pixar- oder nur Marvel-Filme auslosen?",
        answer: `Ja. Stell die Reihe auf Pixar (${disneyOf("Pixar")} Filme), Marvel Studios (${disneyOf("Marvel Studios")}) oder Star Wars (${disneyOf("Star Wars")}).`,
      },
      {
        question: "Laufen alle diese Filme auf Disney+?",
        answer: "Das können wir nicht versprechen, weil wir die Angebote der Dienste nicht verfolgen. Sie unterscheiden sich außerdem je nach Land. Such den Titel bei Disney+, bevor du andere einlädst.",
      },
      {
        question: "Wie legen meine Freunde ein Veto ein?",
        answer: "Klick auf „Teilen“ und schick den Link. Alle sehen denselben Disney-Film. Wer zusagt, schickt dir eine Antwort zurück. Wer nicht will, klickt auf „Veto“ und würfelt einen neuen Film. Die letzten 20 Vetos stecken im Link.",
      },
      {
        question: "Kann ich einen Film für kleine Kinder auslosen?",
        answer: `Ja. Stell die US-Freigabe auf „Nur G“ und würfle aus ${disneyG} Filmen. ${disneyUnrated} Filme haben in unserer Liste keine US-Freigabe und sind ausgeblendet, solange ein Freigabe-Filter an ist.`,
      },
    ],
  },
};
