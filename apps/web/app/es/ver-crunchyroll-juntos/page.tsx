import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/watch-crunchyroll-together";
const title = "Cómo ver anime juntos en Crunchyroll";
const description = "Elijan un episodio y compartan las reacciones al estreno con chat, voz y cámara en el reproductor de Crunchyroll.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Crunchyroll"
      answer="Cada participante necesita acceso al episodio en Crunchyroll. Pueden consultarlo antes de crear la sala, especialmente si viven en países diferentes o siguen una versión doblada."
      player="Inicien sesión en crunchyroll.com y abran el episodio. Comparen la temporada, el número de episodio y la versión disponible para cada cuenta."
      troubleshooting="Si a alguien le aparece otra temporada, abran el episodio directamente desde la ficha de la serie y vuelvan a entrar en la sala. Verifiquen que todos tengan acceso al estreno elegido."
      question="¿Cómo sabemos cuándo se estrena el siguiente episodio?"
      detail="Consulta el calendario de Crunchyroll en las herramientas de AniDachi. Confirma en la plataforma que el episodio esté disponible en tu región y en el idioma que prefieres."
    />
  );
}
