import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/watch-crunchyroll-together";
const title = "Come guardare anime insieme su Crunchyroll";
const description = "Guarda il prossimo episodio su Crunchyroll con gli amici. Sincronizza la riproduzione e chatta senza lasciare il video.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Crunchyroll"
      answer="Tutti devono poter riprodurre lo stesso episodio su Crunchyroll. Ognuno mantiene le proprie impostazioni audio e dei sottotitoli nel lettore."
      player="Aprite la stessa stagione e lo stesso episodio su crunchyroll.com. Controllate versione e durata prima di iniziare."
      troubleshooting="Le versioni doppiate e sottotitolate possono essere elencate separatamente. Confrontate titolo, numero e durata dell’episodio. Se serve, scegliete tutti la stessa versione."
      question="Posso scegliere i miei sottotitoli?"
      detail="Sì, puoi scegliere tra i sottotitoli offerti da Crunchyroll per quel video. Le lingue disponibili dipendono dal titolo e dalla tua area geografica."
    />
  );
}
