import { ItalianPlatformLinks } from "@/components/italian-watch-guide";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";

const title = "Guide per guardare video con gli amici";
export const metadata = italianMetadata("/guides", title, "Crea una stanza in Chrome, entra con un codice e risolvi i problemi di riproduzione, audio o videocamera.");

export default function Page() {
  return (
    <MarketingArticle path="/it/guide" title={title} updated="17 dicembre 2026" locale="it">
      <h2>Creare una stanza o unirsi agli amici</h2>
      <p>Installate sul computer l’<Link href="/it/estensione">estensione per Chrome</Link>. Ognuno deve accedere ad AniDachi e alla piattaforma scelta. Apri il video e fai clic su «Crea stanza». Il link e il codice di invito sono nel lettore o nella scheda «Stanza» dell’estensione.</p>
      <p>Apri il link sul computer. Se hai ricevuto un codice, <Link href="/room-code?lang=it">inserisci qui le sei cifre</Link>, inclusi gli eventuali zeri iniziali. Condividi l’invito solo con il tuo gruppo.</p>
      <h2>Guide per piattaforma</h2>
      <ItalianPlatformLinks />
      <h2>Chiamate, audio e problemi di riproduzione</h2>
      <p>Se lo schermo resta nero quando condividi Netflix, consulta la <Link href="/it/come-streammare-netflix-su-discord">guida a Netflix su Discord</Link>. Se siete già in un canale vocale, potete <Link href="/it/discord-watch-party">usare Discord e AniDachi insieme</Link>.</p>
      <p>Se senti un’eco, usa una sola chat vocale e le cuffie. Se il microfono o la videocamera non compaiono, controlla le autorizzazioni del browser e del sistema. I <Link href="/it/estensione#using">comandi del lettore</Link> permettono di scegliere i dispositivi.</p>
      <p>Se un amico non trova un episodio, confrontate la stagione, il numero, la versione e i diritti di accesso degli account. Aprite il video separatamente e riutilizzate l’invito. Se il problema persiste, <Link href="/contact?lang=it">scrivici</Link> senza inviare codici di accesso o link privati alle stanze.</p>
      <h2>Cosa guardiamo stasera?</h2>
      <p>Prova un’<Link href="/it/alternative-a-watch2gether">alternativa a Watch2Gether per gli anime</Link>, consulta il <Link href="/it/strumenti/calendario-crunchyroll">calendario di Crunchyroll</Link> oppure <Link href="/it/strumenti">scegli un titolo a caso</Link>.</p>
    </MarketingArticle>
  );
}
