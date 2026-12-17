import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const title = "Política editorial";
export const metadata = brazilMetadata("/editorial-policy", title, "Veja quem escreve os guias do AniDachi, como a equipe verifica as fontes e como solicitar uma correção.");

export default function Page() {
  return (
    <MarketingArticle path="/pt-br/politica-editorial" title={title} updated="15 de setembro de 2026" locale="pt-BR">
      <p>Esta política abrange as páginas públicas do produto e de ajuda em <Link href="/pt-br">anidachi.app</Link>, incluindo guias, comparações, verbetes do glossário e explicações sobre o produto. Queremos dar respostas confiáveis. Não publicamos páginas apenas para influenciar os resultados de busca.</p>
      <h2>Quem escreve os artigos?</h2>
      <p>A <Link href="/pt-br/sobre">equipe do AniDachi</Link> assina os artigos. Incluímos um link para a página da equipe e não criamos perfis fictícios de especialistas.</p>
      <h2>Como escolhemos as fontes?</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>Para falar do AniDachi, primeiro verificamos como o produto funciona no Chrome do computador.</li>
        <li>Para outros serviços, usamos fontes primárias, como a ajuda oficial, as páginas nas lojas e as tabelas de preços. Informamos a data da consulta.</li>
        <li>Quando indicado, as notas, as quantidades de episódios e os pôsteres do catálogo de animes vêm do MyAnimeList por meio da API do Jikan.</li>
      </ul>
      <p>Afirmações sobre recursos, preços, disponibilidade e histórico de outros produtos exigem uma fonte primária e uma data de verificação. Expressões como “o único”, “o melhor” ou “sem spoilers” precisam de justificativa ou ressalvas.</p>
      <h2>Atualizações e correções</h2>
      <p>Atualizamos a data visível e o campo <code>dateModified</code> quando o conteúdo muda, um link importante é alterado ou surgem novas informações sobre o produto. Um ajuste apenas visual não justifica uma nova data.</p>
      <p>Se encontrar um erro, envie o endereço da página e sua sugestão de correção para <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>. Corrigimos erros factuais na própria página e destacamos correções importantes quando afetam uma recomendação.</p>
      <h2>Uso de inteligência artificial</h2>
      <p>Podemos usar ferramentas de IA para organizar ideias e preparar rascunhos. Antes da publicação, conferimos os textos com o produto atual, os preços e os limites de cada plataforma.</p>
      <h2>Interesses comerciais</h2>
      <p>O AniDachi oferece o plano Free e os planos pagos Plus e Pro. As páginas do produto podem incluir links para a <Link href="/pt-br/extensao">instalação</Link> e os <Link href="/pt-br/planos">preços</Link>. Recusamos inserções pagas que distorçam a compatibilidade ou os recursos de concorrentes. Identificamos como planejados os recursos em desenvolvimento, como a opção de colocar os episódios em dia em outro horário.</p>
      <p><Link href="/pt-br/sobre">Sobre nós</Link> · <Link href="/contact?lang=pt-BR">Contato</Link> · <Link href="/pt-br/seguranca">Segurança</Link> · <Link href="/pt-br/privacidade">Privacidade</Link></p>
    </MarketingArticle>
  );
}
