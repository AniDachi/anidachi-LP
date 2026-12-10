import type { Metadata } from "next";
import { languageAlternates } from "@/lib/hreflang";
import Image from "next/image";
import Link from "next/link";
import {
	SeoGuideAnswer,
	SeoGuideBulletList,
	SeoGuideRelated,
	SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { EXTENSION_BROWSER_LABEL } from "@/lib/extension-store";
import { PLATFORM_GLYPHS, PLATFORM_LOGOS } from "@/lib/platforms";
import { PLANNED_PLATFORMS, SUPPORTED_PLATFORM_LIST, SUPPORTED_PLATFORMS, platformGuidePath } from "@/lib/product-facts";
import {
	PRICING_FREE20_SUMMARY,
	PRICING_FREE_TIER_TABLE,
	PRICING_FRIENDS_NEED_SUBSCRIPTION_ANSWER,
	PRICING_IS_ANIDACHI_FREE_ANSWER,
} from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";
import { WATCH_PARTY_PLATFORM_ROWS } from "@/lib/watch-party-competitors";

/**
 * Platform directory (ANI-40, launch copy ANI-75). Platforms come from lib/product-facts.ts. The homepage owns
 * "watch party app" since ANI-36, so this page targets "watch party extension" and the "which services"
 * questions, and links each hub. The URL stays /watch-party-app; the title must not start with "Watch Party App".
 */
const PAGE_PATH = "/watch-party-app";
const PAGE_TITLE = "Watch Party Extension: Supported Streaming Services";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;

const PAGE_DESCRIPTION =
	"The AniDachi watch party extension works on Netflix, Prime Video, Disney+, HBO Max, Hulu, YouTube and Crunchyroll. See where to open each title.";
const plannedList = `${PLANNED_PLATFORMS.join(", ")} and more`;

export const metadata: Metadata = {
	title: { absolute: PAGE_TITLE },
	description: PAGE_DESCRIPTION,
	alternates: languageAlternates({ en: PAGE_PATH }, "en"),
	openGraph: {
		title: PAGE_TITLE,
		description: PAGE_DESCRIPTION,
		url: PAGE_PATH,
		images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
	},
	twitter: {
		card: "summary_large_image",
		title: PAGE_TITLE,
		description: PAGE_DESCRIPTION,
		images: ["/opengraph-image.png"],
	},
};

const faq = [
	{
		question: "Which streaming services does AniDachi work with?",
		answer: `AniDachi supports ${SUPPORTED_PLATFORM_LIST} in ${EXTENSION_BROWSER_LABEL}. Support for ${plannedList} is planned.`,
	},
	{
		question: "Is there a watch party extension for all streaming services?",
		answer: `Not for every service, but AniDachi covers most of them in one extension: ${SUPPORTED_PLATFORM_LIST}. Each card on this page links to that service's setup.`,
	},
	{
		question: "Does the Netflix watch party extension work on other services?",
		answer:
			"AniDachi does. The same extension and the same room work on Netflix, Prime Video, Disney+, HBO Max, Hulu, YouTube and Crunchyroll, so you don't need a different extension for each service.",
	},
	{
		question: "Does AniDachi work on plans with ads?",
		answer:
			"Yes. Rooms stay in sync through ad breaks on Prime Video, Disney+, HBO Max and Hulu in Disney+, so friends with and without ads can watch together.",
	},
	{
		question: "Can I ask for a streaming service AniDachi doesn't support yet?",
		answer: `Yes. ${plannedList} are planned. Tell us which service you want on the feature request form at anidachi.app/feature-requests.`,
	},
	{
		question: "Does AniDachi work on a phone or a TV?",
		answer: `No. Watch parties run in ${EXTENSION_BROWSER_LABEL}. On a phone, copy the install link and open it on your computer.`,
	},
	{
		question: "Does everyone need their own subscription?",
		answer: PRICING_FRIENDS_NEED_SUBSCRIPTION_ANSWER,
	},
	{
		question: "Is AniDachi free?",
		answer: PRICING_IS_ANIDACHI_FREE_ANSWER,
	},
];

const tocHeadings: TocHeading[] = [
	{ id: "answer", label: "Short answer", level: 2 },
	{ id: "supported", label: "Supported today", level: 2 },
	{ id: "coming-soon", label: "Coming soon", level: 2 },
	{ id: "every-platform", label: "The same on every platform", level: 2 },
	{ id: "compared", label: "Watch party extensions compared", level: 2 },
	{ id: "occasions", label: "Pick by occasion", level: 2 },
	{ id: "faq", label: "FAQ", level: 2 },
];

export default function WatchPartyAppPage() {
	return (
		<SeoPageLayout
			breadcrumbs={[
				{ name: "Home", url: "/" },
				{ name: "Supported streaming services", url: PAGE_PATH },
			]}
			title={PAGE_TITLE}
			description={PAGE_DESCRIPTION}
			url={PAGE_PATH}
			datePublished="2026-05-08"
			dateModified="2026-12-03"
			faq={faq}
			headings={tocHeadings}
			articleImage={articleImage}
			aboveFoldCta
			aboveFoldStyle="hero"
			conversionTemplate="pillar"
			itemList={SUPPORTED_PLATFORMS.map((p, i) => ({
				name: p.displayName ?? p.name,
				url: platformGuidePath(p),
				position: i + 1,
			}))}
		>
			<SeoGuideTitle>Watch party extension: supported streaming services</SeoGuideTitle>
			<h2 id="answer" className="scroll-mt-24">
				Short answer
			</h2>
			<SeoGuideAnswer>
				<p>
					The AniDachi watch party extension works on {SUPPORTED_PLATFORM_LIST}{" "}
					in {EXTENSION_BROWSER_LABEL}. Everyone watches on their own player with
					their own access, and AniDachi keeps play, pause and seeking in sync.{" "}
					New to it? Start with the{" "}
					<Link href="/">watch party app</Link>.
				</p>
			</SeoGuideAnswer>

			<h2 id="supported" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
				Supported today
			</h2>
			<ul className="not-prose mb-8 grid gap-3 sm:grid-cols-3">
				{SUPPORTED_PLATFORMS.map((platform) => {
					const glyph = PLATFORM_GLYPHS[platform.name];
					const logo = PLATFORM_LOGOS[platform.name];
					return (
						<li key={platform.id} id={platform.id} className="flex scroll-mt-24 flex-col gap-3 rounded-[20px] border border-ani-line bg-ani-panel p-5">
							<span className="flex items-center gap-3">
								{glyph ? (
									<svg viewBox={glyph.viewBox} className="h-6 w-6 shrink-0" aria-hidden="true" fill={glyph.color}>
										{glyph.paths.map((d) => <path key={d} d={d} />)}
										{glyph.playTriangle ? <path d={glyph.playTriangle} fill="#fff" /> : null}
									</svg>
								) : logo ? (
									<Image src={`/platforms/${logo.file}`} alt="" width={logo.width} height={logo.height}
										className="h-6 w-auto shrink-0 object-contain brightness-0 invert" />
								) : null}
								<span className="text-base font-semibold text-ani-text">{platform.displayName ?? platform.name}</span>
							</span>
							<span className="text-sm leading-relaxed text-ani-muted">{platform.scope}</span>
							{platform.hubPath && (
								<Link href={platform.hubPath} className="mt-auto text-sm font-medium text-ani-text hover:underline">
									{platform.hubLabel} <span aria-hidden="true">→</span>
								</Link>
							)}
						</li>
					);
				})}
			</ul>

			<h2 id="coming-soon" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
				Coming soon: Paramount+, Peacock and more
			</h2>
			<p className="mb-8 leading-relaxed text-ani-muted">
				We plan to add {plannedList}. Missing the service your group watches on?{" "}
				<Link href="/feature-requests">Request a streaming service</Link> and tell
				us which one. We read every request, and they shape what we add next.
			</p>

			<h2 id="every-platform" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
				The same on every platform
			</h2>
			<SeoGuideBulletList
				items={[
					{
						title: "Your own player",
						body: "Each person watches on their own tab and account. Nothing is screen shared, so the picture stays sharp and there is no screen-share black screen.",
					},
					{
						title: "In sync",
						body: "Play, pause and seeking stay together for everyone in the room.",
					},
					{
						title: "Chat and calls",
						body: "Chat and reactions on the player, plus voice and video calls.",
					},
					{
						title: "Free to start",
						body: `${PRICING_FREE20_SUMMARY} Friends join free.`,
					},
					{
						title: "Desktop only",
						body: `AniDachi is a watch party Chrome extension, so it runs in ${EXTENSION_BROWSER_LABEL}. It does not work in phone or TV apps.`,
					},
				]}
			/>

			<h2 id="compared" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
				Watch party extensions compared
			</h2>
			<p className="mb-4 leading-relaxed text-ani-muted">
				The best-known watch party Chrome extensions, by the services each one
				names on its own pages. With all of them, every viewer still needs their
				own access to the service. &quot;Not named&quot; means the tool&apos;s own
				pages don&apos;t list it.
			</p>
			<ResponsiveCompareTable
				columns={[
					{ id: "anidachi", label: "AniDachi", highlight: true },
					{ id: "teleparty", label: "Teleparty" },
					{ id: "w2g", label: "Watch2Gether" },
				]}
				rows={[
					{
						feature: "How it runs",
						values: {
							anidachi: "Chrome extension, each person's own player",
							teleparty: "Browser extension; mobile apps",
							w2g: "Website; extension for some services",
						},
					},
					...WATCH_PARTY_PLATFORM_ROWS,
					{
						feature: "Voice and video chat",
						values: { anidachi: "Included, on the player", teleparty: "Premium only", w2g: "Text chat, webcams" },
					},
					{
						feature: "Price",
						values: {
							anidachi: PRICING_FREE_TIER_TABLE,
							teleparty: "Free tier; Premium $6.59/month or $47.88/year",
							w2g: "Free, no account needed",
						},
					},
				]}
			/>
			<p className="mb-8 mt-4 leading-relaxed text-ani-muted">
				Want no extension at all, or friends on phones? Kosmi and Rave are
				compared in{" "}
				<Link href="/guides/best-teleparty-alternatives-for-anime">best Teleparty alternatives</Link>,
				with the sources for every row.
			</p>

			<h2 id="occasions" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
				Pick by occasion
			</h2>
			<SeoGuideBulletList
				items={[
					{
						title: "On Discord",
						body: (
							<>
								Screen sharing a streaming service often shows a black screen. See{" "}
								<Link href="/discord-watch-party">Discord watch party</Link>.
							</>
						),
					},
					{
						title: "Long distance",
						body: (
							<>
								Friends or a partner in another city:{" "}
								<Link href="/watch-movies-together-long-distance">
									watch movies together long distance
								</Link>
								.
							</>
						),
					},
					{
						title: "Movie night",
						body: (
							<>
								One film the group can finish in one sitting:{" "}
								<Link href="/virtual-movie-night">virtual movie night</Link>.
							</>
						),
					},
					{
						title: "Anime",
						body: (
							<>
								Crunchyroll, Netflix or Prime Video anime with friends:{" "}
								<Link href="/watch-anime-together">watch anime together</Link>.
							</>
						),
					},
					{
						title: "Free plan",
						body: (
							<>
								What Free includes and when Plus or Pro helps:{" "}
								<Link href="/pricing">pricing</Link>.
							</>
						),
					},
				]}
			/>

			<SeoGuideRelated
				links={[
					...SUPPORTED_PLATFORMS.flatMap(p => p.hubPath ? [{ href: p.hubPath, label: p.hubLabel ?? p.name }] : []),
					{ href: "/guides/chrome-watch-party", label: "Chrome watch party" },
					{ href: "/guides/best-teleparty-alternatives-for-anime", label: "Best Teleparty alternatives" },
					{ href: "/compare/anidachi-vs-kosmi", label: "Kosmi alternatives" },
					{ href: "/compare", label: "Best watch party apps" },
					{ href: "/guides/watch-movies-together-online", label: "How to watch movies with friends online" },
				]}
			/>
		</SeoPageLayout>
	);
}
