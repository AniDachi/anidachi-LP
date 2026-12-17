import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "오늘 볼 작품을 고르는 도구";
export const metadata = koreanMetadata("/tools", title, "조건에 맞는 영화나 애니메이션을 무작위로 추천받고 Crunchyroll의 다음 공개 일정을 확인하세요.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/tools" title={title} updated="2026년 12월 17일" locale="ko">
      <h2>영화 고르기</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><Link href="/ko/tools/random-movie-generator">영화 무작위 추천</Link> 장르, 상영 시간과 미국 관람 등급을 선택하세요.</li>
        <li><Link href="/ko/tools/random-netflix-movie-generator">Netflix 영화 무작위 추천</Link> 시청할 수 있는 시간에 맞춰 골라 보세요.</li>
        <li><Link href="/ko/tools/random-disney-movie-generator">디즈니 영화 무작위 추천</Link> 컬렉션과 개봉 연대로 찾아보세요.</li>
      </ul>
      <h2>애니메이션 고르기 및 공개 일정 확인</h2>
      <p>먼저 <Link href="/ko/tools/random-anime-generator">애니메이션 추천 도구</Link>에서 에피소드 수를 지정해 보세요. <Link href="/ko/tools/crunchyroll-schedule">Crunchyroll 공개 일정</Link>에서 다음 공개 날짜를 확인할 수 있습니다.</p>
      <h2>추천 작품 공유하기</h2>
      <p>추천 링크를 열면 모두 같은 작품을 볼 수 있습니다. 각자 시청 가능한지 확인한 다음 <Link href="/ko/guides">함께 볼 방을 만드세요</Link>.</p>
    </MarketingArticle>
  );
}
