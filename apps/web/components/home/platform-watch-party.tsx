"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./platform-watch-party.module.css";

/**
 * English homepage only (owner, 15 Dec 2026, ANI-38/ANI-7). One section with a tab per
 * platform, styled like the "30 free minutes a day" section. Crunchyroll is the default tab and
 * the only real H2: the homepage is the page Google shows for Crunchyroll searches, while each
 * other platform's "<P> watch party" search belongs to its hub (lib/seo-onpage/targets.ts,
 * ownedElsewhere), so their titles are styled text, not headings. Every tab links its hub with
 * the exact anchor. Facts: each hub page (checked dates there), pricing-copy (Free 30 minutes a
 * day, up to 4 people) and Teleparty's support FAQ (free services and Premium, read 15 Dec 2026).
 */
type Platform = {
	id: string;
	name: string;
	hub: string;
	description: ReactNode;
	own: { label: string; value: string };
	teleparty: string;
	secondary?: { href: string; label: string };
};

const FREE_LINE = "The Free plan covers 30 minutes a day for up to 4 people.";
const TELEPARTY_FREE = "Free with text chat; voice and video need Premium";

const PLATFORMS: Platform[] = [
	{
		id: "crunchyroll",
		name: "Crunchyroll",
		hub: "/watch-crunchyroll-together",
		description: <>Everyone plays the episode on their own Crunchyroll account, and AniDachi keeps the room in sync with chat, reactions, voice and video. {FREE_LINE}</>,
		teleparty: "Hosting Crunchyroll needs Premium ($6.59 a month)",
		own: { label: "Crunchyroll SharePlay", value: "iPhone, iPad and Apple TV only, on a FaceTime call" },
		secondary: { href: "/guides/teleparty-crunchyroll", label: "Teleparty on Crunchyroll" },
	},
	{
		id: "netflix",
		name: "Netflix",
		hub: "/netflix-watch-party",
		description: <>Netflix has no built-in watch party. Everyone plays the title on their own Netflix account, and AniDachi keeps the room in sync with chat, reactions, voice and video. {FREE_LINE}</>,
		teleparty: TELEPARTY_FREE,
		own: { label: "Netflix's own option", value: "None. Netflix Party was a third-party extension, now Teleparty" },
		secondary: { href: "/guides/does-netflix-have-a-watch-party", label: "How to do a Netflix watch party" },
	},
	{
		id: "prime-video",
		name: "Prime Video",
		hub: "/prime-video-watch-party",
		description: <>Amazon retired its own Watch Party in 2024. Everyone plays the title on their own Prime Video account, and AniDachi keeps the room in sync, ads included, with chat and calls. {FREE_LINE}</>,
		teleparty: TELEPARTY_FREE,
		own: { label: "Amazon Watch Party", value: "Removed from Prime Video in 2024" },
		secondary: { href: "/guides/teleparty-prime-video", label: "Teleparty on Prime Video" },
	},
	{
		id: "disney-plus",
		name: "Disney+",
		hub: "/disney-plus-watch-party",
		description: <>Disney+ removed GroupWatch in 2023. Everyone plays the title on their own Disney+ account, and AniDachi keeps the room in sync, ads included, with chat and calls. {FREE_LINE}</>,
		teleparty: TELEPARTY_FREE,
		own: { label: "Disney+ GroupWatch", value: "Removed in September 2023" },
		secondary: { href: "/guides/teleparty-disney-plus", label: "Teleparty on Disney+" },
	},
	{
		id: "hulu",
		name: "Hulu",
		hub: "/hulu-watch-party",
		description: <>Hulu Watch Party is no longer available, and Hulu titles now play inside Disney+. AniDachi keeps everyone&apos;s player in sync, ads included, with chat and calls. {FREE_LINE}</>,
		teleparty: TELEPARTY_FREE,
		own: { label: "Hulu Watch Party", value: "No longer available" },
		secondary: { href: "/guides/teleparty-disney-plus", label: "Teleparty on Disney+ and Hulu" },
	},
	{
		id: "hbo-max",
		name: "HBO Max",
		hub: "/hbo-max-watch-party",
		description: <>HBO Max&apos;s own SharePlay needs Apple devices and an ad-free plan. AniDachi works on hbomax.com in desktop Chrome on any plan, ads included, with chat and calls. {FREE_LINE}</>,
		teleparty: TELEPARTY_FREE,
		own: { label: "HBO Max SharePlay", value: "Apple devices and ad-free plans only" },
		secondary: { href: "/guides/teleparty-hbo-max", label: "Teleparty on HBO Max" },
	},
	{
		id: "youtube",
		name: "YouTube",
		hub: "/watch-youtube-together",
		description: <>YouTube has no watch-together button on desktop. Everyone watches on their own player, with their own YouTube Premium, and AniDachi keeps the room in sync with chat and calls. {FREE_LINE}</>,
		teleparty: TELEPARTY_FREE,
		own: { label: "YouTube SharePlay", value: "iPhone and iPad only, started by a Premium member" },
		secondary: { href: "/guides/teleparty-not-working-youtube", label: "Teleparty on YouTube" },
	},
];

export function PlatformWatchParty() {
	const [active, setActive] = useState(0);
	const tabs = useRef<(HTMLButtonElement | null)[]>([]);

	const select = (index: number) => {
		const next = (index + PLATFORMS.length) % PLATFORMS.length;
		setActive(next);
		tabs.current[next]?.focus();
	};
	const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key === "ArrowRight") select(active + 1);
		else if (event.key === "ArrowLeft") select(active - 1);
		else if (event.key === "Home") select(0);
		else if (event.key === "End") select(PLATFORMS.length - 1);
		else return;
		event.preventDefault();
	};

	return (
		<section className={styles.section} id="crunchyroll" aria-labelledby="crunchyroll-watch-party-title">
			<div className={styles.inner}>
				<div className={styles.tabs} role="tablist" aria-label="Watch party by streaming service">
					{PLATFORMS.map((platform, index) => (
						<button
							key={platform.id}
							ref={(el) => {
								tabs.current[index] = el;
							}}
							type="button"
							role="tab"
							id={`wp-tab-${platform.id}`}
							aria-selected={index === active}
							aria-controls={`wp-panel-${platform.id}`}
							tabIndex={index === active ? 0 : -1}
							onClick={() => setActive(index)}
							onKeyDown={onKey}
						>
							{platform.name}
						</button>
					))}
				</div>
				{PLATFORMS.map((platform, index) => {
					const title = (
						<>
							{platform.name} watch party.
							<br />
							<span>Free to host.</span>
						</>
					);
					return (
						<div
							key={platform.id}
							role="tabpanel"
							id={`wp-panel-${platform.id}`}
							aria-labelledby={`wp-tab-${platform.id}`}
							hidden={index !== active}
							className={styles.panel}
						>
							<div className={styles.copy}>
								{platform.id === "crunchyroll" ? (
									<h2 id="crunchyroll-watch-party-title" className={styles.title}>{title}</h2>
								) : (
									<p className={styles.title}>{title}</p>
								)}
								<p className={styles.description}>{platform.description}</p>
								<div className={styles.actions}>
									<Link className={styles.primary} href={platform.hub}>
										{platform.name} watch party guide <ArrowRight size={17} aria-hidden="true" />
									</Link>
									{platform.secondary ? (
										<Link className={styles.secondary} href={platform.secondary.href}>
											{platform.secondary.label}
										</Link>
									) : null}
								</div>
							</div>
							<figure className={styles.compare} aria-label={`Ways to watch ${platform.name} together`}>
								<dl>
									<div className={`${styles.row} ${styles.ours}`}>
										<dt>AniDachi</dt>
										<dd><strong>Free plan</strong>, calls included, desktop Chrome</dd>
									</div>
									<div className={styles.row}>
										<dt>Teleparty</dt>
										<dd>{platform.teleparty}</dd>
									</div>
									<div className={styles.row}>
										<dt>{platform.own.label}</dt>
										<dd>{platform.own.value}</dd>
									</div>
								</dl>
								<figcaption className={styles.note}>Teleparty details from its support page, checked 15 Dec 2026.</figcaption>
							</figure>
						</div>
					);
				})}
			</div>
		</section>
	);
}
