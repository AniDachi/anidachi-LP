import Link from "next/link";
import { ptFree } from "@/lib/locale/pt";
import { PlatformLinks, WatchGuideLayout, type WatchGuideProps } from "./localized-watch-guide";

export function BrazilPlatformLinks({ current }: { current?: string }) {
  return <PlatformLinks current={current} locale="pt-BR" hulu="Hulu pelo Disney+" />;
}

export function BrazilWatchGuide(guide: WatchGuideProps) {
  const { en, player, troubleshooting } = guide;
  const steps = [
    { name: "Prepare o Chrome", text: "Cada pessoa deve instalar a extensão do AniDachi no Chrome do computador e entrar na própria conta do AniDachi." },
    { name: "Abram o mesmo vídeo", text: player },
    { name: "Crie uma sala", text: "Abra a cápsula do AniDachi no player, clique em “Criar sala” e envie o link ou o código de seis dígitos aos seus amigos." },
    { name: "Comecem a assistir", text: "Quando todos entrarem, dê o play. Vocês podem conversar no chat, enviar reações ou ligar o microfone e a câmera." },
  ];
  return (
    <WatchGuideLayout guide={guide} locale="pt-BR" home="Início" steps={steps}
      headings={[
        { id: "passos", label: "Passo a passo", title: "Como organizar a sessão" },
        { id: "problemas", label: "Problemas de reprodução" },
        { id: "plataformas", label: "Outras plataformas" },
      ]}
      faq={[
        { question: "Quanto custa criar uma sala?", answer: ptFree + " Seus convidados entram de graça." },
        { question: "Posso participar pelo celular ou pela TV?", answer: "Para sincronizar os vídeos, use a extensão no Chrome do computador. Os aplicativos de celular e TV não têm os controles da sala." },
      ]}
    >
      <h2 id="problemas" className="scroll-mt-24">O que fazer se o vídeo sair de sincronia?</h2>
      <p>{troubleshooting}</p>
      <p>Se aparecer um anúncio para alguém, esperem até o fim. A reprodução volta a sincronizar automaticamente. Se o Chrome bloquear a reprodução automática, clique em “Retomar sincronização” no player.</p>
      <p>Se a cápsula não aparecer, confira se a <Link href="/pt-br/extensao">extensão</Link> está ativa e recarregue a guia do vídeo. Se você já recebeu um convite, pode <Link href="/room-code?lang=pt-BR">digitar o código da sala</Link>.</p>
      <h2 id="plataformas" className="scroll-mt-24">Outras plataformas para assistir em grupo</h2>
      <BrazilPlatformLinks current={en} />
      <p><Link href="/pt-br/planos">Comparar planos</Link> · <Link href="/pt-br/guias">Todos os guias</Link></p>
    </WatchGuideLayout>
  );
}
