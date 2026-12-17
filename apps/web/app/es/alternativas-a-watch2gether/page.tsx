import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/guides/watch2gether-alternatives-for-anime";
const title = "Alternativas a Watch2Gether para ver anime";
const description = "Elige cómo ver anime en grupo según dónde esté el episodio, qué acceso tenga cada persona y si prefieren hablar o chatear.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Para episodios de catálogo, pueden usar AniDachi en Crunchyroll o Netflix. Para videos disponibles en YouTube, abran la página completa del video. Si el grupo ya está en Discord, pueden mantener la llamada y sincronizar el episodio con AniDachi."
      player="Elijan una serie disponible para todos. Comprueben la temporada, el número de episodio y si la versión que prefieren está disponible en la misma plataforma."
      troubleshooting="Si al abrir la invitación alguien llega al catálogo, comprueben primero si puede ver ese episodio sin la sala. Para videos de YouTube, abran youtube.com/watch en lugar de compartir un reproductor integrado."
      question="¿Podemos retomar la serie otro día?"
      detail="Acuerden qué episodio sigue. El historial de AniDachi es personal. Con Plus o Pro puedes guardar tu propio progreso si activas la opción correspondiente en la extensión."
    />
  );
}
