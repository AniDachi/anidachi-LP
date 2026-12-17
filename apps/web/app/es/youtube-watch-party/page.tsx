import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/watch-youtube-together";
const title = "Cómo ver YouTube juntos en tiempo real";
const description = "Comparte una sesión de YouTube con amigos, desde un videoclip hasta una lista de videos que quieren comentar.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      platform="YouTube"
      answer="Para sincronizar un video, ábrelo en su página completa de YouTube. Cada persona lo reproduce en su navegador. AniDachi mantiene al grupo en el mismo punto del video."
      player="Abran el enlace de un video normal en youtube.com/watch. Si empieza dentro de otra página, hagan clic en el título para abrirlo en YouTube."
      troubleshooting="Comprueba que la dirección contenga /watch y que todos estén viendo el mismo video. Las vistas previas de inicio, los Shorts y los reproductores insertados en otras páginas quedan fuera de la sincronización."
      question="¿Se guarda mi historial de YouTube al unirme?"
      detail="Unirte a una sala no activa el historial de YouTube. Para guardar el progreso personal necesitas Plus o Pro, el guardado de historial y la opción específica de YouTube."
    />
  );
}
