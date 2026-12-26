import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";

const title = "Strumenti per scegliere cosa guardare";
export const metadata = italianMetadata("/tools", title, "Trova un film o un anime a caso, filtra i suggerimenti e controlla le prossime uscite su Crunchyroll.");

export default function Page() {
  return (
    <MarketingArticle path="/it/strumenti" title={title} updated="26 dicembre 2026" locale="it">
      <p>Nessuno sa decidere? Questi strumenti sono gratis e senza registrazione. Estrai un titolo a caso, manda il link al gruppo e lascia che ognuno lo accetti o lo scarti.</p>
      <h2>Trova un film</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/it/strumenti/film-casuale">Film random</Link>: un film a caso per genere, durata e classificazione per età negli Stati Uniti.</li>
        <li><Link href="/it/strumenti/film-casuale-netflix">Netflix Roulette</Link>: solo film originali Netflix, per genere e in base al tempo che hai.</li>
        <li><Link href="/it/strumenti/film-casuale-disney">Film Disney random</Link>: Disney, Pixar, Marvel e Star Wars, per raccolta, decennio o età.</li>
      </ul>
      <h2>Scegli un anime o controlla le uscite</h2>
      <p>Il <Link href="/it/strumenti/anime-casuale">generatore di anime random</Link> filtra per genere e decennio e permette di limitare il numero di episodi. Il <Link href="/it/strumenti/calendario-crunchyroll">calendario Crunchyroll</Link> elenca i nuovi episodi della settimana, con giorno e ora nel tuo fuso. Lo controlliamo ogni lunedì.</p>
      <h2>Condividi la scelta</h2>
      <p>Il link del suggerimento mostra a tutti lo stesso titolo. Verificate che tutti possano accedervi e <Link href="/it/guide">create una stanza per guardarlo insieme</Link>.</p>
    </MarketingArticle>
  );
}
