import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/hulu-watch-party";
const title = "Disney+에서 Hulu 함께 보는 방법";
const description = "Disney+의 Hulu 메뉴에서 제공하는 영화와 시리즈를 친구와 함께 시청하세요.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Hulu"
      answer="AniDachi는 Disney+ 플레이어에서 Hulu를 지원합니다. 약속을 잡기 전에 모두 같은 작품을 볼 수 있는지 확인하세요."
      player="Disney+에 로그인하고 Hulu 메뉴에서 같은 영화나 에피소드를 선택하세요. 해당 플레이어에서 방에 참여하세요."
      troubleshooting="Hulu 메뉴가 없다면 지역과 Disney+ 계정의 이용 권한을 확인하세요. 작품을 찾을 수 없다면 다른 작품을 선택하세요."
      question="hulu.com에서 바로 열어도 되나요?"
      detail="AniDachi를 사용하려면 컴퓨터의 Chrome에서 Disney+ 안의 Hulu 메뉴로 들어가 작품을 여세요. hulu.com은 지원하지 않습니다."
    />
  );
}
