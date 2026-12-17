import Link from "next/link";
import { koFree } from "@/lib/locale/ko-home";
import { PlatformLinks, WatchGuideLayout, type WatchGuideProps } from "./localized-watch-guide";

export function KoreanPlatformLinks({ current }: { current?: string }) {
  return <PlatformLinks current={current} locale="ko" hulu="Disney+에서 Hulu 보기" />;
}

export function KoreanWatchGuide(guide: WatchGuideProps) {
  const { en, player, troubleshooting } = guide;
  const steps = [
    { name: "Chrome 준비하기", text: "참여자 모두 컴퓨터의 Chrome에 AniDachi 확장 프로그램을 설치하고 로그인하세요." },
    { name: "같은 영상 열기", text: player },
    { name: "방 만들기", text: "플레이어에서 AniDachi 캡슐을 열고 ‘방 만들기’를 누른 뒤 링크나 6자리 코드를 친구에게 보내세요." },
    { name: "함께 보기", text: "모두 참여하면 영상을 재생하세요. 채팅과 리액션을 보내거나 마이크와 카메라를 켤 수 있습니다." },
  ];
  return (
    <WatchGuideLayout guide={guide} locale="ko" home="홈" steps={steps}
      headings={[
        { id: "etapes", label: "시작하기", title: "함께 시청하는 방법" },
        { id: "depannage", label: "문제 해결" },
        { id: "plateformes", label: "다른 플랫폼" },
      ]}
      faq={[
        { question: "방을 만드는 데 비용이 드나요?", answer: koFree + " 초대받은 친구는 무료로 참여합니다." },
        { question: "휴대전화나 TV로 참여할 수 있나요?", answer: "재생 동기화에는 컴퓨터의 Chrome과 확장 프로그램이 필요합니다. 모바일 앱과 TV에서는 방을 제어할 수 없습니다." },
      ]}
    >
      <h2 id="depannage" className="scroll-mt-24">재생 시점이 어긋나면 어떻게 하나요?</h2>
      <p>{troubleshooting}</p>
      <p>참여자에게 광고가 나오면 끝날 때까지 기다리세요. 재생이 자동으로 동기화됩니다. Chrome에서 자동 재생을 차단하면 플레이어에서 ‘동기화 재개’를 누르세요.</p>
      <p>캡슐이 보이지 않으면 <Link href="/ko/extension">확장 프로그램</Link>이 켜져 있는지 확인하고 영상 페이지를 새로고침하세요. 초대를 받았다면 <Link href="/room-code?lang=ko">방 코드 입력하기</Link>.</p>
      <h2 id="plateformes" className="scroll-mt-24">친구들과 함께 볼 수 있는 다른 플랫폼</h2>
      <KoreanPlatformLinks current={en} />
      <p><Link href="/ko/pricing">요금제 비교</Link> · <Link href="/ko/guides">모든 가이드</Link></p>
    </WatchGuideLayout>
  );
}
