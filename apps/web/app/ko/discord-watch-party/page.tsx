import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/discord-watch-party";
const title = "Discord로 통화하며 영상 함께 보는 방법";
const description = "Discord에서 친구와 대화하면서 Chrome의 AniDachi로 각자 재생 중인 영상의 위치를 맞추세요.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Discord 음성 채널에서 통화를 계속하세요. 채널에 AniDachi 방 링크를 보내면 화면 공유 없이도 영상을 함께 볼 수 있습니다."
      player="컴퓨터의 Chrome에서 같은 스트리밍 서비스와 영상을 여세요. Discord 통화는 그대로 유지하세요."
      troubleshooting="울림이 들리면 한쪽 앱의 마이크를 끄고 헤드폰을 사용하세요. 재생 위치가 다르면 영상 버전을 비교하세요."
      question="Discord 서버에 봇을 추가해야 하나요?"
      detail="아니요. 친구에게 초대를 보내기만 하면 됩니다. Chrome에서 연 시청방은 Discord 통화와 별개로 작동합니다."
    />
  );
}
