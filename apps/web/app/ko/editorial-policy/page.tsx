import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "편집 방침";
export const metadata = koreanMetadata("/editorial-policy", title, "AniDachi 팀의 글 작성, 출처 확인, 업데이트 및 오류 정정 기준을 소개해요.");

export default function Page() {
  return (
    <MarketingArticle path="/ko/editorial-policy" title={title} updated="2026년 9월 15일" locale="ko">
      <p>이 방침은 <Link href={localizedPath("/", "ko")}>anidachi.app</Link>의 가이드, 비교 자료, 용어 설명, 사용법 등 정보 및 도움말 페이지에 적용돼요.</p>
      <h2>누가 글을 작성하나요?</h2>
      <p>모든 글에는 <Link href="/ko/about">AniDachi 팀</Link>을 작성자로 표시해요. 팀 소개 페이지를 연결하며 가상의 전문가 프로필은 만들지 않아요.</p>
      <h2>출처는 어떻게 선택하나요?</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>AniDachi에 관해서는 먼저 컴퓨터의 Chrome에서 실제 제품의 작동 방식을 확인해요.</li>
        <li>다른 서비스는 공식 도움말, 스토어 등록 페이지 및 요금표 등 1차 자료를 사용하고 확인 날짜를 표시해요.</li>
        <li>출처가 명시된 경우 애니메이션 목록의 평점, 에피소드 수와 포스터는 Jikan API를 통해 MyAnimeList에서 가져와요.</li>
      </ul>
      <p>다른 제품의 기능, 가격, 이용 가능 여부 및 변경 이력에 관한 설명에는 1차 자료와 확인 날짜가 필요해요. ‘유일한’, ‘최고의’, ‘스포일러 없는’ 등의 표현에는 근거를 제시하거나 적용 범위를 구체적으로 밝혀요.</p>
      <h2>업데이트 및 정정</h2>
      <p>표시되는 날짜와 <code>dateModified</code>값은 내용이나 중요한 링크가 바뀌거나 새로운 제품 정보가 있을 때 갱신해요. 디자인만 바뀌었다면 날짜를 변경하지 않아요.</p>
      <p>오류를 발견하면 페이지 주소와 정정 제안을 다음 주소로 보내 주세요. <a href="mailto:anidachi.app@gmail.com">anidachi.app@gmail.com</a>. 해당 페이지에서 사실관계 오류를 수정하고 권장 사항에 영향을 주는 주요 변경 사항을 알려요.</p>
      <h2>인공지능</h2>
      <p>글의 구성과 초안을 준비할 때 AI 도구를 사용할 수 있어요. 게시 전 현재 제품, 가격과 플랫폼별 제한을 기준으로 내용을 확인해요.</p>
      <h2>상업적 이해관계</h2>
      <p>AniDachi는 Free와 유료 요금제 Plus, Pro를 제공해요. 제품 페이지에는 <Link href="/ko/extension">설치</Link>와 <Link href="/ko/pricing">요금제</Link> 링크가 들어갈 수 있어요. 호환성이나 비교 결과를 왜곡하는 유료 게재는 받지 않아요.</p>
      <p><Link href="/ko/about">소개</Link> · <Link href="/contact?lang=ko">문의</Link> · <Link href="/ko/security">보안</Link> · <Link href="/ko/privacy">개인정보 처리방침</Link></p>
    </MarketingArticle>
  );
}
