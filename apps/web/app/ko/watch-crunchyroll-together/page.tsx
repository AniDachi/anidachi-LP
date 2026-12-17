import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/watch-crunchyroll-together";
const title = "Crunchyroll에서 애니메이션 함께 보는 방법";
const description = "Crunchyroll에서 친구와 다음 에피소드를 함께 보세요. 재생을 동기화하고 영상 위에서 바로 채팅할 수 있습니다.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Crunchyroll"
      answer="참여자 모두 Crunchyroll에서 같은 에피소드를 재생할 수 있어야 합니다. 음성과 자막은 각자 선택할 수 있습니다."
      player="crunchyroll.com에서 같은 시즌과 에피소드를 열고 영상 버전과 길이를 확인하세요."
      troubleshooting="더빙판과 자막판이 따로 제공될 수 있습니다. 에피소드 제목, 번호, 재생 시간을 비교하세요."
      question="각자 자막을 선택할 수 있나요?"
      detail="네. 해당 영상에서 Crunchyroll이 제공하는 자막을 선택하세요. 제공 언어는 작품과 지역에 따라 다릅니다."
    />
  );
}
