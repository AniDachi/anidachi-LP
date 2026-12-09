import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HubCtaBand } from "@/components/hub-cta-band";
import { HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideBulletList, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { ptFAQ } from "@/lib/locale/pt";
import { ptHubOrder, ptHubs, type PtBlock, type PtHubKey } from "@/lib/locale/pt-hubs";
import { brazilPaths } from "@/lib/locale/site";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { getSeoSiteOrigin } from "@/lib/site-url";

const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;
const DATE = "2026-12-09";
const pClass = "mb-4 leading-relaxed text-ani-muted";

function fill(text: string): string {
	return text
		.replaceAll("{ROOMS}", `Até ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) ou ${PRO_ROOM} (Pro)`)
		.replaceAll("{FREE}", `Free: 30 minutos por dia para até ${FREE_ROOM} pessoas; Plus e Pro sem limite diário`)
		.replaceAll("{FREE_ROOM}", String(FREE_ROOM));
}

/** A paragraph with [text](href) links. */
function Rich({ text }: { text: string }) {
	const parts = fill(text).split(/(\[[^\]]+\]\([^)]+\))/g);
	return (
		<>
			{parts.map((part, i) => {
				const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
				return link ? (
					<Link key={i} href={link[2]}>
						{link[1]}
					</Link>
				) : (
					<span key={i}>{part}</span>
				);
			})}
		</>
	);
}

function Block({ block }: { block: PtBlock }) {
	return (
		<>
			<h2 id={block.id} className="scroll-mt-24">
				{block.heading}
			</h2>
			{block.paras?.map((p) => (
				<p key={p.slice(0, 40)} className={pClass}>
					<Rich text={p} />
				</p>
			))}
			{block.bullets ? <SeoGuideBulletList items={[...block.bullets]} /> : null}
			{block.compare ? (
				<ResponsiveCompareTable
					locale="pt-BR"
					columns={[...block.compare.columns]}
					rows={block.compare.rows.map((row) => ({
						feature: row.feature,
						values: Object.fromEntries(Object.entries(row.values).map(([k, v]) => [k, fill(v)])),
					}))}
				/>
			) : null}
			{block.grid ? <HubFeatureGrid columns={3} items={[...block.grid]} /> : null}
		</>
	);
}

const priceBlock: PtBlock = {
	id: "price",
	heading: "O AniDachi é grátis?",
	toc: "É grátis?",
	paras: [
		`Sim, para começar. No plano Free, você cria salas para até ${FREE_ROOM} pessoas, contando com você, e assiste com o grupo por 30 minutos por dia. Os convidados entram de graça. Com Plus ou Pro, não há limite diário. [Ver os planos](/pt-br/planos).`,
	],
};
const phoneBlock: PtBlock = {
	id: "phone",
	heading: "Funciona no celular ou na TV?",
	toc: "Celular ou TV",
	paras: [
		"Com o AniDachi, não. Ele funciona no Chrome do computador e não tem app de celular nem de TV. Se alguém recebeu o convite no celular, basta abrir o mesmo link no computador.",
	],
};

/**
 * Brazilian platform hub on the same layout and blocks as the English hubs (ANI-43): hero,
 * short answer, demo, reviews, steps, the platform's own feature, comparison, Teleparty,
 * account, CTA band, price, phone, Discord, more guides, sources and FAQ. Copy lives in
 * lib/locale/pt-hubs.ts.
 */
export function BrazilPlatform({ platform }: { platform: PtHubKey }) {
	const hub = ptHubs[platform];
	const path = brazilPaths[hub.en];
	const blocks = [...hub.before, priceBlock, phoneBlock, ...hub.after];
	const headings: TocHeading[] = [
		{ id: "how-to-watch", label: hub.howto.toc, level: 2 },
		...blocks.map((b) => ({ id: b.id, label: b.toc, level: 2 as const })),
		{ id: "faq", label: "Perguntas frequentes", level: 2 },
	];
	const faq = [...hub.faq, ptFAQ[2], ptFAQ[5], ptFAQ[6]];
	const others = ptHubOrder.filter((key) => key !== platform);
	const worksOn = [
		hub.name,
		...SUPPORTED_PLATFORMS.filter((p) => p.name !== hub.name).map((p) =>
			(p.displayName ?? p.name).replace("Hulu via Disney+", "Hulu no Disney+"),
		),
	];
	return (
		<HubLandingLayout
			locale="pt-BR"
			breadcrumbs={[
				{ name: "Início", url: "/pt-br" },
				{ name: hub.h1, url: path },
			]}
			title={hub.title}
			description={hub.description}
			url={path}
			datePublished={DATE}
			dateModified={DATE}
			faq={faq}
			headings={headings}
			articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
			itemList={others.slice(0, 3).map((key, i) => ({
				name: ptHubs[key].anchor,
				url: brazilPaths[ptHubs[key].en],
				position: i + 1,
			}))}
			h1={hub.h1}
			heroLead={hub.heroLead}
			heroCtaLabel={hub.cta}
			heroWorksOn={worksOn}
			heroWorksOnLabel="Funciona hoje em"
			answer={
				<>
					<strong>{hub.answer.strong}</strong> {hub.answer.rest}
				</>
			}
			steps={{ id: "how-to-watch", heading: hub.howto.heading, items: [...hub.howto.steps] }}
		>
			<HowToJsonLd name={hub.howto.heading} description={hub.description} steps={[...hub.howto.steps]} />
			{hub.before.map((block) => (
				<Block key={block.id} block={block} />
			))}

			<HubCtaBand
				pagePath={path}
				heading={hub.ctaBand.heading}
				body={hub.ctaBand.body}
				ctaLabel={hub.cta}
				href="/pt-br/extensao"
			/>

			<Block block={priceBlock} />
			<Block block={phoneBlock} />
			{hub.after.map((block) => (
				<Block key={block.id} block={block} />
			))}

			<h2 id="more" className="scroll-mt-24">
				Watch party em outras plataformas
			</h2>
			<p className={pClass}>
				O AniDachi funciona com Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll, além dos
				títulos do Hulu no Disney+. Para começar pelo básico, veja como{" "}
				<Link href="/pt-br">assistir filmes juntos a distância</Link>.
			</p>
			<SeoGuideRelated
				links={others.map((key) => ({ href: brazilPaths[ptHubs[key].en], label: ptHubs[key].anchor }))}
			/>
			<p className="mt-6 text-sm leading-relaxed text-ani-muted">
				Fontes, conferidas em {hub.checked}:{" "}
				{hub.sources.map((source, index) => (
					<span key={source.href}>
						{index > 0 ? ", " : null}
						<a href={source.href} target="_blank" rel="noopener noreferrer">
							{source.label}
						</a>
					</span>
				))}
				. O AniDachi não é afiliado ao {hub.name} nem ao Teleparty.
			</p>
		</HubLandingLayout>
	);
}
