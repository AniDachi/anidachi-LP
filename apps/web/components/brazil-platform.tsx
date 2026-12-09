import Link from "next/link";
import { HowItWorks } from "./how-it-works";
import { UpcomingPlatforms } from "./upcoming-platforms";
import { FAQSection } from "./faq-section";
import { FAQPageJsonLd } from "./json-ld";
import { platforms, ptFAQ } from "@/lib/locale/pt";

export function BrazilPlatform({
	platform,
}: {
	platform: keyof typeof platforms;
}) {
	const [name, detail] = platforms[platform];
	const questions = [ptFAQ[0], ptFAQ[2], ptFAQ[4], ptFAQ[5], ptFAQ[6]];
	return (
		<main
			id="main-content"
			className="min-h-screen bg-ani-canvas text-ani-text"
		>
			<section className="mx-auto max-w-4xl px-5 py-16 text-center md:py-24">
				<p className="mb-5 text-sm font-semibold text-ani-progress">
					{name} · AniDachi
				</p>
				<h1 className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
					Como assistir com amigos a distância{" "}
					<span className="text-ani-progress">usando {name}</span>
				</h1>
				<p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ani-muted">
					{detail}
				</p>
				<div className="mt-8 flex flex-wrap items-center justify-center gap-5">
					<Link
						className="rounded-full bg-ani-primary px-6 py-3 font-semibold text-ani-on-primary"
						href="/pt-br/extensao"
					>
						Adicionar ao Chrome
					</Link>
					<Link
						className="underline underline-offset-4"
						href="/room-code?lang=pt-BR"
					>
						Entrar com código
					</Link>
				</div>
				<p className="mt-5 text-sm text-ani-muted">
					Cada pessoa precisa da extensão e de acesso ao vídeo.{" "}
					<Link href="/pt-br/planos" className="underline">
						Ver planos
					</Link>
				</p>
			</section>
			<HowItWorks locale="pt-BR" />
			<UpcomingPlatforms locale="pt-BR" compact />
			<FAQPageJsonLd questions={questions} />
			<FAQSection
				title="Perguntas frequentes"
				questions={questions}
				moreLabel="Mais perguntas"
				fewerLabel="Menos perguntas"
			/>
		</main>
	);
}
