import { HomeClient } from "@/components/home/home-client";
import {
	FAQPageJsonLd,
	HowToJsonLd,
	SoftwareApplicationJsonLd,
} from "@/components/json-ld";
import { howToStepsPt } from "@/components/how-it-works";
import { ptHomeFAQ } from "@/lib/locale/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

export const revalidate = 300;
export const metadata = brazilMetadata(
	"/",
	"Watch Party: assistir filmes juntos a distância",
	"Assistir filmes juntos a distância com uma watch party no Chrome: Netflix, Prime Video, Disney+, YouTube e muito mais, em sincronia. Amigos entram de graça.",
);
export default function Home() {
	return (
		<>
			<HomeClient locale="pt-BR" />
			<SoftwareApplicationJsonLd locale="pt-BR" />
			<FAQPageJsonLd questions={ptHomeFAQ} />
			<HowToJsonLd
				name="Como assistir com amigos pelo AniDachi"
				description="Crie uma sala no Chrome e convide seus amigos para assistir em sincronia."
				steps={howToStepsPt}
			/>
		</>
	);
}
