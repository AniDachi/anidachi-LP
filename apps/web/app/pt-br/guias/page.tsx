import { BrazilPlatformLinks } from "@/components/brazil-watch-guide";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const title = "Guias para assistir com amigos";
export const metadata = brazilMetadata("/guides", title, "Aprenda a criar uma sala no Chrome, entrar por código e resolver problemas de áudio, vídeo e sincronização.");

export default function Page() {
  return (
    <MarketingArticle path="/pt-br/guias" title={title} updated="17 de dezembro de 2026" locale="pt-BR">
      <h2>Como criar uma sala ou aceitar um convite</h2>
      <p>Instalem a <Link href="/pt-br/extensao">extensão do Chrome</Link> no computador. Cada pessoa deve entrar no AniDachi e na plataforma escolhida. Abra o vídeo e clique em “Criar sala”. O link e o código ficam no player e na aba “Sala” da extensão.</p>
      <p>Abra o link do convite no computador. Se você recebeu um código, <Link href="/room-code?lang=pt-BR">digite os seis números aqui</Link>, inclusive os zeros no início. Compartilhe o convite somente com o grupo.</p>
      <h2>Guias por plataforma</h2>
      <BrazilPlatformLinks />
      <h2>Chamadas, som e reprodução</h2>
      <p>Se a tela ficar preta ao compartilhar a Netflix, consulte o <Link href="/pt-br/como-transmitir-netflix-no-discord">guia da Netflix no Discord</Link>. Se vocês já estão em um canal de voz, podem <Link href="/pt-br/discord-watch-party">usar o Discord e o AniDachi ao mesmo tempo</Link>.</p>
      <p>Se o som sair em dobro, use apenas uma chamada de voz e coloque fones de ouvido. Se o microfone ou a câmera não aparecer, confira as permissões do navegador e do sistema. Veja como escolher os dispositivos nos <Link href="/pt-br/extensao#using">controles do player</Link>.</p>
      <p>Se alguém não encontrar um episódio, comparem a temporada, o número, a versão e o acesso de cada conta. Abram o vídeo separadamente e usem o convite de novo. Se o problema continuar, <Link href="/contact?lang=pt-BR">fale com a gente</Link>. Não envie códigos de acesso à conta nem links de salas privadas.</p>
      <h2>O que assistir hoje?</h2>
      <p>Conheça uma <Link href="/pt-br/alternativas-ao-watch2gether">alternativa ao Watch2Gether para assistir a animes</Link>, consulte o <Link href="/pt-br/ferramentas/calendario-crunchyroll">calendário da Crunchyroll</Link> ou <Link href="/pt-br/ferramentas">sorteie um título</Link>.</p>
    </MarketingArticle>
  );
}
