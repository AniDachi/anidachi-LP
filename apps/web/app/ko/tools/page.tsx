import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "같이 볼 영화·애니 고르기: 무작위 추천 도구";
export const metadata = koreanMetadata("/tools", title, "조건에 맞는 영화나 애니메이션을 무작위로 추천받고 크런치롤의 다음 공개 일정을 확인하세요.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/tools" title={title} updated="2026년 12월 26일" locale="ko">
      <p>무엇을 볼지 못 정하겠나요? 모두 무료이고 가입이 필요 없어요. 작품을 하나 뽑아 친구에게 링크를 보내면, 각자 고르거나 제외할 수 있어요.</p>
      <h2>영화 고르기</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/ko/tools/random-movie-generator">랜덤 영화 추천</Link>: 장르, 상영 시간, 미국 관람 등급으로 골라요.</li>
        <li><Link href="/ko/tools/random-netflix-movie-generator">넷플릭스 룰렛</Link>: 넷플릭스 오리지널 영화만 장르와 길이로 골라요.</li>
        <li><Link href="/ko/tools/random-disney-movie-generator">랜덤 디즈니 영화 추천</Link>: 디즈니, 픽사, 마블, 스타워즈 영화를 컬렉션, 연대, 등급으로 골라요.</li>
      </ul>
      <h2>애니메이션 고르기 및 공개 일정 확인</h2>
      <p><Link href="/ko/tools/random-anime-generator">랜덤 애니 추천</Link>에서는 장르와 연대를 고르고 에피소드 수도 제한할 수 있어요. <Link href="/ko/tools/crunchyroll-schedule">크런치롤 편성표</Link>에서는 이번 주 새 에피소드의 요일과 시간을 내 시간대로 볼 수 있어요. 매주 월요일에 확인해요.</p>
      <h2>추천 작품 공유하기</h2>
      <p>추천 링크를 열면 모두 같은 작품을 볼 수 있어요. 각자 시청 가능한지 확인한 다음 <Link href="/ko/guides">같이 볼 방을 만드세요</Link>.</p>
    </MarketingArticle>
  );
}
