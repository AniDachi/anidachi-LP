import { SUPPORTED_PLATFORMS, SUPPORTED_PLATFORM_LIST } from "@/lib/product-facts";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { DISCORD_PLATFORM_GUIDES } from "@/components/discord-platform-guides";
import { HowToJsonLd } from "@/components/json-ld";
import { InstallLink } from "@/components/install-link";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import {
	SeoGuideAnswer,
	SeoGuideBulletList,
	SeoGuideNote,
	SeoGuideRelated,
	SeoGuideSteps,
	SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { WATCH_PARTY_PLATFORM_ROWS } from "@/lib/watch-party-competitors";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * Movies guide, retargeted by ANI-93 (3 Dec 2026) from "how to watch movies together online" to
 * "how to watch movies with friends online" and rebuilt as a comparison by device. The homepage owns
 * "watch movies together online"; this page links it with that anchor. Teleparty facts from its
 * support FAQ (3 Dec 2026); Kosmi, Rave and Watch2Gether facts as in lib/watch-party-competitors.ts
 * (23 Nov 2026); Apple SharePlay facts checked 20 Nov 2026.
 */
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;
const PAGE_PATH = "/guides/watch-movies-together-online";
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const PAGE_TITLE = "How to Watch Movies with Friends Online: Every Way by Device";
const PAGE_DESCRIPTION =
	"How to watch movies with friends online on a computer, phone or Discord, and how to watch movies together online for free: every way compared.";

const SOURCES = [
	{ href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
	{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi Teleparty alternative page" },
	{ href: "https://rave.io/faq", label: "Rave FAQ" },
	{ href: "https://rave.io/", label: "Rave home page (App Store notice)" },
	{ href: "https://w2g.tv/en/", label: "Watch2Gether home page" },
	{
		href: "https://support.apple.com/en-us/HT212823",
		label: "Apple support: SharePlay in FaceTime",
	},
	{
		href: "https://support.apple.com/en-us/109364",
		label: "Apple support: joining FaceTime from Android or Windows",
	},
];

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
		question: "How do I watch movies with friends online?",
		answer:
			"Pick a film everyone can play on their own account, then choose by device. On computers, a sync extension such as AniDachi or Teleparty keeps everyone's player together. On phones, use Teleparty's app, a Kosmi room in the browser, or FaceTime SharePlay on Apple devices. On Discord, one person screen shares. For any device, start together on a call with a countdown.",
	},
	{
		question: "What is the best way to watch movies together online?",
		answer:
			`For one film with friends in different homes, a sync extension on a computer: everyone plays the film on their own account and the players stay together, so the picture stays sharp. AniDachi syncs ${SUPPORTED_PLATFORM_LIST} in desktop Chrome, with voice and video in the room. Teleparty also syncs streaming services with text chat; its support FAQ says voice and video chat need Teleparty Premium.`,
	},
	{
		question: "How do I watch a movie with someone online on my phone?",
		answer:
			"Teleparty's phone apps support Netflix, Disney+, Hulu and HBO Max, according to its FAQ. Kosmi rooms open in a phone browser. On iPhones and iPads, FaceTime with SharePlay works when the streaming app supports it. Rave has an Android app, but its site says Apple removed it from the App Store. AniDachi is desktop Chrome only.",
	},
	{
		question: "Can we watch a movie together on FaceTime?",
		answer:
			"Yes, with SharePlay, if everyone joins the FaceTime call from an Apple device and the streaming app supports SharePlay. Each person needs their own access to the film. Friends on Android or Windows join FaceTime on the web, where SharePlay isn't available.",
	},
	{
		question: "Is there a website to watch movies together?",
		answer:
			"Kosmi and Watch2Gether run in the browser with no install, which suits YouTube and shared links. For streaming services, most tools work as a browser extension plus a link, because each person must play the film on their own account. AniDachi's room link opens on anidachi.app and the movie plays in each person's own streaming tab.",
	},
	{
		question: "Can we watch a movie on Discord?",
		answer:
			"Yes. One person shares their screen in a voice channel or call and everyone else watches the stream. Netflix, Disney+ and other services often show a black screen when shared, and the picture is only as good as the sharer's upload. Our Discord guides cover each service.",
	},
	{
		question: "What if we are in different cities?",
		answer:
			"Every option here works across cities and countries, as long as the film plays in each person's region. The long-distance version, for couples, is in our watch movies together long distance guide.",
	},
];

const tocHeadings: TocHeading[] = [
	{ id: "answer", label: "Short answer", level: 2 },
	{ id: "options", label: "4 ways by device", level: 2 },
	{ id: "computer", label: "On a computer", level: 2 },
	{ id: "services", label: "Find your streaming service", level: 3 },
	{ id: "phone", label: "On phones and tablets", level: 2 },
	{ id: "discord", label: "On Discord", level: 2 },
	{ id: "countdown", label: "On any device", level: 2 },
	{ id: "best-way", label: "Best way for your group", level: 2 },
	{ id: "flow", label: "Movie-night flow", level: 2 },
	{ id: "picks", label: "Picking the film", level: 2 },
	{ id: "sources", label: "Sources", level: 2 },
	{ id: "related", label: "Related", level: 2 },
	{ id: "faq", label: "FAQ", level: 2 },
];

const flowSteps = [
	{
		name: "Agree on the film and start time",
		text: "Post two or three options in the group chat and vote. Set the start in each person's time zone so nobody turns up an hour late.",
	},
	{
		name: "Everyone checks the film plays",
		text: "Each person checks that they can play the movie on the same service the day before. Regions and plans differ.",
	},
	{
		name: "Install AniDachi in desktop Chrome",
		text: "Everyone adds the extension from the official Chrome Web Store listing, starting at /extension.",
	},
	{
		name: "Host creates the room",
		text: "On Free, Plus, or Pro, the host opens the movie, clicks the AniDachi capsule on the player and chooses Create room.",
	},
	{
		name: "Share the link and press play",
		text: "Friends open the invite on free accounts. The host's play, pause and seek apply to the whole room; chat, voice and video run on the player.",
	},
];

const deviceRows = [
	{
		feature: "Sync extension (AniDachi, Teleparty)",
		values: {
			devices: "Computers",
			services: "Streaming services each tool supports",
			talk: "Chat; calls in AniDachi, Premium in Teleparty",
		},
	},
	{
		feature: "Phone apps (Teleparty, Kosmi, FaceTime SharePlay)",
		values: {
			devices: "Phones and tablets",
			services: "Fewer services than on a computer",
			talk: "Depends on the app",
		},
	},
	{
		feature: "Discord screen share",
		values: {
			devices: "Computer to share; any device to watch",
			services: "Whatever one person shares; protected films often show black",
			talk: "Discord voice",
		},
	},
	{
		feature: "Call plus countdown",
		values: {
			devices: "Any",
			services: "Any service everyone has",
			talk: "Your call app; no sync after the start",
		},
	},
];

const hubPlatforms = SUPPORTED_PLATFORMS.filter((platform) => platform.hubPath && platform.hubLabel);

export default function WatchMoviesTogetherOnlinePage() {
	return (
		<>
			<HowToJsonLd
				name="How to watch movies with friends online"
				description="Pick a film everyone can play, install AniDachi in desktop Chrome, and let the host's room keep every player in sync."
				steps={flowSteps}
			/>
			<SeoPageLayout
				breadcrumbs={[
					{ name: "Home", url: "/" },
					{ name: "Guides", url: "/guides" },
					{
						name: "How to watch movies with friends online",
						url: PAGE_PATH,
					},
				]}
				title="How to watch movies with friends online"
				description={PAGE_DESCRIPTION}
				url={PAGE_PATH}
				datePublished="2026-09-26"
				dateModified="2026-12-15"
				faq={faq}
				headings={tocHeadings}
				articleImage={articleImage}
				aboveFoldCta
			>
				<SeoGuideTitle>How to Watch Movies with Friends Online</SeoGuideTitle>

				<h2 id="answer" className="scroll-mt-24">
					Short answer
				</h2>
				<SeoGuideAnswer>
					<strong>
						How to watch movies with friends online depends on your devices.
						On computers, a sync extension keeps everyone&apos;s own player
						together. On phones, use an app such as Teleparty or FaceTime
						SharePlay. On Discord, one person screen shares. On any device, a
						call with a countdown works. AniDachi is the sync extension for
						desktop Chrome on {SUPPORTED_PLATFORM_LIST}, with chat, voice and
						video in the room. Friends join free; {PRICING_FREE20_SUMMARY}
					</strong>
				</SeoGuideAnswer>

				<p className="mb-6 leading-relaxed text-ani-muted">
					This guide is for one film with friends who are not in the same
					room. Jump to your device:{" "}
					<a href="#computer">computer</a>, <a href="#phone">phone or tablet</a>,{" "}
					<a href="#discord">Discord</a> or <a href="#countdown">any device</a>.
					If you already know you want an app, AniDachi lets you{" "}
					<Link href="/">watch movies together online</Link> in sync, and the{" "}
					<Link href="/watch-party-app">supported streaming services</Link> page
					lists where it works.
				</p>

				<h2
					id="options"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					How to watch movies together online: 4 ways by device
				</h2>
				<p className="mb-4 leading-relaxed text-ani-muted">
					Whether you call it a movie night or a film night, the choice comes
					down to which devices everyone has, which streaming service the film
					is on, and whether you want to hear each other.
				</p>
				<ResponsiveCompareTable
					columns={[
						{ id: "devices", label: "Devices" },
						{ id: "services", label: "Where the movie is" },
						{ id: "talk", label: "Talking" },
					]}
					rows={deviceRows}
				/>

				<h2
					id="computer"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					On a computer: a sync extension
				</h2>
				<p className="mb-4 leading-relaxed text-ani-muted">
					A sync extension is the smoothest way when everyone has a laptop or
					desktop. Each person opens the film on their own streaming account,
					and the extension keeps play, pause and seeking together, so the
					picture stays sharp for everyone. Kosmi and Rave also run on
					computers, and Watch2Gether runs in the browser with no account. Here
					is which services each one names:
				</p>
				<ResponsiveCompareTable
					columns={[
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "Teleparty" },
						{ id: "kosmi", label: "Kosmi" },
						{ id: "rave", label: "Rave" },
						{ id: "w2g", label: "Watch2Gether" },
					]}
					rows={WATCH_PARTY_PLATFORM_ROWS}
				/>
				<p className="mb-4 leading-relaxed text-ani-muted">
					AniDachi runs in desktop Chrome or Chromium Edge and includes voice
					and video calls in every room, and friends join free. Teleparty runs in
					Chrome, Edge, Safari and Opera; its free version syncs with text chat,
					and its voice and video chat need Premium. More on that in{" "}
					<Link href="/guides/is-teleparty-free">is Teleparty free</Link>.
				</p>

				<h3
					id="services"
					className="mt-8 mb-3 scroll-mt-24 text-xl font-semibold text-ani-text"
				>
					Find your streaming service
				</h3>
				<SeoGuideRelated
					links={hubPlatforms.map((platform) => ({
						href: platform.hubPath as string,
						label: platform.hubLabel as string,
					}))}
				/>
				<SeoGuideNote>
					Each viewer needs their own access to the film on the same service in
					their country. Netflix&apos;s plan with ads isn&apos;t confirmed with
					AniDachi yet, so test that first. One room is one service: to switch
					from a YouTube trailer to a Netflix film, the host starts a new room on
					the Netflix tab.
				</SeoGuideNote>

				<h2
					id="phone"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					On phones and tablets: apps
				</h2>
				<p className="mb-4 leading-relaxed text-ani-muted">
					Phones support fewer services than computers, and AniDachi doesn&apos;t
					run on them. The options that do:
				</p>
				<SeoGuideBulletList
					items={[
						{
							title: "Teleparty's phone app",
							body: "Teleparty's FAQ says its iPhone and Android apps support Netflix, Disney+, Hulu and HBO Max, with fewer services than its browser extension.",
						},
						{
							title: "Kosmi in the phone browser",
							body: "Kosmi rooms open in a phone browser with no install, and its video chat is free.",
						},
						{
							title: "FaceTime with SharePlay",
							body: "On iPhones and iPads, start a FaceTime call and play the film in a streaming app that supports SharePlay. Everyone needs an Apple device: friends who join FaceTime on the web can't use SharePlay.",
						},
						{
							title: "Rave on Android",
							body: "Rave has an Android app. Its site says Apple removed Rave from the App Store (checked 23 Nov 2026), so iPhone users can't download it there.",
						},
					]}
				/>

				<h2
					id="discord"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					On Discord: screen share
				</h2>
				<p className="mb-4 leading-relaxed text-ani-muted">
					If your group already talks on Discord, one person can stream the film
					to a voice channel and everyone watches on any device. It costs
					nothing extra, but the picture is only as good as the sharer&apos;s
					upload, and streaming services often show a black screen when shared.
					These guides cover the fix for each service:
				</p>
				<SeoGuideRelated
					links={DISCORD_PLATFORM_GUIDES.map((guide) => ({ href: guide.href, label: guide.label }))}
				/>

				<h2
					id="countdown"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					On any device: a call and a countdown
				</h2>
				<p className="mb-8 leading-relaxed text-ani-muted">
					Everyone opens the film on their own account, joins a voice call, and
					presses play on a count of three. It works with any service and any
					device, but nothing keeps you in sync after the start, so someone
					pausing for snacks puts the group out of step.
				</p>

				<h2
					id="best-way"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					Best way for your group
				</h2>
				<p className="mb-8 leading-relaxed text-ani-muted">
					Use AniDachi when everyone has desktop Chrome and you want faces and
					voices on the player. Teleparty also offers text chat on its free
					services, and its app covers phones. Use FaceTime with SharePlay when
					everyone has an Apple device and the streaming app supports it. Use
					Discord when the group lives there already, and a countdown when
					nothing else fits.{" "}
					<InstallLink href="/extension" className="text-brand-orange hover:underline">
						Add AniDachi to Chrome
					</InstallLink>{" "}
					if it fits your group.
				</p>

				<h2
					id="flow"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					Movie-night flow
				</h2>
				<SeoGuideSteps steps={flowSteps} />
				<p className="mb-8 leading-relaxed text-ani-muted">
					Plus rooms hold up to {PLUS_ROOM} people and Pro rooms up to{" "}
					{PRO_ROOM}, host included. Hold V to talk with push-to-talk so the
					film&apos;s audio is not drowned out, and agree before the start
					whether you want a mid-film break. Only the host can pause the room, so
					tell them in chat. A full evening plan, with themes and snacks, is on{" "}
					<Link href="/virtual-movie-night" className="text-brand-orange hover:underline">
						virtual movie night
					</Link>
					. Anime films on Crunchyroll work like episodes; for titles that suit a
					group, see{" "}
					<Link href="/guides/best-anime-movies-to-watch-with-friends">
						best anime movies to watch with friends
					</Link>
					.
				</p>

				<h2
					id="picks"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					Picking the film
				</h2>
				<p className="mb-4 leading-relaxed text-ani-muted">
					The film matters more than the app. If nobody can choose, send the group a pick from
					the{" "}
					<Link
						href="/tools/random-movie-generator"
						className="text-brand-orange hover:underline"
					>
						random movie picker
					</Link>
					. A few rules that save a night:
				</p>
				<SeoGuideBulletList
					items={[
						{
							title: "Check runtime against time zones",
							body: "A 2-hour film that starts at 9 pm for one friend can start at 3 am for another. Shorter films suit wide time gaps.",
						},
						{
							title: "Subtitles or dub",
							body: "Decide before the vote. Mixed groups often pick subtitles so everyone hears the same audio.",
						},
						{
							title: "Rewatch or first watch",
							body: "First watches keep chat quiet; rewatches are better for jokes and reactions.",
						},
						{
							title: "Same catalog for all",
							body: "Streaming catalogs change by country. Pick from what everyone can open.",
						},
					]}
				/>
				<p className="mb-8 leading-relaxed text-ani-muted">
					Two people in different cities? Use{" "}
					<Link
						href="/watch-movies-together-long-distance"
						className="text-brand-orange hover:underline"
					>
						watch movies together long distance
					</Link>
					, which covers calls and time zones for couples.
				</p>

				<h2
					id="sources"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					Sources
				</h2>
				<p className="mb-8 leading-relaxed text-ani-muted">
					Teleparty details checked 3 Dec 2026; Kosmi, Rave and Watch2Gether
					checked 23 Nov 2026; Apple SharePlay details checked 20 Nov 2026:{" "}
					{SOURCES.map((source, index) => (
						<span key={source.href}>
							{index > 0 ? ", " : null}
							<a
								href={source.href}
								target="_blank"
								rel="noopener noreferrer"
								className="text-brand-orange hover:underline"
							>
								{source.label}
							</a>
						</span>
					))}
					. AniDachi is not affiliated with Teleparty, Kosmi, Rave,
					Watch2Gether, Discord, Apple or any streaming service.
				</p>

				<h2
					id="related"
					className="mt-10 mb-4 scroll-mt-24 text-2xl font-bold text-ani-text"
				>
					Related
				</h2>
				<SeoGuideRelated
					links={[
						{ href: "/virtual-movie-night", label: "Virtual movie night" },
						{ href: "/guides/best-teleparty-alternatives-for-anime", label: "Best Teleparty alternatives" },
						{
							href: "/guides/best-anime-movies-to-watch-with-friends",
							label: "Best anime movies to watch with friends",
						},
						{ href: "/watch-party-app", label: "Supported streaming services" },
						{
							href: "/watch-movies-together-long-distance",
							label: "Watch movies long distance",
						},
					]}
				/>
			</SeoPageLayout>
		</>
	);
}
