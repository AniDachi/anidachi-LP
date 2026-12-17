import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/disney-plus-watch-party";
const title = "Disney+에서 영화와 드라마 함께 보는 방법";
const description = "Chrome에서 Disney+ 영상을 친구와 함께 보세요. 링크로 초대하고 재생을 맞추며 채팅할 수 있습니다.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Disney+"
      answer="각자 Disney+에서 같은 작품을 재생하세요. AniDachi는 친구들의 플레이어를 동기화하고 영상 위에 채팅과 리액션을 표시합니다."
      player="각자 Disney+에 로그인하고 같은 영화나 에피소드를 열어 재생하세요."
      troubleshooting="프로필별 연령 제한과 영상 길이를 확인하세요. Hulu 작품이라면 모두 Disney+ 안의 Hulu 메뉴에서 여세요."
      question="방 초대만으로 Disney+를 볼 수 있나요?"
      detail="참여자마다 Disney+에서 작품을 시청할 권한이 있어야 합니다. 링크로는 AniDachi 방에만 참여할 수 있습니다."
    />
  );
}
