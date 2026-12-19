import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { spanishMetadata } from "@/lib/locale/es-metadata";
import { esFree } from "@/lib/locale/es-home";

const title = "Términos de servicio";
export const metadata = spanishMetadata("/terms", title, "Condiciones de uso de AniDachi, de la extensión de Chrome, de las salas compartidas y de las suscripciones.");

export default function Page() {
  return (
    <MarketingArticle path="/es/terminos" title={title} updated="6 de noviembre de 2026" locale="es">
      <p><strong>Esta página es una traducción para tu comodidad. La versión vinculante son los <Link href="/terms" lang="en">términos en inglés</Link>: si las dos versiones difieren, prevalece la inglesa.</strong></p>
      <h2>1. Aceptación de los términos</h2>
      <p>Al acceder a AniDachi (el «Servicio») o utilizarlo, incluidos nuestro sitio web <Link href={localizedPath("/", "es")}>anidachi.app</Link> y la extensión de AniDachi para Chrome, aceptas estos términos. Si no estás de acuerdo, no utilices el Servicio.</p>
      <h2>2. Descripción del Servicio</h2>
      <p>AniDachi ofrece, a través de una extensión de Chrome y un sitio web, salas para sincronizar la reproducción en <Link href={localizedPath("/watch-party-app", "es")}>plataformas compatibles</Link>, chat, reacciones y otras funciones sociales. {esFree}</p>
      <p>Tus minutos cuentan mientras compartes tu sala con al menos un invitado, incluso si pausas el video. Esperar a solas no consume tiempo. El límite se comparte entre todas tus salas y dispositivos y se restablece cada día a las 00:00 UTC. Los minutos sin usar no se acumulan. Unirte a la sala de otra persona no consume tus minutos. Tus amigos se unen gratis.</p>
      <p>Para guardar y editar tu progreso personal necesitas acceso propio a Plus o Pro. También debes permitir que la extensión lo guarde. YouTube tiene un ajuste independiente. Con Free puedes consultar tu historial, reanudar la reproducción y borrar entradas. Podemos anunciar próximas funciones, aunque no garantizamos su disponibilidad hasta su lanzamiento.</p>
      <p>Instala la extensión desde la ficha oficial de Chrome Web Store que encontrarás en nuestra <Link href="/es/extension">página de instalación</Link>. Descárgala únicamente de AniDachi o de esa ficha.</p>
      <h2>3. Disponibilidad de la plataforma</h2>
      <p>AniDachi es un producto en funcionamiento. Sus características pueden cambiar o dejar de estar disponibles temporalmente sin previo aviso. Al utilizarlo, reconoces estas circunstancias y aceptas que la plataforma se ofrece tal como está.</p>
      <h2>4. Cuentas</h2>
      <p>Es tu responsabilidad mantener la confidencialidad de tus credenciales. Debes tener al menos 13 años para usar AniDachi. Te comprometes a no compartir tu cuenta ni permitir que otros accedan al Servicio a través de ella.</p>
      <h2>5. Suscripciones y pagos</h2>
      <p>Stripe factura las suscripciones Plus y Pro de forma mensual o anual, según tu elección. Se renuevan automáticamente a menos que canceles la renovación. Las cuentas Free son gratuitas. Consulta los importes y límites de cada plan en la <Link href="/es/precios">página de precios</Link>.</p>
      <p>Si ya confirmaste un acceso, se mantienen la fecha de finalización y las condiciones de pago acordadas. Un acceso sin renovación termina sin cobro automático. Guardar una tarjeta por sí solo no activa la renovación.</p>
      <p>Antes de activar la renovación, revisas el plan, el periodo de facturación, el precio y la fecha del primer pago. Al confirmar, autorizas a Stripe a cobrarte en esa fecha y a renovar la suscripción en adelante, salvo que canceles la renovación. Cambiar de plan o de periodo de facturación no prolonga una promoción en curso.</p>
      <p>Puedes cancelar la renovación en <Link href="/account/billing">Cuenta → Suscripción</Link>. Mantendrás el acceso hasta la fecha de finalización que figura en tu cuenta. Para solicitar un reembolso, escribe a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <h2>6. Uso aceptable</h2>
      <p>Te comprometes a no realizar las siguientes acciones.</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>Distribuir a través del Servicio contenido protegido por derechos de autor sin autorización.</li>
        <li>Acosar, insultar o amenazar a otros usuarios en el chat de la sala.</li>
        <li>Intentar aplicar ingeniería inversa al Servicio, vulnerarlo o interferir en su funcionamiento.</li>
        <li>Utilizar bots o herramientas automatizadas para interactuar con el Servicio.</li>
        <li>Infringir leyes o normas aplicables.</li>
      </ul>
      <h2>7. Propiedad intelectual</h2>
      <p>Somos propietarios del nombre AniDachi, el logotipo, el sitio web y la extensión. Conservas los derechos sobre tus contenidos, como los mensajes de chat. Al publicarlos, nos concedes una licencia para mostrarlos dentro del Servicio. AniDachi no está afiliado a Crunchyroll, Sony, YouTube, Google, Netflix ni a otras plataformas de streaming.</p>
      <h2>8. Exclusión de garantías</h2>
      <p>El Servicio se ofrece tal como está y según su disponibilidad, sin garantías expresas ni implícitas, incluidas las de comerciabilidad, idoneidad para un fin determinado o ausencia de infracción de derechos de terceros.</p>
      <h2>9. Limitación de responsabilidad</h2>
      <p>En la medida permitida por la ley, AniDachi no será responsable de daños indirectos, incidentales, especiales o consecuentes derivados del uso del Servicio. Nuestra responsabilidad total no superará la cantidad que nos hayas pagado en los doce meses anteriores a la reclamación.</p>
      <h2>10. Terminación</h2>
      <p>Podemos suspender o cancelar tu acceso en cualquier momento si incumples estos términos. Puedes cancelar tu cuenta en cualquier momento poniéndote en contacto con nosotros. Tu derecho a usar el Servicio cesa de inmediato al finalizar la relación.</p>
      <h2>11. Cambios en estos términos</h2>
      <p>Podemos actualizar estos términos ocasionalmente. Informaremos por correo electrónico a los usuarios registrados de los cambios importantes. Si continúas usando el Servicio después de un cambio, lo aceptas.</p>
      <h2>12. Contacto</h2>
      <p>Si tienes preguntas sobre estos términos, escribe a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <p><Link href="/es/privacidad">Privacidad</Link> · <Link href="/es/seguridad">Seguridad</Link> · <Link href="/terms" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
