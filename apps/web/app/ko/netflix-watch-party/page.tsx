import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/netflix-watch-party";
const title = "멀리 있는 친구와 Netflix 함께 보는 방법";
const description = "Chrome에서 친구들과 Netflix 영화나 드라마를 함께 보세요. 링크를 공유해 재생을 동기화하고 플레이어에서 채팅하세요.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Netflix"
      answer="각자 자신의 계정으로 Netflix를 시청합니다. AniDachi는 영화를 다시 전송하지 않고 재생, 일시 정지, 위치 이동을 동기화합니다."
      player="netflix.com에서 같은 영화나 에피소드를 여세요. 재생을 시작하면 플레이어에 캡슐이 나타납니다."
      troubleshooting="에피소드 번호, 선택한 프로필과 국가별 제공 여부를 확인하세요. Netflix가 계정 확인을 요청하면 먼저 확인을 마치고 방에 참여하세요."
      question="모두 Netflix를 이용할 수 있어야 하나요?"
      detail="네. 각자 Netflix에서 해당 작품을 재생할 수 있어야 합니다. 방에 초대받아도 Netflix 이용 권한이 생기지는 않습니다."
    />
  );
}
