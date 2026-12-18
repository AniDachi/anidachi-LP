import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/hbo-max-watch-party";
const title = "Cómo ver HBO Max con amigos";
const description = "Vean juntos una película o el último episodio de una serie de HBO Max, cada uno desde su propia cuenta en Chrome.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      platform="HBO Max"
      answer="AniDachi conecta los reproductores de HBO Max en una sala. Funciona con películas y episodios a la carta, también en planes con anuncios."
      player="Entra en hbomax.com y selecciona una película o un episodio. Abre el reproductor en la pestaña donde vas a crear la sala."
      troubleshooting="Si la reproducción vuelve a un episodio anterior, abran la ficha de la serie y elijan manualmente la misma temporada y episodio. Comprueben que el video se reproduce antes de volver a entrar."
      question="¿Puedo iniciar la sesión desde la aplicación de HBO Max en la TV?"
      detail="Los controles de la sala aparecen en el reproductor web de Chrome para computadora. Cada participante necesita abrir el título allí."
    />
  );
}
