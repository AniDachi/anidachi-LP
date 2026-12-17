import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/guides/how-to-screen-share-netflix-on-discord";
const title = "Cómo ver Netflix en Discord si aparece una pantalla negra";
const description = "Si tus amigos oyen la llamada pero la película se ve negra al compartir pantalla, pueden seguir hablando en Discord y reproducir Netflix por separado.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Deja de compartir la pantalla y mantén la llamada. Cada persona abre Netflix en su propio navegador y AniDachi se encarga de sincronizar el video. No hace falta modificar las protecciones del reproductor."
      player="Cada participante debe comprobar que el título se reproduce en su cuenta de Netflix. Elijan la misma película o episodio y pausen el video mientras se reúne el grupo."
      troubleshooting="Si Netflix se ve negro incluso fuera de la llamada, primero comprueba si puedes reproducir el título por tu cuenta. Si solo ocurre al compartir la pantalla, usa el enlace de la sala en el chat privado de Discord."
      question="¿Los demás pueden ver la película desde el canal de Discord?"
      detail="La película se reproduce en cada pestaña de Netflix. Discord sirve para la conversación y para compartir la invitación. Cada amigo necesita acceso al título."
    />
  );
}
