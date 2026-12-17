import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/watch-party-app";
const title = "Come guardare film insieme a distanza";
const description = "Organizza una serata cinema online in Chrome con un solo invito, riproduzione sincronizzata e chat nel lettore.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Scegli una piattaforma accessibile a tutti. Ognuno riproduce il proprio video ed entra nella stessa stanza AniDachi tramite link o codice."
      player="Aprite lo stesso titolo sulla stessa piattaforma. Verificate che tutti possano avviare il video sul proprio computer."
      troubleshooting="Confrontate piattaforma, edizione e durata del film. Se qualcuno non può aprire il titolo, scegliete insieme un altro film disponibile per tutti gli account."
      question="Serve condividere lo schermo?"
      detail="No. I comandi di riproduzione si sincronizzano tra i lettori. Gli amici non hanno bisogno della tua password né di vedere il tuo schermo."
    />
  );
}
