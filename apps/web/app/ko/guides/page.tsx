import { KoreanPlatformLinks } from "@/components/korean-watch-guide";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "영화·유튜브 같이보기 가이드: 방 만들기와 참여";
export const metadata = koreanMetadata("/guides", title, "Chrome에서 방을 만들고 코드로 친구의 방에 참여하는 방법과 재생 문제 해결 방법을 알아보세요.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/guides" title={title} updated="2026년 12월 17일" locale="ko">
      <h2>방 만들기 및 참여</h2>
      <p>각자 컴퓨터에 <Link href="/ko/extension">Chrome 확장 프로그램</Link>을 설치하고 AniDachi와 스트리밍 서비스에 로그인하세요. 영상을 열고 ‘방 만들기’를 누르세요. 초대 링크와 코드는 플레이어 또는 확장 프로그램의 방 탭에 있어요.</p>
      <p>컴퓨터에서 링크를 여세요. 코드를 받았다면 <Link href="/room-code?lang=ko">여기에 숫자 6자리를 입력하세요</Link>. 앞자리 0도 포함하세요. 같이 볼 친구에게만 초대를 공유하세요.</p>
      <h2>플랫폼별 가이드</h2>
      <KoreanPlatformLinks />
      <p>Prime Video와 디즈니+에서도 같은 방법으로 방을 만들 수 있어요. 라프텔, 티빙, 쿠팡플레이, 웨이브, 왓챠는 지원하지 않아요.</p>
      <h2>통화, 소리 및 재생 문제</h2>
      <p>디스코드에서 넷플릭스를 공유할 때 화면이 검게 나오면 <Link href="/ko/guides/how-to-screen-share-netflix-on-discord">디스코드 넷플릭스 화면공유</Link>를 확인하세요. 통화는 디스코드로 계속하고 영상만 AniDachi로 맞춰도 돼요.</p>
      <p>소리가 울리면 한쪽의 음성 채팅만 사용하고 헤드폰을 착용하세요. 카메라나 마이크가 보이지 않으면 브라우저와 시스템의 권한을 확인하세요. <Link href="/ko/extension#using">플레이어 컨트롤</Link>에서 기기를 선택할 수 있어요.</p>
      <p>친구가 에피소드를 찾지 못하면 시즌, 번호, 버전과 각 계정의 이용 권한을 비교하세요. 영상을 따로 열고 초대를 다시 이용하세요. 문제가 계속되면 <Link href="/contact?lang=ko">문의해 주세요</Link>. 로그인 코드나 비공개 방 링크는 보내지 마세요.</p>
      <h2>오늘 저녁엔 무엇을 볼까요?</h2>
      <p>아직 못 정했다면 <Link href="/ko/tools">같이 볼 영화와 애니 고르기</Link>를 써 보세요. 조건을 고르면 작품을 무작위로 추천해 줘요.</p>
    </MarketingArticle>
  );
}
