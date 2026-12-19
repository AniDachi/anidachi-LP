import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/hbo-max-watch-party";
const title = "HBO Max에서 친구와 함께 보는 방법";
const description = "Chrome에서 HBO Max 영화와 시리즈를 친구와 함께 보세요. 재생이 동기화되고 채팅도 할 수 있습니다.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      platform="HBO Max"
      answer="각자 자신의 계정으로 HBO Max에서 작품을 여세요. 방장이 모두의 재생을 일시 정지하고 다시 시작할 수 있습니다."
      player="Chrome에서 HBO Max에 로그인한 후 같은 영화나 에피소드를 선택해 전체 플레이어를 여세요."
      troubleshooting="프로필 제한과 국가별 제공 목록을 확인하세요. 예고편이나 지난 이야기 재생이 끝나고 본편이 시작될 때까지 기다리세요."
      question="서로 다른 나라에서도 함께 볼 수 있나요?"
      detail="각자 거주 지역에서 같은 버전의 작품을 재생할 수 있어야 합니다. AniDachi는 서비스의 지역 제한을 변경하지 않습니다."
    />
  );
}
