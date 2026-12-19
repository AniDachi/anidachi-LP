import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const title = "Política editorial";
export const metadata = spanishMetadata("/editorial-policy", title, "Cómo escribe, verifica y actualiza el equipo de AniDachi las guías y las páginas de ayuda.");

export default function Page() {
  return (
    <MarketingArticle path="/es/politica-editorial" title={title} updated="15 de septiembre de 2026" locale="es">
      <p>Esta política se aplica a las páginas públicas de producto y ayuda de <Link href={localizedPath("/", "es")}>anidachi.app</Link>, incluidas las guías, comparaciones, entradas del glosario y explicaciones del producto. Queremos ofrecer respuestas fiables. No publicamos páginas con el único fin de influir en los resultados de búsqueda.</p>
      <h2>¿Quién escribe los artículos?</h2>
      <p>El <Link href="/es/nosotros">equipo de AniDachi</Link> firma los artículos. Enlazamos a la página del equipo y no inventamos perfiles de expertos.</p>
      <h2>¿Cómo elegimos las fuentes?</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>Para AniDachi, comprobamos primero cómo funciona el producto en Chrome para computadora.</li>
        <li>Para otros servicios, usamos fuentes primarias como la ayuda oficial, las fichas de las tiendas y las listas de precios. Indicamos la fecha de consulta.</li>
        <li>Cuando así se indica, obtenemos las puntuaciones, el número de episodios y los pósteres del catálogo de anime de MyAnimeList a través de la API de Jikan.</li>
      </ul>
      <p>Las afirmaciones sobre funciones, precios, disponibilidad e historia de otros productos requieren una fuente primaria y una fecha de verificación. Expresiones como «el único», «el mejor» o «sin spoilers» deben justificarse o matizarse.</p>
      <h2>Actualizaciones y correcciones</h2>
      <p>Actualizamos la fecha visible y <code>dateModified</code> cuando cambia el contenido, se modifica un enlace relevante o aparece información nueva sobre el producto. Un ajuste exclusivamente visual no justifica una nueva fecha.</p>
      <p>Si ves un error, envía la dirección de la página y tu propuesta de corrección a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>. Corregimos los errores de hecho en la propia página y señalamos las rectificaciones importantes cuando afectan a una recomendación.</p>
      <h2>Uso de inteligencia artificial</h2>
      <p>Podemos usar herramientas de IA para preparar esquemas y borradores. Antes de publicar, contrastamos los textos con el producto actual, los precios y los límites de cada plataforma.</p>
      <h2>Intereses comerciales</h2>
      <p>AniDachi ofrece Free y los planes de pago Plus y Pro. Las páginas de producto pueden incluir enlaces a la <Link href="/es/extension">instalación</Link> y a los <Link href="/es/precios">precios</Link>. Rechazamos las inserciones de pago que tergiversen la compatibilidad o las características de la competencia. Identificamos como previstas las funciones en desarrollo, como ponerse al día en otro momento.</p>
      <p><Link href="/es/nosotros">Sobre nosotros</Link> · <Link href="/contact">Contacto</Link> · <Link href="/es/seguridad">Seguridad</Link> · <Link href="/es/privacidad">Privacidad</Link></p>
    </MarketingArticle>
  );
}
