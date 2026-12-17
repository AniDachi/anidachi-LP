import { BrazilWatchGuide } from "@/components/brazil-watch-guide";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const en = "/guides/watch2gether-alternatives-for-anime";
const title = "Uma alternativa ao Watch2Gether para assistir a animes";
const description = "Saiba como reunir amigos para assistir ao mesmo episódio na Crunchyroll e sincronizar a reprodução no Chrome.";
export const metadata = brazilMetadata(en, title, description);

export default function Page() {
  return (
    <BrazilWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Quando um episódio exige assinatura, vale usar uma ferramenta que funcione no próprio player do serviço. Com o AniDachi, cada participante assiste na própria conta enquanto o grupo controla a reprodução em conjunto."
      player="Na Crunchyroll, abram a mesma temporada e o mesmo episódio. Para um vídeo do YouTube, usem a página completa em youtube.com/watch."
      troubleshooting="Confiram a duração e a versão de cada episódio. A versão dublada e a legendada podem ter tempos diferentes. Se alguém não tiver acesso, procurem uma versão disponível para todos."
      question="Uma pessoa pode transmitir o episódio para o grupo?"
      detail="Cada pessoa precisa ter acesso ao vídeo na plataforma escolhida. O AniDachi sincroniza os players sem fornecer um catálogo de animes nem retransmitir os episódios."
    />
  );
}
