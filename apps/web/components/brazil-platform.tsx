import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HubCtaBand } from "@/components/hub-cta-band";
import { HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import {
	SeoGuideBulletList,
	SeoGuideNote,
	SeoGuideRelated,
	SeoGuideSteps,
} from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { ptFAQ } from "@/lib/locale/pt";
import { ptHubOrder, ptHubs, type PtBlock, type PtHub, type PtHubKey } from "@/lib/locale/pt-hubs";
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
			{block.steps ? <SeoGuideSteps steps={[...block.steps]} /> : null}
			{block.note ? (
				<SeoGuideNote>
					<Rich text={block.note} />
				</SeoGuideNote>
			) : null}
			{block.bullets ? (
				<SeoGuideBulletList
					items={block.bullets.map((b) => ({ title: b.title, body: <Rich text={b.body} /> }))}
				/>
			) : null}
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
			{block.subs?.map((sub) => (
				<div key={sub.id}>
					<h3 id={sub.id} className="scroll-mt-24">
						{sub.heading}
					</h3>
					{sub.paras.map((p) => (
						<p key={p.slice(0, 40)} className={pClass}>
							<Rich text={p} />
						</p>
					))}
				</div>
			))}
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

const otherHubLinks = (except?: PtHubKey) =>
	ptHubOrder
		.filter((key) => key !== except)
		.map((key) => ({ href: brazilPaths[ptHubs[key].en], label: ptHubs[key].anchor }));

/**
 * A Brazilian page on the English hub layout and blocks (ANI-43): hero, short answer, demo,
 * reviews, steps, content blocks, CTA band, price, phone, more blocks, more guides, sources and
 * FAQ. Copy lives in lib/locale/pt-hubs.ts (platform hubs) and lib/locale/pt-pages.ts.
 */
export function BrazilLanding({ page, platform }: { page: PtHub; platform?: PtHubKey }) {
	const path = brazilPaths[page.en];
	const price = page.price ?? true;
	const phone = page.phone ?? true;
	const blocks = [...page.before, ...(price ? [priceBlock] : []), ...(phone ? [phoneBlock] : []), ...page.after];
	const headings: TocHeading[] = [
		{ id: "how-to-watch", label: page.howto.toc, level: 2 },
		...blocks.map((b) => ({ id: b.id, label: b.toc, level: 2 as const })),
		{ id: "faq", label: "Perguntas frequentes", level: 2 },
	];
	const faq = [...page.faq, ptFAQ[2], ptFAQ[5], ptFAQ[6]];
	const more = page.more ?? {
		heading: "Watch party em outras plataformas",
		intro:
			"O AniDachi funciona com Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll, além dos títulos do Hulu no Disney+. Para começar pelo básico, veja como [assistir filmes juntos a distância](/pt-br).",
		links: otherHubLinks(platform),
	};
	const worksOn = page.worksOn ?? [
		page.name,
		...SUPPORTED_PLATFORMS.filter((p) => p.name !== page.name).map((p) =>
			(p.displayName ?? p.name).replace("Hulu via Disney+", "Hulu no Disney+"),
		),
	];
	const itemList =
		page.itemList ??
		ptHubOrder
			.filter((key) => key !== platform)
			.slice(0, 3)
			.map((key) => ({ name: ptHubs[key].anchor, url: brazilPaths[ptHubs[key].en] }));
	return (
		<HubLandingLayout
			locale="pt-BR"
			breadcrumbs={[
				{ name: "Início", url: "/pt-br" },
				...(page.breadcrumbParent ? [page.breadcrumbParent] : []),
				{ name: page.breadcrumbName ?? page.h1, url: path },
			]}
			title={page.title}
			description={page.description}
			url={path}
			datePublished={page.published ?? DATE}
			dateModified={DATE}
			faq={faq}
			headings={headings}
			articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
			itemList={itemList.map((item, i) => ({ ...item, position: i + 1 }))}
			h1={page.h1}
			heroLead={page.heroLead}
			heroCtaLabel={page.cta}
			heroWorksOn={[...worksOn]}
			heroWorksOnLabel={page.worksOnLabel ?? "Funciona hoje em"}
			answer={
				<>
					<strong>{page.answer.strong}</strong> {page.answer.rest}
				</>
			}
			steps={{ id: "how-to-watch", heading: page.howto.heading, items: [...page.howto.steps] }}
		>
			<HowToJsonLd name={page.howto.heading} description={page.description} steps={[...page.howto.steps]} />
			{page.before.map((block) => (
				<Block key={block.id} block={block} />
			))}

			<HubCtaBand
				pagePath={path}
				heading={page.ctaBand.heading}
				body={page.ctaBand.body}
				ctaLabel={page.cta}
				href="/pt-br/extensao"
			/>

			{price ? <Block block={priceBlock} /> : null}
			{phone ? <Block block={phoneBlock} /> : null}
			{page.after.map((block) => (
				<Block key={block.id} block={block} />
			))}

			<h2 id="more" className="scroll-mt-24">
				{more.heading}
			</h2>
			<p className={pClass}>
				<Rich text={more.intro} />
			</p>
			<SeoGuideRelated links={[...more.links]} />
			<p className="mt-6 text-sm leading-relaxed text-ani-muted">
				Fontes, conferidas em {page.checked}:{" "}
				{page.sources.map((source, index) => (
					<span key={source.href}>
						{index > 0 ? ", " : null}
						<a href={source.href} target="_blank" rel="noopener noreferrer">
							{source.label}
						</a>
					</span>
				))}
				. O AniDachi não é afiliado {page.notAffiliated ?? `ao ${page.name} nem ao Teleparty`}.
			</p>
		</HubLandingLayout>
	);
}

/** A Brazilian platform hub. */
export function BrazilPlatform({ platform }: { platform: PtHubKey }) {
	return <BrazilLanding page={ptHubs[platform]} platform={platform} />;
}
