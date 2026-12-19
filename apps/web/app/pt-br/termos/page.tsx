import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { ptFree } from "@/lib/locale/pt";

const title = "Termos de uso";
export const metadata = brazilMetadata("/terms", title, "Condições de uso do site e da extensão do AniDachi para Chrome, das contas, das assinaturas e das salas.");

export default function Page() {
  return (
    <MarketingArticle path="/pt-br/termos" title={title} updated="6 de novembro de 2026" locale="pt-BR">
      <p><strong>Esta página é uma tradução para sua conveniência. A versão com valor jurídico são os <Link href="/terms" lang="en">termos em inglês</Link>: se as duas versões divergirem, prevalece a versão em inglês.</strong></p>
      <h2>1. Aceitação dos termos</h2>
      <p>Ao acessar ou usar o AniDachi (o “Serviço”), incluindo nosso site <Link href="/pt-br">anidachi.app</Link> e a extensão do AniDachi para Chrome, você concorda com estes termos. Se não concordar, não use o Serviço.</p>
      <h2>2. Descrição do Serviço</h2>
      <p>Por meio de uma extensão do Chrome e de um site, o AniDachi oferece salas para sincronizar a reprodução nas <Link href="/pt-br/app-para-assistir-filme-junto">plataformas compatíveis</Link>, chat, reações e outros recursos sociais. {ptFree}</p>
      <p>Seus minutos são descontados enquanto houver pelo menos um convidado na sua sala, mesmo com o vídeo pausado. Esperar sem convidados não consome tempo. O limite é compartilhado entre todas as suas salas e dispositivos e é renovado diariamente às 00:00 UTC. Minutos não usados não se acumulam. Entrar na sala de outra pessoa não consome seus minutos. Seus amigos entram de graça.</p>
      <p>Para salvar e editar seu progresso pessoal, você precisa ter acesso ao Plus ou Pro na própria conta. Também precisa permitir que a extensão registre o progresso. O YouTube tem uma configuração separada. Com o Free, você pode consultar seu histórico, retomar a reprodução e excluir registros. Podemos anunciar recursos futuros, mas não garantimos a disponibilidade antes do lançamento.</p>
      <p>Instale a extensão pela página oficial da Chrome Web Store indicada na nossa <Link href="/pt-br/extensao">página de instalação</Link>. Baixe a extensão somente pelo AniDachi ou pela página oficial da loja.</p>
      <h2>3. Disponibilidade da plataforma</h2>
      <p>O AniDachi é um produto em operação. Seus recursos podem mudar ou ficar temporariamente indisponíveis sem aviso prévio. Ao usar a plataforma, você reconhece essas circunstâncias e aceita que ela seja oferecida no estado em que se encontra.</p>
      <h2>4. Contas</h2>
      <p>Você é responsável por manter suas credenciais em sigilo. É preciso ter pelo menos 13 anos para usar o AniDachi. Você concorda em não compartilhar sua conta nem permitir que outras pessoas acessem o Serviço por meio dela.</p>
      <h2>5. Assinaturas e pagamentos</h2>
      <p>A Stripe cobra as assinaturas Plus e Pro mensal ou anualmente, conforme sua escolha. Elas são renovadas automaticamente, a menos que você cancele a renovação. As contas Free são gratuitas. Consulte os valores e limites de cada plano na <Link href="/pt-br/planos">página de planos</Link>.</p>
      <p>Se você já confirmou um acesso, a data de término e as condições de pagamento acordadas continuam valendo. Um acesso sem renovação termina sem cobrança automática. Apenas salvar um cartão não ativa a renovação.</p>
      <p>Antes de ativar a renovação, você confere o plano, o período de cobrança, o preço e a data do primeiro pagamento. Ao confirmar, você autoriza a Stripe a fazer a cobrança nessa data e a renovar a assinatura daí em diante, salvo se cancelar a renovação. Mudar de plano ou de período de cobrança não prolonga uma promoção em andamento.</p>
      <p>Você pode cancelar a renovação em <Link href="/account/billing?lang=pt-BR">Conta → Assinatura</Link>. Seu acesso continua até a data de término indicada na conta. Para solicitar um reembolso, escreva para <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <h2>6. Uso aceitável</h2>
      <p>Você concorda em não praticar as seguintes ações.</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>Distribuir pelo Serviço conteúdo protegido por direitos autorais sem autorização.</li>
        <li>Assediar, ofender ou ameaçar outros usuários no chat da sala.</li>
        <li>Tentar fazer engenharia reversa do Serviço, invadi-lo ou interferir no seu funcionamento.</li>
        <li>Usar bots ou ferramentas automatizadas para interagir com o Serviço.</li>
        <li>Violar leis ou normas aplicáveis.</li>
      </ul>
      <h2>7. Propriedade intelectual</h2>
      <p>O nome AniDachi, o logotipo, o site e a extensão são de nossa propriedade. Você mantém os direitos sobre seus conteúdos, como mensagens de chat. Ao publicá-los, você nos concede uma licença para exibi-los no Serviço. O AniDachi não tem vínculo com Crunchyroll, Sony, YouTube, Google, Netflix ou outras plataformas de streaming.</p>
      <h2>8. Isenção de garantias</h2>
      <p>O Serviço é fornecido no estado em que se encontra e conforme a disponibilidade, sem garantias expressas ou implícitas, incluindo as de comercialização, adequação a uma finalidade específica ou não violação de direitos de terceiros.</p>
      <h2>9. Limitação de responsabilidade</h2>
      <p>Na medida permitida por lei, o AniDachi não se responsabiliza por danos indiretos, incidentais, especiais ou consequenciais decorrentes do uso do Serviço. Nossa responsabilidade total não excederá o valor que você nos pagou nos doze meses anteriores à reclamação.</p>
      <h2>10. Encerramento</h2>
      <p>Podemos suspender ou encerrar seu acesso a qualquer momento se você violar estes termos. Você pode encerrar sua conta a qualquer momento entrando em contato conosco. Seu direito de usar o Serviço termina imediatamente com o encerramento.</p>
      <h2>11. Alterações nos termos</h2>
      <p>Podemos atualizar estes termos de tempos em tempos. Avisaremos os usuários cadastrados por e-mail sobre mudanças importantes. Se continuar a usar o Serviço após uma alteração, você concorda com ela.</p>
      <h2>12. Contato</h2>
      <p>Se tiver dúvidas sobre estes termos, escreva para <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <p><Link href="/pt-br/privacidade">Privacidade</Link> · <Link href="/pt-br/seguranca">Segurança</Link> · <Link href="/terms" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
