import { SUPPORTED_PLATFORM_LIST } from "@/lib/product-facts";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import type { Metadata } from "next";
import Link from "next/link";
import {
	SeoGuideAnswer,
	SeoGuideRelated,
	SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { getSeoSiteOrigin } from "@/lib/site-url";

const PAGE_PATH = "/virtual-movie-night";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;

export const metadata: Metadata = {
	title: "Virtual Movie Night With Friends",
	description:
		"Host a virtual movie night in desktop Chrome and sync the film for everyone. Each person uses their own account.",
	alternates: { canonical: PAGE_PATH },
	openGraph: {
		title: "Virtual Movie Night",
		description:
			"Watch one film together, each person on their own streaming account.",
		url: PAGE_PATH,
		images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "Virtual Movie Night",
		description:
			"Pick a film you can all stream, share the invite link and watch in sync.",
		images: ["/opengraph-image.png"],
	},
};

const faq = [
	{
		question: "How do you do a virtual movie night?",
		answer:
			"Pick a film everyone can stream on the same supported service, have each person open it in desktop Chrome, and join one AniDachi room so play stays aligned.",
	},
	{
		question: "Can this sync Netflix?",
		answer:
			"Yes. Each friend opens the same Netflix film on their own account in desktop Chrome, then joins the room from the invite link.",
	},
	{
		question: "How long should the film be?",
		answer:
			"Choose a length the group can finish in one sitting. A feature around 90 to 130 minutes leaves time to talk at the end.",
	},
	{
		question: "Does everyone need an account?",
		answer:
			"Yes. Each person uses their own access to the film. The room syncs the players. It does not share one login.",
	},
	{
		question: "How do we start a movie at the same time in different time zones?",
		answer:
			"Pick one anchor zone, write the start time in every friend's zone in the invite, and let the host press play. With a sync tool, nobody has to count down; the room starts together.",
	},
	{
		question: "What if a friend cannot find the movie?",
		answer:
			"Netflix catalogs differ by country, and some profiles hide titles. Have everyone search the title a day before. If one person cannot see it, pick another film.",
	},
];

const tocHeadings: TocHeading[] = [
	{ id: "answer", label: "Short answer", level: 2 },
	{ id: "pick", label: "Pick the film", level: 2 },
	{ id: "start", label: "Start the night", level: 2 },
	{ id: "faq", label: "FAQ", level: 2 },
];

export default function VirtualMovieNightPage() {
	return (
		<SeoPageLayout
			breadcrumbs={[
				{ name: "Home", url: "/" },
				{
					name: "Best anime movies with friends",
					url: "/guides/best-anime-movies-to-watch-with-friends",
				},
				{ name: "Virtual movie night", url: PAGE_PATH },
			]}
			title="Virtual movie night"
			description="Watch the same film on your own streaming accounts, with synced playback."
			url={PAGE_PATH}
			datePublished="2026-10-08"
			dateModified="2026-12-15"
			faq={faq}
			headings={tocHeadings}
			articleImage={articleImage}
			aboveFoldCta
		>
			<SeoGuideTitle>Virtual movie night</SeoGuideTitle>
			<h2 id="answer" className="scroll-mt-24">
				Short answer
			</h2>
			<SeoGuideAnswer>
				<p>
					Pick a film everyone can play on the same service. AniDachi syncs {SUPPORTED_PLATFORM_LIST}.
					Each person opens the film in desktop Chrome and joins the room from the invite link.
				</p>
			</SeoGuideAnswer>
			<h2
				id="pick"
				className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text"
			>
				Pick the film
			</h2>
			<p className="mb-8 leading-relaxed text-ani-muted">
				Use a feature the group can finish together. Can&apos;t agree on one? Roll the{" "}
				<Link
					href="/tools/random-movie-generator"
					className="text-brand-orange hover:underline"
				>
					random movie generator
				</Link>{" "}
				and give each friend a veto. A list of anime films that
				fit a first night is{" "}
				<Link
					href="/guides/best-anime-movies-to-watch-with-friends"
					className="text-brand-orange hover:underline"
				>
					best anime movies to watch with friends
				</Link>
				. For other ways to watch a film online, see{" "}
				<Link
					href="/guides/watch-movies-together-online"
					className="text-brand-orange hover:underline"
				>
					how to watch movies with friends online
				</Link>
				, compared by device.
			</p>
			<h2
				id="start"
				className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text"
			>
				Start the night
			</h2>
			<p className="mb-8 leading-relaxed text-ani-muted">
				Install from{" "}
				<Link href="/extension" className="text-brand-orange hover:underline">
					the install page
				</Link>
				. {PRICING_FREE20_SUMMARY} Friends join on Free
				with their own access to the film. Netflix setup is on{" "}
				<Link
					href="/netflix-watch-party"
					className="text-brand-orange hover:underline"
				>
					Netflix watch party
				</Link>
				. Crunchyroll setup is on{" "}
				<Link
					href="/watch-crunchyroll-together"
					className="text-brand-orange hover:underline"
				>
					Crunchyroll watch party
				</Link>
				. YouTube setup is on{" "}
				<Link
					href="/watch-youtube-together"
					className="text-brand-orange hover:underline"
				>
					YouTube watch party
				</Link>
				.
			</p>
			<SeoGuideRelated
				links={[
					{
						href: "/guides/best-anime-movies-to-watch-with-friends",
						label: "Best anime movies with friends",
					},
					{
						href: "/guides/watch-movies-together-online",
						label: "How to watch movies with friends online",
					},
					{
						href: "/watch-crunchyroll-together",
						label: "Crunchyroll watch party",
					},
				]}
			/>
		</SeoPageLayout>
	);
}
