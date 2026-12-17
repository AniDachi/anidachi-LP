import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/hbo-max-watch-party";
const title = "Come guardare HBO Max insieme";
const description = "Crea una stanza per guardare film e serie di HBO Max in gruppo su Chrome, con riproduzione sincronizzata e chat.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      platform="HBO Max"
      answer="Ogni partecipante apre il titolo su HBO Max con il proprio accesso. Puoi mettere in pausa il video per il gruppo e riprendere dallo stesso punto."
      player="Accedete a HBO Max in Chrome, scegliete lo stesso film o episodio e aprite il lettore completo."
      troubleshooting="Controllate le restrizioni del profilo e il catalogo di ogni Paese. Se è in corso un trailer o un riepilogo, aspettate l’inizio del programma principale."
      question="Possiamo guardare insieme da due Paesi diversi?"
      detail="Ognuno deve poter riprodurre la stessa versione del titolo nella propria area geografica. AniDachi non modifica le restrizioni del servizio."
    />
  );
}
