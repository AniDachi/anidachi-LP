import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/watch-youtube-together";
const title = "Come guardare YouTube insieme";
const description = "Apri un video di YouTube in Chrome e invita gli amici a guardarlo in sincronia con te, con chat, voce e reazioni.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      platform="YouTube"
      answer="Per iniziare basta una normale pagina video di YouTube. Ognuno riproduce il video su YouTube e AniDachi sincronizza i lettori del gruppo."
      player="Aprite tutti la stessa pagina youtube.com/watch in Chrome. Se siete su un lettore incorporato, usate il link che apre il video su YouTube."
      troubleshooting="Confrontate gli identificativi dei video nei link. Controllate limiti di età, video privati e disponibilità in ogni Paese prima di riavviare la riproduzione."
      question="Funzionano gli Shorts e i lettori incorporati?"
      detail="Usa la pagina completa youtube.com/watch. Gli Shorts, le anteprime e i lettori incorporati in altri siti non sono supportati."
    />
  );
}
