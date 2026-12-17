import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/netflix-watch-party";
const title = "Come guardare Netflix insieme a distanza";
const description = "Guarda un film o una serie Netflix con gli amici in Chrome. Condividi un link per sincronizzare la riproduzione e chattare nel lettore.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Netflix"
      answer="Ognuno guarda Netflix dal proprio account. AniDachi sincronizza la riproduzione, le pause e gli spostamenti nel video senza ritrasmettere il film."
      player="Aprite lo stesso film o episodio su netflix.com. Avviate la riproduzione per vedere la capsula nel lettore."
      troubleshooting="Controllate il numero dell’episodio, il profilo selezionato e la disponibilità del titolo in ogni Paese. Se Netflix chiede di confermare l’accesso all’account, fatelo prima di entrare nella stanza."
      question="Ogni persona deve avere accesso a Netflix?"
      detail="Sì. Tutti devono poter riprodurre il titolo su Netflix con il proprio accesso. Un invito alla stanza non dà accesso al catalogo."
    />
  );
}
