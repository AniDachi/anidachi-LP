import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { FAQSection } from "@/components/faq-section";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/json-ld";
import { PricingSelection } from "@/components/pricing-selection";
import { StoreReviews } from "@/components/store-reviews";
import { koFree, koPricingFAQ } from "@/lib/locale/ko-home";
import { koreanMetadata } from "@/lib/locale/ko-metadata";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

export const metadata = koreanMetadata("/pricing", "Free, Plus, Pro 요금제 비교", koFree);
export const revalidate = 300;
const t = UI_STRINGS.ko;

export default function KoreanPricingPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "홈", url: localizedPath("/", "ko") }, { name: "요금제", url: "/ko/pricing" }]} />
      <FAQPageJsonLd questions={koPricingFAQ} />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={t.breadcrumb} className="container mx-auto border-b border-ani-line px-4 py-3.5 text-sm text-ani-muted">
          <Link href={localizedPath("/", "ko")}>홈</Link> / 요금제
        </nav>
        <h1 className="sr-only">AniDachi 요금제: Free, Plus, Pro</h1>
        <PricingSelection showPlanMatrix />
        <StoreReviews locale="ko" title={t.reviewsTitle} />
        <FAQSection title="요금제 자주 묻는 질문" questions={koPricingFAQ} moreLabel={t.faqMore} fewerLabel={t.faqFewer} />
        <div className="pb-16 text-center"><Link className="underline" href="/ko/extension">AniDachi 설치 방법</Link></div>
      </main>
    </>
  );
}
