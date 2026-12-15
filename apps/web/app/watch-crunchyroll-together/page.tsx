import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HowToJsonLd } from "@/components/json-ld";
import { HubCtaBand } from "@/components/hub-cta-band";
import { HUB_INSTALL_STEP, HubFeatureGrid, HubLandingLayout } from "@/components/hub-landing-layout";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { SeoGuideOptions, SeoGuideRelated } from "@/components/seo-guide-blocks";
import type { TocHeading } from "@/components/table-of-contents";
import { languageAlternates } from "@/lib/hreflang";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * Crunchyroll hub (ANI-38), rebuilt to the ANI-43 hub template and v2 blocks on 8 Dec 2026, with
 * the HBO Max hub as the model: Crunchyroll's own way to watch together is also SharePlay on Apple
 * devices. Targets and questions: lib/seo-onpage/targets.ts.
 */
const PAGE_PATH = "/watch-crunchyroll-together";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const PAGE_TITLE = "Crunchyroll Watch Party: Watch Crunchyroll Together Free";
const PAGE_DESCRIPTION =
	"Host a Crunchyroll watch party in desktop Chrome: watch Crunchyroll together in sync, each on your own account, with chat and calls. No Teleparty Premium.";

export const metadata: Metadata = {
	title: { absolute: PAGE_TITLE },
	description: PAGE_DESCRIPTION,
	alternates: languageAlternates({ en: PAGE_PATH, de: "/de/crunchyroll-watchparty" }, "en"),
	openGraph: {
		title: PAGE_TITLE,
		description: PAGE_DESCRIPTION,
		url: PAGE_PATH,
		images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "AniDachi" }],
	},
	twitter: {
		card: "summary_large_image",
		title: PAGE_TITLE,
		description: PAGE_DESCRIPTION,
		images: ["/opengraph-image.png"],
	},
};

/** Competitor and platform-feature claims on this page, with the date each was checked. */
const SOURCES = [
	{
		href: "https://www.crunchyroll.com/news/latest/2022/2/28/crunchyroll-ios-app-lets-you-watch-together-with-shareplay-support",
		label: "Crunchyroll News: SharePlay support (28 Feb 2022, updated 27 May 2023)",
	},
	{ href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
	{
		href: "https://chrome-stats.com/d/doiccohjdlfcjejcpoddcolekfgipkna",
		label: "Chrome-Stats on the removed Crunchyroll Party extension",
	},
];

/** December picks: Crunchyroll's own Fall 2026 lineup (published 15 Sep, updated 12 Nov 2026). */
const FALL_LINEUP_URL = "https://www.crunchyroll.com/news/seasonal-lineup/2026/9/15/fall-anime-2026-crunchyroll";

const howToSteps = [
	HUB_INSTALL_STEP,
	{
		name: "Open a Crunchyroll episode",
		text: "Open the episode in desktop Chrome. AniDachi detects the player automatically.",
	},
	{
		name: "Create a room and invite friends",
		text: "With Free, Plus or Pro access, choose Create room and share the invite link. Friends join free.",
	},
	{
		name: "Watch together",
		text: "Friends open the same episode on their own accounts. Playback stays in sync, with live chat and reactions.",
	},
];

const faq = [
	{
		question: "Does Crunchyroll have a watch party feature?",
		answer:
			"Not in a browser. Crunchyroll's iPhone, iPad and Apple TV apps support SharePlay on a FaceTime call, so everyone needs an Apple device. On a computer, each friend uses a Chrome extension such as AniDachi, or Teleparty with its Premium plan, on their own Crunchyroll account.",
	},
	{
		question: "Can you SharePlay Crunchyroll?",
		answer:
			"Yes, on Apple devices. Start a FaceTime call, open the Crunchyroll app on an iPhone, iPad or Apple TV, pick an episode and start SharePlay. Everyone needs their own Crunchyroll plan. SharePlay doesn't work on Windows, Android or in a browser; use AniDachi in desktop Chrome there.",
	},
	{
		question: "How do you watch Crunchyroll together with friends?",
		answer:
			"Add AniDachi from the Chrome Web Store and open a Crunchyroll episode in desktop Chrome. With Free, Plus or Pro access, choose Create room and share the invite link. Friends open the same episode on their own accounts, and playback stays in sync with live chat.",
	},
	{
		question: "Do all my friends need Crunchyroll accounts?",
		answer:
			"Yes. Each person streams from their own Crunchyroll account. Crunchyroll's plans page (checked 30 Nov 2026) lists only paid plans, with a free trial for new and eligible subscribers. AniDachi adds the sync, the room and the chat on top.",
	},
	{
		question: "Can two people watch Crunchyroll at the same time on one account?",
		answer:
			"Not reliably. Crunchyroll limits concurrent streams per plan, and its terms limit an account to one household, so friends should not share one login for a watch party. Each friend opens the episode on their own account; AniDachi only syncs those tabs.",
	},
	{
		question: "Is there a free way to watch Crunchyroll together?",
		answer: `Yes, on the AniDachi side. ${PRICING_FREE20_SUMMARY} Friends join free. Each friend still needs their own Crunchyroll plan to play the episode.`,
	},
	{
		question: "Does Teleparty work with Crunchyroll?",
		answer:
			"Yes, but only with Teleparty Premium. Its support FAQ lists Crunchyroll among the premium services, at $6.59 a month or $47.88 a year when we checked on November 23, 2026; guests can join a Premium host's party free. AniDachi works on Crunchyroll on its Free plan, with live sync, chat and calls.",
	},
	{
		question: "Why is Teleparty not syncing on Crunchyroll?",
		answer:
			"The usual causes are drift after a Crunchyroll player update, one person on a different episode, another streaming extension interfering, or an outdated Teleparty build. Check that everyone has the same series and episode open, pause on a title card and resync. If drift keeps coming back, turn off other streaming extensions and reload the Crunchyroll tab, or try a different extension such as AniDachi.",
	},
	{
		question: "What is a Crunchyroll watch party extension?",
		answer:
			"A Chrome extension that sits on top of each person's Crunchyroll tab. It creates a shared room, keeps play, pause and seeking aligned, and usually adds chat. Each friend still streams from their own account.",
	},
	{
		question: "What is a good Crunchyroll Party alternative?",
		answer:
			"The best-known Crunchyroll Party extension was removed from the Chrome Web Store in March 2025. AniDachi does the same job on Crunchyroll, synced playback and chat, and adds voice and video calls. Each friend still needs their own Crunchyroll plan.",
	},
];

const tocHeadings: TocHeading[] = [
	{ id: "step-by-step", label: "How to watch Crunchyroll together", level: 2 },
	{ id: "quick-answers", label: "Does Crunchyroll have a watch party?", level: 2 },
	{ id: "crunchyroll-party", label: "What happened to Crunchyroll Party?", level: 2 },
	{ id: "with-friends", label: "How to watch Crunchyroll with friends online", level: 2 },
	{ id: "compare-methods", label: "AniDachi vs Teleparty vs SharePlay vs Discord", level: 2 },
	{ id: "teleparty-crunchyroll", label: "Teleparty on Crunchyroll", level: 2 },
	{ id: "everyone-needs", label: "Does everyone need Crunchyroll?", level: 2 },
	{ id: "what-to-watch", label: "What to watch together in December", level: 2 },
	{ id: "discord", label: "Crunchyroll on Discord", level: 2 },
	{ id: "faq", label: "FAQ", level: 2 },
];

export default function WatchCrunchyrollTogetherPage() {
	return (
		<HubLandingLayout
			breadcrumbs={[
				{ name: "Home", url: "/" },
				{ name: "Supported streaming services", url: "/watch-party-app" },
				{ name: "Crunchyroll Watch Party", url: PAGE_PATH },
			]}
			title={PAGE_TITLE}
			description={PAGE_DESCRIPTION}
			url={PAGE_PATH}
			datePublished="2026-04-23"
			dateModified="2026-12-08"
			faq={faq}
			headings={tocHeadings}
			articleImage={articleImage}
			itemList={[
				{ name: "Watch anime together", url: "/watch-anime-together", position: 1 },
				{ name: "Discord watch party", url: "/discord-watch-party", position: 2 },
				{ name: "Netflix watch party", url: "/netflix-watch-party", position: 3 },
			]}
			h1="Crunchyroll Watch Party"
			heroLead="Watch Crunchyroll together in desktop Chrome, free. AniDachi syncs your players and keeps the conversation in the room."
			heroCtaLabel="Start a Crunchyroll Watch Party"
			heroWorksOn={["Crunchyroll", ...SUPPORTED_PLATFORMS.filter((p) => p.name !== "Crunchyroll").map((p) => p.name)]}
			heroWorksOnLabel="Works today on"
			answer={
				<>
					<strong>
						Crunchyroll&apos;s own way to watch together is SharePlay in its iPhone and
						iPad app, which needs a FaceTime call and Apple devices for everyone.
						AniDachi hosts a Crunchyroll watch party in desktop Chrome for free:
					</strong>{" "}
					everyone plays the episode on their own account, with chat, reactions, voice and video.
				</>
			}
			steps={{
				id: "step-by-step",
				heading: "How to Watch Crunchyroll Together",
				items: howToSteps,
			}}
		>
			<HowToJsonLd
				name="How to host a Crunchyroll watch party"
				description={PAGE_DESCRIPTION}
				steps={howToSteps}
			/>

			<h2 id="quick-answers" className="scroll-mt-24">
				Does Crunchyroll Have a Watch Party?
			</h2>
			<p className="mb-4 leading-relaxed text-ani-muted">
				<strong>Only on Apple devices, through SharePlay.</strong> Crunchyroll&apos;s
				iPhone, iPad and Apple TV apps support SharePlay: start a FaceTime call, open
				Crunchyroll, pick an episode and start SharePlay, and playback stays in sync
				for everyone on the call. Each person needs their own Crunchyroll plan.
			</p>
			<p className="mb-6 leading-relaxed text-ani-muted">
				There is no watch party button on the Crunchyroll website, so SharePlay
				doesn&apos;t help on Windows, Android or in a browser. AniDachi covers the
				computer side: it runs on Crunchyroll in desktop Chrome and keeps every
				friend&apos;s player on the same moment.
			</p>

			<h2 id="crunchyroll-party" className="scroll-mt-24">
				What Happened to Crunchyroll Party?
			</h2>
			<p className="mb-6 leading-relaxed text-ani-muted">
				Crunchyroll Party was never a Crunchyroll product. It is the name several
				unofficial Chrome extensions used. The best-known one, with about 10,000 users,
				was removed from the Chrome Web Store on March 29, 2025, and Chrome-Stats lists
				the reason as malware. Its store page has been empty since (checked November
				24, 2026). Smaller extensions with similar names are still listed, so check who
				publishes one before you install it. AniDachi does the same job on Crunchyroll,
				with synced playback and chat, and adds voice and video calls.
			</p>

			<h2 id="with-friends" className="scroll-mt-24">
				How to Watch Crunchyroll with Friends Online
			</h2>
			<p className="mb-6 leading-relaxed text-ani-muted">
				To watch Crunchyroll with friends online, everyone opens the same episode on
				their own Crunchyroll account in desktop Chrome. One person hosts an AniDachi
				room and sends the invite link. Friends join free, and the room keeps every
				player on the same moment, with chat, reactions, and voice and video calls. If
				everyone is on an iPhone, iPad or Apple TV, SharePlay on a FaceTime call is the
				other option. Friends in different time zones can find tips in{" "}
				<Link href="/watch-crunchyroll-together-long-distance">
					watch Crunchyroll together long distance
				</Link>
				.
			</p>

			<h2 id="compare-methods" className="scroll-mt-24">
				AniDachi vs Teleparty vs SharePlay vs Discord on Crunchyroll
			</h2>
			<ResponsiveCompareTable
				columns={[
					{ id: "anidachi", label: "AniDachi", highlight: true },
					{ id: "teleparty", label: "Teleparty" },
					{ id: "shareplay", label: "Crunchyroll SharePlay" },
					{ id: "discord", label: "Discord screen share" },
				]}
				rows={[
					{
						feature: "Where it runs",
						values: {
							anidachi: "Desktop Chrome",
							teleparty: "Browser extension",
							shareplay: "iPhone, iPad, Apple TV",
							discord: "Desktop call",
						},
					},
					{
						feature: "Picture",
						values: {
							anidachi: "Each person's own player",
							teleparty: "Each person's own player",
							shareplay: "Each person's own player",
							discord: "Usually black (DRM-protected video)",
						},
					},
					{
						feature: "Voice and video calls",
						values: {
							anidachi: "Included in rooms",
							teleparty: "Premium only",
							shareplay: "In FaceTime",
							discord: "Yes, in the call",
						},
					},
					{
						feature: "People per party",
						values: {
							anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)`,
							teleparty: "Up to 1,000+",
							shareplay: "Everyone on the FaceTime call",
							discord: "Up to 50 viewers per Go Live stream",
						},
					},
					{
						feature: "Cost to host on Crunchyroll",
						values: {
							anidachi: PRICING_FREE20_SUMMARY,
							teleparty: "Premium only, $6.59/mo",
							shareplay: "Included with Crunchyroll",
							discord: "Free; Nitro for higher quality",
						},
					},
				]}
			/>
			<p className="mt-4 mb-6 leading-relaxed text-ani-muted">
				Party not syncing?{" "}
				<Link href="/guides/crunchyroll-watch-party-not-working">
					Crunchyroll watch party not working
				</Link>{" "}
				has the step-by-step fixes.
			</p>

			<h2 id="teleparty-crunchyroll" className="scroll-mt-24">
				Teleparty on Crunchyroll
			</h2>
			<p className="mb-6 leading-relaxed text-ani-muted">
				Teleparty works on Crunchyroll only with Teleparty Premium. Its support FAQ
				lists Crunchyroll among the premium services, next to Paramount+ and ESPN+, and
				voice and video chat need Premium too. Premium cost $6.59 a month or $47.88 a
				year on its website when we checked on November 23, 2026. Guests can join a
				Premium host&apos;s party for free. AniDachi works on Crunchyroll on its Free
				plan, with calls included. Setup steps and fixes are in{" "}
				<Link href="/guides/teleparty-crunchyroll">how to use Teleparty on Crunchyroll</Link>.
				Teleparty&apos;s tiers and privacy are covered in{" "}
				<Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>, and
				other apps like it in{" "}
				<Link href="/guides/best-teleparty-alternatives-for-anime">
					best Teleparty alternatives
				</Link>
				.
			</p>

			<h2 id="everyone-needs" className="scroll-mt-24">
				Does Everyone Need Crunchyroll?
			</h2>
			<p className="mb-4 leading-relaxed text-ani-muted">
				Yes. AniDachi lines up separate players, and nobody&apos;s video is sent to the
				others, so each friend needs their own Crunchyroll plan and the episode in their
				country. Fan, the cheapest plan, is enough. Sharing one login doesn&apos;t work
				for a watch party: see{" "}
				<Link href="/guides/how-to-watch-crunchyroll-with-friends-without-account-sharing">
					watching Crunchyroll with friends without account sharing
				</Link>
				.
			</p>
			<HubFeatureGrid
				columns={3}
				items={[
					{
						title: "Calls included",
						body: "Text chat, reactions, voice and video sit next to the Crunchyroll player.",
					},
					{
						title: "Rooms that fit your group",
						body: `Free rooms hold up to ${FREE_ROOM} people, including you. Plus holds ${PLUS_ROOM} and Pro holds ${PRO_ROOM}.`,
					},
					{
						title: "Friends join free",
						body: "Only the host's plan sets the room size.",
					},
				]}
			/>

			<h2 id="what-to-watch" className="scroll-mt-24">
				What to Watch Together on Crunchyroll in December
			</h2>
			<p className="mb-4 leading-relaxed text-ani-muted">
				Picks for December 2026 from Crunchyroll&apos;s own Fall 2026 lineup. New
				episodes arrive every week, subbed and dubbed at the same time; times are
				Pacific, and availability varies by country.
			</p>
			<SeoGuideOptions
				options={[
					{
						title: "The big return",
						body: "The Apothecary Diaries Season 3: Maomao follows rumors of famine and an immortal maiden far beyond the capital. Fridays at 8:00 a.m. PT.",
						highlight: true,
					},
					{
						title: "Action night",
						body: "Black Clover Season 2: Asta and the Magic Knights raid the Spade Kingdom. Saturdays at 8:00 a.m. PT.",
					},
					{
						title: "Something new",
						body: "Firefly Wedding, a new romance thriller from david production. Fridays at 9:00 a.m. PT.",
					},
				]}
			/>
			<p className="mb-6 leading-relaxed text-ani-muted">
				Picks from{" "}
				<a href={FALL_LINEUP_URL} target="_blank" rel="noopener noreferrer">
					Crunchyroll Fall 2026 Anime Season Lineup
				</a>{" "}
				(published 15 September 2026, updated 12 November 2026), checked 8 December
				2026. For this week&apos;s times, see the{" "}
				<Link href="/tools/crunchyroll-schedule">Crunchyroll release schedule</Link>{" "}
				and the <Link href="/tools/crunchyroll-dub-schedule">Crunchyroll dub schedule</Link>.
			</p>

			<HubCtaBand
				pagePath={PAGE_PATH}
				ctaLabel="Start a Crunchyroll Watch Party"
				heading="Start your Crunchyroll watch party"
				body="Install AniDachi, open an episode and send the invite. 30 free minutes a day, and friends join free."
			/>

			<h2 id="discord" className="scroll-mt-24">
				Crunchyroll on Discord
			</h2>
			<p className="mb-6 leading-relaxed text-ani-muted">
				Sharing Crunchyroll in a Discord call usually shows friends a black screen,
				because the video is DRM-protected. Keep Discord for voice and let each person
				play the episode on their own account in sync. The fix is in{" "}
				<Link href="/guides/can-you-screen-share-crunchyroll-on-discord">
					how to stream Crunchyroll on Discord
				</Link>
				, and the setup for every service is in{" "}
				<Link href="/discord-watch-party">Discord watch party</Link>. See how the{" "}
				<Link href="/">watch party app</Link> works on other services.
			</p>

			<h2 id="related" className="scroll-mt-24">
				More Crunchyroll Guides
			</h2>
			<SeoGuideRelated
				links={[
					{
						href: "/guides/how-to-watch-crunchyroll-with-friends",
						label: "How to watch Crunchyroll with friends",
					},
					{
						href: "/guides/crunchyroll-watch-party-with-discord",
						label: "Crunchyroll watch party with Discord",
					},
					{
						href: "/guides/crunchyroll-watch-party-not-working",
						label: "Crunchyroll watch party not working? Fixes",
					},
					{
						href: "/guides/best-way-to-watch-crunchyroll-with-friends",
						label: "Best way to watch Crunchyroll with friends",
					},
					{
						href: "/guides/how-to-watch-crunchyroll-on-two-screens",
						label: "Watch Crunchyroll on two screens at once",
					},
					{ href: "/crunchyroll-watch-history", label: "Crunchyroll watch history" },
					{ href: "/watch-anime-together", label: "Watch anime together" },
					{ href: "/watch-party-app", label: "Watch party extension: every supported service" },
				]}
			/>
			<p className="mt-6 text-sm leading-relaxed text-ani-muted">
				Sources:{" "}
				{SOURCES.map((source, index) => (
					<span key={source.href}>
						{index > 0 ? ", " : null}
						<a href={source.href} target="_blank" rel="noopener noreferrer">
							{source.label}
						</a>
					</span>
				))}
				. AniDachi is not affiliated with Crunchyroll, Sony, Apple or Teleparty.
			</p>
		</HubLandingLayout>
	);
}
