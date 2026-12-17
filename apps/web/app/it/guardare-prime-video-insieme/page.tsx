import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/prime-video-watch-party";
const title = "Come guardare Prime Video con gli amici";
const description = "Riunisci gli amici per un film o una serie su Prime Video, inclusi i titoli a noleggio e i canali accessibili a tutti.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Prime Video"
      answer="Tutti i partecipanti aprono lo stesso titolo in Prime Video. La stanza sincronizza la riproduzione. Ogni account deve avere accesso al film, al noleggio o al canale."
      player="Aprite il lettore del film o dell’episodio su primevideo.com o amazon.com e controllate che tutti possano avviare il video prima di inviare gli inviti."
      troubleshooting="Se a qualcuno viene proposto un acquisto o un abbonamento, confrontate le edizioni del film, le aree geografiche e i canali. Scegliete una versione accessibile a tutti."
      question="Possiamo guardare un titolo con pubblicità?"
      detail="Sì. La pubblicità può iniziare in momenti diversi. AniDachi risincronizza la riproduzione del film o dell’episodio alla fine dell’interruzione."
    />
  );
}
