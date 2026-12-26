import { getPlanPolicy } from "@anidachi/protocol";
import { homePlatformList } from "../home-platforms";
import { formatMonthlyPrice } from "../billing-view";
import { publishedPricing } from "../pricing-tiers";
import { translator } from "./messages";

const monthly = publishedPricing("es").monthly;
export const esFree = "Free incluye 30 minutos al día como anfitrión para un máximo de " + getPlanPolicy("free").maxParticipants + " personas, incluyéndote. Con Plus y Pro no hay límite diario de tiempo.";
export const esPricingFAQ = [
  { question: "¿Puedo usar AniDachi gratis?", answer: esFree + " Tus amigos se unen gratis y no necesitas una tarjeta para usar Free." },
  { question: "¿Cómo se cuentan los minutos?", answer: "El tiempo empieza a contar cuando hay al menos un invitado contigo y sigue contando si pausas el video. Esperar a solas no consume minutos. El tiempo se comparte entre tus salas, se renueva a las 00:00 UTC y no se acumula." },
  { question: "¿Cuántas personas pueden entrar?", answer: "El límite incluye al anfitrión. Free admite hasta 4 personas, Plus hasta " + getPlanPolicy("plus").maxParticipants + " y Pro hasta " + getPlanPolicy("pro").maxParticipants + ". El plan del anfitrión determina la capacidad." },
  { question: "¿Cuánto cuesta cada plan al mes?", answer: "Con la " + translator("es")("HOLIDAY DEAL") + ", Plus cuesta " + formatMonthlyPrice(monthly.plus, "es") + " al mes y Pro cuesta " + formatMonthlyPrice(monthly.pro, "es") + " al mes. Los precios están en dólares estadounidenses. Stripe muestra el total y los impuestos antes de confirmar." },
  { question: "¿Qué pasa con mi historial si vuelvo a Free?", answer: "Puedes consultar, reanudar y borrar lo que ya habías guardado. Necesitas tu propio plan Plus o Pro para registrar nuevos avances o editarlos." },
  { question: "¿Cómo cancelo la renovación?", answer: "Abre Cuenta → Suscripción y selecciona Cancelar renovación. Conservas el acceso hasta que termine el periodo actual." },
  { question: "¿Todos necesitan acceso a la plataforma?", answer: "Sí. Cada persona reproduce el mismo título desde su cuenta. AniDachi no incluye suscripciones de streaming." },
];
export const esScreenQuestion = { question: "¿AniDachi comparte mi pantalla?", answer: "No. Cada navegador reproduce el video desde la plataforma original. AniDachi sincroniza la reproducción y añade controles, chat y reacciones sobre el video." };
export const esHomeFAQ = [
  { question: "¿Cómo puedo ver una película a distancia con mis amigos?", answer: "Instala AniDachi en Chrome, abre la película y pulsa Crear sala en la cápsula del reproductor. Comparte el enlace o el código de seis dígitos. Tus amigos abren el mismo título y la reproducción se sincroniza." },
  { question: "¿Qué plataformas son compatibles?", answer: "Puedes ver videos bajo demanda en " + homePlatformList("es") + ". La disponibilidad del título depende de la región y de la cuenta de cada persona." },
  esPricingFAQ[0], esPricingFAQ[2], esPricingFAQ[6],
  { question: "¿Qué es una watch party?", answer: "Es ver la misma película o el mismo episodio al mismo tiempo, cada persona en su casa. Cada uno usa su pantalla y su cuenta. Una herramienta como AniDachi mantiene sincronizados el play, la pausa y los saltos, y ustedes conversan mientras ven." },
  { question: "¿Netflix, Prime Video y Disney+ tienen su propia watch party?", answer: "Hoy no. Netflix nunca tuvo una. Prime Video quitó la suya en 2024 y Disney+ cerró GroupWatch en septiembre de 2023. HBO Max tiene SharePlay, pero solo en dispositivos Apple y con un plan sin anuncios. AniDachi funciona con los cuatro en Chrome para computadora." },
  { question: "¿En qué se diferencia AniDachi de Teleparty?", answer: "Teleparty es gratis en Netflix, YouTube y la mayoría de los servicios, con chat de texto. Crunchyroll y las llamadas de voz y video piden Teleparty Premium. En AniDachi, el chat, las reacciones y las llamadas vienen en todas las salas, también en Free." },
  esScreenQuestion,
  { question: "¿Puedo usar el móvil?", answer: "Las salas se reproducen con la extensión de Chrome en una computadora. Si recibes una invitación en el móvil, copia el enlace y ábrelo allí." },
  { question: "¿Necesito encender la cámara o el micrófono?", answer: "No. Puedes usar solo el chat y las reacciones. Si tienes permiso en la sala, mantén pulsada la V para hablar o activa el micrófono y la cámara." },
  { question: "¿Qué ocurre durante los anuncios?", answer: "La sincronización se reanuda al terminar los anuncios. Si el navegador bloquea la reproducción, pulsa «Reanudar sincronización»." },
  esPricingFAQ[1], esPricingFAQ[4], esPricingFAQ[5],
];
