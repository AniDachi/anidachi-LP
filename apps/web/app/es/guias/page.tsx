import { SpanishPlatformLinks } from "@/components/spanish-watch-guide";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const title = "Guías para ver videos con amigos";
export const metadata = spanishMetadata("/guides", title, "Aprende a crear una sala, unirte por código y resolver problemas de reproducción, audio y video en Chrome.");

export default function Page() {
  return (
    <MarketingArticle path="/es/guias" title={title} updated="17 de diciembre de 2026" locale="es">
      <h2>Cómo crear una sala o entrar con una invitación</h2>
      <p>Instalen la <Link href="/es/extension">extensión de Chrome</Link> en sus computadoras. Cada persona debe iniciar sesión en AniDachi y en la plataforma elegida. Abre el video y selecciona «Crear sala». Encontrarás el enlace y el código de invitación en el reproductor o en la pestaña «Sala» de la extensión.</p>
      <p>Abre el enlace de invitación en la computadora. Si te enviaron un código, <Link href="/room-code?lang=es">introdúcelo aquí</Link>. Escribe los seis dígitos, incluidos los ceros iniciales. Comparte la invitación solo con tu grupo.</p>
      <h2>Guías por plataforma</h2>
      <SpanishPlatformLinks />
      <h2>Llamadas, sonido y problemas de reproducción</h2>
      <p>Si la pantalla queda negra al compartir Netflix, consulta la <Link href="/es/como-transmitir-netflix-en-discord">guía de Netflix en Discord</Link>. Si ya están en un canal de voz, pueden <Link href="/es/discord-watch-party">usar Discord y AniDachi a la vez</Link>.</p>
      <p>Si escuchas el audio dos veces, usa un solo chat de voz y auriculares. Si falta la cámara o el micrófono, revisa los permisos del navegador y del sistema operativo. Consulta los <Link href="/es/extension#using">controles del reproductor</Link> para elegir tus dispositivos.</p>
      <p>Si alguien no encuentra un episodio, comparen temporada, número, versión y acceso de cada cuenta. Abran el video por separado y vuelvan a usar la invitación. Si el problema continúa, <Link href="/contact">escríbenos</Link>. No envíes códigos de inicio de sesión ni enlaces privados de salas.</p>
      <h2>Qué ver hoy</h2>
      <p>Prueba una <Link href="/es/alternativas-a-watch2gether">alternativa a Watch2Gether para ver anime</Link>, consulta el <Link href="/es/herramientas/calendario-crunchyroll">calendario de Crunchyroll</Link> o usa nuestras <Link href="/es/herramientas">herramientas para elegir un título al azar</Link>.</p>
    </MarketingArticle>
  );
}
