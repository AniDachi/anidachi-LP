import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/prime-video-watch-party";
const title = "Cómo ver Prime Video en grupo";
const description = "Organiza una sesión con amigos para ver una película o un episodio de Prime Video, incluidos títulos de alquiler y canales a los que tengan acceso.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Prime Video"
      answer="Cada participante abre el mismo título en Prime Video desde su cuenta. La sala sincroniza la reproducción. El acceso a una compra, un alquiler o un canal sigue dependiendo de cada cuenta."
      player="Abran el reproductor de la película o del episodio en primevideo.com o amazon.com. Antes de invitar al grupo, comprueben que todos pueden iniciar el video."
      troubleshooting="Si alguien ve una oferta de alquiler o una pantalla de suscripción, comparen la edición de la película, la región y el canal que ofrece el título. Elijan una versión a la que todos tengan acceso."
      question="¿Funciona con planes con anuncios?"
      detail="Sí. Los anuncios pueden aparecer en momentos diferentes para cada participante. Cuando terminan, AniDachi vuelve a sincronizar la película o el episodio."
    />
  );
}
