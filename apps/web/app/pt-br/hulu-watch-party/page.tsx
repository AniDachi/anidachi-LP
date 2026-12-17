import { BrazilWatchGuide } from "@/components/brazil-watch-guide";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const en = "/hulu-watch-party";
const title = "Como assistir ao Hulu com amigos pelo Disney+";
const description = "Veja como sincronizar filmes e séries do Hulu disponíveis no Disney+ quando todos têm acesso ao mesmo título.";
export const metadata = brazilMetadata(en, title, description);

export default function Page() {
  return (
    <BrazilWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Hulu"
      answer="O AniDachi funciona com o conteúdo do Hulu no player do Disney+. A disponibilidade da área do Hulu e dos títulos depende do país, da conta e da assinatura de cada pessoa."
      player="Entrem no Disney+ e procurem o mesmo filme ou episódio na área do Hulu. Abram o vídeo no Chrome do computador e usem essa guia para entrar na sala."
      troubleshooting="Se a área do Hulu não aparecer, confiram a disponibilidade na região e o acesso de cada perfil no Disney+. Se alguém não puder assistir, escolham outro título disponível para todos."
      question="Posso usar o site hulu.com diretamente?"
      detail="O acesso compatível é pelo player do Disney+. O AniDachi não sincroniza o site hulu.com nem libera o catálogo de outra região."
    />
  );
}
