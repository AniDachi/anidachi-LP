import { localizedPath } from "@/lib/hreflang";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const title = "Sobre o AniDachi";
export const metadata = brazilMetadata("/about", title, "Conheça a equipe que desenvolve o AniDachi, as plataformas compatíveis e os nossos canais de contato.");

export default function Page() {
  return (
    <MarketingArticle path="/pt-br/sobre" title={title} updated="1º de outubro de 2026" locale="pt-BR">
      <p>O AniDachi (アニ友) combina uma extensão do Chrome e um site para assistir a filmes e séries com outras pessoas. Nossos <Link href={localizedPath("/guides", "pt-BR")}>guias</Link> mostram como criar uma sala e sincronizar a reprodução com seus amigos. Vocês podem conversar no chat, enviar reações e fazer chamadas de voz e vídeo em tempo real.</p>
      <p>Cada pessoa usa o próprio acesso ao serviço de streaming. Você pode criar salas com Free, Plus ou Pro. Seus amigos podem entrar em uma sala ativa com o Free. Para salvar o histórico pessoal, você precisa ter acesso ao Plus ou Pro na própria conta e permitir o registro. O histórico do YouTube tem uma opção separada. Planejamos oferecer recursos para colocar os episódios em dia em outro horário e acompanhar o progresso do grupo.</p>
      <h2>Quem faz o AniDachi?</h2>
      <p>A equipe do AniDachi mantém o produto e publica as páginas de ajuda. Assinamos os artigos em nome da equipe com um link para esta página, sem criar perfis fictícios. Veja como verificamos as informações e corrigimos os artigos na <Link href="/pt-br/politica-editorial">política editorial</Link>.</p>
      <h2>Independência</h2>
      <p>O AniDachi é independente da Crunchyroll, Sony, YouTube, Google, Netflix e das demais plataformas de streaming. Citamos marcas de terceiros para explicar a compatibilidade.</p>
      <h2>Onde o AniDachi funciona?</h2>
      <p>No Chrome do computador, você pode assistir em grupo a títulos da Crunchyroll, filmes e séries da Netflix e vídeos comuns do YouTube em <code>youtube.com/watch</code>. Shorts, players incorporados, feeds e aplicativos móveis ficam de fora. Também há suporte para Prime Video, HBO Max, Disney+ e Hulu pelo Disney+, onde disponível. Todos precisam ter acesso ao mesmo título no mesmo serviço. <Link href="/pt-br/app-para-assistir-filme-junto">Ver as plataformas compatíveis</Link></p>
      <h2>Contato e comunidade</h2>
      <p>Envie sua dúvida pelo <Link href="/contact?lang=pt-BR">formulário de contato</Link> ou escreva para <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <ul>{PUBLIC_SOCIAL_LINKS.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>
      <h2>Informações legais</h2>
      <p><Link href="/pt-br/privacidade">Privacidade</Link> · <Link href="/pt-br/termos">Termos de uso</Link> · <Link href="/pt-br/seguranca">Segurança e permissões da extensão</Link></p>
    </MarketingArticle>
  );
}
