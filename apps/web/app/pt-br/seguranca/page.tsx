import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const title = "Segurança e permissões da extensão";
export const metadata = brazilMetadata("/security", title, "Entenda as permissões da extensão do Chrome, as conexões das salas e como relatar uma vulnerabilidade ao AniDachi.");

export default function Page() {
  return (
    <MarketingArticle path="/pt-br/seguranca" title={title} updated="17 de outubro de 2026" locale="pt-BR">
      <h2>Visão geral</h2>
      <p>O acesso a cada plataforma de streaming fica separado da sua conta do AniDachi. Você usa a própria conta de streaming no Chrome. Nunca pedimos a senha dessas plataformas.</p>
      <h2>Contas e pagamentos</h2>
      <p>Para entrar no AniDachi, use as opções de acesso por e-mail ou OAuth disponíveis no site. A Stripe processa os pagamentos das assinaturas. Não armazenamos os números completos dos cartões. Consulte a <Link href="/pt-br/privacidade">política de privacidade</Link> para saber mais.</p>
      <h2>Extensão do Chrome</h2>
      <p>Nossa <Link href="/pt-br/extensao">página de instalação</Link> leva à página oficial na Chrome Web Store. Use essa página e evite downloads de terceiros.</p>
      <p>Nas páginas compatíveis, a extensão exibe os controles da sala e detecta o estado do player para sincronizar a reprodução. As versões da loja usam permissões específicas para as <Link href="/pt-br/app-para-assistir-filme-junto">plataformas compatíveis</Link>, o site do AniDachi e os domínios dos nossos Workers.</p>
      <p>A extensão consulta informações sobre título, episódio e reprodução para manter a sincronia. Se você ativar o histórico pessoal e tiver acesso ao Plus ou Pro na própria conta, a extensão também enviará os dados de progresso compatíveis para sua conta do AniDachi, tanto ao assistir por conta própria quanto em uma sala. O YouTube tem uma opção separada. A extensão nunca deve receber chaves de função de serviço nem segredos de clientes OAuth, da Stripe ou do TURN.</p>
      <h2>Salas em tempo real</h2>
      <p>O Worker da nossa API gerencia o estado da sala e a sinalização por meio de Durable Objects. Quando disponível, usamos WebRTC para o áudio e o vídeo entre amigos. Podemos fornecer acesso a ICE e TURN para estabelecer a conexão. Os tokens de sala têm validade curta e só funcionam na sala em que você entra.</p>
      <h2>Como relatar uma vulnerabilidade</h2>
      <p>Escreva para <a href="mailto:anidachi.app@gmail.com?subject=Security%20report">anidachi.app@gmail.com</a> com a palavra “Security” no assunto. Informe como reproduzir o problema, a URL ou a versão da extensão afetada e o impacto. Dê um prazo razoável para respondermos antes de divulgar o problema publicamente.</p>
      <p>Para dúvidas gerais sobre o produto, use o <Link href="/contact?lang=pt-BR">formulário de contato</Link>.</p>
      <p><Link href="/pt-br/privacidade">Privacidade</Link> · <Link href="/pt-br/termos">Termos de uso</Link> · <Link href="/security" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
