import { StoreReviews } from "@/components/store-reviews";
import { PricingSelection } from "@/components/pricing-selection";
import { FAQSection } from "@/components/faq-section";
import Link from "next/link";
import { BreadcrumbJsonLd, FAQPageJsonLd } from "@/components/json-ld";
import { ptPricingFAQ } from "@/lib/locale/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

export const revalidate = 300;
export const metadata = brazilMetadata(
	"/pricing",
	"Planos e preços do AniDachi | Free, Plus e Pro",
	"Compare os planos para assistir com amigos. Crie salas grátis por 30 minutos por dia ou assine Plus ou Pro para assistir sem limite diário.",
);
export default function Plans() {
	return (
		<main
			id="main-content"
			className="min-h-screen bg-ani-canvas text-ani-text"
		>
			<BreadcrumbJsonLd items={[{ name: "Início", url: "/pt-br" }, { name: "Planos", url: "/pt-br/planos" }]} />
			<nav aria-label={UI_STRINGS["pt-BR"].breadcrumb} className="container mx-auto border-b border-ani-line px-4 py-3.5 text-sm text-ani-muted">
				<Link href="/pt-br">Início</Link> / Planos
			</nav>
			<h1 className="sr-only">Planos e preços do AniDachi</h1>
			<PricingSelection showPlanMatrix />
			<StoreReviews locale="pt-BR" />
			<FAQPageJsonLd questions={ptPricingFAQ} />
			<FAQSection
				title="Perguntas sobre os planos"
				questions={ptPricingFAQ}
				moreLabel="Mais perguntas"
				fewerLabel="Menos perguntas"
			/>
			<div className="pb-16 text-center">
				<Link className="underline" href="/pt-br/extensao">
					Como instalar o AniDachi
				</Link>
			</div>
		</main>
	);
}
