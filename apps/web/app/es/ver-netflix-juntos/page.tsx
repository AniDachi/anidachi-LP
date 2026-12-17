import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/netflix-watch-party";
const title = "Cómo ver Netflix con amigos a distancia";
const description = "Vean la misma película o serie de Netflix en Chrome y comenten cada escena sin tener que contar hasta tres para empezar.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Netflix"
      answer="Cada persona reproduce el título desde su propia cuenta de Netflix. AniDachi sincroniza los reproductores y añade una sala con chat, voz y video. Nadie tiene que compartir su pantalla ni su contraseña."
      player="En netflix.com, elijan la misma película o el mismo episodio. Abran el reproductor completo y esperen a que cargue el video."
      troubleshooting="Si el enlace lleva al catálogo, comprueben que el perfil elegido tenga acceso al título en su región. En una serie, comparen temporada y episodio, sobre todo si entraron desde «Seguir viendo»."
      question="¿Puedo invitar a alguien que no tenga acceso a Netflix?"
      detail="La invitación da acceso a la sala. Para ver el contenido, cada participante necesita poder reproducir ese título en Netflix."
    />
  );
}
