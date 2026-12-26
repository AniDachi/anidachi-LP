import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const title = "Herramientas para elegir qué ver";
export const metadata = spanishMetadata("/tools", title, "Elige una película o un anime al azar, filtra las sugerencias y consulta los próximos estrenos de Crunchyroll.");

export default function Page() {
  return (
    <MarketingArticle path="/es/herramientas" title={title} updated="26 de diciembre de 2026" locale="es">
      <p>¿Nadie se decide? Estas herramientas son gratis y sin registro. Saca un título al azar, envía el enlace al grupo y deja que cada uno lo acepte o lo descarte.</p>
      <h2>Encuentra una película</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/es/herramientas/pelicula-aleatoria">Ruleta de películas</Link>: una película al azar por género, duración y clasificación por edades de EE. UU.</li>
        <li><Link href="/es/herramientas/pelicula-aleatoria-netflix">Netflix Roulette</Link>: solo películas originales de Netflix, por género y según el tiempo que tengas.</li>
        <li><Link href="/es/herramientas/pelicula-aleatoria-disney">Ruleta de películas de Disney</Link>: Disney, Pixar, Marvel y Star Wars, por colección, década o edad.</li>
      </ul>
      <h2>Elige un anime o consulta los estrenos</h2>
      <p>La <Link href="/es/herramientas/anime-aleatorio">ruleta de anime</Link> filtra por género y década, y te deja limitar la cantidad de episodios. El <Link href="/es/herramientas/calendario-crunchyroll">calendario de Crunchyroll</Link> reúne los episodios nuevos de la semana, con el día y la hora en tu zona horaria. Lo revisamos cada lunes.</p>
      <h2>Comparte tu elección</h2>
      <p>El enlace de la sugerencia muestra el mismo título a todos. Comprueben que esté disponible en sus cuentas y <Link href="/es/guias">creen una sala para verlo juntos</Link>.</p>
    </MarketingArticle>
  );
}
