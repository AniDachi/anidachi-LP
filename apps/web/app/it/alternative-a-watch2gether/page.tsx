import { ItalianWatchGuide } from "@/components/italian-watch-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";

const en = "/guides/watch2gether-alternatives-for-anime";
const title = "Un’alternativa a Watch2Gether per guardare anime";
const description = "Confronta i modi per guardare un anime in gruppo e scopri come sincronizzare un episodio nel lettore di Crunchyroll.";
export const metadata = italianMetadata(en, title, description);

export default function Page() {
  return (
    <ItalianWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Se l’episodio è disponibile solo su un servizio in abbonamento, scegliete uno strumento compatibile con il suo lettore. Con AniDachi ognuno apre Crunchyroll con il proprio account."
      player="Aprite la stessa stagione e lo stesso episodio su Crunchyroll. Per un video di YouTube usate la pagina completa youtube.com/watch."
      troubleshooting="Confrontate durata, doppiaggio e sottotitoli. Se qualcuno non ha accesso all’episodio, cercate una versione disponibile per tutti."
      question="Può una sola persona fornire l’episodio al gruppo?"
      detail="Ogni partecipante deve poter riprodurre il video sulla piattaforma scelta. AniDachi non fornisce un catalogo di anime e non ridistribuisce gli episodi."
    />
  );
}
