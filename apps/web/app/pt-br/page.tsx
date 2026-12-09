import { HomeClient } from "@/components/home/home-client";
import {
	FAQPageJsonLd,
	HowToJsonLd,
	SoftwareApplicationJsonLd,
} from "@/components/json-ld";
import { howToStepsPt } from "@/components/how-it-works";
import { ptFAQ } from "@/lib/locale/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

export const revalidate = 300;
export const metadata = brazilMetadata(
	"/",
	"Assistir a filmes, séries e animes com amigos online | AniDachi",
	"Assista a Netflix, Prime Video, Disney+, YouTube e muito mais com amigos a distância. Sincronize o vídeo, converse no chat e faça chamadas pelo Chrome.",
);
export default function Home() {
	return (
		<>
			<HomeClient locale="pt-BR" />
			<SoftwareApplicationJsonLd locale="pt-BR" />
			<FAQPageJsonLd questions={ptFAQ} />
			<HowToJsonLd
				name="Como assistir com amigos pelo AniDachi"
				description="Crie uma sala no Chrome e convide seus amigos para assistir em sincronia."
				steps={howToStepsPt}
			/>
		</>
	);
}
