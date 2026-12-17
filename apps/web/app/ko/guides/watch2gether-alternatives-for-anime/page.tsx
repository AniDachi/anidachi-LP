import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/guides/watch2gether-alternatives-for-anime";
const title = "애니메이션을 함께 보는 Watch2Gether 대안";
const description = "애니메이션을 친구와 함께 보는 방법을 비교하고 Crunchyroll과 YouTube에서 재생을 맞춰 보세요.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      answer="구독이 필요한 작품이라면 원래 서비스의 플레이어에서 재생을 맞출 수 있는 도구를 선택하세요. AniDachi는 화면을 공유하지 않고 재생을 동기화합니다."
      player="Crunchyroll에서 같은 시즌과 에피소드를 여세요. YouTube에서는 전체 시청 페이지를 여세요."
      troubleshooting="영상 길이와 더빙판, 자막판이 같은지 확인하세요. 친구가 시청할 수 없다면 모두 볼 수 있는 다른 작품을 선택하세요."
      question="한 사람만 에피소드를 재생할 수 있어도 되나요?"
      detail="모든 참여자가 선택한 서비스에서 영상을 재생할 수 있어야 합니다. AniDachi는 애니메이션을 제공하거나 전송하지 않습니다."
    />
  );
}
