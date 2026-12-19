import Link from "next/link";
import { HubLandingLayout } from "./hub-landing-layout";
import { HowToJsonLd } from "./json-ld";
import { localizedPath } from "@/lib/hreflang";
import { UI_STRINGS, type PageLocale } from "@/lib/locale/ui-strings";
import { homePlatforms, platformLabel } from "@/lib/home-platforms";
import { getSeoSiteOrigin } from "@/lib/site-url";

export type PlatformCopy = {
	name: string;
	title: string;
	description: string;
	intro: string;
	instructions: string;
	steps: { name: string; text: string }[];
	sections: { title: string; text: string }[];
	faq: { question: string; answer: string }[];
};

export function LocalizedPlatform({ page, path, locale, related, home, install, plans, date }: {
	page: PlatformCopy;
	path: string;
	locale: PageLocale;
	related: { href: string; label: string }[];
	home: string;
	install: string;
	plans: string;
	date: string;
}) {
	const t = UI_STRINGS[locale];
	const headings = [
		{ id: "steps", label: page.instructions, level: 2 as const },
		...page.sections.map((section, i) => ({ id: "tip-" + i, label: section.title, level: 2 as const })),
		{ id: "faq", label: t.faqTitle, level: 2 as const },
	];
	return (
		<>
			<HowToJsonLd name={page.instructions} description={page.description} steps={page.steps} />
			<HubLandingLayout
				locale={locale}
				breadcrumbs={[{ name: home, url: localizedPath("/", locale) }, { name: page.name, url: path }]}
				title={page.title}
				description={page.description}
				url={path}
				datePublished={date}
				dateModified={date}
				faq={page.faq}
				headings={headings}
				articleImage={getSeoSiteOrigin() + "/opengraph-image.png"}
				h1={page.title}
				heroLead={page.description}
				heroCtaLabel={install}
				heroWorksOn={[page.name, ...homePlatforms.filter(name => name !== page.name).map(name => platformLabel(name, "de"))]}
				answer={page.intro}
				steps={{ id: "steps", heading: page.instructions, items: page.steps }}
			>
				{page.sections.map((section, i) => (
					<section key={section.title}>
						<h2 id={"tip-" + i} className="scroll-mt-24">{section.title}</h2>
						<p>{section.text}</p>
					</section>
				))}
				<p><Link href={localizedPath("/extension", locale)}>{install}</Link>{" · "}
					<Link href={localizedPath("/pricing", locale)}>{plans}</Link></p>
				<ul>{related.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
			</HubLandingLayout>
		</>
	);
}
