import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const title = "Seguridad";
export const metadata = spanishMetadata("/security", title, "Cómo funcionan los permisos de la extensión, las cuentas y las salas de AniDachi y cómo informar de una vulnerabilidad.");

export default function Page() {
  return (
    <MarketingArticle path="/es/seguridad" title={title} updated="17 de octubre de 2026" locale="es">
      <h2>Información general</h2>
      <p>AniDachi mantiene el inicio de sesión de cada plataforma de streaming separado de tu cuenta de AniDachi. Usas tu propia cuenta de streaming en Chrome. Nunca te pedimos la contraseña de esas plataformas.</p>
      <h2>Cuentas y pagos</h2>
      <p>Para acceder a tu cuenta de AniDachi utilizas las opciones de inicio de sesión por correo electrónico u OAuth que ofrece el sitio. Stripe procesa los pagos de las suscripciones. No guardamos números de tarjeta completos. Consulta la <Link href="/es/privacidad">política de privacidad</Link> para conocer los detalles.</p>
      <h2>Extensión de Chrome</h2>
      <p>Nuestra <Link href="/es/extension">página de instalación</Link> te lleva a la ficha oficial de Chrome Web Store. Usa esa ficha y evita las descargas de terceros.</p>
      <p>En las páginas compatibles, la extensión muestra los controles de la sala y detecta el estado del reproductor para sincronizar la reproducción. Las versiones de la tienda usan permisos específicos para las <Link href={localizedPath("/watch-party-app", "es")}>plataformas compatibles</Link>, el sitio de AniDachi y los dominios de nuestros Workers.</p>
      <p>La extensión consulta información del título, el episodio y la reproducción para mantener la sincronización. Si activas el historial personal y tienes acceso propio a Plus o Pro, también envía a tu cuenta de AniDachi los datos de progreso compatibles, tanto si ves algo a solas como en una sala. YouTube tiene su propia opción en los ajustes. La extensión nunca debe recibir claves de rol de servicio ni secretos de clientes OAuth, Stripe o TURN.</p>
      <h2>Salas en tiempo real</h2>
      <p>El Worker de nuestra API gestiona el estado de la sala y la señalización mediante Durable Objects. Cuando está disponible, usamos WebRTC para el audio y el video entre amigos. Podemos facilitar acceso a ICE y TURN para establecer la conexión. Los tokens de sala duran poco tiempo y solo sirven para la sala a la que te unes.</p>
      <h2>Cómo informar de una vulnerabilidad</h2>
      <p>Escribe a <a href="mailto:anidachi.app@gmail.com?subject=Security%20report">anidachi.app@gmail.com</a> con la palabra «Security» en el asunto. Indica cómo reproducir el problema, la URL o la versión de la extensión afectada y el impacto que tiene. Danos un plazo razonable para responder antes de hacerlo público.</p>
      <p>Para preguntas generales sobre el producto, utiliza el <Link href="/contact">formulario de contacto</Link>.</p>
      <p><Link href="/es/privacidad">Privacidad</Link> · <Link href="/es/terminos">Términos de servicio</Link> · <Link href="/security" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
