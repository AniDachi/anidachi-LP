import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/watch-party-app";
const title = "Cómo ver películas juntos a distancia";
const description = "Convierte una película, un episodio o un video en una sesión compartida con reproducción sincronizada, chat y llamadas.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Con AniDachi cada persona ve el video en su propia cuenta. Los controles de la sala mantienen la reproducción sincronizada y las invitaciones permiten que el grupo se reúna sin compartir contraseñas."
      player="Elijan una película o un episodio disponible para todos en el mismo servicio. Pueden usar Netflix, Prime Video, Disney+, HBO Max, Crunchyroll, Hulu dentro de Disney+ o la página completa de un video de YouTube."
      troubleshooting="Comprueben que el servicio, la versión, la temporada y el episodio coincidan. Si alguien entra desde un enlace que abre la aplicación móvil, pídele que lo abra en Chrome para computadora."
      question="¿Cómo elegimos una película si no nos ponemos de acuerdo?"
      detail="En Herramientas puedes filtrar por género o duración y pedir una sugerencia al azar. Comparte el resultado y comprueben que todos puedan ver la película antes de abrir la sala."
    />
  );
}
