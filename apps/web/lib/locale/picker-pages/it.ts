import { getPlanPolicy } from "@anidachi/protocol";
import { filterSeries } from "@/lib/anime-picker";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { filterMovies } from "@/lib/movie-picker";
import { DISNEY_MOVIES, MAIN_MOVIES, NETFLIX_MOVIES } from "@/lib/movies";
import type { PickerPageCopy, PickerPages } from "../picker-pages";

// Italian copy for the four pickers (ANI-122). Counts come from the lists; other facts from the English pages.
const mainTotal = MAIN_MOVIES.length;
const animeTotal = ANIME_SERIES.length;
const netflixTotal = NETFLIX_MOVIES.length;
const disneyTotal = DISNEY_MOVIES.length;
const freeRoom = getPlanPolicy("free").maxParticipants;

const shortCount = filterMovies(MAIN_MOVIES, { length: "short" }).length;
const horrorCount = filterMovies(MAIN_MOVIES, { genre: "Horror" }).length;
const unratedCount = MAIN_MOVIES.filter((movie) => !movie.rating).length;

const oneSeasonCount = filterSeries(ANIME_SERIES, { length: "one-season" }).length;
const longCount = filterSeries(ANIME_SERIES, { length: "long" }).length;
const romanceCount = filterSeries(ANIME_SERIES, { genre: "Romance" }).length;

const netflixComedy = filterMovies(NETFLIX_MOVIES, { genre: "Comedy" }).length;

const disneyCount = (genre: string) => filterMovies(DISNEY_MOVIES, { genre }).length;
const disneyG = DISNEY_MOVIES.filter((movie) => movie.rating === "G").length;
const disneyUnrated = DISNEY_MOVIES.filter((movie) => !movie.rating).length;

const price = `Free include 30 minuti al giorno per stanze fino a ${freeRoom} persone, te compreso. Con Plus e Pro non c’è un limite giornaliero. Gli amici partecipano gratis.`;
const services = "Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu su Disney+ e HBO Max";
const vetoAnswer = (noun: string) =>
  `Fai clic su «Condividi» e manda il link. L’amico apre lo stesso titolo e fa clic su «Accetta e rispondi» per dirti di sì, oppure su «Scarta» per estrarre un altro ${noun}. I titoli scartati restano nel link, fino agli ultimi 20.`;
const whereAnswer =
  "No. I cataloghi cambiano da Paese a Paese e di mese in mese, e non li seguiamo. Cerca il titolo sul tuo servizio prima di sceglierlo.";

const main: PickerPageCopy = {
  sections: [
    {
      id: "come-funziona",
      heading: "Come funziona il generatore di film random",
      paras: [
        `Questo generatore di film random sceglie tra ${mainTotal} film. Scegli genere, durata o classificazione per età, fai clic su «Tira i dadi» e invia il film agli amici. Loro possono accettarlo o scartarlo.`,
        `I dadi mescolano i generi apposta. Horror e Disney sono i gruppi più grandi della lista, quindi pesano un po’ meno e anche gli altri generi hanno una possibilità. Lo stesso film non esce due volte di fila, a meno che sia l’unico risultato. Hai poco tempo? ${shortCount} film durano meno di 90 minuti.`,
        `Le classificazioni per età sono quelle degli Stati Uniti: «Solo G», «Fino a PG» e «Fino a PG-13». Quando usi il filtro «Età», i ${unratedCount} film senza classificazione statunitense nella nostra lista restano esclusi.`,
        "Se sai già su quale servizio guarderete, prova la [Netflix Roulette](/it/strumenti/film-casuale-netflix) o il [generatore di film Disney](/it/strumenti/film-casuale-disney). Per le serie giapponesi c’è il [generatore di anime random](/it/strumenti/anime-casuale).",
      ],
    },
    {
      id: "gruppo",
      heading: "Scegliere un film a caso in gruppo",
      paras: [
        "Tira i dadi una volta e fai clic su «Condividi». Link e titolo vengono copiati: incollali nella chat del gruppo. Chi apre il link vede lo stesso film. Può accettarlo con «Accetta e rispondi» oppure fare clic su «Scarta» per estrarne un altro e rimandare il link.",
        "I film scartati viaggiano con il link, fino agli ultimi 20, quindi lo stesso titolo non torna fuori. Decidete prima le regole: uno scarto a testa di solito basta, altrimenti si tira avanti tutta la sera. Per rimettere in gioco i film scartati, fai clic su «Ripristina titoli».",
      ],
    },
    {
      id: "ruota",
      heading: "Ruota dei film o film random: cosa cambia",
      paras: [
        "Una ruota o una roulette dei film gira sui titoli che scrivi tu. Di solito parte vuota, quindi serve una lista già pronta. È comoda quando il gruppo ha già qualche idea.",
        `Questo strumento estrae da una lista fissa di ${mainTotal} film scelti da noi. Puoi filtrare per genere, durata ed età, e gli amici possono scartare il titolo direttamente dal link. Aiuta di più quando nessuno sa cosa guardare.`,
      ],
    },
    {
      id: "horror",
      heading: "Film horror random",
      paras: [
        `Imposta il genere su Horror per estrarre tra ${horrorCount} film, da Psyco e Shining fino a Hereditary e Nope. Negli Stati Uniti la maggior parte ha la classificazione R. Vampiri o body horror non fanno per te? Scarta il film e tira di nuovo.`,
      ],
    },
    {
      id: "insieme",
      heading: "Guardare il film insieme",
      paras: [
        `Se siete in case diverse, fai clic su «Guarda» dopo l’estrazione. AniDachi è un’[app per vedere film insieme](/it/app-per-vedere-film-insieme): un’estensione per Chrome sul computer che sincronizza la riproduzione su ${services}. Ognuno guarda il film con il proprio account.`,
        `${price} Un film dura di più, quindi controlla [i piani](/it/prezzi) prima della serata.`,
        "La lista non dice dove trovare un film in streaming. I cataloghi cambiano da Paese a Paese, quindi cercate il titolo sul vostro servizio prima di invitare tutti.",
      ],
    },
  ],
  list: {
    id: "list",
    heading: `Tutti i ${mainTotal} film del generatore`,
    intro: "Ogni film casuale esce da questa lista, divisa per genere e aggiornata a dicembre 2026. Ogni film ha un solo genere, quindi una commedia che fa paura può stare sotto Horror.",
  },
  faqHeading: "Domande frequenti",
  faq: [
    {
      question: "Che film guardo stasera?",
      answer: `Imposta quanto tempo avete e il genere che vi va, poi tira i dadi. Se va bene tutto, estrai tra tutti i ${mainTotal} film e prendi il primo che non hai ancora visto.`,
    },
    {
      question: "Posso estrarre un film adatto ai bambini?",
      answer: `Imposta l’età su «Solo G» o «Fino a PG». ${unratedCount} film della lista non hanno una classificazione statunitense e restano nascosti con questo filtro. Controlla comunque la classificazione prima di premere play.`,
    },
    { question: "Il generatore dice dove vedere il film in streaming?", answer: whereAnswer },
    { question: "Come fanno gli amici a scartare un film?", answer: vetoAnswer("film") },
    {
      question: "Da dove arriva la lista dei film?",
      answer: "Titoli, anni, durate, classificazioni e generi si basano su Wikidata. È una lista fissa di film noti, quindi i film appena usciti possono mancare.",
    },
  ],
};

const anime: PickerPageCopy = {
  sections: [
    {
      id: "come-funziona",
      heading: "Come funziona il generatore di anime random",
      paras: [
        `Questo generatore di anime random sceglie tra ${animeTotal} serie. Scegli genere, numero di episodi o decennio, fai clic su «Tira i dadi» e invia l’anime agli amici. Loro possono accettarlo o scartarlo.`,
        "Se vuoi solo un anime a caso per stasera, lascia stare i filtri e tira. Ogni serie che rispetta i filtri ha la stessa probabilità. Una serie può avere fino a tre generi, quindi una commedia romantica compare sia in Romantico sia in Commedia. La stessa serie non esce due volte di fila, a meno che sia l’unico risultato. I film non sono nella lista.",
      ],
    },
    {
      id: "quale-anime",
      heading: "Quale anime guardare?",
      paras: [
        `Parti dal tempo che hai. ${oneSeasonCount} serie hanno al massimo 13 episodi e bastano per un weekend. Altre ${longCount} superano i 100 episodi, quindi conviene seguirle un po’ alla volta. Poi scegli il genere: ci sono ${romanceCount} serie romantiche, per esempio.`,
        "Per le serie ancora in corso il numero di episodi può crescere, e dopo il numero trovi un «+». Per le novità della settimana, guarda il [calendario Crunchyroll](/it/strumenti/calendario-crunchyroll).",
      ],
    },
    {
      id: "gruppo",
      heading: "Scegliere un anime con gli amici",
      paras: [
        "Tira i dadi e fai clic su «Condividi», poi incolla il link nella chat. Chi lo apre vede la stessa serie e può accettarla con «Accetta e rispondi» o scartarla con «Scarta». Le serie scartate restano fuori, quindi non tornano.",
        "Uno scarto a testa è una buona regola. Una serie richiede più tempo di un film, quindi deve piacere a tutti.",
      ],
    },
    {
      id: "ruota",
      heading: "Ruota degli anime o anime random?",
      paras: [
        "Una ruota degli anime gira sui nomi che ci metti tu, e di solito ne contiene qualche decina. Va bene se il gruppo ha già una lista corta.",
        `Qui i dadi estraggono da una lista fissa di ${animeTotal} serie scelte da noi. Puoi filtrare per genere, durata e decennio, e gli amici possono scartare la serie dal link. Aiuta di più quando nessuno ha ancora un’idea.`,
      ],
    },
    {
      id: "insieme",
      heading: "Guardare l’anime insieme",
      paras: [
        `Se siete in case diverse, fai clic su «Guarda» dopo l’estrazione. Con AniDachi organizzi un [Crunchyroll party](/it/crunchyroll-watch-party) in Chrome sul computer. La sincronizzazione funziona su ${services}. Ognuno guarda l’episodio con il proprio account.`,
        price,
        "La lista non dice su quale servizio trovi una serie. Controllate che tutti possano aprirla prima di cominciare.",
      ],
    },
  ],
  list: {
    id: "list",
    heading: `Tutti i ${animeTotal} anime del generatore`,
    intro: "Tutte le serie, aggiornate a dicembre 2026. Ogni serie compare una sola volta, sotto il suo genere principale.",
  },
  faqHeading: "Domande frequenti",
  faq: [
    {
      question: "Posso estrarre un anime corto?",
      answer: `Sì. Imposta la durata su «Fino a 13 episodi» per estrarre tra ${oneSeasonCount} serie brevi. Con episodi da circa 24 minuti, 12 episodi richiedono quasi cinque ore.`,
    },
    { question: "Il generatore dice dove vedere l’anime in streaming?", answer: whereAnswer },
    {
      question: "Tutti gli anime della lista vanno bene per i bambini?",
      answer: "No. La lista include serie violente e per adulti, e non c’è un filtro per età. Controlla la classificazione prima di guardarle con dei bambini.",
    },
    { question: "Come fanno gli amici a scartare un anime?", answer: vetoAnswer("anime") },
    {
      question: "Da dove arriva la lista degli anime?",
      answer: "Abbiamo scelto noi le serie e i generi. Anni, numero di episodi e locandine arrivano da TMDB. È una lista fissa di serie note, quindi mancano i film e le serie appena uscite.",
    },
  ],
};

const netflix: PickerPageCopy = {
  sections: [
    {
      id: "come-funziona",
      heading: "Come funziona questa Netflix Roulette",
      paras: [
        `Questa Netflix Roulette estrae un film random tra ${netflixTotal} film originali Netflix. Filtra per genere o durata, fai clic su «Tira i dadi» e invia il film agli amici. Loro possono accettarlo o scartarlo.`,
        "Molte Netflix Roulette finiscono su film che nel tuo Paese non ci sono. Questa usa solo film prodotti da Netflix, come Roma, Storia di un matrimonio, Bird Box e The Old Guard. La lista è corta, ma è meno probabile che esca un titolo che non puoi aprire.",
      ],
    },
    {
      id: "filtri",
      heading: "I filtri: genere e durata",
      paras: [
        `Il genere più numeroso è Commedia, con ${netflixComedy} film. Per una serata corta, imposta la durata su «Meno di 90 min». Se avete più tempo, scegli «Da 90 a 120 min» o «Oltre 120 min». Non c’è un filtro per età, perché nei nostri dati la maggior parte di questi film non ha una classificazione statunitense. Controlla la classificazione su Netflix prima di guardarli con dei bambini.`,
        `Vuoi più scelta? Il [generatore di film random](/it/strumenti/film-casuale) include ${mainTotal} film di tutti gli studi.`,
      ],
    },
    {
      id: "gruppo",
      heading: "Scegliere il film Netflix in gruppo",
      paras: [
        "Dopo l’estrazione fai clic su «Condividi» e incolla il link nella chat. Gli amici vedono lo stesso film. Chi è d’accordo fa clic su «Accetta e rispondi». Chi non lo vuole fa clic su «Scarta» e ne esce un altro.",
        "I film scartati viaggiano con il link, fino agli ultimi 20, quindi non tornano fuori. Con una lista di soli originali gli scarti finiscono in fretta: uno a testa è una buona regola. Per rimettere in gioco tutti i film, fai clic su «Ripristina titoli».",
      ],
    },
    {
      id: "ruota",
      heading: "Roulette, ruota o lista già pronta?",
      paras: [
        "Una ruota o una roulette classica gira sui titoli che inserisci tu. Serve quando avete già una lista. Qui la lista è fissa e già pronta: contiene solo originali Netflix, ha i filtri per genere e durata e permette agli amici di scartare il film dal link.",
      ],
    },
    {
      id: "insieme",
      heading: "Guardarlo insieme su Netflix",
      paras: [
        "Gli amici sono in un’altra casa? Organizza una [watch party Netflix](/it/netflix-watch-party) con AniDachi in Chrome sul computer. Ognuno apre il film sul proprio account Netflix e la stanza tiene tutti allo stesso secondo.",
        `${price} Un film dura di più, quindi controlla [i piani](/it/prezzi) prima della serata.`,
        "Prima di iniziare, controllate che il film sia nel catalogo Netflix di ognuno. Se qualcuno vive in un altro Paese, potrebbe non trovarlo.",
      ],
    },
  ],
  list: {
    id: "list",
    heading: `Tutti i ${netflixTotal} film della Netflix Roulette`,
    intro: "I film sono divisi per genere, aggiornati a dicembre 2026. AniDachi non è affiliata a Netflix.",
  },
  faqHeading: "Domande frequenti",
  faq: [
    {
      question: "Estrae da tutto il catalogo Netflix?",
      answer: `No. Estrae tra ${netflixTotal} film usciti come originali Netflix. I film su licenza cambiano da Paese a Paese, quindi li abbiamo lasciati fuori.`,
    },
    {
      question: "Questi film sono su Netflix in Italia?",
      answer: "Non controlliamo ogni Paese. Di solito gli originali sono disponibili in più Paesi rispetto ai film su licenza, ma cerca il titolo su Netflix prima di invitare gli amici.",
    },
    {
      question: "Può estrarre una serie Netflix a caso?",
      answer: "No, estrae solo film, così finite in una sera. Per una serie prova il generatore di anime random.",
    },
    {
      question: "Serve un account Netflix per guardarlo insieme?",
      answer: "Sì, ognuno deve avere il proprio accesso a Netflix. AniDachi sincronizza la riproduzione in Chrome sul computer. Non trasmette il film agli amici.",
    },
    { question: "Come fanno gli amici a scartare un film?", answer: vetoAnswer("film") },
  ],
};

const disney: PickerPageCopy = {
  sections: [
    {
      id: "come-funziona",
      heading: "Come funziona il generatore di film Disney random",
      paras: [
        `Questo generatore di film Disney random sceglie tra ${disneyTotal} film di Disney, Pixar, Marvel Studios e Lucasfilm. Scegli raccolta, decennio o classificazione per età, fai clic su «Tira i dadi» e lascia decidere agli amici se accettare o scartare il film.`,
        "Qui non c’è un filtro per durata. Al suo posto trovi «Raccolta», che separa animazione Disney, live action, Pixar, Marvel Studios e Star Wars.",
        "Le classificazioni per età sono quelle degli Stati Uniti: «Solo G», «Fino a PG» e «Fino a PG-13». Con i bambini piccoli parti da «Solo G».",
      ],
    },
    {
      id: "ruota",
      heading: "Una ruota dei film Disney già pronta",
      paras: [
        `Con molte ruote devi scrivere ogni titolo prima di girare. Questi dadi hanno già ${disneyCount("Disney animation")} film d’animazione Disney, ${disneyCount("Live action")} film live action, ${disneyCount("Pixar")} film Pixar, ${disneyCount("Marvel Studios")} Marvel Studios e ${disneyCount("Star Wars")} Star Wars. In più gli amici possono scartare il film dal link.`,
      ],
    },
    {
      id: "decennio",
      heading: "Un decennio per una maratona",
      paras: [
        "Scegli un decennio e tira tre volte per una serata a tema. Con gli anni ’90 escono film come Aladdin, Il re leone e Mulan. Alcuni titoli ci sono due volte, come film d’animazione e come remake live action, quindi controlla l’anno sotto il titolo.",
        "Per avere più scelta oltre a Disney, usa il [generatore di film random](/it/strumenti/film-casuale).",
      ],
    },
    {
      id: "gruppo",
      heading: "Scegliere in famiglia o con gli amici",
      paras: [
        "Fai clic su «Condividi» e manda il link alla famiglia o al gruppo. Tutti vedono lo stesso film. Chi è d’accordo fa clic su «Accetta e rispondi», chi no fa clic su «Scarta». Se non vi mettete d’accordo, date uno scarto a testa e guardate il primo film che resta.",
        "I film scartati viaggiano con il link, fino agli ultimi 20, quindi non tornano fuori. Per rimetterli in gioco, fai clic su «Ripristina titoli».",
      ],
    },
    {
      id: "insieme",
      heading: "Guardarlo insieme su Disney+",
      paras: [
        "La famiglia vive in un’altra città? Organizza una [watch party Disney Plus](/it/disney-plus-watch-party) con AniDachi in Chrome sul computer. Ogni casa guarda il film con il proprio accesso a Disney+, e play, pausa e salti restano sincronizzati.",
        `${price} Un film dura di più, quindi controlla [i piani](/it/prezzi) prima della serata.`,
        "La lista non dice se un film è su Disney+ nel tuo Paese. Cercate il titolo prima di invitare gli altri.",
      ],
    },
  ],
  list: {
    id: "list",
    heading: `Tutti i ${disneyTotal} film Disney del generatore`,
    intro: "I film sono divisi per raccolta, aggiornati a dicembre 2026. AniDachi non è affiliata a Disney.",
  },
  faqHeading: "Domande frequenti",
  faq: [
    {
      question: "Quale film Disney guardare?",
      answer: "Scegli una raccolta o un decennio, poi tira i dadi. Se il gruppo non si mette d’accordo, date uno scarto a testa e guardate il primo film che resta.",
    },
    {
      question: "Posso estrarre solo film Pixar o Marvel?",
      answer: `Sì. Imposta la raccolta su Pixar (${disneyCount("Pixar")} film), Marvel Studios (${disneyCount("Marvel Studios")}) o Star Wars (${disneyCount("Star Wars")}).`,
    },
    {
      question: "Questi film sono tutti su Disney+?",
      answer: "Non seguiamo i cataloghi in streaming, quindi non possiamo garantirlo. I cataloghi cambiano anche da Paese a Paese. Cerca il titolo su Disney+ prima di invitare gli altri.",
    },
    {
      question: "Posso scegliere un film per bambini piccoli?",
      answer: `Imposta l’età su «Solo G» per estrarre tra ${disneyG} film. ${disneyUnrated} film non hanno una classificazione statunitense nella nostra lista e restano nascosti quando usi un filtro per età.`,
    },
    { question: "Come fanno gli amici a scartare un film?", answer: vetoAnswer("film") },
  ],
};

export const itPickerPages: PickerPages = { main, anime, netflix, disney };
