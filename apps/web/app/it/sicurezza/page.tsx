import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";

const title = "Sicurezza e autorizzazioni dell’estensione";
export const metadata = italianMetadata("/security", title, "Scopri le autorizzazioni dell’estensione per Chrome, il funzionamento delle stanze e come segnalare una vulnerabilità.");

export default function Page() {
  return (
    <MarketingArticle path="/it/sicurezza" title={title} updated="17 ottobre 2026" locale="it">
      <h2>Panoramica</h2>
      <p>L’accesso a ogni piattaforma di streaming è indipendente dal tuo account AniDachi. Usi il tuo account di streaming in Chrome. Non ti chiediamo mai la password delle piattaforme.</p>
      <h2>Account e pagamenti</h2>
      <p>Per accedere ad AniDachi usa le opzioni via email o OAuth proposte sul sito. Stripe gestisce i pagamenti degli abbonamenti. Non conserviamo i numeri completi delle carte. Consulta la nostra <Link href="/it/privacy">informativa sulla privacy</Link> per saperne di più.</p>
      <h2>Estensione per Chrome</h2>
      <p>La nostra <Link href="/it/estensione">pagina di installazione</Link> rimanda alla scheda ufficiale sul Chrome Web Store. Usa quella scheda ed evita i download offerti da terzi.</p>
      <p>Sulle pagine supportate l’estensione mostra i comandi della stanza e rileva lo stato del lettore per sincronizzare la riproduzione. Le versioni distribuite tramite lo store usano autorizzazioni specifiche per le <Link href={localizedPath("/watch-party-app", "it")}>piattaforme supportate</Link>, il sito AniDachi e i domini dei nostri Worker.</p>
      <p>L’estensione legge informazioni su titolo, episodio e riproduzione per mantenere la sincronizzazione. Se attivi la cronologia personale con il tuo accesso Plus o Pro, invia anche i dati supportati sui progressi al tuo account AniDachi, sia che tu guardi da solo sia in una stanza. YouTube ha un’impostazione separata. L’estensione non deve mai ricevere chiavi con ruolo di servizio o segreti dei client OAuth, di Stripe o di TURN.</p>
      <h2>Stanze in tempo reale</h2>
      <p>Il Worker della nostra API gestisce lo stato e la segnalazione della stanza tramite Durable Objects. Quando possibile, usiamo WebRTC per le comunicazioni audio e video tra amici. Possiamo fornire accesso a ICE e TURN per stabilire la connessione. I token delle stanze hanno breve durata e funzionano solo nella stanza in cui entri.</p>
      <h2>Segnala una vulnerabilità</h2>
      <p>Scrivi a <a href="mailto:anidachi.app@gmail.com?subject=Security%20report">anidachi.app@gmail.com</a> inserendo «Security» nell’oggetto. Descrivi i passaggi per riprodurre il problema, l’URL o la versione dell’estensione interessata e le conseguenze. Concedici un tempo ragionevole per rispondere prima di rendere pubbliche queste informazioni.</p>
      <p>Per domande generali sul prodotto usa il <Link href="/contact?lang=it">modulo di contatto</Link>.</p>
      <p><Link href="/it/privacy">Privacy</Link> · <Link href="/it/termini">Termini di utilizzo</Link> · <Link href="/security" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
