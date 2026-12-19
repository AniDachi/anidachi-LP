import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { FAQSection } from "@/components/faq-section";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/json-ld";
import { PricingSelection } from "@/components/pricing-selection";
import { StoreReviews } from "@/components/store-reviews";
import { itFree, itPricingFAQ } from "@/lib/locale/it-home";
import { italianMetadata } from "@/lib/locale/it-metadata";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

export const metadata = italianMetadata("/pricing", "Prezzi dei piani Free, Plus e Pro", itFree);
export const revalidate = 300;
const t = UI_STRINGS.it;

export default function ItalianPricingPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Home", url: localizedPath("/", "it") }, { name: "Prezzi", url: "/it/prezzi" }]} />
      <FAQPageJsonLd questions={itPricingFAQ} />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={t.breadcrumb} className="container mx-auto border-b border-ani-line px-4 py-3.5 text-sm text-ani-muted">
          <Link href={localizedPath("/", "it")}>Home</Link> / Prezzi
        </nav>
        <h1 className="sr-only">Prezzi di AniDachi: Free, Plus e Pro</h1>
        <PricingSelection showPlanMatrix />
        <StoreReviews locale="it" title={t.reviewsTitle} />
        <FAQSection title="Domande frequenti sui piani" questions={itPricingFAQ} moreLabel={t.faqMore} fewerLabel={t.faqFewer} />
        <div className="pb-16 text-center"><Link className="underline" href="/it/estensione">Come installare AniDachi</Link></div>
      </main>
    </>
  );
}
