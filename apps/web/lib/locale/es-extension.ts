import { homePlatformList } from "../home-platforms";
import { es as settings } from "../../../extension/src/i18n/es/settings";

export const esExtensionUsingSteps = [
  { name: "Abre la cápsula", text: "Pulsa la cápsula en la parte superior derecha del reproductor para abrir los controles de la sala." },
  { name: "Crea una sala", text: "Pulsa Crear sala. Con Free tienes 30 minutos diarios para hasta cuatro personas, incluyéndote." },
  { name: "Invita a tus amigos", text: "El icono verde de enlace permite compartir el código de seis dígitos o el enlace. El icono de personas permite invitar a amigos y grupos." },
  { name: "Plazas de micrófono y cámara", text: "En Participantes, el anfitrión asigna el acceso con el botón circular. El blanco indica acceso y el gris lo desactiva. Los demás pueden escuchar y chatear. Se admiten hasta cuatro cámaras simultáneas." },
  { name: "Reacciones", text: "Activa Reacciones rápidas en Ajustes → Reacciones. Pulsa un número del 1 al 0 para enviar el emoji asignado. Haz clic en un emoji para cambiarlo." },
  { name: "Enviar un mensaje", text: "Pulsa Intro mientras ves el video, escribe tu mensaje y vuelve a pulsar Intro para enviarlo." },
  { name: "Diseño", text: "En Ajustes → Diseño, arrastra las cámaras y el chat, ajusta su tamaño y pulsa Aplicar para guardar." },
  { name: "Micrófono y cámara", text: "Mantén pulsada la V para hablar. Pulsa el micrófono para dejarlo abierto y vuelve a pulsarlo para volver al modo anterior. Pulsa la cámara para encenderla o apagarla. Estos ejemplos no usan tus dispositivos." },
  { name: "Interfaz", text: `En Ajustes → Interfaz, «${settings.autoHide}» muestra la cápsula al acercarte al borde del reproductor. «${settings.smart}» muestra a los participantes cuando alguien habla o cuando acercas el cursor al borde.` },
  { name: "Sala", text: "En Ajustes → Sala, elige cómo se inician la cámara y el micrófono. Con «Último uso» se conservan tus últimas opciones." },
];

export const esExtensionInstallFaq = [
  { question: "¿En qué plataformas funciona?", answer: `AniDachi sincroniza videos bajo demanda en ${homePlatformList("es")}. Cada persona necesita acceso al mismo contenido en su región.` },
  { question: "¿Necesito instalar la extensión?", answer: "Sí. Cada participante instala AniDachi en Chrome en su computadora. Desde el móvil puedes enviarte el enlace de instalación." },
  { question: "¿Cómo fijo el icono de AniDachi?", answer: "Abre el menú Extensiones en la barra de Chrome y pulsa la chincheta junto a AniDachi." },
  { question: "¿Cómo entro con un código?", answer: "Abre Sala en la extensión o introduce los seis dígitos en la web de AniDachi. El código funciona mientras la sala siga abierta." },
  { question: "¿Puedo probarlo gratis?", answer: "Con Free puedes crear salas de hasta cuatro personas durante 30 minutos al día. Unirte como invitado es gratis." },
  { question: "¿Se comparte mi pantalla?", answer: "No. Cada participante reproduce el video en su cuenta. AniDachi sincroniza los reproductores. El micrófono y la cámara son opcionales." },
  { question: "¿Por qué no aparece la cápsula?", answer: "Comprueba que la extensión esté activada, actualiza la pestaña y abre un video compatible. En YouTube usa la página completa del video." },
  { question: "¿Cómo desinstalo la extensión?", answer: "En Chrome, abre Extensiones, busca AniDachi y elige Quitar. Si tienes una suscripción, gestiona la renovación por separado en Cuenta → Suscripción." },
];

export const esExtensionHowToSteps = [
  { name: "Añade la extensión", text: "En Chrome Web Store pulsa Añadir a Chrome y confirma la instalación de la extensión." },
  { name: "Fija AniDachi", text: "Abre el menú Extensiones de Chrome y pulsa la chincheta junto a AniDachi." },
  { name: "Inicia sesión", text: "Abre AniDachi desde la barra de Chrome e inicia sesión." },
];
