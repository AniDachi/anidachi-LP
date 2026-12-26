import { GuideDirectory, type GuideDirectoryGroup } from "@/components/guide-directory";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const title = "Guias para assistir com amigos";
export const metadata = brazilMetadata("/guides", title, "Aprenda a criar uma sala no Chrome, entrar por código e resolver problemas de áudio, vídeo e sincronização.");

const GROUPS: GuideDirectoryGroup[] = [
	{
		heading: "Guias por plataforma",
		items: [
			{ href: "/pt-br/netflix-watch-party", label: "Watch party Netflix", text: "como assistir Netflix com amigos a distância, o que aconteceu com a Netflix Party e o que fazer se não sincroniza." },
			{ href: "/pt-br/prime-video-watch-party", label: "Watch party Prime Video", text: "o fim da Watch Party da Amazon e como assistir Prime Video junto hoje, inclusive aluguéis." },
			{ href: "/pt-br/disney-plus-watch-party", label: "Watch party Disney Plus", text: "o fim do GroupWatch e como assistir Disney+ junto, com ou sem anúncios." },
			{ href: "/pt-br/hulu-watch-party", label: "Hulu no Disney+", text: "como abrir os títulos do Hulu dentro do Disney+ e assistir na mesma sala." },
			{ href: "/pt-br/hbo-max-watch-party", label: "Watch party HBO Max", text: "SharePlay ou AniDachi, e como assistir HBO Max junto em qualquer plano." },
			{ href: "/pt-br/crunchyroll-watch-party", label: "Watch party Crunchyroll", text: "assistir anime junto, cada um na própria conta, até no plano Free do AniDachi." },
			{ href: "/pt-br/youtube-watch-party", label: "Watch party YouTube", text: "assistir YouTube junto e quando vale o Watch2Gether, o Teleparty ou o Discord." },
			{ href: "/pt-br/discord-watch-party", label: "Watch party no Discord", text: "usar o Discord para conversar e o AniDachi para sincronizar o vídeo." },
		],
	},
	{
		heading: "Mais guias",
		items: [
			{ href: "/pt-br/como-transmitir-netflix-no-discord", label: "Como transmitir Netflix no Discord", text: "por que a tela fica preta e quais ajustes testar." },
			{ href: "/pt-br/alternativas-ao-watch2gether", label: "Alternativas ao Watch2Gether", text: "o que usar quando o Watch2Gether não abre Crunchyroll nem Netflix." },
			{ href: "/pt-br/app-para-assistir-filme-junto", label: "App para assistir filme junto", text: "em quais serviços o AniDachi funciona e onde abrir cada filme ou série." },
		],
	},
	{
		heading: "Ferramentas para escolher o que assistir",
		items: [
			{ href: "/pt-br/ferramentas/calendario-crunchyroll", label: "Calendário Crunchyroll", text: "os episódios novos da semana, no horário do seu fuso." },
			{ href: "/pt-br/ferramentas/anime-aleatorio", label: "Anime aleatório", text: "um anime sorteado por gênero e duração." },
			{ href: "/pt-br/ferramentas/filme-aleatorio", label: "Filme aleatório", text: "um filme sorteado para a sessão." },
			{ href: "/pt-br/ferramentas/filme-aleatorio-netflix", label: "Filme aleatório da Netflix", text: "um filme original da Netflix sorteado." },
			{ href: "/pt-br/ferramentas/filme-aleatorio-disney", label: "Filme aleatório da Disney", text: "um filme da Disney sorteado." },
		],
	},
	{
		heading: "Antes de começar",
		items: [
			{ href: "/pt-br/extensao", label: "Extensão para Chrome", text: "como instalar o AniDachi e onde ficam os controles do player." },
			{ href: "/pt-br/planos", label: "Planos", text: "o que o Free inclui e quando vale o Plus ou o Pro." },
		],
	},
];

export default function Page() {
  return (
    <MarketingArticle path="/pt-br/guias" title={title} updated="26 de dezembro de 2026" locale="pt-BR">
      <h2>Como criar uma sala ou aceitar um convite</h2>
      <p>Instalem a <Link href="/pt-br/extensao">extensão do Chrome</Link> no computador. Cada pessoa deve entrar no AniDachi e na plataforma escolhida. Abra o vídeo e clique em “Criar sala”. O link e o código ficam no player e na aba “Sala” da extensão.</p>
      <p>Abra o link do convite no computador. Se você recebeu um código, <Link href="/room-code?lang=pt-BR">digite os seis números aqui</Link>, inclusive os zeros no início. Compartilhe o convite somente com o grupo.</p>
      <GuideDirectory groups={GROUPS.slice(0, 2)} />
      <h2>Chamadas, som e reprodução</h2>
      <p>Se a tela ficar preta ao compartilhar a Netflix, consulte o <Link href="/pt-br/como-transmitir-netflix-no-discord">guia da Netflix no Discord</Link>. Se vocês já estão em um canal de voz, podem <Link href="/pt-br/discord-watch-party">usar o Discord e o AniDachi ao mesmo tempo</Link>.</p>
      <p>Se o som sair em dobro, use apenas uma chamada de voz e coloque fones de ouvido. Se o microfone ou a câmera não aparecer, confira as permissões do navegador e do sistema. Veja como escolher os dispositivos nos <Link href="/pt-br/extensao#using">controles do player</Link>.</p>
      <p>Se alguém não encontrar um episódio, comparem a temporada, o número, a versão e o acesso de cada conta. Abram o vídeo separadamente e usem o convite de novo. Se o problema continuar, <Link href="/contact?lang=pt-BR">fale com a gente</Link>. Não envie códigos de acesso à conta nem links de salas privadas.</p>
      <GuideDirectory groups={GROUPS.slice(2)} />
    </MarketingArticle>
  );
}
