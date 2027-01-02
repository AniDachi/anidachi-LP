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
import { localizedPath } from "@/lib/hreflang";
import type { LandingBlock, LandingLocale, LandingPage } from "@/lib/locale/landing";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { getSeoSiteOrigin } from "@/lib/site-url";

type Fill = (text: string) => string;
const pClass = "mb-4 leading-relaxed text-ani-muted";

/** A paragraph with [text](href) links. */
function Rich({ text, fill }: { text: string; fill: Fill }) {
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

function Block({ block, fill, locale }: { block: LandingBlock; fill: Fill; locale: LandingLocale["locale"] }) {
	return (
		<>
			<h2 id={block.id} className="scroll-mt-24">
				{block.heading}
			</h2>
			{block.paras?.map((p) => (
				<p key={p.slice(0, 40)} className={pClass}>
					<Rich text={p} fill={fill} />
				</p>
			))}
			{block.steps ? <SeoGuideSteps steps={[...block.steps]} /> : null}
			{block.note ? (
				<SeoGuideNote>
					<Rich text={block.note} fill={fill} />
				</SeoGuideNote>
			) : null}
			{block.bullets ? (
				<SeoGuideBulletList
					separator={locale === "ko" ? ": " : undefined}
					items={block.bullets.map((b) => ({ title: b.title, body: <Rich text={b.body} fill={fill} /> }))}
				/>
			) : null}
			{block.compare ? (
				<ResponsiveCompareTable
					locale={locale}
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
							<Rich text={p} fill={fill} />
						</p>
					))}
				</div>
			))}
		</>
	);
}

/**
 * A localized page on the English hub layout and blocks (ANI-43): hero, short answer, demo,
 * reviews, steps, content blocks, CTA band, price, phone, more blocks, more guides, sources and
 * FAQ. Copy lives in lib/locale/<language>-hubs.ts and lib/locale/pt-pages.ts.
 */
export function LocalizedLanding({ page, config }: { page: LandingPage; config: LandingLocale }) {
	const { locale } = config;
	const path = localizedPath(page.en, locale);
	const fill: Fill = (text) =>
		text
			.replaceAll("{ROOMS}", config.rooms)
			.replaceAll("{FREE}", config.free)
			.replaceAll("{FREE_ROOM}", String(getPlanPolicy("free").maxParticipants));
	const block = (b: LandingBlock) => <Block key={b.id} block={b} fill={fill} locale={locale} />;
	const price = page.price ?? true;
	const phone = page.phone ?? true;
	const blocks = [...page.before, ...(price ? [config.price] : []), ...(phone ? [config.phone] : []), ...page.after];
	const headings: TocHeading[] = [
		{ id: "how-to-watch", label: page.howto.toc, level: 2 },
		...blocks.map((b) => ({ id: b.id, label: b.toc, level: 2 as const })),
		{ id: "faq", label: config.faqLabel, level: 2 },
	];
	// A page published after the language's last edit can't be modified before it existed.
	const published = page.published ?? config.date;
	const edited = config.modified ?? config.date;
	const modified = published > edited ? published : edited;
	const faq = [...page.faq, ...config.faq];
	const links = config.links.filter((link) => link.href !== path);
	const more = page.more ?? { ...config.more, links };
	const worksOn = page.worksOn ?? [
		page.name,
		...SUPPORTED_PLATFORMS.filter((p) => p.name !== page.name).map((p) =>
			(p.displayName ?? p.name).replace("Hulu via Disney+", config.huluLabel),
		),
	];
	const itemList = page.itemList ?? links.slice(0, 3).map(({ href, label }) => ({ name: label, url: href }));
	return (
		<HubLandingLayout
			locale={locale}
			breadcrumbs={[
				{ name: config.home, url: localizedPath("/", locale) },
				...(page.breadcrumbParent ? [page.breadcrumbParent] : []),
				{ name: page.breadcrumbName ?? page.h1, url: path },
			]}
			title={page.title}
			description={page.description}
			url={path}
			datePublished={published}
			dateModified={modified}
			faq={faq}
			headings={headings}
			articleImage={`${getSeoSiteOrigin()}/opengraph-image.png`}
			itemList={itemList.map((item, i) => ({ ...item, position: i + 1 }))}
			h1={page.h1}
			heroLead={page.heroLead}
			heroCtaLabel={page.cta}
			heroWorksOn={[...worksOn]}
			heroWorksOnLabel={page.worksOnLabel ?? config.worksOnLabel}
			answer={
				<>
					<strong>{page.answer.strong}</strong> {page.answer.rest}
				</>
			}
			steps={{ id: "how-to-watch", heading: page.howto.heading, items: [...page.howto.steps] }}
		>
			<HowToJsonLd name={page.howto.heading} description={page.description} steps={[...page.howto.steps]} />
			{page.before.map(block)}

			<HubCtaBand
				pagePath={path}
				heading={page.ctaBand.heading}
				body={page.ctaBand.body}
				ctaLabel={page.cta}
				href={localizedPath("/extension", locale)}
			/>

			{price ? block(config.price) : null}
			{phone ? block(config.phone) : null}
			{page.after.map(block)}

			<h2 id="more" className="scroll-mt-24">
				{more.heading}
			</h2>
			<p className={pClass}>
				<Rich text={more.intro} fill={fill} />
			</p>
			<SeoGuideRelated links={[...more.links]} />
			<p className="mt-6 text-sm leading-relaxed text-ani-muted">
				{config.sources(page.checked)}{" "}
				{page.sources.map((source, index) => (
					<span key={source.href}>
						{index > 0 ? ", " : null}
						<a href={source.href} target="_blank" rel="noopener noreferrer">
							{source.label}
						</a>
					</span>
				))}
				. {config.disclaimer(page.notAffiliated ?? config.affiliates(page.name))}
			</p>
		</HubLandingLayout>
	);
}
