import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";
import { itFree } from "@/lib/locale/it-home";

const title = "Termini di utilizzo";
export const metadata = italianMetadata("/terms", title, "Condizioni di utilizzo del sito e dell’estensione AniDachi per Chrome, degli account, degli abbonamenti e delle stanze.");

export default function Page() {
  return (
    <MarketingArticle path="/it/termini" title={title} updated="6 novembre 2026" locale="it">
      <p><strong>Questa pagina è una traduzione fornita per comodità. Fanno fede i <Link href="/terms" lang="en">termini in inglese</Link>: in caso di differenze tra le due versioni, prevale la versione inglese.</strong></p>
      <h2>1. Accettazione dei termini</h2>
      <p>Accedendo ad AniDachi (il «Servizio») o utilizzandolo, inclusi il nostro sito <Link href={localizedPath("/", "it")}>anidachi.app</Link> e l’estensione AniDachi per Chrome, accetti questi termini. Se non li accetti, non utilizzare il Servizio.</p>
      <h2>2. Descrizione del Servizio</h2>
      <p>Tramite un’estensione per Chrome e un sito web, AniDachi offre stanze per sincronizzare la riproduzione sulle <Link href={localizedPath("/watch-party-app", "it")}>piattaforme supportate</Link>, chat, reazioni e altre funzioni social. {itFree}</p>
      <p>I minuti vengono conteggiati finché nella tua stanza è presente almeno un ospite, anche con il video in pausa. Se aspetti da solo non consumi minuti. Il limite è condiviso tra tutte le tue stanze e i tuoi dispositivi e si azzera ogni giorno alle 00:00 UTC. I minuti inutilizzati non si accumulano. Entrare nella stanza di un’altra persona non consuma i tuoi minuti. Gli amici partecipano gratis.</p>
      <p>Per salvare e modificare i tuoi progressi devi avere un accesso personale a Plus o Pro. Devi anche autorizzare l’estensione a salvarli. YouTube ha un’impostazione separata. Con Free puoi consultare la cronologia, riprendere la visione ed eliminare voci. Possiamo annunciare funzionalità future senza garantirne la disponibilità prima del lancio.</p>
      <p>Installa l’estensione dalla scheda ufficiale del Chrome Web Store accessibile dalla nostra <Link href="/it/estensione">pagina di installazione</Link>. Scaricala solo da AniDachi o dalla scheda ufficiale.</p>
      <h2>3. Disponibilità della piattaforma</h2>
      <p>AniDachi è un prodotto in continua evoluzione. Le funzionalità possono cambiare o diventare temporaneamente indisponibili senza preavviso. Utilizzando la piattaforma riconosci queste circostanze e accetti che venga fornita così com’è.</p>
      <h2>4. Account</h2>
      <p>Sei responsabile della riservatezza delle tue credenziali. Per usare AniDachi devi avere almeno 13 anni. Ti impegni a non condividere il tuo account e a non permettere ad altri di accedere al Servizio tramite il tuo account.</p>
      <h2>5. Abbonamenti e pagamenti</h2>
      <p>Stripe addebita gli abbonamenti Plus e Pro con cadenza mensile o annuale, a tua scelta. Gli abbonamenti si rinnovano automaticamente salvo disattivazione del rinnovo. Gli account Free sono gratuiti. Puoi consultare gli importi e i limiti di ogni piano nella <Link href="/it/prezzi">pagina dei prezzi</Link>.</p>
      <p>Se hai già confermato un periodo di accesso, restano validi la data di fine e i termini di pagamento concordati. L’accesso senza rinnovo termina senza addebiti automatici. Salvare una carta non attiva il rinnovo.</p>
      <p>Prima di attivare il rinnovo puoi controllare il piano, il periodo di fatturazione, il prezzo e la data del primo pagamento. Con la conferma autorizzi Stripe ad addebitarti l’importo in quella data e a rinnovare in seguito l’abbonamento, salvo disattivazione del rinnovo. Cambiare piano o periodo di fatturazione non prolunga una promozione in corso.</p>
      <p>Puoi disattivare il rinnovo in <Link href="/account/billing?lang=it">Account → Abbonamento</Link>. Mantieni l’accesso fino alla data di fine indicata nel tuo account. Per chiedere un rimborso, scrivi a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <h2>6. Uso consentito</h2>
      <p>Ti impegni a non compiere le seguenti azioni.</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>Diffondere tramite il Servizio contenuti protetti dal diritto d’autore senza autorizzazione.</li>
        <li>Molestare, insultare o minacciare altri utenti nella chat della stanza.</li>
        <li>Tentare di effettuare il reverse engineering del Servizio, violarne la sicurezza o comprometterne il funzionamento.</li>
        <li>Usare bot o strumenti automatici per interagire con il Servizio.</li>
        <li>Violare leggi o norme applicabili.</li>
      </ul>
      <h2>7. Proprietà intellettuale</h2>
      <p>Il nome AniDachi, il logo, il sito e l’estensione sono di nostra proprietà. Mantieni i diritti sui tuoi contenuti, come i messaggi della chat. Pubblicandoli ci concedi una licenza per mostrarli nel Servizio. AniDachi non è affiliato a Crunchyroll, Sony, YouTube, Google, Netflix o altre piattaforme di streaming.</p>
      <h2>8. Esclusione di garanzie</h2>
      <p>Il Servizio è fornito così com’è e secondo disponibilità, senza garanzie esplicite o implicite, incluse quelle di commerciabilità, idoneità a uno scopo particolare o non violazione dei diritti di terzi.</p>
      <h2>9. Limitazione di responsabilità</h2>
      <p>Nei limiti consentiti dalla legge, AniDachi non risponde di danni indiretti, incidentali, speciali o consequenziali derivanti dall’uso del Servizio. La nostra responsabilità complessiva è limitata all’importo che ci hai versato nei dodici mesi precedenti il reclamo.</p>
      <h2>10. Risoluzione</h2>
      <p>Possiamo sospendere o revocare il tuo accesso in qualsiasi momento in caso di violazione di questi termini. Puoi chiudere il tuo account in qualsiasi momento contattandoci. Alla risoluzione cessa immediatamente il tuo diritto di usare il Servizio.</p>
      <h2>11. Modifiche ai termini</h2>
      <p>Possiamo aggiornare questi termini di tanto in tanto. Informeremo gli utenti registrati via email in caso di modifiche importanti. Continuando a usare il Servizio dopo una modifica, la accetti.</p>
      <h2>12. Contatti</h2>
      <p>Per domande su questi termini, scrivi a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <p><Link href="/it/privacy">Privacy</Link> · <Link href="/it/sicurezza">Sicurezza</Link> · <Link href="/terms" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
