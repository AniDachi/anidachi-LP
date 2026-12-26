/**
 * Content types for localized platform hubs, guides and directories (components/localized-landing.tsx).
 * Paragraphs may hold links as [text](href). Placeholders: {ROOMS} = room sizes per plan,
 * {FREE} = the Free plan's allowance, {FREE_ROOM} = people in a Free room.
 */
export type LandingBlock = {
	id: string;
	heading: string;
	/** Short label for the "On this page" list. */
	toc: string;
	paras?: readonly string[];
	bullets?: readonly { title: string; body: string }[];
	/** Numbered steps (SeoGuideSteps). */
	steps?: readonly { name: string; text: string }[];
	/** A boxed note after the steps. */
	note?: string;
	/** H3 subsections. */
	subs?: readonly { id: string; heading: string; paras: readonly string[] }[];
	grid?: readonly { title: string; body: string }[];
	compare?: {
		columns: readonly { id: string; label: string; highlight?: boolean }[];
		rows: readonly { feature: string; values: Record<string, string> }[];
	};
};

export type LandingPage = {
	/** English partner path; the localized path comes from lib/hreflang.ts. */
	en: string;
	name: string;
	title: string;
	description: string;
	h1: string;
	heroLead: string;
	cta: string;
	answer: { strong: string; rest: string };
	howto: { heading: string; toc: string; steps: readonly { name: string; text: string }[] };
	/** Blocks before the mid-page install band. */
	before: readonly LandingBlock[];
	/** Blocks after the price and phone sections (Discord). */
	after: readonly LandingBlock[];
	ctaBand: { heading: string; body: string };
	faq: readonly { question: string; answer: string }[];
	sources: readonly { href: string; label: string }[];
	checked: string;
	/** Anchor text other hubs use to link here: this page's primary search. */
	anchor: string;
	/** Pages that aren't platform hubs (guides, directory). */
	breadcrumbParent?: { name: string; url: string };
	breadcrumbName?: string;
	/** Defaults to true: the shared price and phone sections. */
	price?: boolean;
	phone?: boolean;
	worksOn?: readonly string[];
	worksOnLabel?: string;
	/** "More guides" heading, intro and links; defaults to the language's published pages. */
	more?: { heading: string; intro: string; links: readonly { href: string; label: string }[] };
	/** Defaults to the platform and Teleparty. */
	notAffiliated?: string;
	published?: string;
	itemList?: readonly { name: string; url: string }[];
};

/** Fixed sentences and links one language shares across its landing pages. */
export type LandingLocale = {
	locale: Exclude<import("./site").SiteLanguage, "en">;
	home: string;
	faqLabel: string;
	/** Published date of pages without their own. */
	date: string;
	/** Last real change to the pages' content; defaults to `date`. */
	modified?: string;
	rooms: string;
	free: string;
	price: LandingBlock;
	phone: LandingBlock;
	/** Questions added after each page's own. */
	faq: readonly { question: string; answer: string }[];
	more: { heading: string; intro: string };
	/** Pages to suggest when a page has no list of its own; the current page is left out. */
	links: readonly { href: string; label: string }[];
	worksOnLabel?: string;
	huluLabel: string;
	sources: (checked: string) => string;
	disclaimer: (names: string) => string;
	affiliates: (name: string) => string;
};
