import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/prime-video-watch-party";
const title = "Prime Video에서 친구와 함께 보는 방법";
const description = "친구들과 Prime Video의 영화와 시리즈를 함께 보세요. 모두가 이용할 수 있다면 대여 작품과 채널 콘텐츠도 시청할 수 있습니다.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Prime Video"
      answer="모두 Prime Video에서 같은 작품을 엽니다. 방에서 재생을 동기화하며 각자 해당 콘텐츠를 이용할 권한이 있어야 합니다."
      player="primevideo.com 또는 amazon.com에서 영화나 에피소드를 열고 모두 재생할 수 있는지 확인하세요."
      troubleshooting="누군가 구매나 구독 안내를 받으면 영화 버전, 지역과 채널을 비교하세요. 모두 볼 수 있는 버전을 선택하세요."
      question="광고가 있는 작품도 함께 볼 수 있나요?"
      detail="네. 광고 시작 시점은 서로 다를 수 있습니다. 광고가 끝나면 AniDachi가 영화나 에피소드를 다시 동기화합니다."
    />
  );
}
