import { Suspense } from "react";
import { ExtensionInstallHub } from "@/components/extension-install-hub";
import { FAQPageJsonLd, HowToJsonLd } from "@/components/json-ld";
import {
	getExtensionArtifact,
	toPublicExtensionArtifact,
} from "@/lib/extension-artifact";
import { installRoomHowToSteps } from "@/lib/install-room-guide";
import { ptFAQ, ptInstallSteps } from "@/lib/locale/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

export const metadata = brazilMetadata(
	"/extension",
	"Instalar a extensão AniDachi no Chrome",
	"Veja como instalar o AniDachi, criar uma sala e convidar seus amigos pelo link ou código para assistir juntos.",
);
export default function Install() {
	const artifact = toPublicExtensionArtifact(getExtensionArtifact());
	return (
		<main
			id="main-content"
			className="min-h-screen bg-ani-canvas text-ani-text"
		>
			<FAQPageJsonLd questions={ptFAQ} />
			<HowToJsonLd
				name="Instalar o AniDachi"
				description="Adicione a extensão ao navegador do computador."
				steps={ptInstallSteps}
			/>
			<HowToJsonLd
				name="Assistir com amigos"
				description="Crie uma sala e compartilhe o convite."
				steps={installRoomHowToSteps("pt-BR")}
			/>
			<div className="container mx-auto max-w-6xl px-4">
				<Suspense fallback={<h1 className="py-16 text-center text-4xl font-semibold">Instale o AniDachi no Chrome</h1>}>
					<ExtensionInstallHub artifact={artifact} locale="pt-BR" />
				</Suspense>
			</div>
		</main>
	);
}
