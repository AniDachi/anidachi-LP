import { StoreReviews } from "@/components/store-reviews";
import { PricingSelection } from "@/components/pricing-selection";
import { FAQSection } from "@/components/faq-section";
import { FAQPageJsonLd } from "@/components/json-ld";
import { ptFAQ } from "@/lib/locale/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

export const revalidate = 300;
export const metadata = brazilMetadata(
	"/pricing",
	"Planos e preços do AniDachi | Free, Plus e Pro",
	"Compare os planos para assistir com amigos. Crie salas grátis por 30 minutos por dia ou assine Plus ou Pro para assistir sem limite diário.",
);
export default function Plans() {
	const questions = [ptFAQ[0], ptFAQ[4], ptFAQ[9], ptFAQ[10]];
	return (
		<main
			id="main-content"
			className="min-h-screen bg-ani-canvas text-ani-text"
		>
			<h1 className="sr-only">Planos e preços do AniDachi</h1>
			<PricingSelection showPlanMatrix />
			<StoreReviews locale="pt-BR" />
			<FAQPageJsonLd questions={questions} />
			<FAQSection
				title="Perguntas sobre os planos"
				questions={questions}
				moreLabel="Mais perguntas"
				fewerLabel="Menos perguntas"
			/>
		</main>
	);
}
