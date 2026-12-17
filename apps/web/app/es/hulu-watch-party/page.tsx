import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/hulu-watch-party";
const title = "Cómo ver Hulu juntos a través de Disney+";
const description = "Reúne a tus amigos para ver películas y series de Hulu disponibles en la sección de Hulu de Disney+.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Hulu"
      answer="La compatibilidad con Hulu se ofrece a través del reproductor de Disney+. Antes de organizar la sesión, comprueben que todos tengan acceso al mismo título de Hulu dentro de Disney+."
      player="Inicien sesión en Disney+, abran la sección de Hulu y elijan allí la misma película o el mismo episodio. Usen esa pestaña para entrar en la sala."
      troubleshooting="Si alguien no encuentra la sección de Hulu, comprueben el acceso de su cuenta y su región en Disney+. Si el título falta, elijan otro que todos puedan reproducir allí."
      question="¿Funciona si abro hulu.com directamente?"
      detail="La ruta compatible es la sección de Hulu en Disney+. Abre allí el título en Chrome para computadora para ver los controles de AniDachi."
    />
  );
}
