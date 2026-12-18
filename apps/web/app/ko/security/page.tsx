import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "확장 프로그램 보안 및 권한";
export const metadata = koreanMetadata("/security", title, "Chrome 확장 프로그램의 권한과 방 연결 방식, 보안 문제 신고 방법을 안내해요.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/security" title={title} updated="2026년 10월 17일" locale="ko">
      <h2>개요</h2>
      <p>스트리밍 서비스 로그인과 AniDachi 계정은 별개예요. Chrome에서 본인 스트리밍 계정을 사용해요. AniDachi는 스트리밍 서비스 비밀번호를 요청하지 않아요.</p>
      <h2>계정 및 결제</h2>
      <p>사이트에서 제공하는 이메일 또는 OAuth 방식으로 로그인하세요. 구독 결제는 Stripe이 처리해요. 전체 카드 번호는 보관하지 않아요. 자세한 내용은 <Link href="/ko/privacy">개인정보 처리방침</Link>을 확인하세요.</p>
      <h2>Chrome 확장 프로그램</h2>
      <p>공식 <Link href="/ko/extension">설치 페이지</Link>를 통해 Chrome 웹 스토어로 이동하세요. 공식 등록 페이지에서 설치하고 출처가 불분명한 파일은 피하세요.</p>
      <p>지원 페이지에서 확장 프로그램은 방 메뉴를 표시하고 플레이어 상태를 감지해 재생을 동기화해요. 스토어 배포 버전은 <Link href={localizedPath("/guides", "ko")}>지원 플랫폼</Link>과 AniDachi 사이트 및 Worker 도메인에 필요한 권한만 사용해요.</p>
      <p>제목, 에피소드 및 재생 정보를 읽어 재생을 동기화해요. 본인의 Plus 또는 Pro 이용 권한으로 시청 기록을 켜면 혼자 보거나 방에서 볼 때 지원되는 진행률 정보가 AniDachi 계정에 전송돼요. 유튜브는 별도로 설정해요. 서비스 역할 키나 OAuth 클라이언트, Stripe, TURN 비밀 키는 확장 프로그램에 전달되지 않아야 해요.</p>
      <h2>실시간 시청방</h2>
      <p>API Worker가 Durable Objects를 통해 방 상태와 연결 신호를 관리해요. 가능한 경우 친구 간 음성과 영상 전송에는 WebRTC를 사용해요. 연결을 위해 ICE와 TURN 접근 권한을 제공할 수 있어요. 방 토큰의 유효 기간은 짧고 참여한 방에서만 유효해요.</p>
      <h2>보안 취약점 신고</h2>
      <p>이메일 제목에 ‘Security’를 넣어 <a href="mailto:anidachi.app@gmail.com?subject=Security%20report">anidachi.app@gmail.com</a>으로 보내 주세요. 재현 절차, 관련 URL 또는 확장 프로그램 버전과 영향을 알려 주세요. 공개하기 전 답변할 수 있도록 충분한 시간을 주세요.</p>
      <p>일반 제품 문의는 다음을 이용하세요. <Link href="/contact?lang=ko">문의 양식</Link>.</p>
      <p><Link href="/ko/privacy">개인정보 처리방침</Link> · <Link href="/ko/terms">이용약관</Link> · <Link href="/security" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
