import { Suspense } from "react";
import { ExtensionInstallHub } from "@/components/extension-install-hub";
import Link from "next/link";
import { BreadcrumbJsonLd, FAQPageJsonLd, HowToJsonLd } from "@/components/json-ld";
import {
	getExtensionArtifact,
	toPublicExtensionArtifact,
} from "@/lib/extension-artifact";
import { installRoomHowToSteps } from "@/lib/install-room-guide";
import { ptFAQ, ptInstallSteps } from "@/lib/locale/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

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
			<BreadcrumbJsonLd items={[{ name: "Início", url: "/pt-br" }, { name: "Extensão para Chrome", url: "/pt-br/extensao" }]} />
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
			<nav aria-label={UI_STRINGS["pt-BR"].breadcrumb} className="border-b border-ani-line">
				<div className="container mx-auto px-4 py-3.5 text-sm text-ani-muted">
					<Link href="/pt-br">Início</Link> / Extensão para Chrome
				</div>
			</nav>
			<div className="container mx-auto max-w-6xl px-4">
				<Suspense fallback={<h1 className="py-16 text-center text-4xl font-semibold">Instale o AniDachi no Chrome</h1>}>
					<ExtensionInstallHub artifact={artifact} locale="pt-BR" />
				</Suspense>
			</div>
		</main>
	);
}
