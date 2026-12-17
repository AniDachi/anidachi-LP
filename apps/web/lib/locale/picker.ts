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
  veto: "Veto", vetoed: "Vetoed", clear: "Clear vetoes",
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
  veto: "Veto", vetoed: "Abgelehnt", clear: "Vetos löschen",
  watchTitle: (title) => title + " mit Freunden schauen",
  price: DE_PRICING_FREE20_SUMMARY + " Freunde treten kostenlos bei.",
  plans: "Tarife ansehen", where: "Wo wollt ihr schauen?",
  access: (platform) => "Wir prüfen die Verfügbarkeit nicht. Schaut zuerst nach, ob alle den Titel bei " + platform + " öffnen können.",
  install: "Installiert AniDachi in Chrome auf dem Computer.",
  open: (title, platform, hulu) => "Öffnet " + title + (hulu ? " im Hulu-Bereich von Disney+" : " bei " + platform) + ". Alle nutzen ihren eigenen Zugang.",
  create: "Erstelle im Player einen Raum und verschicke den Einladungslink. AniDachi hält die Wiedergabe synchron.",
  cta: () => "AniDachi installieren",
};

const esLabels: Record<string, string> = {
  Genre: "Género", Action: "Acción", Adventure: "Aventuras", Animation: "Animación",
  Comedy: "Comedia", Family: "Familiar", Fantasy: "Fantasía", Horror: "Terror",
  "Sci-fi": "Ciencia ficción", "War/Western": "Bélica o del oeste",
  "Thriller/Crime": "Suspenso o crimen", Sports: "Deportes", "Live action": "Acción real",
  "Mystery/Thriller": "Misterio o suspenso", "Slice of life": "Vida cotidiana",
  "Disney animation": "Animación de Disney", "Before 1990": "Antes de 1990",
  "Under 90 min": "Menos de 90 min", "90 to 120 min": "De 90 a 120 min", "Over 120 min": "Más de 120 min",
  "Up to 13 episodes": "Hasta 13 episodios", "14 to 26 episodes": "De 14 a 26 episodios",
  "27 to 100 episodes": "De 27 a 100 episodios", "Over 100 episodes": "Más de 100 episodios",
  "G only": "Solo G", "PG or lower": "Hasta PG", "PG-13 or lower": "Hasta PG-13",
};
function esLabel(value: string) {
  return esLabels[value] ?? value.replace(/^(\d{4})s$/, "Década de $1");
}
function esEpisodes(s: Series) {
  return s.episodes.toLocaleString("es") + (s.ongoing ? "+" : "") +
    (s.episodes === 1 && !s.ongoing ? " episodio" : " episodios");
}
const es: typeof en = {
  option: esLabel,
  onlyMatch: "Solo hay un resultado. Amplía los filtros.",
  accept: (name) => "Me apunto a ver " + name + ".",
  offer: (name, invite) => invite + " · " + name + ". ¿Te apuntas o lo descartas?",
  accepted: "Respuesta copiada. Pégala en el chat para confirmar.",
  copied: () => "Enlace y título copiados. Tus amigos pueden aceptar o descartar la propuesta.",
  manual: "Copia esto y envíaselo a tus amigos.",
  watchTogether: "Ver con amigos", watch: "Ver", startOver: "Reiniciar",
  again: "Volver a tirar", roll: "Tirar los dados", keep: "Aceptar y responder", send: "Compartir",
  collection: "Colección", anyGenre: "Todos los géneros", anyCollection: "Todas las colecciones",
  decade: "Década", anyDecade: "Todas las décadas", length: "Duración", anyLength: "Cualquier duración",
  age: "Clasificación por edad", rating: "Edad", anyRating: "Cualquier clasificación",
  kept: "Tu amigo aceptó la propuesta", offered: "Un amigo te envió esta propuesta",
  result: "Te recomendamos", prompt: "¿Qué vemos hoy?",
  empty: () => "No hay resultados", widen: () => "Amplía los filtros o vuelve a empezar con todos los títulos.",
  failed: () => "No se pudo cargar la lista. Recarga la página para reintentar.",
  link: "Enlace a esta propuesta", hidden: "Este filtro oculta las películas sin clasificación de edad de EE. UU. en nuestra lista.",
  veto: "Descartar", vetoed: "Descartados", clear: "Recuperar descartados",
  watchTitle: (title) => "Ver " + title + " con amigos",
  price: "Free incluye 30 minutos diarios para hasta 4 personas. Con Plus o Pro no hay límite diario de tiempo. Tus amigos se unen gratis.",
  plans: "Ver planes", where: "¿Dónde quieres verlo?",
  access: (platform) => "No comprobamos el catálogo en tiempo real. Confirma que todos puedan abrir el título en " + platform + ".",
  install: "Instala AniDachi en Chrome desde tu computadora.",
  open: (title, platform, hulu) => "Abre " + title + (hulu ? " en la sección Hulu de Disney+" : " en " + platform) + ". Cada persona necesita su propio acceso.",
  create: "Crea una sala desde el reproductor y envía el enlace a tus amigos. AniDachi sincroniza los videos.",
  cta: () => "Instalar AniDachi",
};

const esSummaries: Record<string, string> = {
  q208108: "Un joven se hace pasar por piloto, médico y abogado mientras un agente del FBI le sigue la pista.",
  q170035: "Una rata con talento para la cocina y un joven ayudante forman equipo en un famoso restaurante de París.",
  q111433290: "Un cazador de monstruos y una niña que se cuela en su barco buscan criaturas gigantes en alta mar.",
  t209867: "Una elfa sobrevive a sus amigos. En un nuevo viaje intenta comprender quiénes fueron sus compañeros.",
};
export const movieEs = {
  nouns: ["película", "películas"] as [string, string],
  invite: "Propuesta para la noche de cine",
  facts: (m: Movie) => [m.year, m.minutes + " min", m.rating, esLabel(m.genre)],
  announce: (m: Movie) => "Película elegida · " + m.title + " (" + m.year + ")",
  runtime: (m: Movie) => "La película dura " + m.minutes + " minutos.",
  summary: (m: Movie) => esSummaries[m.id] ?? "Reserva " + m.minutes + " minutos para ver esta película.",
};
export const animeEs = {
  nouns: ["serie", "series"] as [string, string],
  invite: "Propuesta para la noche de anime",
  facts: (s: Series) => [s.year, esEpisodes(s), s.genres.map(esLabel).join(", ")],
  announce: (s: Series) => "Serie elegida · " + s.title + " (" + s.year + "), " + esEpisodes(s),
  runtime: () => "La mayoría de los episodios duran unos 24 minutos.",
  summary: (s: Series) => esSummaries[s.id] ?? (s.ongoing ? "La serie sigue en emisión o hay más episodios anunciados." : "A tres episodios por noche, puedes terminarla en " + Math.ceil(s.episodes / 3) + (s.episodes > 3 ? " noches." : " noche.")),
  guide: () => undefined,
};

const frLabels: Record<string, string> = {
  Genre: "Genre", Adventure: "Aventure", Comedy: "Comédie", Family: "Famille", Fantasy: "Fantastique",
  Horror: "Horreur", "Sci-fi": "Science-fiction", "War/Western": "Guerre ou western", Drama: "Drame",
  "Thriller/Crime": "Thriller ou policier", Sports: "Sport", "Live action": "Prises de vues réelles",
  "Mystery/Thriller": "Mystère ou thriller", "Slice of life": "Tranche de vie",
  "Disney animation": "Animation Disney", "Before 1990": "Avant 1990",
  "Under 90 min": "Moins de 90 min", "90 to 120 min": "De 90 à 120 min", "Over 120 min": "Plus de 120 min",
  "Up to 13 episodes": "Jusqu’à 13 épisodes", "14 to 26 episodes": "De 14 à 26 épisodes",
  "27 to 100 episodes": "De 27 à 100 épisodes", "Over 100 episodes": "Plus de 100 épisodes",
  "G only": "G uniquement", "PG or lower": "PG ou moins", "PG-13 or lower": "PG-13 ou moins",
};
function frLabel(value: string) {
  return frLabels[value] ?? value.replace(/^(\d{4})s$/, "Années $1");
}
function frEpisodes(s: Series) {
  return s.episodes.toLocaleString("fr") + (s.ongoing ? "+" : "") +
    (s.episodes === 1 && !s.ongoing ? " épisode" : " épisodes");
}
const fr: typeof en = {
  option: frLabel,
  onlyMatch: "Un seul résultat. Élargis les filtres.",
  accept: (name) => "D’accord pour regarder " + name + " !",
  offer: (name, invite) => invite + " · " + name + ". Tu es partant ou tu passes ?",
  accepted: "Réponse copiée. Colle-la dans le chat pour confirmer.",
  copied: () => "Lien et titre copiés. Tes amis peuvent accepter ou écarter ta suggestion.",
  manual: "Copie ce texte et envoie-le à tes amis.",
  watchTogether: "Voir entre amis", watch: "Regarder", startOver: "Recommencer",
  again: "Relancer", roll: "Lancer les dés", keep: "Accepter et répondre", send: "Partager",
  collection: "Collection", anyGenre: "Tous les genres", anyCollection: "Toutes les collections",
  decade: "Décennie", anyDecade: "Toutes les décennies", length: "Durée", anyLength: "Toutes les durées",
  age: "Classification par âge", rating: "Âge", anyRating: "Toutes les classifications",
  kept: "Ton ami a accepté ta suggestion", offered: "Un ami te propose ce titre",
  result: "Notre suggestion", prompt: "On regarde quoi ce soir ?",
  empty: () => "Aucun résultat", widen: () => "Élargis les filtres ou recommence avec tous les titres.",
  failed: () => "Impossible de charger la liste. Recharge la page pour réessayer.",
  link: "Lien vers la suggestion", hidden: "Ce filtre masque les films sans classification américaine dans notre liste.",
  veto: "Écarter", vetoed: "Titres écartés", clear: "Rétablir les titres",
  watchTitle: (title) => "Regarder " + title + " avec des amis",
  price: "Free inclut 30 minutes par jour pour 4 personnes maximum. Avec Plus ou Pro, la durée quotidienne est illimitée. Tes amis te rejoignent gratuitement.",
  plans: "Voir les formules", where: "Sur quelle plateforme ?",
  access: (platform) => "Le catalogue n’est pas vérifié en direct. Assure-toi que tout le monde peut ouvrir le titre sur " + platform + ".",
  install: "Installe AniDachi dans Chrome sur ton ordinateur.",
  open: (title, platform, hulu) => "Ouvre " + title + (hulu ? " dans la rubrique Hulu de Disney+" : " sur " + platform) + ". Chacun doit avoir son propre accès.",
  create: "Crée un salon depuis le lecteur et envoie le lien à tes amis. AniDachi synchronise les vidéos.",
  cta: () => "Installer AniDachi",
};
const frSummaries: Record<string, string> = {
  q208108: "Un jeune homme se fait passer pour un pilote, un médecin et un avocat. Un agent du FBI se lance à sa poursuite.",
  q170035: "Un rat passionné de cuisine et un jeune commis font équipe dans un grand restaurant parisien.",
  q111433290: "Un chasseur de monstres et une passagère clandestine partent à la recherche de créatures géantes en pleine mer.",
  t209867: "Une elfe survit à ses amis. Elle entreprend un nouveau voyage pour mieux comprendre ses anciens compagnons.",
};
export const movieFr = {
  nouns: ["film", "films"] as [string, string],
  invite: "Proposition pour notre soirée cinéma",
  facts: (m: Movie) => [m.year, m.minutes + " min", m.rating, frLabel(m.genre)],
  announce: (m: Movie) => "Film tiré au sort · " + m.title + " (" + m.year + ")",
  runtime: (m: Movie) => "Ce film dure " + m.minutes + " minutes.",
  summary: (m: Movie) => frSummaries[m.id] ?? "Prévois " + m.minutes + " minutes pour ce film.",
};
export const animeFr = {
  nouns: ["série", "séries"] as [string, string],
  invite: "Proposition pour notre soirée animé",
  facts: (s: Series) => [s.year, frEpisodes(s), s.genres.map(frLabel).join(", ")],
  announce: (s: Series) => "Série tirée au sort · " + s.title + " (" + s.year + "), " + frEpisodes(s),
  runtime: () => "La plupart des épisodes durent environ 24 minutes.",
  summary: (s: Series) => frSummaries[s.id] ?? (s.ongoing ? "La série est en cours ou de nouveaux épisodes sont annoncés." : "À trois épisodes par soir, compte " + Math.ceil(s.episodes / 3) + (s.episodes > 3 ? " soirées." : " soirée.")),
  guide: () => undefined,
};
const ptLabels: Record<string, string> = {
  Genre: "Gênero", Action: "Ação", Adventure: "Aventura", Animation: "Animação",
  Comedy: "Comédia", Family: "Família", Fantasy: "Fantasia", Horror: "Terror",
  "Sci-fi": "Ficção científica", "War/Western": "Guerra ou faroeste", "Thriller/Crime": "Suspense ou policial",
  Sports: "Esportes", "Live action": "Com atores reais", "Mystery/Thriller": "Mistério ou suspense",
  "Slice of life": "Cotidiano", "Disney animation": "Animação da Disney", "Before 1990": "Antes de 1990",
  "Under 90 min": "Menos de 90 min", "90 to 120 min": "De 90 a 120 min", "Over 120 min": "Mais de 120 min",
  "Up to 13 episodes": "Até 13 episódios", "14 to 26 episodes": "De 14 a 26 episódios",
  "27 to 100 episodes": "De 27 a 100 episódios", "Over 100 episodes": "Mais de 100 episódios",
  "G only": "Apenas G", "PG or lower": "Até PG", "PG-13 or lower": "Até PG-13",
};
function ptLabel(value: string) {
  return ptLabels[value] ?? value.replace(/^(\d{4})s$/, "Anos $1");
}
function ptEpisodes(s: Series) {
  return s.episodes.toLocaleString("pt-BR") + (s.ongoing ? "+" : "") +
    (s.episodes === 1 && !s.ongoing ? " episódio" : " episódios");
}
const pt: typeof en = {
  option: ptLabel,
  onlyMatch: "Só há um resultado. Experimente outros filtros.",
  accept: (name) => "Vamos assistir a " + name + "!",
  offer: (name, invite) => invite + " · " + name + ". Topa ou prefere outro título?",
  accepted: "Resposta copiada. Cole no chat para confirmar.",
  copied: () => "Link e título copiados. Seus amigos podem aceitar ou descartar a sugestão.",
  manual: "Copie o texto e envie aos seus amigos.",
  watchTogether: "Ver com amigos", watch: "Assistir", startOver: "Recomeçar",
  again: "Jogar de novo", roll: "Jogar os dados", keep: "Aceitar e responder", send: "Compartilhar",
  collection: "Coleção", anyGenre: "Todos os gêneros", anyCollection: "Todas as coleções",
  decade: "Década", anyDecade: "Todas as décadas", length: "Duração", anyLength: "Qualquer duração",
  age: "Classificação indicativa", rating: "Idade", anyRating: "Qualquer classificação",
  kept: "Seu amigo aceitou a sugestão", offered: "Um amigo sugeriu este título",
  result: "Título sorteado", prompt: "O que vamos assistir hoje?",
  empty: () => "Nenhum resultado", widen: () => "Ajuste os filtros ou recomece com todos os títulos.",
  failed: () => "Não foi possível carregar a lista. Recarregue a página para tentar de novo.",
  link: "Link da sugestão", hidden: "Este filtro oculta os filmes sem classificação dos EUA na nossa lista.",
  veto: "Descartar", vetoed: "Títulos descartados", clear: "Restaurar títulos",
  watchTitle: (title) => "Assistir a " + title + " com amigos",
  price: "Com o Free, você pode criar salas para até 4 pessoas por 30 minutos por dia. Plus e Pro não têm limite diário de tempo. Seus amigos entram grátis.",
  plans: "Ver planos", where: "Onde assistir?",
  access: (platform) => "Não consultamos o catálogo em tempo real. Confira se todos têm acesso ao título na plataforma " + platform + ".",
  install: "Instale o AniDachi no Chrome do computador.",
  open: (title, platform, hulu) => "Abra " + title + (hulu ? " na área do Hulu no Disney+" : " na plataforma " + platform) + ". Cada pessoa precisa ter acesso ao vídeo.",
  create: "Crie uma sala no player e envie o link aos seus amigos. O AniDachi sincroniza a reprodução.",
  cta: () => "Instalar o AniDachi",
};
const ptSummaries: Record<string, string> = {
  q208108: "Um jovem se passa por piloto, médico e advogado. Um agente do FBI segue seus passos.",
  q170035: "Um rato apaixonado por culinária e um jovem ajudante de cozinha se unem em um restaurante de Paris.",
  q111433290: "Um caçador de monstros e uma menina que embarcou escondida saem em busca de criaturas gigantes em alto-mar.",
  t209867: "Uma elfa vive mais que seus amigos e parte em uma nova viagem para entender melhor seus antigos companheiros.",
};
export const moviePt = {
  nouns: ["filme", "filmes"] as [string, string],
  invite: "Sugestão para a nossa sessão de cinema",
  facts: (m: Movie) => [m.year, m.minutes + " min", m.rating, ptLabel(m.genre)],
  announce: (m: Movie) => "Filme sorteado · " + m.title + " (" + m.year + ")",
  runtime: (m: Movie) => "O filme dura " + m.minutes + " minutos.",
  summary: (m: Movie) => ptSummaries[m.id] ?? "Reserve " + m.minutes + " minutos para assistir ao filme.",
};
export const animePt = {
  nouns: ["série", "séries"] as [string, string],
  invite: "Sugestão para a nossa sessão de anime",
  facts: (s: Series) => [s.year, ptEpisodes(s), s.genres.map(ptLabel).join(", ")],
  announce: (s: Series) => "Anime sorteado · " + s.title + " (" + s.year + "), " + ptEpisodes(s),
  runtime: () => "A maioria dos episódios dura cerca de 24 minutos.",
  summary: (s: Series) => ptSummaries[s.id] ?? (s.ongoing ? "A série está em andamento ou tem novos episódios anunciados." : "A três episódios por noite, você termina em " + Math.ceil(s.episodes / 3) + (s.episodes > 3 ? " noites." : " noite.")),
  guide: () => undefined,
};
export const pickerCopy = { en, de, es, fr, "pt-BR": pt };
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
