import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
	SeoGuideAnswer,
	SeoGuideBulletList,
	SeoGuideRelated,
	SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { EXTENSION_BROWSER_LABEL } from "@/lib/extension-store";
import { PLATFORM_GLYPHS, PLATFORM_LOGOS } from "@/lib/platforms";
import { PLANNED_PLATFORMS, SUPPORTED_PLATFORM_LIST, SUPPORTED_PLATFORMS, platformGuidePath } from "@/lib/product-facts";
import {
	PRICING_FREE20_SUMMARY,
	PRICING_FRIENDS_NEED_SUBSCRIPTION_ANSWER,
	PRICING_IS_ANIDACHI_FREE_ANSWER,
} from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * Platform directory (ANI-40). Platforms come from lib/product-facts.ts. The homepage owns "watch party app" since ANI-36,
 * so this page lists where AniDachi works and links each hub. The URL stays
 * /watch-party-app; the title must not start with "Watch Party App".
 */
const PAGE_PATH = "/watch-party-app";
const PAGE_TITLE = "Streaming Services That Work with AniDachi";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;

const PAGE_DESCRIPTION = `Watch together on ${SUPPORTED_PLATFORM_LIST} in ${EXTENSION_BROWSER_LABEL}. See where to open each title.`;
const plannedList = PLANNED_PLATFORMS.join(", ");

export const metadata: Metadata = {
	title: { absolute: PAGE_TITLE },
	description: PAGE_DESCRIPTION,
	alternates: { canonical: PAGE_PATH },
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
		question: "Does AniDachi work with Prime Video?",
		answer:
			"Yes. Each viewer opens the same movie or episode in the Prime Video web player. AniDachi syncs playback and adds room chat and calls.",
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
	{ id: "coming-soon", label: "Planned support", level: 2 },
	{ id: "every-platform", label: "The same on every platform", level: 2 },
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
			title="Streaming services that work with AniDachi"
			description={PAGE_DESCRIPTION}
			url={PAGE_PATH}
			datePublished="2026-05-08"
			dateModified="2026-11-29"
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
			<SeoGuideTitle>Streaming services that work with AniDachi</SeoGuideTitle>
			<h2 id="answer" className="scroll-mt-24">
				Short answer
			</h2>
			<SeoGuideAnswer>
				<p>
					AniDachi works on {SUPPORTED_PLATFORM_LIST} in{" "}
					{EXTENSION_BROWSER_LABEL}. Everyone watches on their own player with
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
				Planned support
			</h2>
			<p className="mb-8 leading-relaxed text-ani-muted">
				We plan to add {plannedList}.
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
						body: `AniDachi runs in ${EXTENSION_BROWSER_LABEL}. It does not work in phone or TV apps.`,
					},
				]}
			/>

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
								Crunchyroll or YouTube anime with friends:{" "}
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
					{ href: "/guides/watch-movies-together-online", label: "How to watch movies together online" },
				]}
			/>
		</SeoPageLayout>
	);
}
