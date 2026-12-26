import { englishPath, localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { AnimePicker, MoviePicker, type MovieListId } from "./movie-picker";
import { ToolWebAppJsonLd } from "./tool-json-ld";
import { TmdbCredit } from "./tmdb-credit";
import { DECADES } from "@/lib/anime-picker";
import { ANIME_SERIES, firstAnimePoster, seriesById } from "@/lib/anime-picker/list";
import { MAIN_MOVIES, DISNEY_MOVIES, NETFLIX_MOVIES, movieById } from "@/lib/movies";
import { firstPoster } from "@/lib/movies/posters";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/json-ld";
import { AnimeList } from "./anime-list";
import { MovieList } from "./movie-list";
import { RelatedTools } from "./related-tools";
import { localTitle, type PickerPageCopy } from "@/lib/locale/picker-pages";
import { pickerEpisodes, pickerLabel } from "@/lib/locale/picker";

const toolsPath = { de: "/de/tools", es: "/es/herramientas", fr: "/fr/outils", it: "/it/strumenti", ko: "/ko/tools", "pt-BR": "/pt-br/ferramentas" };
const toolsLabel = { de: "Alle Tools für euren Filmabend", es: "Ver todas las herramientas", fr: "Tous les outils", it: "Tutti gli strumenti", ko: "모든 도구", "pt-BR": "Todas as ferramentas" };

/** A paragraph with [text](href) links. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        return link ? <Link key={i} href={link[2]}>{link[1]}</Link> : <span key={i}>{part}</span>;
      })}
    </>
  );
}

const lists = { main: MAIN_MOVIES, disney: DISNEY_MOVIES, netflix: NETFLIX_MOVIES };
const initial = { main: "q208108", disney: "q170035", netflix: "q111433290", anime: "t209867" };

export function LocalizedPickerPage({ locale, list, heading, path, description, hint, copy }: {
  locale: "es" | "de" | "fr" | "it" | "ko" | "pt-BR";
  list: MovieListId | "anime";
  heading: [string, string];
  path: string;
  description: string;
  hint: string;
  /** The fuller page (ANI-122). Without it, the short how-to below is shown. */
  copy?: PickerPageCopy;
}) {
  const pt = locale === "pt-BR";
  const es = locale === "es";
  const it = locale === "it";
  const ko = locale === "ko";
  const fr = locale === "fr";
  const name = heading.join(" ");
  const id = initial[list];
  const first = list === "anime" ? firstAnimePoster(id) : firstPoster(id);
  const shared = { heading, pagePath: path, firstPoster: first, locale };
  const movies = list === "anime" ? null : lists[list];
  return (
    <main id="main-content" className="min-h-screen bg-ani-canvas">
      <ToolWebAppJsonLd name={name} description={description} url={path} />
      <BreadcrumbJsonLd items={[{ name: pt ? "Início" : ko ? "홈" : fr ? "Accueil" : it ? "Home" : es ? "Inicio" : "Startseite", url: localizedPath("/", locale) }, { name: pt ? "Ferramentas" : ko ? "도구" : fr ? "Outils" : it ? "Strumenti" : es ? "Herramientas" : "Tools", url: localizedPath("/tools", locale) }, { name, url: path }]} />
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
          {copy ? <>
            {copy.sections.map((section, sectionIndex) => (
              <section key={section.id}>
                <h2 id={section.id} className="scroll-mt-24">{section.heading}</h2>
                {section.paras.map((para, i) => (
                  <p key={i} id={sectionIndex === 0 && i === 0 ? "answer" : undefined}><Rich text={para} /></p>
                ))}
              </section>
            ))}
            <h2 id={copy.list.id} className="scroll-mt-24">{copy.list.heading}</h2>
            <p><Rich text={copy.list.intro} /></p>
            {list === "anime" || !movies ? (
              <AnimeList series={ANIME_SERIES} titleOf={(item) => localTitle(item.id, item.title, locale)}
                labelOf={pickerLabel[locale]} episodesOf={pickerEpisodes[locale]} />
            ) : (
              <MovieList movies={movies} titleOf={(movie) => localTitle(movie.id, movie.title, locale)} labelOf={pickerLabel[locale]} />
            )}
            <RelatedTools locale={locale} page={englishPath(path)} headingClassName="scroll-mt-24" />
            <FAQPageJsonLd questions={[...copy.faq]} />
            <h2 id="faq" className="scroll-mt-24">{copy.faqHeading}</h2>
            {copy.faq.map((item) => (
              <div key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
            <p><Link href={toolsPath[locale]}>{toolsLabel[locale]}</Link></p>
          </> : pt ? <>
            <h2>Como escolher o próximo título</h2>
            <p>{description} {hint}</p>
            <p>Clique em “Jogar os dados” para receber uma sugestão. “Jogar de novo” mantém o título na lista. “Descartar” remove o título deste sorteio. Para desfazer, clique em “Restaurar títulos”.</p>
            <h2>Escolham juntos</h2>
            <p>Clique em “Compartilhar” e envie o link ao grupo. Seus amigos vão ver a mesma sugestão e poderão aceitar ou descartar o título. Depois, crie uma sala para assistir com eles.</p>
            <p>Confira se todos têm acesso ao título. A lista não verifica a disponibilidade atual por região ou assinatura. <Link href="/pt-br/app-para-assistir-filme-junto">Veja como sincronizar a reprodução</Link>.</p>
            <p><Link href="/pt-br/ferramentas">Todas as ferramentas</Link></p>
          </> : it ? <>
            <h2>Come scegliere il prossimo titolo</h2>
            <p>{description} {hint}</p>
            <p>Fai clic su «Tira i dadi» per un suggerimento. «Riprova» lascia il titolo nella lista. «Scarta» lo esclude da questa selezione. Puoi recuperarlo con «Ripristina titoli».</p>
            <h2>Decidete insieme</h2>
            <p>Fai clic su «Condividi» e invia il link al gruppo. Gli amici vedranno lo stesso suggerimento e potranno accettarlo o scartarlo. Poi crea una stanza per guardarlo insieme.</p>
            <p>Controllate che tutti possano aprire lo stesso titolo. La lista non verifica in tempo reale la disponibilità per Paese o abbonamento. <Link href="/it/app-per-vedere-film-insieme">Come sincronizzare la riproduzione</Link>.</p>
            <p><Link href="/it/strumenti">Tutti gli strumenti</Link></p>
          </> : ko ? <>
            <h2>작품 고르는 방법</h2>
            <p>{description} 필터를 선택한 다음 주사위를 굴리세요. 마음에 들지 않는 작품은 제외하고 다시 뽑을 수 있어요.</p>
            <p>{hint}</p>
            <h2>친구와 같이 보려면</h2>
            <p>링크를 공유하면 친구에게 같은 작품이 표시돼요. 친구가 수락하거나 다른 작품을 제안할 수 있어요.</p>
            <p>현재 지역별 제공 여부는 반영되지 않아요. 모두 같은 작품을 볼 수 있는지 먼저 확인하세요.</p>
            <p><Link href="/ko/tools">모든 도구</Link></p>
          </> : fr ? <>
            <h2>Comment choisir le prochain titre</h2>
            <p>{description} {hint}</p>
            <p>Clique sur « Lancer les dés » pour une suggestion. « Relancer » laisse le titre dans la liste. « Écarter » le retire de ce tirage. Tu peux le récupérer avec « Rétablir les titres ».</p>
            <h2>Décidez ensemble</h2>
            <p>Clique sur « Partager » et envoie le lien au groupe. Tes amis verront la même suggestion et pourront l’accepter ou l’écarter. Crée ensuite un salon pour regarder la vidéo.</p>
            <p>Vérifie que chacun peut ouvrir le même titre. La liste ne tient pas compte des disponibilités actuelles par pays ou par abonnement. <Link href="/fr/regarder-des-films-ensemble">Comment synchroniser la lecture</Link>.</p>
            <p><Link href="/fr/outils">Tous les outils</Link></p>
          </> : es ? <>
            <h2>Cómo elegir el próximo título</h2>
            <p>{description} {hint}</p>
            <p>Pulsa «Tirar los dados» para recibir una propuesta. Con «Volver a tirar» el título sigue en la lista. «Descartar» lo quita de esta ronda. Puedes recuperarlo con «Recuperar descartados».</p>
            <h2>Decidan juntos</h2>
            <p>Pulsa «Compartir» y envía el enlace al grupo. Tus amigos verán la misma propuesta y podrán aceptarla o descartarla. Para ver el video, crea una sala aparte.</p>
            <p>Comprueba que todos puedan abrir el mismo título. La lista no refleja la disponibilidad actual por país o suscripción. <Link href="/es/app-para-ver-peliculas-juntos">Cómo sincronizar el video</Link>.</p>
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
