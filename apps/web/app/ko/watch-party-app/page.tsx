import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/watch-party-app";
const title = "멀리 있는 친구와 영화 함께 보는 방법";
const description = "초대 링크 하나로 Chrome에서 친구들과 영화를 보세요. 재생을 동기화하고 플레이어 안에서 대화할 수 있습니다.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      answer="모두 이용할 수 있는 서비스를 선택하세요. 각자 영화를 열고 링크나 코드로 같은 AniDachi 방에 참여합니다."
      player="같은 플랫폼에서 같은 작품을 열고 각자 컴퓨터에서 재생할 수 있는지 확인하세요."
      troubleshooting="서비스, 영화 버전, 재생 시간을 비교하세요. 누군가 작품을 열 수 없다면 모두가 볼 수 있는 영화를 다시 고르세요."
      question="화면을 공유해야 하나요?"
      detail="아니요. 각자 스트리밍 서비스에서 영상을 보고 AniDachi는 재생 조작을 동기화합니다."
    />
  );
}
