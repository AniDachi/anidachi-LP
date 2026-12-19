import { GuideDirectory, type GuideDirectoryGroup } from "@/components/guide-directory";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { italianMetadata } from "@/lib/locale/it-metadata";

const title = "Guide per guardare video con gli amici";
export const metadata = italianMetadata("/guides", title, "Crea una stanza in Chrome, entra con un codice e risolvi i problemi di riproduzione, audio o videocamera.");

const GROUPS: GuideDirectoryGroup[] = [
	{
		heading: "Guide per piattaforma",
		items: [
			{ href: "/it/netflix-watch-party", label: "Watch party Netflix", text: "guardare Netflix con gli amici a distanza, che fine ha fatto Netflix Party e cosa fare se non si sincronizza." },
			{ href: "/it/prime-video-watch-party", label: "Watch party Prime Video", text: "la fine della Watch Party di Amazon e come guardare Prime Video insieme oggi, anche a noleggio." },
			{ href: "/it/disney-plus-watch-party", label: "Disney Plus watch party", text: "la fine di GroupWatch e come guardare Disney+ insieme, con o senza pubblicità." },
			{ href: "/it/hulu-watch-party", label: "Hulu su Disney+", text: "aprire i titoli Hulu dentro Disney+ e guardarli nella stessa stanza." },
			{ href: "/it/hbo-max-watch-party", label: "Watch party HBO Max", text: "SharePlay o AniDachi, e come guardare HBO Max insieme con qualsiasi piano." },
			{ href: "/it/crunchyroll-watch-party", label: "Crunchyroll party", text: "guardare anime insieme, ognuno con il proprio account, anche con il piano gratuito." },
			{ href: "/it/youtube-watch-party", label: "YouTube watch party", text: "guardare YouTube insieme e quando scegliere Watch2Gether, Teleparty o Discord." },
			{ href: "/it/discord-watch-party", label: "Watch party su Discord", text: "usare Discord per parlare e AniDachi per sincronizzare il video." },
		],
	},
	{
		heading: "Altre guide",
		items: [
			{ href: "/it/come-streammare-netflix-su-discord", label: "Come streammare Netflix su Discord", text: "perché lo schermo diventa nero e quali impostazioni provare." },
			{ href: "/it/alternative-a-watch2gether", label: "Alternative a Watch2Gether", text: "cosa usare quando Watch2Gether non apre Crunchyroll né Netflix." },
			{ href: "/it/app-per-vedere-film-insieme", label: "App per vedere film insieme", text: "su quali servizi funziona AniDachi e dove aprire ogni film o serie." },
		],
	},
	{
		heading: "Strumenti per scegliere cosa guardare",
		items: [
			{ href: "/it/strumenti/calendario-crunchyroll", label: "Calendario Crunchyroll", text: "i nuovi episodi della settimana, con l’orario nel tuo fuso." },
			{ href: "/it/strumenti/anime-casuale", label: "Anime casuale", text: "un anime estratto a sorte per genere e durata." },
			{ href: "/it/strumenti/film-casuale", label: "Film casuale", text: "un film estratto a sorte per la serata." },
			{ href: "/it/strumenti/film-casuale-netflix", label: "Film casuale Netflix", text: "un film originale Netflix estratto a sorte." },
			{ href: "/it/strumenti/film-casuale-disney", label: "Film casuale Disney", text: "un film Disney estratto a sorte." },
		],
	},
	{
		heading: "Prima di iniziare",
		items: [
			{ href: "/it/estensione", label: "Estensione per Chrome", text: "installare AniDachi e trovare i comandi del lettore." },
			{ href: "/it/prezzi", label: "Prezzi", text: "cosa include il piano Free e quando conviene Plus o Pro." },
		],
	},
];

export default function Page() {
  return (
    <MarketingArticle path="/it/guide" title={title} updated="18 dicembre 2026" locale="it">
      <h2>Creare una stanza o unirsi agli amici</h2>
      <p>Installate sul computer l’<Link href="/it/estensione">estensione per Chrome</Link>. Ognuno deve accedere ad AniDachi e alla piattaforma scelta. Apri il video e fai clic su «Crea stanza». Il link e il codice di invito sono nel lettore o nella scheda «Stanza» dell’estensione.</p>
      <p>Apri il link sul computer. Se hai ricevuto un codice, <Link href="/room-code?lang=it">inserisci qui le sei cifre</Link>, inclusi gli eventuali zeri iniziali. Condividi l’invito solo con il tuo gruppo.</p>
      <GuideDirectory groups={GROUPS.slice(0, 2)} />
      <h2>Chiamate, audio e problemi di riproduzione</h2>
      <p>Se lo schermo resta nero quando condividi Netflix, consulta la <Link href="/it/come-streammare-netflix-su-discord">guida a Netflix su Discord</Link>. Se siete già in un canale vocale, potete <Link href="/it/discord-watch-party">usare Discord e AniDachi insieme</Link>.</p>
      <p>Se senti un’eco, usa una sola chat vocale e le cuffie. Se il microfono o la videocamera non compaiono, controlla le autorizzazioni del browser e del sistema. I <Link href="/it/estensione#using">comandi del lettore</Link> permettono di scegliere i dispositivi.</p>
      <p>Se un amico non trova un episodio, confrontate la stagione, il numero, la versione e i diritti di accesso degli account. Aprite il video separatamente e riutilizzate l’invito. Se il problema persiste, <Link href="/contact?lang=it">scrivici</Link> senza inviare codici di accesso o link privati alle stanze.</p>
      <GuideDirectory groups={GROUPS.slice(2)} />
    </MarketingArticle>
  );
}
