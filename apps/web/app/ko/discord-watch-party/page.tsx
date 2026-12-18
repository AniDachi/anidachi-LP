import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/discord-watch-party";
const title = "디스코드로 통화하며 영상 같이 보는 방법";
const description = "디스코드에서 친구와 대화하면서 Chrome의 AniDachi로 각자 재생 중인 영상의 위치를 맞추세요.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      answer="디스코드 음성 채널에서 통화를 계속하세요. 채널에 AniDachi 방 링크를 보내면 화면 공유 없이도 영상을 같이 볼 수 있어요."
      player="컴퓨터의 Chrome에서 같은 스트리밍 서비스와 영상을 여세요. 디스코드 통화는 그대로 유지하세요."
      troubleshooting="울림이 들리면 한쪽 앱의 마이크를 끄고 헤드폰을 사용하세요. 재생 위치가 다르면 영상 버전을 비교하세요."
      question="디스코드 서버에 봇을 추가해야 하나요?"
      detail="아니요. 친구에게 초대를 보내기만 하면 돼요. Chrome에서 연 시청방은 디스코드 통화와 별개로 작동해요."
    />
  );
}
