import Link from "next/link";
import { AnimePicker, MoviePicker, type MovieListId } from "./movie-picker";
import { ToolWebAppJsonLd } from "./tool-json-ld";
import { TmdbCredit } from "./tmdb-credit";
import { DECADES } from "@/lib/anime-picker";
import { ANIME_SERIES, firstAnimePoster, seriesById } from "@/lib/anime-picker/list";
import { MAIN_MOVIES, DISNEY_MOVIES, NETFLIX_MOVIES, movieById } from "@/lib/movies";
import { firstPoster } from "@/lib/movies/posters";
import { BreadcrumbJsonLd } from "@/components/json-ld";

const lists = { main: MAIN_MOVIES, disney: DISNEY_MOVIES, netflix: NETFLIX_MOVIES };
const initial = { main: "q208108", disney: "q170035", netflix: "q111433290", anime: "t209867" };

export function LocalizedPickerPage({ locale, list, heading, path, description, hint }: {
  locale: "es" | "de";
  list: MovieListId | "anime";
  heading: [string, string];
  path: string;
  description: string;
  hint: string;
}) {
  const es = locale === "es";
  const name = heading.join(" ");
  const id = initial[list];
  const first = list === "anime" ? firstAnimePoster(id) : firstPoster(id);
  const shared = { heading, pagePath: path, firstPoster: first, locale };
  const movies = list === "anime" ? null : lists[list];
  return (
    <main id="main-content" className="min-h-screen bg-ani-canvas">
      <ToolWebAppJsonLd name={name} description={description} url={path} />
      <BreadcrumbJsonLd items={[{ name: es ? "Inicio" : "Startseite", url: es ? "/es" : "/de" }, { name: es ? "Herramientas" : "Tools", url: es ? "/es/herramientas" : "/de/tools" }, { name, url: path }]} />
      <div className="mx-auto max-w-5xl px-4 py-10">
        {list === "anime" || !movies ? (
          <AnimePicker {...shared} first={seriesById(id)} total={ANIME_SERIES.length} showLength
            genres={[...new Set(ANIME_SERIES.flatMap((s) => s.genres))].sort()} decades={DECADES} />
        ) : (
          <MoviePicker {...shared} list={list} first={movieById(movies, id)} total={movies.length}
            genres={[...new Set(movies.map((m) => m.genre))].sort()}
            genreLabel={list === "disney" ? "Collection" : "Genre"}
            decades={list === "disney" ? [...new Set(movies.flatMap((m) => m.decade ?? []))].sort().reverse() : undefined}
            showLength={list !== "disney"} showRating={list !== "netflix"}
            service={list === "main" ? undefined : list === "disney" ? "disney-plus" : "netflix"} />
        )}
        <div className="marketing-article-body mx-auto mt-8 max-w-3xl">
          <TmdbCredit poster={first} locale={locale} />
          {es ? <>
            <h2>Cómo elegir el próximo título</h2>
            <p>{description} {hint}</p>
            <p>Pulsa «Tirar los dados» para recibir una propuesta. Con «Volver a tirar» el título sigue en la lista. «Descartar» lo quita de esta ronda. Puedes recuperarlo con «Recuperar descartados».</p>
            <h2>Decidan juntos</h2>
            <p>Pulsa «Compartir» y envía el enlace al grupo. Tus amigos verán la misma propuesta y podrán aceptarla o descartarla. Para ver el video, crea una sala aparte.</p>
            <p>Comprueba que todos puedan abrir el mismo título. La lista no refleja la disponibilidad actual por país o suscripción. <Link href="/es/ver-peliculas-juntos">Cómo sincronizar el video</Link>.</p>
            <p><Link href="/es/herramientas">Ver todas las herramientas</Link></p>
          </> : <>
          <h2>So findet ihr euren nächsten Titel</h2>
          <p>{description} {hint}</p>
          <p>Mit „Würfeln“ bekommst du einen zufälligen Vorschlag. „Neu würfeln“ lässt den Titel im Rennen. „Veto“ schließt ihn für diese Runde aus. Mit „Vetos löschen“ nimmst du abgelehnte Titel wieder in die Auswahl auf.</p>
          <h2>Gemeinsam entscheiden</h2>
          <p>Wähle „Teilen“ und schicke den Link in euren Chat. Deine Freunde sehen denselben Titel und können zusagen oder ein Veto einlegen. Der Link teilt den Vorschlag. Für den Filmabend erstellst du anschließend einen eigenen Raum.</p>
          <p>Prüft zuerst, ob alle den Titel beim selben Dienst öffnen können. Die Liste zeigt keine aktuelle Verfügbarkeit für einzelne Länder oder Abos. Hier erfährst du, <Link href="/de/watchparty-app">wie ihr synchron schaut</Link>.</p>
          <p><Link href="/de/tools">Alle Tools für euren Filmabend</Link></p>
          </>}
        </div>
      </div>
    </main>
  );
}
