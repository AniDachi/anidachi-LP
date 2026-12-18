import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { FAQSection } from "@/components/faq-section";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/json-ld";
import { PricingSelection } from "@/components/pricing-selection";
import { StoreReviews } from "@/components/store-reviews";
import { frFree, frPricingFAQ } from "@/lib/locale/fr-home";
import { frenchMetadata } from "@/lib/locale/fr-metadata";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

export const metadata = frenchMetadata("/pricing", "Tarifs des formules Free, Plus et Pro", frFree);
export const revalidate = 300;
const t = UI_STRINGS.fr;

export default function FrenchPricingPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Accueil", url: localizedPath("/", "fr") }, { name: "Tarifs", url: "/fr/tarifs" }]} />
      <FAQPageJsonLd questions={frPricingFAQ} />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={t.breadcrumb} className="container mx-auto border-b border-ani-line px-4 py-3.5 text-sm text-ani-muted">
          <Link href={localizedPath("/", "fr")}>Accueil</Link> / Tarifs
        </nav>
        <h1 className="sr-only">Tarifs AniDachi : Free, Plus et Pro</h1>
        <PricingSelection showPlanMatrix />
        <StoreReviews locale="fr" title={t.reviewsTitle} />
        <FAQSection title="Questions fréquentes sur les formules" questions={frPricingFAQ} moreLabel={t.faqMore} fewerLabel={t.faqFewer} />
        <div className="pb-16 text-center"><Link className="underline" href="/fr/extension">Comment installer AniDachi</Link></div>
      </main>
    </>
  );
}
