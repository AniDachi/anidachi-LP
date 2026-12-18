import { localizedPath } from "@/lib/hreflang";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "AniDachi 소개";
export const metadata = koreanMetadata("/about", title, "AniDachi 팀, Chrome 확장 프로그램이 지원하는 플랫폼과 문의 방법을 소개해요.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/about" title={title} updated="2026년 12월 17일" locale="ko">
      <p>AniDachi(アニ友)는 친구와 영화, 드라마, 애니를 같이 보는 Chrome 확장 프로그램과 웹사이트예요. <Link href={localizedPath("/guides", "ko")}>가이드</Link>에서 방을 만들고 재생을 동기화하는 방법을 확인하세요. 실시간 채팅, 리액션, 음성 및 영상 통화도 이용할 수 있어요.</p>
      <p>스트리밍 서비스는 각자의 계정으로 이용해요. Free, Plus, Pro에서 방을 만들 수 있으며 친구는 Free로 참여할 수 있어요. 개인 기록을 저장하려면 본인의 Plus 또는 Pro 이용 권한이 있어야 하고 기록 저장을 허용해야 해요. 유튜브는 별도로 설정해요. 나중에 이어 보기와 그룹 진행률 확인 기능도 계획하고 있어요.</p>
      <h2>누가 AniDachi를 만드나요?</h2>
      <p>AniDachi 팀이 제품을 개발하고 도움말을 작성해요. 가상의 작성자를 만들지 않고 팀 이름으로 글을 게시하며 이 페이지를 연결해요. 자세한 검토 및 정정 절차는 <Link href="/ko/editorial-policy">편집 방침</Link>에서 확인하세요.</p>
      <h2>독립성</h2>
      <p>AniDachi는 크런치롤, Sony, 유튜브, Google, 넷플릭스 및 기타 스트리밍 플랫폼과 독립적으로 운영돼요. 각 상표는 해당 소유자에게 귀속돼요.</p>
      <h2>어디에서 이용할 수 있나요?</h2>
      <p>컴퓨터의 Chrome에서 크런치롤, 넷플릭스와 일반 유튜브 영상 페이지인 <code>youtube.com/watch</code>에서 같이 볼 수 있어요. Shorts, 삽입된 플레이어, 피드, 모바일 앱은 지원하지 않아요. Prime Video와 디즈니+도 지원해요. 라프텔, 티빙, 쿠팡플레이, 웨이브, 왓챠는 지원하지 않아요. 모두 같은 서비스에서 같은 작품을 재생할 수 있어야 해요. <Link href={localizedPath("/guides", "ko")}>플랫폼별 가이드 보기</Link></p>
      <h2>문의 및 커뮤니티</h2>
      <p>질문은 <Link href="/contact?lang=ko">문의 양식</Link>을 이용하거나 다음 주소로 보내 주세요. <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <ul>{PUBLIC_SOCIAL_LINKS.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>
      <h2>법적 고지</h2>
      <p><Link href="/ko/privacy">개인정보 처리방침</Link> · <Link href="/ko/terms">이용약관</Link> · <Link href="/ko/security">확장 프로그램 보안 및 권한</Link></p>
    </MarketingArticle>
  );
}
