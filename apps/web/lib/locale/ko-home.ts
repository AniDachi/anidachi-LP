import { getPlanPolicy } from "@anidachi/protocol";
import { homePlatformList } from "../home-platforms";
import { formatMonthlyPrice } from "../billing-view";
import { publishedPricing } from "../pricing-tiers";
import { translator } from "./messages";

const monthly = publishedPricing("ko").monthly;
export const koFree = "Free에서는 하루 30분 동안 방장을 포함해 최대 " + getPlanPolicy("free").maxParticipants + "명이 함께 시청할 수 있습니다. Plus와 Pro는 하루 시간 제한이 없습니다.";
export const koPricingFAQ = [
  { question: "AniDachi를 무료로 이용할 수 있나요?", answer: koFree + " 친구의 방에 무료로 참여할 수 있고 Free에는 카드가 필요 없습니다." },
  { question: "시간은 어떻게 계산하나요?", answer: "첫 손님이 들어오면 시간이 차감되며 일시 정지 중에도 계속 차감됩니다. 혼자 기다릴 때는 차감되지 않습니다. 모든 방에서 시간을 공유하며 매일 UTC 00시에 초기화됩니다. 남은 시간은 이월되지 않습니다." },
  { question: "몇 명까지 참여할 수 있나요?", answer: "방장을 포함해 Free는 최대 4명, Plus는 최대 " + getPlanPolicy("plus").maxParticipants + "명, Pro는 최대 " + getPlanPolicy("pro").maxParticipants + "명입니다. 참여 인원은 방장의 요금제에 따라 달라집니다." },
  { question: "한 달 이용료는 얼마인가요?", answer: "현재 " + translator("ko")("HOLIDAY DEAL") + " 적용 시 Plus는 월 " + formatMonthlyPrice(monthly.plus, "ko") + "이고 Pro는 월 " + formatMonthlyPrice(monthly.pro, "ko") + "입니다. 미국 달러 기준이며 Stripe에서 결제 확정 전에 총액과 세금을 확인할 수 있습니다." },
  { question: "Free로 돌아가면 시청 기록은 어떻게 되나요?", answer: "저장한 작품을 확인하고 이어 보거나 삭제할 수 있습니다. 새 진행률을 저장하거나 편집하려면 본인의 Plus 또는 Pro 구독이 필요합니다." },
  { question: "자동 갱신은 어떻게 취소하나요?", answer: "계정 → 구독에서 ‘갱신 취소’를 선택하세요. 현재 기간이 끝날 때까지 계속 이용할 수 있습니다." },
  { question: "각자 스트리밍 서비스를 이용할 수 있어야 하나요?", answer: "네. 각자 자신의 계정으로 같은 작품을 재생합니다. AniDachi 요금제에 스트리밍 서비스 구독은 포함되지 않습니다." },
];
export const koHomeFAQ = [
  { question: "멀리서 친구와 영화를 함께 보려면 어떻게 하나요?", answer: "Chrome에 AniDachi를 설치하고 영화를 연 다음 플레이어의 캡슐에서 ‘방 만들기’를 누르세요. 링크나 6자리 코드를 공유하면 친구들이 같은 작품을 열어 함께 볼 수 있습니다." },
  { question: "어떤 플랫폼을 지원하나요?", answer: "지원하는 주문형 영상 서비스는 " + homePlatformList("ko") + "입니다. Hulu는 Disney+에서 이용합니다. 이용 가능한 작품은 지역과 계정에 따라 다릅니다." },
  koPricingFAQ[0], koPricingFAQ[2], koPricingFAQ[6],
  { question: "AniDachi는 내 화면을 공유하나요?", answer: "아니요. 각자의 브라우저가 원래 서비스에서 영상을 재생합니다. AniDachi는 플레이어를 동기화하고 영상 위에 채팅, 리액션과 조작 버튼을 표시합니다." },
  { question: "모바일에서도 참여할 수 있나요?", answer: "함께 보려면 컴퓨터용 Chrome 확장 프로그램이 필요합니다. 모바일로 초대를 받았다면 링크를 복사해 컴퓨터에서 열어 주세요." },
  { question: "카메라나 마이크를 꼭 켜야 하나요?", answer: "아니요. 채팅과 리액션만 사용해도 됩니다. 권한을 받으면 V 키를 누른 채 말하거나 마이크와 카메라를 켤 수 있습니다." },
  { question: "광고가 나오면 어떻게 되나요?", answer: "광고가 끝나면 동기화가 재개됩니다. 브라우저에서 재생을 차단하면 ‘동기화 재개’를 누르세요." },
  koPricingFAQ[1], koPricingFAQ[4], koPricingFAQ[5],
];
