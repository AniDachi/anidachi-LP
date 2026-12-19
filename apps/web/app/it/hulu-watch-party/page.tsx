import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/hulu-watch-party";
const title = "Come guardare Hulu insieme tramite Disney+";
const description = "Guarda con gli amici i film e le serie disponibili nella sezione Hulu di Disney+.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Hulu"
      answer="AniDachi supporta Hulu nel lettore di Disney+. Prima di organizzare la serata, verificate che tutti possano guardare lo stesso titolo in quella sezione."
      player="Accedete a Disney+, aprite la sezione Hulu e scegliete lo stesso film o episodio. Entrate nella stanza da quella scheda."
      troubleshooting="Se manca la sezione Hulu, controllate l’area geografica e le autorizzazioni dell’account Disney+. Se manca il titolo, scegliete un altro programma accessibile a tutti."
      question="Posso aprire direttamente hulu.com?"
      detail="Per usare i comandi di AniDachi, apri il titolo nella sezione Hulu di Disney+ su Chrome per computer. Il sito hulu.com non è supportato direttamente."
    />
  );
}
