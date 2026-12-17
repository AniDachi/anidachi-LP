import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/watch-youtube-together";
const title = "YouTube에서 친구와 함께 보는 방법";
const description = "Chrome에서 YouTube 영상을 열고 친구를 초대하세요. 함께 보면서 채팅, 음성 대화와 리액션을 즐길 수 있습니다.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      platform="YouTube"
      answer="YouTube의 일반 영상 시청 페이지에서 시작할 수 있습니다. 각자 YouTube에서 영상을 재생하면 AniDachi가 플레이어를 동기화합니다."
      player="Chrome에서 같은 youtube.com/watch 페이지를 여세요. 다른 사이트에 삽입된 영상이라면 YouTube에서 보기 링크를 누르세요."
      troubleshooting="주소에 있는 영상 ID가 같은지 비교하세요. 연령 제한, 비공개 설정과 지역별 제공 여부도 확인하세요."
      question="Shorts와 삽입된 플레이어도 지원하나요?"
      detail="youtube.com/watch 전체 시청 페이지를 사용하세요. Shorts, 미리보기와 다른 사이트에 삽입된 플레이어는 지원하지 않습니다."
    />
  );
}
