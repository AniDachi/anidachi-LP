import { KoreanPlatformLinks } from "@/components/korean-watch-guide";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "친구와 함께 보는 방법";
export const metadata = koreanMetadata("/guides", title, "Chrome에서 방을 만들고 코드로 친구의 방에 참여하는 방법과 재생 문제 해결 방법을 알아보세요.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/guides" title={title} updated="2026년 12월 17일" locale="ko">
      <h2>방 만들기 및 참여</h2>
      <p>각자 컴퓨터에 <Link href="/ko/extension">Chrome 확장 프로그램</Link>을 설치하고 AniDachi와 스트리밍 서비스에 로그인하세요. 영상을 열고 ‘방 만들기’를 누르세요. 초대 링크와 코드는 플레이어 또는 확장 프로그램의 방 탭에 있습니다.</p>
      <p>컴퓨터에서 링크를 여세요. 코드를 받았다면 <Link href="/room-code?lang=ko">여기에 숫자 6자리를 입력하세요</Link>. 앞자리 0도 포함하세요. 함께 볼 친구에게만 초대를 공유하세요.</p>
      <h2>플랫폼별 가이드</h2>
      <KoreanPlatformLinks />
      <h2>통화, 소리 및 재생 문제</h2>
      <p>Netflix 화면 공유 시 화면이 검게 보이면 <Link href="/ko/guides/how-to-screen-share-netflix-on-discord">Discord에서 Netflix 보는 방법</Link>을 확인하세요. 이미 음성 채널에 있다면 <Link href="/ko/discord-watch-party">Discord와 AniDachi를 함께 사용하세요</Link>.</p>
      <p>소리가 울리면 한쪽의 음성 채팅만 사용하고 헤드폰을 착용하세요. 카메라나 마이크가 보이지 않으면 브라우저와 시스템의 권한을 확인하세요. <Link href="/ko/extension#using">플레이어 컨트롤</Link>에서 기기를 선택할 수 있습니다.</p>
      <p>친구가 에피소드를 찾지 못하면 시즌, 번호, 버전과 각 계정의 이용 권한을 비교하세요. 영상을 따로 열고 초대를 다시 이용하세요. 문제가 계속되면 <Link href="/contact?lang=ko">문의해 주세요</Link>. 로그인 코드나 비공개 방 링크는 보내지 마세요.</p>
      <h2>오늘 저녁엔 무엇을 볼까요?</h2>
      <p>다음 도구도 살펴보세요. <Link href="/ko/guides/watch2gether-alternatives-for-anime">애니메이션 시청을 위한 Watch2Gether 대안</Link> 또는 <Link href="/ko/tools/crunchyroll-schedule">Crunchyroll 공개 일정</Link>을 확인하거나 <Link href="/ko/tools">무작위로 작품 고르기</Link>.</p>
    </MarketingArticle>
  );
}
