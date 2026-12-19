import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";
import { getPlanPolicy } from "@anidachi/protocol";

const title = "이용약관";
export const metadata = koreanMetadata("/terms", title, "AniDachi 웹사이트, Chrome 확장 프로그램, 계정, 구독 및 시청방 이용에 적용되는 약관입니다.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/terms" title={title} updated="2026년 11월 6일" locale="ko">
      <p><strong>이 페이지는 이해를 돕기 위한 번역본이에요. 법적 효력은 <Link href="/terms" lang="en">영어 원문 이용약관</Link>에 있으며, 두 내용이 다르면 영어 원문이 우선해요.</strong></p>
      <h2>1. 약관 동의</h2>
      <p>AniDachi 웹사이트(<Link href={localizedPath("/", "ko")}>anidachi.app</Link>) 또는 Chrome 확장 프로그램을 포함한 AniDachi 서비스(이하 ‘서비스’)에 접속하거나 이를 이용하면 이 약관에 동의하는 것으로 봅니다. 동의하지 않는 경우 서비스를 이용하지 마세요.</p>
      <h2>2. 서비스 설명</h2>
      <p>AniDachi는 Chrome 확장 프로그램과 웹사이트를 통해 <Link href={localizedPath("/guides", "ko")}>지원 플랫폼</Link>에서 재생을 동기화할 수 있는 방과 채팅, 리액션 등 소셜 기능을 제공합니다. Free에서는 하루 30분 동안 방장을 포함해 최대 {getPlanPolicy("free").maxParticipants}명이 함께 시청할 수 있습니다. Plus와 Pro는 하루 시간 제한이 없습니다.</p>
      <p>방에 초대받은 사람이 한 명이라도 있으면 일시 정지 중에도 시간이 차감됩니다. 혼자 기다릴 때는 차감되지 않습니다. 한도는 모든 방과 기기에 공통으로 적용되고 매일 UTC 00시에 초기화됩니다. 남은 시간은 이월되지 않습니다. 다른 사람이 만든 방에 참여해도 내 시간은 차감되지 않습니다. 초대받은 친구는 무료로 참여합니다.</p>
      <p>개인 시청 진행률을 저장하고 편집하려면 본인의 Plus 또는 Pro 이용 권한이 있어야 하며 확장 프로그램에서 저장을 허용해야 합니다. YouTube는 별도로 설정합니다. Free에서도 기존 기록을 확인하고 이어 보거나 삭제할 수 있습니다. 출시 예정인 기능은 미리 안내할 수 있으나 출시 전에는 제공 여부를 보장하지 않습니다.</p>
      <p>확장 프로그램은 AniDachi 또는 <Link href="/ko/extension">설치 페이지</Link>에서 연결되는 Chrome 웹 스토어 공식 등록 페이지에서만 다운로드하세요.</p>
      <h2>3. 서비스 제공</h2>
      <p>AniDachi는 운영 중인 제품으로, 기능이 예고 없이 변경되거나 일시적으로 제공되지 않을 수 있습니다. 이용자는 이러한 사정을 이해하고 서비스가 현 상태로 제공되는 데 동의합니다.</p>
      <h2>4. 계정</h2>
      <p>로그인 정보를 안전하게 관리할 책임은 이용자에게 있습니다. AniDachi는 만 13세 이상만 이용할 수 있습니다. 계정을 공유하거나 다른 사람이 내 계정으로 서비스에 접근하게 해서는 안 됩니다.</p>
      <h2>5. 구독 및 결제</h2>
      <p>Plus와 Pro는 선택한 주기에 따라 Stripe을 통해 매월 또는 매년 결제됩니다. 갱신을 끄지 않으면 자동 갱신됩니다. Free 계정은 무료입니다. 요금과 한도는 다음에서 확인하세요. <Link href="/ko/pricing">요금제 안내</Link>.</p>
      <p>이전에 확정한 이용 기간과 결제 조건은 유지됩니다. 갱신이 꺼져 있으면 자동 결제 없이 기간이 종료됩니다. 카드를 저장하는 것만으로는 갱신이 활성화되지 않습니다.</p>
      <p>갱신을 켜기 전에 요금제, 결제 주기, 금액, 첫 결제일을 확인합니다. 확정하면 Stripe이 해당 날짜에 결제하고 갱신을 끌 때까지 정기적으로 청구하도록 승인하게 됩니다. 요금제나 결제 주기를 변경해도 진행 중인 프로모션 기간은 연장되지 않습니다.</p>
      <p>자동 갱신을 끄려면 <Link href="/account/billing?lang=ko">계정 → 구독</Link>으로 이동하세요. 계정에 표시된 종료일까지 이용할 수 있습니다. 환불 요청은 다음 주소로 보내 주세요. <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <h2>6. 허용되는 이용 범위</h2>
      <p>다음 행위는 금지됩니다.</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>저작권으로 보호되는 콘텐츠를 허가 없이 서비스를 통해 배포하는 행위</li>
        <li>방 채팅에서 다른 이용자를 괴롭히거나 모욕하거나 위협하는 행위</li>
        <li>서비스를 역설계하거나 해킹하거나 운영을 방해하려는 행위</li>
        <li>봇이나 자동화 도구를 사용해 서비스와 상호작용하는 행위</li>
        <li>관련 법률이나 규정을 위반하는 행위</li>
      </ul>
      <h2>7. 지식재산권</h2>
      <p>AniDachi 이름, 로고, 웹사이트 및 확장 프로그램의 권리는 당사에 있습니다. 채팅 메시지 등 이용자가 작성한 콘텐츠의 권리는 이용자에게 있습니다. 콘텐츠를 게시하면 서비스에서 이를 표시할 권한을 당사에 부여하게 됩니다. AniDachi는 Crunchyroll, Sony, YouTube, Google, Netflix 또는 기타 스트리밍 플랫폼과 제휴 관계가 없습니다.</p>
      <h2>8. 보증의 배제</h2>
      <p>서비스는 현재 상태로 제공 가능한 범위에서 제공됩니다. 상품성, 특정 목적에의 적합성, 제삼자 권리의 비침해를 포함해 어떠한 명시적 또는 묵시적 보증도 하지 않습니다.</p>
      <h2>9. 책임의 제한</h2>
      <p>법률이 허용하는 범위에서 AniDachi는 서비스 이용으로 인한 간접적, 부수적, 특별 또는 결과적 손해에 책임지지 않습니다. 당사의 총책임은 청구 전 12개월 동안 이용자가 당사에 지급한 금액으로 제한됩니다.</p>
      <h2>10. 이용 종료</h2>
      <p>이 약관을 위반하면 언제든지 서비스 이용을 정지하거나 종료할 수 있습니다. 이용자는 언제든지 당사에 연락해 계정을 해지할 수 있습니다. 해지 시 서비스 이용 권한은 즉시 종료됩니다.</p>
      <h2>11. 약관 변경</h2>
      <p>약관을 수시로 개정할 수 있습니다. 중요한 변경 사항은 가입한 이용자에게 이메일로 알립니다. 변경 후에도 서비스를 계속 이용하면 변경된 약관에 동의한 것으로 봅니다.</p>
      <h2>12. 문의</h2>
      <p>약관 관련 문의는 다음 주소로 보내 주세요. <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>.</p>
      <p><Link href="/ko/privacy">개인정보 처리방침</Link> · <Link href="/ko/security">보안</Link> · <Link href="/terms" lang="en">English</Link></p>
    </MarketingArticle>
  );
}
