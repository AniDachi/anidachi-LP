import { localizedPath } from "@/lib/hreflang";
import Link from "next/link";
import { FAQSection } from "@/components/faq-section";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/json-ld";
import { PricingSelection } from "@/components/pricing-selection";
import { StoreReviews } from "@/components/store-reviews";
import { esFree, esPricingFAQ } from "@/lib/locale/es-home";
import { spanishMetadata } from "@/lib/locale/es-metadata";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

export const metadata = spanishMetadata("/pricing", "Precios y planes Free, Plus y Pro", esFree);
export const revalidate = 300;
const t = UI_STRINGS.es;

export default function SpanishPricingPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Inicio", url: localizedPath("/", "es") }, { name: "Precios", url: "/es/precios" }]} />
      <FAQPageJsonLd questions={esPricingFAQ} />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={t.breadcrumb} className="container mx-auto border-b border-ani-line px-4 py-3.5 text-sm text-ani-muted">
          <Link href={localizedPath("/", "es")}>Inicio</Link> / Precios
        </nav>
        <h1 className="sr-only">Precios de AniDachi: Free, Plus y Pro</h1>
        <PricingSelection showPlanMatrix />
        <StoreReviews locale="es" title={t.reviewsTitle} />
        <FAQSection title="Preguntas frecuentes sobre los planes" questions={esPricingFAQ} moreLabel={t.faqMore} fewerLabel={t.faqFewer} />
        <div className="pb-16 text-center"><Link className="underline" href="/es/extension">Cómo instalar AniDachi</Link></div>
      </main>
    </>
  );
}
