import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/discord-watch-party";
const title = "Come guardare video insieme con Discord";
const description = "Resta nel tuo canale vocale Discord e usa AniDachi per sincronizzare i video in Chrome senza condividere lo schermo.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Parlate su Discord e aprite tutti lo stesso titolo in Chrome. AniDachi si occupa della sincronizzazione. Potete lasciare disattivato il microfono della stanza AniDachi."
      player="Scegliete un video su una piattaforma supportata. Aprite il lettore in Chrome e condividete il link della stanza AniDachi nel canale privato Discord."
      troubleshooting="Se sentite un’eco, disattivate il microfono in una delle due app e usate le cuffie. Se il video è fuori sincronia, confrontate le versioni."
      question="Devo aggiungere un bot al mio server Discord?"
      detail="No. Basta inviare l’invito agli amici. La stanza video funziona in Chrome indipendentemente dalla chiamata Discord."
    />
  );
}
