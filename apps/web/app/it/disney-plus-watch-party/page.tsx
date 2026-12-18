import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/disney-plus-watch-party";
const title = "Come guardare Disney+ insieme a distanza";
const description = "Organizza una serata Disney+ con le persone a cui tieni. Trovi riproduzione sincronizzata, chat e reazioni nel lettore.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Disney+"
      answer="Apri Disney+ in Chrome sul computer e condividi un invito dal video. Ognuno guarda dal proprio account e può regolare volume e sottotitoli."
      player="Aprite lo stesso film o episodio su disneyplus.com. Se sono disponibili più versioni, scegliete la stessa edizione."
      troubleshooting="Controllate i limiti di età dei profili e confrontate la durata delle versioni. Per un titolo Hulu usate tutti la sezione Hulu di Disney+."
      question="La stanza dà accesso a Disney+?"
      detail="Ogni partecipante deve già poter guardare il programma su Disney+. Il link di invito permette solo di entrare nella stanza AniDachi."
    />
  );
}
