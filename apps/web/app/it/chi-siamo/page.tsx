import { localizedPath } from "@/lib/hreflang";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";

const title = "Chi siamo";
export const metadata = italianMetadata("/about", title, "Scopri chi crea AniDachi, quali piattaforme supporta l’estensione per Chrome e come contattarci.");

export default function Page() {
  return (
    <MarketingArticle path="/it/chi-siamo" title={title} updated="1º ottobre 2026" locale="it">
      <p>AniDachi (アニ友) unisce un’estensione per Chrome e un sito per guardare film e serie insieme. Le nostre <Link href={localizedPath("/guides", "it")}>guide</Link> spiegano come creare una stanza e sincronizzare la riproduzione con gli amici. Potete scambiarvi messaggi e reazioni e parlare in voce o in video in tempo reale.</p>
      <p>Ognuno usa il proprio accesso al servizio di streaming. Puoi creare stanze con Free, Plus e Pro. Gli amici possono entrare in una stanza attiva con Free. Per salvare la cronologia personale serve un tuo piano Plus o Pro e devi autorizzare il salvataggio. La cronologia di YouTube si attiva separatamente. Stiamo progettando funzioni per recuperare gli episodi in un secondo momento e seguire i progressi del gruppo.</p>
      <h2>Chi crea AniDachi?</h2>
      <p>Il team di AniDachi sviluppa il prodotto e pubblica le pagine di assistenza. Firmiamo gli articoli a nome del team con un link a questa pagina, senza creare profili fittizi. La nostra <Link href="/it/politica-editoriale">politica editoriale</Link> spiega come verifichiamo e correggiamo gli articoli.</p>
      <h2>Indipendenza</h2>
      <p>AniDachi è indipendente da Crunchyroll, Sony, YouTube, Google, Netflix e dalle altre piattaforme di streaming. Citiamo i loro marchi per indicare la compatibilità.</p>
      <h2>Dove funziona AniDachi?</h2>
      <p>Su Chrome per computer puoi guardare insieme agli amici i titoli del catalogo Crunchyroll, film e serie di Netflix e i normali video di YouTube su <code>youtube.com/watch</code>. Sono esclusi Shorts, lettori incorporati, feed di video e app mobili. Sono supportati anche Prime Video, HBO Max, Disney+ e Hulu tramite Disney+. Tutti devono poter riprodurre lo stesso titolo sullo stesso servizio. <Link href={localizedPath("/watch-party-app", "it")}>Vedi tutte le piattaforme</Link></p>
      <h2>Contatti e community</h2>
      <p>Per le tue domande usa il <Link href="/contact?lang=it">modulo di contatto</Link> o scrivi a <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <ul>{PUBLIC_SOCIAL_LINKS.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>
      <h2>Informazioni legali</h2>
      <p><Link href="/it/privacy">Privacy</Link> · <Link href="/it/termini">Termini di utilizzo</Link> · <Link href="/it/sicurezza">Sicurezza e autorizzazioni dell’estensione</Link></p>
    </MarketingArticle>
  );
}
