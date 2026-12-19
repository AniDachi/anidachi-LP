import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";

const title = "Politica editoriale";
export const metadata = italianMetadata("/editorial-policy", title, "Come il team di AniDachi sceglie e verifica le fonti, aggiorna le guide e corregge gli errori.");

export default function Page() {
  return (
    <MarketingArticle path="/it/politica-editoriale" title={title} updated="15 settembre 2026" locale="it">
      <p>Questa politica riguarda le pagine pubbliche di presentazione e assistenza di <Link href={localizedPath("/", "it")}>anidachi.app</Link>, incluse guide, confronti, definizioni del glossario e spiegazioni sul prodotto. Vogliamo dare risposte affidabili. Non pubblichiamo pagine con l’unico scopo di influenzare il posizionamento nei motori di ricerca.</p>
      <h2>Chi scrive gli articoli?</h2>
      <p>Il <Link href="/it/chi-siamo">team di AniDachi</Link> firma gli articoli. Inseriamo un link alla pagina del team e non creiamo profili di esperti fittizi.</p>
      <h2>Come scegliamo le fonti?</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>Per AniDachi verifichiamo prima di tutto come funziona il prodotto in Chrome sul computer.</li>
        <li>Per gli altri servizi usiamo fonti primarie come guide ufficiali, schede degli store e listini prezzi. Indichiamo la data di consultazione.</li>
        <li>Dove specificato, valutazioni, numero di episodi e locandine del catalogo anime provengono da MyAnimeList tramite l’API Jikan.</li>
      </ul>
      <p>Le affermazioni su funzioni, prezzi, disponibilità e storia di altri prodotti richiedono una fonte primaria e una data di verifica. Espressioni come «l’unico», «il migliore» o «senza spoiler» richiedono una motivazione o una precisazione.</p>
      <h2>Aggiornamenti e correzioni</h2>
      <p>Aggiorniamo la data visibile e <code>dateModified</code> quando cambiano i contenuti o un link importante, o quando sono disponibili nuove informazioni sul prodotto. Una modifica puramente visiva non giustifica una nuova data.</p>
      <p>Se trovi un errore, invia l’indirizzo della pagina e la correzione proposta a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>. Correggiamo gli errori di fatto sulla pagina interessata e segnaliamo le rettifiche importanti quando influiscono su un consiglio.</p>
      <h2>Intelligenza artificiale</h2>
      <p>Possiamo usare strumenti di IA per preparare scalette e bozze. Prima della pubblicazione verifichiamo i testi rispetto al prodotto attuale, ai prezzi e ai limiti di ogni piattaforma.</p>
      <h2>Interessi commerciali</h2>
      <p>AniDachi offre Free e due piani a pagamento, Plus e Pro. Le pagine del prodotto possono contenere link alla pagina di <Link href="/it/estensione">installazione</Link> e ai <Link href="/it/prezzi">prezzi</Link>. Rifiutiamo inserimenti a pagamento che travisano la compatibilità o le funzioni dei concorrenti. Indichiamo come progetti le funzioni in sviluppo, come la visione in differita.</p>
      <p><Link href="/it/chi-siamo">Chi siamo</Link> · <Link href="/contact?lang=it">Contatti</Link> · <Link href="/it/sicurezza">Sicurezza</Link> · <Link href="/it/privacy">Privacy</Link></p>
    </MarketingArticle>
  );
}
