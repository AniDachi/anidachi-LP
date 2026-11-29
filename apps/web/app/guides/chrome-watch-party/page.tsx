import { SUPPORTED_PLATFORM_LIST } from "@/lib/product-facts";
import type { Metadata } from "next";
import Link from "next/link";
import {
	SeoGuideAnswer,
	SeoGuideRelated,
	SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { getSeoSiteOrigin } from "@/lib/site-url";

const PAGE_PATH = "/guides/chrome-watch-party";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;

export const metadata: Metadata = {
	title: "Chrome Watch Party for Crunchyroll and YouTube",
	description:
		"A Chrome watch party with AniDachi runs in desktop Chrome. Add the extension, open a title on a supported service, and share the room link.",
	alternates: { canonical: PAGE_PATH },
	openGraph: {
		title: "Chrome Watch Party",
		description:
			"Desktop Chrome, the AniDachi extension, each person on their own account.",
		url: PAGE_PATH,
		images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Chrome Watch Party",
		description: "Sync your streaming players in desktop Chrome and share a room link.",
		images: ["/opengraph-image.png"],
	},
};

const faq = [
	{
		question: "How do I start a Chrome watch party?",
		answer:
			"Install AniDachi in desktop Chrome, open a Crunchyroll catalog page or a full YouTube watch page, create a room, and send the link. Friends join in desktop Chrome on their own accounts.",
	},
	{
		question: "Does it work in mobile Chrome?",
		answer:
			"Live watchrooms need desktop Chrome with the extension. The phone site can open your account and saved watch history. It does not host the room.",
	},
	{
		question: "Is this a Chrome Web Store extension?",
		answer:
			"Yes. Install from the official AniDachi listing, linked on the install page. Do not load an unpacked zip for the public install.",
	},
	{
		question: "Which sites can the room sync?",
		answer:
			`AniDachi syncs ${SUPPORTED_PLATFORM_LIST}. On YouTube use a full youtube.com/watch page. Shorts and embeds are not supported.`,
	},
];

const tocHeadings: TocHeading[] = [
	{ id: "answer", label: "Short answer", level: 2 },
	{ id: "browser", label: "Which Chrome", level: 2 },
	{ id: "room", label: "Start the room", level: 2 },
	{ id: "faq", label: "FAQ", level: 2 },
];

export default function ChromeWatchPartyPage() {
	return (
		<SeoPageLayout
			breadcrumbs={[
				{ name: "Home", url: "/" },
				{ name: "Supported streaming services", url: "/watch-party-app" },
				{ name: "Chrome watch party", url: PAGE_PATH },
			]}
			title="Chrome watch party"
			description="A desktop Chrome extension for synced streaming and calls on the player."
			url={PAGE_PATH}
			datePublished="2026-10-08"
			dateModified="2026-10-17"
			faq={faq}
			headings={tocHeadings}
			articleImage={articleImage}
			aboveFoldCta
			aboveFoldStyle="hero"
		>
			<SeoGuideTitle>Chrome watch party</SeoGuideTitle>
			<h2 id="answer" className="scroll-mt-24">
				Short answer
			</h2>
			<SeoGuideAnswer>
				<p>
					A Chrome watch party with AniDachi is a room in desktop Chrome. Add
					the extension, open a title on a supported service, and send
					one link. Each person uses their own account. Mobile Chrome and Safari
					do not host the room.
				</p>
			</SeoGuideAnswer>
			<h2
				id="browser"
				className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text"
			>
				Which Chrome
			</h2>
			<p className="mb-8 leading-relaxed text-ani-muted">
				Desktop Chrome is the browser that loads the extension on the player.
				The YouTube mobile app, Shorts, and embeds are outside the room. Every
				streaming service it works with is listed on{" "}
				<Link
					href="/watch-party-app"
					className="text-brand-orange hover:underline"
				>
					supported streaming services
				</Link>
				. Platform comparisons live on{" "}
				<Link
					href="/watch-crunchyroll-together"
					className="text-brand-orange hover:underline"
				>
					Crunchyroll watch party Chrome extensions
				</Link>{" "}
				and{" "}
				<Link
					href="/watch-youtube-together#extension"
					className="text-brand-orange hover:underline"
				>
					YouTube watch party Chrome extensions
				</Link>
				.
			</p>
			<h2
				id="room"
				className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text"
			>
				Start the room
			</h2>
			<p className="mb-8 leading-relaxed text-ani-muted">
				Install from{" "}
				<Link href="/extension" className="text-brand-orange hover:underline">
					the install page
				</Link>
				, then choose Add to Chrome on the official listing. Free includes 20 host minutes per UTC day for up to 4 people. Plus and Pro include hosting without a daily time limit. Friends join on Free. Prices are
				on{" "}
				<Link href="/pricing" className="text-brand-orange hover:underline">
					pricing
				</Link>
				.
			</p>
			<SeoGuideRelated
				links={[
					{ href: "/watch-party-app", label: "Supported streaming services" },
					{ href: "/extension", label: "Install AniDachi" },
					{ href: "/watch-crunchyroll-together",
						label: "Crunchyroll watch party" },
				]}
			/>
		</SeoPageLayout>
	);
}
