import { KoreanWatchGuide } from "@/components/korean-watch-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const en = "/guides/how-to-screen-share-netflix-on-discord";
const title = "Discord에서 Netflix 화면이 검게 나올 때 해결 방법";
const description = "Discord에서 Netflix 화면을 공유하면 검게 나오는 이유와 화면 공유 없이 친구와 영화를 보는 방법을 알아보세요.";
export const metadata = koreanMetadata(en, title, description);

export default function Page() {
  return (
    <KoreanWatchGuide
      en={en}
      title={title}
      description={description}
      answer="콘텐츠 보호 기능으로 인해 Discord가 Netflix 화면을 캡처하지 못할 수 있습니다. Discord 통화는 유지하면서 각자의 Netflix 플레이어를 동기화할 수 있습니다."
      player="각자 컴퓨터에서 자신의 계정으로 Netflix에 로그인하고 같은 작품을 여세요. 원한다면 Discord 통화도 계속하세요."
      troubleshooting="모두 Netflix에서 영상이 제대로 보이는지 확인하세요. Netflix 플레이어 자체가 검은 화면이라면 먼저 해당 서비스의 재생 문제를 해결하세요."
      question="AniDachi가 Netflix 콘텐츠 보호를 우회하나요?"
      detail="아니요. 각자의 Netflix 플레이어에서 영상을 재생합니다. AniDachi는 영상을 캡처하거나 다시 전송하지 않고 재생 조작을 동기화합니다."
    />
  );
}
