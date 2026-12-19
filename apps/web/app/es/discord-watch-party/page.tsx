import { SpanishWatchGuide } from "@/components/spanish-watch-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const en = "/discord-watch-party";
const title = "Cómo ver videos con amigos en Discord";
const description = "Mantengan la llamada en Discord mientras AniDachi sincroniza el video en las pestañas de Chrome de todo el grupo.";
export const metadata = spanishMetadata(en, title, description);

export default function Page() {
  return (
    <SpanishWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Usen el canal de voz de Discord para hablar y compartan allí el enlace de la sala de AniDachi. Cada persona reproduce el contenido en su cuenta, sin transmitir la pantalla del anfitrión."
      player="Elijan el mismo título en una plataforma compatible y abran el reproductor en Chrome. Mantengan la llamada de Discord abierta y dejen apagado el micrófono de AniDachi si ya están hablando en Discord."
      troubleshooting="Si escuchan eco, usen un solo canal de voz y prueben con auriculares. Si alguien solo ve el chat de Discord, debe abrir el enlace de invitación en Chrome y entrar en la sala."
      question="¿Necesitamos un bot de Discord?"
      detail="No. Basta con compartir el enlace o código de la sala en un canal privado y abrir el video en Chrome con la extensión instalada."
    />
  );
}
