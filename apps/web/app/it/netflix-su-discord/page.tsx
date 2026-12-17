import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/guides/how-to-screen-share-netflix-on-discord";
const title = "Schermo nero con Netflix su Discord? Ecco cosa fare";
const description = "Scopri perché condividendo Netflix su Discord lo schermo può apparire nero e come guardare il film insieme in Chrome.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      answer="La protezione dei contenuti può impedire a Discord di acquisire l’immagine di Netflix. Potete restare in chiamata e sincronizzare i lettori di Netflix con AniDachi senza condividere lo schermo."
      player="Aprite Netflix sui vostri computer con i rispettivi account e scegliete lo stesso titolo. Restate in chiamata su Discord se volete parlare lì."
      troubleshooting="Verificate prima che tutti vedano il video su Netflix. Se lo schermo è nero nel lettore stesso, risolvete il problema di riproduzione prima di entrare nella stanza."
      question="AniDachi aggira le protezioni di Netflix?"
      detail="No. Il film resta nel lettore Netflix di ciascun partecipante. AniDachi sincronizza i comandi di riproduzione senza acquisire né ritrasmettere i contenuti."
    />
  );
}
