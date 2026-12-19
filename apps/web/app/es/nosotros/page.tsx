import { localizedPath } from "@/lib/hreflang";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const title = "Sobre AniDachi";
export const metadata = spanishMetadata("/about", title, "Conoce al equipo de AniDachi y descubre cómo ver películas, series y anime con tus amigos en Chrome.");

export default function Page() {
  return (
    <MarketingArticle path="/es/nosotros" title={title} updated="1 de octubre de 2026" locale="es">
      <p>AniDachi (アニ友) combina una extensión de Chrome y un sitio web para que puedas ver películas y series con otras personas. Nuestras <Link href={localizedPath("/guides", "es")}>guías</Link> explican cómo crear una sala y sincronizar la reproducción con tus amigos. Pueden chatear, enviar reacciones y hablar por voz y video en tiempo real.</p>
      <p>Cada persona usa su propio acceso al servicio de streaming. Puedes crear salas con Free, Plus y Pro. Tus amigos pueden unirse a una sala activa con Free. Para guardar tu historial personal necesitas acceso propio a Plus o Pro y dar tu permiso. El historial de YouTube se activa por separado. Tenemos previsto ofrecer opciones para ponerse al día en otro momento y seguir el progreso del grupo.</p>
      <h2>¿Quién está detrás de AniDachi?</h2>
      <p>El equipo de AniDachi mantiene el producto y publica las páginas de ayuda. Indicamos la autoría del equipo con un enlace a esta página y no usamos perfiles de autor ficticios. Puedes consultar cómo investigamos y corregimos nuestros artículos en la <Link href="/es/politica-editorial">política editorial</Link>.</p>
      <h2>Independencia</h2>
      <p>AniDachi es independiente de Crunchyroll, Sony, YouTube, Google, Netflix y las demás plataformas de streaming. Usamos marcas de terceros para describir la compatibilidad.</p>
      <h2>¿Dónde funciona AniDachi?</h2>
      <p>En Chrome para computadora puedes ver en grupo títulos del catálogo de Crunchyroll, películas y episodios de Netflix y videos normales de YouTube en <code>youtube.com/watch</code>. Quedan fuera los Shorts, los reproductores integrados, los feeds y las aplicaciones móviles. También puedes usar Prime Video, HBO Max, Disney+ y Hulu a través de Disney+. Todos necesitan acceso al mismo título en el mismo servicio. <Link href={localizedPath("/watch-party-app", "es")}>Ver todas las plataformas</Link></p>
      <h2>Contacto y comunidad</h2>
      <p>Envíanos tus preguntas mediante el <Link href="/contact">formulario de contacto</Link> o escribe a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <ul>{PUBLIC_SOCIAL_LINKS.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>
      <h2>Información legal</h2>
      <p><Link href="/es/privacidad">Privacidad</Link> · <Link href="/es/terminos">Términos de servicio</Link> · <Link href="/es/seguridad">Seguridad y permisos de la extensión</Link></p>
    </MarketingArticle>
  );
}
