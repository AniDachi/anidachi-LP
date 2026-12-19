import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const title = "Herramientas para elegir qué ver";
export const metadata = spanishMetadata("/tools", title, "Elige una película o un anime al azar, filtra las sugerencias y consulta los próximos estrenos de Crunchyroll.");

export default function Page() {
  return (
    <MarketingArticle path="/es/herramientas" title={title} updated="17 de diciembre de 2026" locale="es">
      <h2>Encuentra una película</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/es/herramientas/pelicula-aleatoria">Película al azar</Link> según el género, la duración y la clasificación por edades de EE. UU.</li>
        <li><Link href="/es/herramientas/pelicula-aleatoria-netflix">Película de Netflix al azar</Link> para una noche con tiempo limitado.</li>
        <li><Link href="/es/herramientas/pelicula-aleatoria-disney">Película de Disney al azar</Link> por franquicia y década.</li>
      </ul>
      <h2>Elige un anime o consulta los estrenos</h2>
      <p>Con el <Link href="/es/herramientas/anime-aleatorio">selector de anime</Link> puedes limitar la cantidad de episodios. El <Link href="/es/herramientas/calendario-crunchyroll">calendario de Crunchyroll</Link> muestra las próximas fechas de estreno.</p>
      <h2>Comparte tu elección</h2>
      <p>El enlace de la sugerencia muestra el mismo título a todos. Comprueben que esté disponible en sus cuentas y <Link href="/es/guias">creen una sala para verlo juntos</Link>.</p>
    </MarketingArticle>
  );
}
