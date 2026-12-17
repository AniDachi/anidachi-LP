import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/disney-plus-watch-party";
const title = "Cómo ver Disney+ juntos a distancia";
const description = "Organiza una noche de películas o una maratón de tu serie favorita en Disney+ desde Chrome para computadora.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Disney+"
      answer="Cada amigo inicia sesión en Disney+ y reproduce el mismo título desde su perfil. AniDachi sincroniza la sala y permite conversar sin salir de la película."
      player="En Disney+, elijan una película o un episodio concreto y abran el reproductor. Si el título es de Hulu, entren en la sección de Hulu dentro de Disney+."
      troubleshooting="Revisen si el perfil permite ver el título y si todos abrieron la misma versión. Los extras, avances y versiones alternativas pueden tener duraciones distintas."
      question="¿Podemos usar Disney+ con anuncios?"
      detail="Sí. Cada persona conserva su plan de Disney+. Esperen a que terminen los anuncios para que se reanude la sincronización."
    />
  );
}
