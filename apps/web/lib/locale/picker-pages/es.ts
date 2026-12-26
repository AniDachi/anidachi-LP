import type { PickerPages } from "../picker-pages";
import { esFree } from "../es-home";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { filterSeries } from "@/lib/anime-picker";
import { MAIN_MOVIES, NETFLIX_MOVIES, DISNEY_MOVIES } from "@/lib/movies";
import { MAX_SHARED_VETOES, filterMovies } from "@/lib/movie-picker";

const platforms = "Netflix, Crunchyroll, YouTube, Prime Video, Disney+, Hulu en Disney+ y HBO Max";
const movieTime = "Una película dura más que eso, así que revisa el plan antes de la noche de cine.";

const main = MAIN_MOVIES.length;
const mainShort = filterMovies(MAIN_MOVIES, { length: "short" }).length;
const mainHorror = filterMovies(MAIN_MOVIES, { genre: "Horror" }).length;
const mainUnrated = MAIN_MOVIES.filter((movie) => !movie.rating).length;

const anime = ANIME_SERIES.length;
const animeOneSeason = filterSeries(ANIME_SERIES, { length: "one-season" }).length;
const animeLong = filterSeries(ANIME_SERIES, { length: "long" }).length;
const animeRomance = filterSeries(ANIME_SERIES, { genre: "Romance" }).length;

const netflix = NETFLIX_MOVIES.length;
const netflixComedy = filterMovies(NETFLIX_MOVIES, { genre: "Comedy" }).length;

const disney = DISNEY_MOVIES.length;
const disneyCount = (genre: string) => filterMovies(DISNEY_MOVIES, { genre }).length;
const disneyG = DISNEY_MOVIES.filter((movie) => movie.rating === "G").length;
const disneyUnrated = DISNEY_MOVIES.filter((movie) => !movie.rating).length;

const vetoAnswer = (thing: string) =>
  `Pulsa «Compartir» y envía el enlace al grupo. Tu amigo abre ${thing} y elige «Aceptar y responder» o «Descartar» para tirar otra vez. El enlace guarda los últimos ${MAX_SHARED_VETOES} descartes.`;

export const esPickerPages: PickerPages = {
  main: {
    sections: [
      {
        id: "como-funciona",
        heading: "Cómo funciona la ruleta de películas",
        paras: [
          `Esta ruleta de películas elige una película al azar entre ${main} títulos. Elige un género, una duración o una clasificación por edad, pulsa «Tirar los dados» y envía la propuesta a tus amigos. Ellos pueden aceptarla o descartarla.`,
          `Si no tienes ninguna idea, no toques los filtros y tira. Los dados mezclan los géneros a propósito. El terror es el grupo más grande de la lista, así que sale menos a menudo para que el resto tenga una oportunidad justa. No te saldrá la misma película dos veces seguidas, salvo que sea la única que encaja.`,
          `¿Tienes poco tiempo? ${mainShort} películas duran menos de 90 minutos. La clasificación por edad es la de Estados Unidos. Si ya sabes en qué servicio la van a ver, prueba la [Netflix Roulette](/es/herramientas/pelicula-aleatoria-netflix) o la [ruleta Disney](/es/herramientas/pelicula-aleatoria-disney).`,
        ],
      },
      {
        id: "en-grupo",
        heading: "Elegir película en grupo",
        paras: [
          "Tira una vez, pulsa «Compartir» y pega el enlace en el chat del grupo. La siguiente persona ve la misma película. Puede aceptarla o descartarla, y luego pasa el enlace. Las películas descartadas no vuelven a salir.",
          "Un consejo: acuerden un descarte por persona antes de empezar. Si no, la ronda puede durar toda la noche. Si alguien se arrepiente, «Recuperar descartados» devuelve las películas a la lista.",
        ],
      },
      {
        id: "ruleta-o-rueda",
        heading: "¿Ruleta, rueda o película aleatoria?",
        paras: [
          "Una ruleta o rueda de películas suele empezar vacía. Primero escribes los títulos y luego giras. Va bien cuando el grupo ya tiene una lista corta.",
          `Esta herramienta funciona de otra forma. Saca una película aleatoria de una lista fija de ${main} títulos conocidos, con filtros, y deja que cada amigo la descarte desde el enlace. Úsala cuando nadie sabe qué ver.`,
        ],
      },
      {
        id: "terror",
        heading: "Películas de terror al azar",
        paras: [
          `Elige el género Terror para tirar entre ${mainHorror} películas, de Psicosis y El resplandor a Hereditary y ¡Nop! La mayoría tienen clasificación R en Estados Unidos. Si una no te convence, descártala y los dados vuelven a tirar.`,
        ],
      },
      {
        id: "ver-juntos",
        heading: "Ver la película juntos",
        paras: [
          `Si cada uno está en su casa, pulsa «Ver» después de tirar. AniDachi es una extensión de Chrome para computadora que sincroniza la reproducción en ${platforms}. Cada persona reproduce la película con su propia cuenta. ${esFree} ${movieTime}`,
          "La lista no muestra en qué servicio está cada película en tu país. Busca el título antes de invitar a nadie. Para el resto de pasos, mira [cómo ver películas juntos a distancia](/es/app-para-ver-peliculas-juntos).",
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Las ${main} películas de la ruleta`,
      intro: `Todas las películas por género, actualizadas en diciembre de 2026. Cada película aparece en un solo género, así que una comedia de miedo puede estar en Terror.`,
    },
    faqHeading: "Preguntas frecuentes",
    faq: [
      {
        question: "¿Qué película veo esta noche?",
        answer: `Marca cuánto tiempo tienes y el género que te apetece, y tira. Si te da igual todo, tira entre las ${main} películas y quédate con la primera que no hayas visto.`,
      },
      {
        question: "¿Puedo elegir una película al azar para niños?",
        answer: `Sí. En «Edad» elige «Solo G» o «Hasta PG». ${mainUnrated} películas de la lista no tienen clasificación de Estados Unidos y se ocultan mientras ese filtro está activo. Revisa la clasificación antes de darle al play.`,
      },
      {
        question: "¿La ruleta dice dónde ver la película?",
        answer: "No. Los catálogos cambian según el país y el mes, y no los seguimos. Busca el título en tu servicio antes de decidir.",
      },
      {
        question: "¿Cómo descartan mis amigos una película?",
        answer: vetoAnswer("la misma película"),
      },
      {
        question: "¿De dónde sale la lista de películas?",
        answer: "Los títulos, años, duraciones, clasificaciones y géneros se basan en Wikidata, y las descripciones las escribimos nosotros. Es una lista fija de películas conocidas, así que puede que falten estrenos muy recientes.",
      },
    ],
  },

  anime: {
    sections: [
      {
        id: "como-funciona",
        heading: "Cómo funciona la ruleta de anime",
        paras: [
          `Esta ruleta de anime elige un anime aleatorio entre ${anime} series. Elige un género, una duración o una década, pulsa «Tirar los dados» y envía la propuesta a tus amigos. Ellos pueden aceptarla o descartarla.`,
          "Si solo quieres algo para ver esta noche, no toques los filtros y tira. Todas las series que encajan tienen la misma probabilidad. Una serie puede tener hasta tres géneros, así que una comedia romántica sale tanto en Romance como en Comedia. No te saldrá la misma serie dos veces seguidas, salvo que sea la única que encaja. Las películas de anime no están en la lista.",
          "El signo + junto a los episodios indica que la serie sigue en emisión o tiene más episodios anunciados. La década es la del estreno de la serie.",
        ],
      },
      {
        id: "en-grupo",
        heading: "Un anime aleatorio para ver con amigos",
        paras: [
          "Tira una vez, pulsa «Compartir» y pega el enlace en el chat del grupo. La siguiente persona acepta el anime o lo descarta, y pasa el enlace. Las series descartadas no vuelven a salir.",
          "Un descarte por persona es buena regla. Una serie lleva más tiempo que una película, y todos tienen que tener ganas de verla.",
        ],
      },
      {
        id: "ruleta-o-dados",
        heading: "¿Ruleta de anime o dados?",
        paras: [
          "Una ruleta de anime gira entre los nombres que le pones, y la mayoría tienen unas pocas docenas. Sirve cuando el grupo ya tiene una lista corta.",
          `Estos dados tiran de una lista fija de ${anime} series, con filtros y descarte en grupo. Ayudan más cuando nadie tiene una idea.`,
        ],
      },
      {
        id: "que-ver",
        heading: "¿Qué anime veo?",
        paras: [
          `Empieza por el tiempo que tienes. ${animeOneSeason} series tienen 13 episodios o menos, que caben en un fin de semana. Otras ${animeLong} pasan de 100, así que tómalas como un plan de cada semana. Luego elige un estado de ánimo: hay ${animeRomance} series de romance, por ejemplo.`,
          "Si buscas algo nuevo, mira [lo que se estrena en Crunchyroll esta semana](/es/herramientas/calendario-crunchyroll).",
        ],
      },
      {
        id: "ver-juntos",
        heading: "Ver el anime juntos",
        paras: [
          `Si cada uno está en su casa, pulsa «Ver» después de tirar. AniDachi es una extensión de Chrome para computadora que sincroniza la reproducción en ${platforms}. Cada persona reproduce el episodio con su propia cuenta. ${esFree}`,
          "La lista no muestra dónde se emite cada serie en tu país. Para montar la sala paso a paso, mira la [watch party de Crunchyroll](/es/crunchyroll-watch-party).",
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Los ${anime} animes de la ruleta`,
      intro: "Todas las series, actualizadas en diciembre de 2026. Cada una aparece una sola vez, en su género principal.",
    },
    faqHeading: "Preguntas frecuentes",
    faq: [
      {
        question: "¿Puedo sacar un anime corto al azar?",
        answer: `Sí. En «Duración» elige «Hasta 13 episodios» para tirar entre ${animeOneSeason} series cortas. Con unos 24 minutos por episodio, 12 episodios son casi cinco horas.`,
      },
      {
        question: "¿La ruleta dice dónde ver el anime?",
        answer: "No. Los catálogos cambian según el país y el mes, y no los seguimos. Busca el título en tu servicio antes de decidir.",
      },
      {
        question: "¿Todos los animes son aptos para niños?",
        answer: "No. La lista incluye series violentas y para adultos, y no hay filtro de edad. Revisa la clasificación antes de verlas con niños.",
      },
      {
        question: "¿Cómo descartan mis amigos un anime?",
        answer: vetoAnswer("la misma serie"),
      },
      {
        question: "¿De dónde sale la lista de anime?",
        answer: "Elegimos las series, pusimos los géneros y escribimos las descripciones. Los años, los episodios y los pósteres vienen de TMDB. Es una lista fija de series conocidas, así que faltan las películas y las series muy nuevas.",
      },
    ],
  },

  netflix: {
    sections: [
      {
        id: "netflix-roulette",
        heading: "Netflix Roulette, solo con originales",
        paras: [
          `Esta Netflix Roulette elige una película de Netflix al azar entre ${netflix} originales de Netflix. Filtra por género o duración, pulsa «Tirar los dados» y envía la propuesta a tus amigos para que la acepten o la descarten.`,
          "Muchas herramientas de Netflix Roulette te dan una película que no está en tu país. Esta solo usa películas que Netflix estrenó como propias, como Roma, Historia de un matrimonio, A ciegas (Bird Box) y La vieja guardia. La lista es corta, pero es menos probable que salga algo que no puedes abrir.",
        ],
      },
      {
        id: "filtros",
        heading: "Filtros para una película de Netflix aleatoria",
        paras: [
          `Aquí hay dos filtros: género y duración. La comedia es el grupo más grande, con ${netflixComedy} películas. Para algo rápido, elige «Menos de 90 min».`,
          "No hay filtro de edad, porque la mayoría de estas películas no tienen clasificación de Estados Unidos en nuestros datos. Mira la clasificación en Netflix antes de verla con niños.",
          `¿Quieres más opciones? La [ruleta de películas](/es/herramientas/pelicula-aleatoria) tira entre ${main} películas de todos los estudios.`,
        ],
      },
      {
        id: "en-grupo",
        heading: "Ruleta o rueda: elegir en grupo",
        paras: [
          "Una rueda de Netflix suele empezar vacía. Primero escribes los títulos y luego giras. Esta ruleta ya trae la lista, con filtros y descarte en grupo, así que sirve cuando nadie tiene una idea.",
          "Tira una vez, pulsa «Compartir» y pega el enlace en el chat. Cada amigo acepta la película con «Aceptar y responder» o la descarta, y las descartadas no vuelven a salir. Con una lista corta, un descarte por persona basta. Si se quedan sin opciones, «Recuperar descartados» devuelve las películas a la lista.",
        ],
      },
      {
        id: "ver-juntos",
        heading: "Ver la película juntos en Netflix",
        paras: [
          `Tus amigos pueden darle al play contigo desde otra casa. Monta una [watch party de Netflix](/es/netflix-watch-party) con AniDachi en Chrome para computadora. Cada persona abre la película en su propia cuenta de Netflix y la sala mantiene a todos en el mismo segundo. ${esFree} ${movieTime}`,
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Las ${netflix} películas de Netflix de la ruleta`,
      intro: "Todas las películas por género, actualizadas en diciembre de 2026. AniDachi no tiene relación con Netflix.",
    },
    faqHeading: "Preguntas frecuentes",
    faq: [
      {
        question: "¿Elige entre todo el catálogo de Netflix?",
        answer: `No. Elige entre ${netflix} películas que Netflix estrenó como originales. Las películas con licencia entran y salen según el país, así que las dejamos fuera.`,
      },
      {
        question: "¿Están estas películas en Netflix en mi país?",
        answer: "No lo comprobamos país por país. Los originales suelen estar en más países que las películas con licencia, pero busca el título en Netflix antes de invitar a nadie.",
      },
      {
        question: "¿Puede elegir una serie de Netflix al azar?",
        answer: "No, solo elige películas, para que puedan terminarla en una noche. Para una serie, prueba la ruleta de anime.",
      },
      {
        question: "¿Cómo descartan mis amigos una película?",
        answer: vetoAnswer("la misma película"),
      },
      {
        question: "¿Todos necesitan cuenta de Netflix para verla juntos?",
        answer: "Sí, cada persona necesita su propio acceso a Netflix. AniDachi sincroniza la reproducción en Chrome para computadora. No transmite la película a tus amigos.",
      },
    ],
  },

  disney: {
    sections: [
      {
        id: "ruleta-disney",
        heading: "Una ruleta Disney con las películas ya puestas",
        paras: [
          `Esta ruleta de películas de Disney elige un título al azar entre ${disney} de Disney, Pixar, Marvel Studios y Lucasfilm. Elige una colección, una década o una clasificación por edad, pulsa «Tirar los dados» y deja que tus amigos acepten o descarten la propuesta.`,
          `En muchas ruletas tienes que escribir cada título antes de girar. Aquí la lista ya viene llena: ${disneyCount("Disney animation")} películas de animación de Disney, ${disneyCount("Live action")} de acción real, ${disneyCount("Pixar")} de Pixar, ${disneyCount("Marvel Studios")} de Marvel Studios y ${disneyCount("Star Wars")} de Star Wars.`,
        ],
      },
      {
        id: "filtros",
        heading: "Filtros: colección, década y edad",
        paras: [
          "Esta ruleta no filtra por duración. En su lugar, elige la colección, la década del estreno o la clasificación por edad de Estados Unidos.",
          "Para una maratón temática, elige una década y tira tres veces. Los años 90 te dan películas como Aladdín, El rey león y Mulán. Algunos títulos están dos veces, como película de animación y como versión en acción real, así que mira el año debajo del título.",
          `Si quieren algo más que Disney, usa la [ruleta de películas](/es/herramientas/pelicula-aleatoria).`,
        ],
      },
      {
        id: "en-grupo",
        heading: "Elegir en familia o con amigos",
        paras: [
          "Tira una vez, pulsa «Compartir» y pega el enlace en el chat. Cada persona ve la misma película y la acepta o la descarta. Las descartadas no vuelven a salir.",
          "Con niños en casa, pon primero el filtro de edad y luego deja que ellos pulsen los dados. Así cualquier resultado sirve, y nadie discute por una película que no pueden ver.",
        ],
      },
      {
        id: "ver-juntos",
        heading: "Ver la película juntos en Disney+",
        paras: [
          `¿Tienes familia en otra ciudad? Monta una [watch party de Disney+](/es/disney-plus-watch-party) con AniDachi en Chrome para computadora. Cada casa reproduce la película con su propio acceso a Disney+, y la pausa, el play y los saltos se mantienen sincronizados. ${esFree} ${movieTime}`,
        ],
      },
    ],
    list: {
      id: "lista",
      heading: `Las ${disney} películas de Disney de la ruleta`,
      intro: "Todas las películas por colección, actualizadas en diciembre de 2026. AniDachi no tiene relación con Disney.",
    },
    faqHeading: "Preguntas frecuentes",
    faq: [
      {
        question: "¿Qué película de Disney veo?",
        answer: "Elige una colección o una década y tira. Si el grupo no se pone de acuerdo, den un descarte a cada persona y quédense con la primera película que sobreviva.",
      },
      {
        question: "¿Puedo sacar solo películas de Pixar o de Marvel?",
        answer: `Sí. En «Colección» elige Pixar (${disneyCount("Pixar")} películas), Marvel Studios (${disneyCount("Marvel Studios")}) o Star Wars (${disneyCount("Star Wars")}).`,
      },
      {
        question: "¿Están todas estas películas en Disney+?",
        answer: "No seguimos los catálogos, así que no podemos asegurarlo. Además, cambian según el país. Busca el título en Disney+ antes de invitar a nadie.",
      },
      {
        question: "¿Puedo elegir una película para niños pequeños?",
        answer: `Sí. En «Edad» elige «Solo G» para tirar entre ${disneyG} películas. ${disneyUnrated} películas no tienen clasificación de Estados Unidos en nuestra lista y se ocultan mientras hay un filtro de edad activo.`,
      },
      {
        question: "¿Cómo descartan mis amigos una película?",
        answer: vetoAnswer("la misma película"),
      },
    ],
  },
};
