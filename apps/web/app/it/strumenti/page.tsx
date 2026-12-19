import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";

const title = "Strumenti per scegliere cosa guardare";
export const metadata = italianMetadata("/tools", title, "Trova un film o un anime a caso, filtra i suggerimenti e controlla le prossime uscite su Crunchyroll.");

export default function Page() {
  return (
    <MarketingArticle path="/it/strumenti" title={title} updated="17 dicembre 2026" locale="it">
      <h2>Trova un film</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/it/strumenti/film-casuale">Un film a caso</Link> in base a genere, durata e classificazione per età negli Stati Uniti.</li>
        <li><Link href="/it/strumenti/film-casuale-netflix">Un film Netflix a caso</Link> in base al tempo che hai a disposizione.</li>
        <li><Link href="/it/strumenti/film-casuale-disney">Un film Disney a caso</Link> per universo narrativo e decennio.</li>
      </ul>
      <h2>Scegli un anime o controlla le uscite</h2>
      <p>Il <Link href="/it/strumenti/anime-casuale">selettore di anime</Link> permette di limitare il numero di episodi. Il <Link href="/it/strumenti/calendario-crunchyroll">calendario di Crunchyroll</Link> mostra le prossime date di uscita.</p>
      <h2>Condividi la scelta</h2>
      <p>Il link del suggerimento mostra a tutti lo stesso titolo. Verificate che tutti possano accedervi e <Link href="/it/guide">create una stanza per guardarlo insieme</Link>.</p>
    </MarketingArticle>
  );
}
