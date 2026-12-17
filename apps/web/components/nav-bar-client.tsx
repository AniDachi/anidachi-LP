"use client";
import { localizedPath } from "@/lib/hreflang";
import { useSiteLanguage } from "./site-language";
import { useTranslate } from "@/components/message";

import { useEffect, useRef, useState } from "react";
import { LanguageSwitcher } from "./language-switcher";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnidachiLogoLink } from "@/components/anidachi-logo";
import { Menu, X, ChevronDown } from "lucide-react";
import { NavPricingButton } from "@/components/nav-pricing-button";
import { NavPricingLink } from "@/components/nav-pricing-link";
import { JoinDiscordButton } from "@/components/join-discord-button";
import { cn } from "@/lib/utils";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";

import { UserMenu, type NavUser } from "@/components/account-menu";
import "./account-menu.css";

export { UserMenu, type NavUser } from "@/components/account-menu";

type MeResponse = {
	user?: {
		siteLanguage?: string;
		email?: string;
		displayName?: string;
		avatarUrl?: string | null;
		plan?: string;
	};
};

async function fetchNavUser(): Promise<NavUser | null> {
	let response = await fetch("/api/me");
	if (response.status === 401) {
		const refreshResponse = await fetch("/api/auth/refresh", {
			method: "POST",
		});
		if (!refreshResponse.ok) return null;
		response = await fetch("/api/me");
	}
	if (!response.ok) return null;

	const data = (await response.json().catch(() => null)) as MeResponse | null;
	const user = data?.user;
	if (
		!user ||
		typeof user.email !== "string" ||
		typeof user.displayName !== "string" ||
		typeof user.plan !== "string"
	) {
		return null;
	}

	return {
		siteLanguage: user.siteLanguage,
		displayName: user.displayName,
		avatarUrl: user.avatarUrl ?? null,
		email: user.email,
		plan: user.plan,
	};
}

type NavMenuLink = { href: string; label: string; description?: string };
type NavMenuGroup = { title?: string; links: readonly NavMenuLink[] };

/**
 * Platforms menu (ANI-75): streaming hubs, video and anime hubs, and ways to watch, with the
 * directory as the "all services" link. Labels match each hub's H1.
 */
const platformGroups: readonly NavMenuGroup[] = [
	{
		title: "Streaming",
		links: [
			{ href: "/netflix-watch-party", label: "Netflix Watch Party" },
			{ href: "/prime-video-watch-party", label: "Prime Video Watch Party" },
			{ href: "/disney-plus-watch-party", label: "Disney Plus Watch Party" },
			{ href: "/hulu-watch-party", label: "Hulu Watch Party" },
			{ href: "/hbo-max-watch-party", label: "HBO Max Watch Party" },
		],
	},
	{
		title: "Video and anime",
		links: [
			{ href: "/watch-youtube-together", label: "Watch YouTube Together" },
			{ href: "/watch-crunchyroll-together", label: "Crunchyroll Watch Party" },
			{ href: "/watch-anime-together", label: "Watch Anime Together" },
		],
	},
	{
		title: "Ways to watch",
		links: [
			{ href: "/discord-watch-party", label: "Discord Watch Party" },
			{
				href: "/guides/watch-movies-together-online",
				label: "Watch Movies Together Online",
			},
			{ href: "/watch-movies-together-long-distance", label: "Long Distance" },
		],
	},
];
const platformsFooterLink: NavMenuLink = {
	href: "/watch-party-app",
	label: "All supported streaming services",
};

/** Section index pages: every guide, comparison, watch page, term and tool. */
const guideGroups: readonly NavMenuGroup[] = [
	{
		links: [
			{
				href: "/guides",
				label: "Guides",
				description: "Every watch party how-to",
			},
			{
				href: "/compare",
				label: "Compare",
				description: "AniDachi vs other watch party apps",
			},
			{
				href: "/watch",
				label: "Anime A–Z",
				description: "Watch a series or film with friends",
			},
			{
				href: "/tools",
				label: "Free Tools",
				description: "Movie picker, schedules, filler lists",
			},
			{
				href: "/glossary",
				label: "Glossary",
				description: "Anime and watch party terms",
			},
		],
	},
];

const PLATFORM_PATHS = new Set([
	...platformGroups.flatMap((group) => group.links.map((link) => link.href)),
	platformsFooterLink.href,
	"/anime-watch-party-toolkit",
]);

function isPlatformsPath(pathname: string | null): boolean {
	if (!pathname) return false;
	if (
		PLATFORM_PATHS.has(pathname) ||
		pathname.startsWith("/watch-crunchyroll-") ||
		pathname.startsWith("/watch-youtube-") ||
		pathname.startsWith("/watch/")
	) {
		return true;
	}
	// Genre hubs: /watch-{genre}-anime-with-friends
	if (/^\/watch-[a-z0-9-]+-anime-with-friends$/.test(pathname)) {
		return true;
	}
	// Platform-tagged guide/compare URLs only (avoid lighting the menu on every SEO page)
	return (
		(pathname.startsWith("/guides/") || pathname.startsWith("/compare/")) &&
		/youtube|crunchyroll|netflix|prime-video|disney|hulu|hbo|watch2gether|teleparty|watch-party|anime/.test(
			pathname,
		)
	);
}

function isGuidesPath(pathname: string | null): boolean {
	if (!pathname) return false;
	return (
		guideGroups.some((group) =>
			group.links.some((link) => pathname === link.href),
		) ||
		pathname.startsWith("/glossary/") ||
		pathname.startsWith("/tools/")
	);
}

/**
 * Dropdown for the desktop bar and an accordion in the mobile drawer. The desktop panel
 * stays in the HTML while closed (`hidden`), so crawlers can follow its links; `hidden`
 * also keeps closed links out of the tab order and the accessibility tree.
 */
function NavMenu({
	id,
	label,
	groups,
	footerLink,
	active,
	variant,
	onNavigate,
}: {
	id: string;
	label: string;
	groups: readonly NavMenuGroup[];
	footerLink?: NavMenuLink;
	active: boolean;
	variant: "desktop" | "mobile";
	onNavigate?: () => void;
}) {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLLIElement>(null);
	const menuId = `${variant === "mobile" ? "mobile-" : ""}${id}-menu`;
	const wide = groups.length > 1;

	useEffect(() => {
		if (variant === "mobile") return;
		function onClickOutside(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) {
				setOpen(false);
			}
		}
		if (open) document.addEventListener("mousedown", onClickOutside);
		return () => document.removeEventListener("mousedown", onClickOutside);
	}, [open, variant]);

	useEffect(() => {
		if (!open || variant === "mobile") return;
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [open, variant]);

	if (variant === "mobile") {
		return (
			<li>
				<button
					type="button"
					aria-expanded={open}
					aria-controls={menuId}
					className={cn(
						"flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-base transition-colors hover:bg-ani-hover hover:text-ani-text",
						active || open ? "text-ani-text" : "text-ani-muted",
					)}
					onClick={() => setOpen((o) => !o)}
				>
					{label}
					<ChevronDown
						className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
						aria-hidden
					/>
				</button>
				<div id={menuId} hidden={!open} className="pb-2 pl-3">
					{groups.map((group, i) => (
						<div key={group.title ?? i}>
							{group.title ? (
								<p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-ani-muted">
									{group.title}
								</p>
							) : null}
							<ul className="flex flex-col gap-1">
								{group.links.map((link) => (
									<li key={link.href}>
										<Link
											href={link.href}
											className={cn(
												"flex min-h-11 items-center rounded-lg px-3 text-base transition-colors hover:bg-ani-hover hover:text-ani-text",
												pathname === link.href
													? "text-ani-text"
													: "text-ani-muted",
											)}
											onClick={onNavigate}
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
					{footerLink ? (
						<Link
							href={footerLink.href}
							className="mt-1 flex min-h-11 items-center rounded-lg px-3 text-base font-semibold text-ani-text transition-colors hover:bg-ani-hover"
							onClick={onNavigate}
						>
							{footerLink.label}{" "}
							<span aria-hidden="true" className="ml-1">
								→
							</span>
						</Link>
					) : null}
				</div>
			</li>
		);
	}

	return (
		<li
			ref={ref}
			className="relative"
			onMouseEnter={() => setOpen(true)}
			onMouseLeave={() => setOpen(false)}
		>
			<button
				type="button"
				aria-expanded={open}
				aria-haspopup="menu"
				aria-controls={menuId}
				className={cn(
					"inline-flex min-h-11 items-center gap-1 transition-colors hover:text-ani-text",
					active || open ? "text-ani-text" : "text-ani-muted",
				)}
				onClick={() => setOpen((o) => !o)}
				onFocus={() => setOpen(true)}
			>
				{label}
				<ChevronDown
					className={cn(
						"h-3.5 w-3.5 transition-transform",
						open && "rotate-180",
					)}
					aria-hidden
				/>
			</button>
			<div
				id={menuId}
				role="menu"
				aria-label={`${label} links`}
				hidden={!open}
				className={cn(
					"absolute top-full z-[100] pt-2",
					wide ? "left-1/2 w-[46rem] -translate-x-1/2" : "left-0 w-72",
				)}
			>
				<div className="rounded-[20px] border border-ani-line bg-ani-panel p-2 shadow-[0_18px_60px_#0008]">
					<div className={cn(wide && "grid grid-cols-3 gap-2")}>
						{groups.map((group, i) => (
							<div key={group.title ?? i}>
								{group.title ? (
									<p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-ani-muted">
										{group.title}
									</p>
								) : null}
								{group.links.map((link) => (
									<Link
										key={link.href}
										href={link.href}
										role="menuitem"
										className={cn(
											"flex flex-col rounded-lg px-3 py-2.5 transition-colors hover:bg-ani-hover hover:text-ani-text",
											pathname === link.href &&
												"bg-ani-selected-quiet text-ani-text",
										)}
										onClick={() => {
											setOpen(false);
											onNavigate?.();
										}}
									>
										<span className="text-sm font-semibold">{link.label}</span>
										{link.description ? (
											<span className="text-xs opacity-70">
												{link.description}
											</span>
										) : null}
									</Link>
								))}
							</div>
						))}
					</div>
					{footerLink ? (
						<Link
							href={footerLink.href}
							role="menuitem"
							className="mt-1 flex items-center justify-between rounded-lg border-t border-ani-line px-3 py-3 text-sm font-semibold text-ani-text transition-colors hover:bg-ani-hover"
							onClick={() => setOpen(false)}
						>
							{footerLink.label}
							<span aria-hidden="true">→</span>
						</Link>
					) : null}
				</div>
			</div>
		</li>
	);
}

export function NavBarClient({ user: initialUser }: { user?: NavUser | null }) {
	const tr = useTranslate();
	const lang = useSiteLanguage();
	const pt = lang === "pt-BR";
	const en = lang === "en";
	const groups = en
		? platformGroups
		: [
				{
					links: platformGroups
						.slice(0, 2)
						.flatMap((group) => group.links)
						.filter(
							(link) =>
								link.href !== "/watch-anime-together" &&
								localizedPath(link.href, lang) !== link.href,
						)
						.map((link) => ({
							href: localizedPath(link.href, lang),
							label: link.label
								.replace(/^Watch | Together$| Watch Party$/g, "")
								.replace("Disney Plus", "Disney+"),
						})),
				},
			];
	const pricePath = localizedPath("/pricing", lang);
	const guides = en
		? guideGroups
		: [
				{
					links: [
						{
							href: localizedPath("/extension", lang),
							label: pt ? "Como instalar" : "Installation",
						},
						{
							href: "/room-code",
							label: pt ? "Entrar em uma sala" : "Raum beitreten",
						},
						{
							href: localizedPath("/guides", lang),
							label: pt
								? "Todos os guias (inglês)"
								: "Alle Anleitungen",
						},
						...(lang === "de" ? [{ href: localizedPath("/tools", lang), label: "Filme und Anime finden" }] : []),
					],
				},
			];
	const pathname = usePathname();
	const [menuOpen, setMenuOpen] = useState(false);
	const [desktop, setDesktop] = useState(false);
	const [user, setUser] = useState<NavUser | null>(initialUser ?? null);
	const menuToggle = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (initialUser !== undefined) {
			setUser(initialUser);
			return;
		}

		let cancelled = false;
		void fetchNavUser().then((nextUser) => {
			if (!cancelled) setUser(nextUser);
		});
		return () => {
			cancelled = true;
		};
	}, [initialUser]);

	useEffect(() => {
		setMenuOpen(false);
	}, [pathname]);

	useEffect(() => {
		const media = window.matchMedia("(min-width: 1280px)");
		const update = () => {
			setDesktop(media.matches);
			if (media.matches) setMenuOpen(false);
		};
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);

	useEffect(() => {
		if (!menuOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape" || event.defaultPrevented) return;
			event.preventDefault();
			setMenuOpen(false);
			menuToggle.current?.focus();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [menuOpen]);

	useBodyScrollLock(menuOpen && !desktop);

	return (
		<nav
			aria-label={
				en ? "Main navigation" : pt ? "Navegação principal" : "Hauptnavigation"
			}
			className="sticky top-0 z-[90] flex min-h-14 w-full items-center border-b border-ani-line bg-ani-canvas pt-safe-top"
		>
			<div className="container relative z-50 mx-auto flex w-full items-center justify-between gap-2 px-4 py-3">
				<AnidachiLogoLink
					size={28}
					wordmarkClassName="hidden sm:inline text-ani-text"
					className="min-h-11"
					priority
				/>

				<div
					className="flex min-w-0 items-center gap-2"
					onKeyDown={(event) => {
						if (
							menuOpen &&
							event.key === " " &&
							event.target instanceof Element &&
							event.target.tagName === "BUTTON"
						) {
							// Next delegates at document, alongside the page-scroll lock listener.
							event.stopPropagation();
							event.nativeEvent.stopImmediatePropagation();
						}
					}}
				>
					<LanguageSwitcher compact suggest account={user?.siteLanguage} />
					{/* Keep the complete inline navigation at widths where it fits. */}
					<ul className="hidden items-center gap-4 text-sm xl:flex">
						<NavMenu
							id="platforms"
							label={en ? "Platforms" : pt ? "Plataformas" : "Plattformen"}
							groups={groups}
							footerLink={en ? platformsFooterLink : undefined}
							active={isPlatformsPath(pathname)}
							variant="desktop"
						/>
						<NavMenu
							id="guides"
							label={en ? "Guides" : pt ? "Guias" : "Anleitungen"}
							groups={guides}
							active={isGuidesPath(pathname)}
							variant="desktop"
						/>
						<li>
							<Link
								href={pricePath}
								className={cn(
									"inline-flex min-h-11 items-center transition-colors hover:text-ani-text",
									pathname === pricePath ? "text-ani-text" : "text-ani-muted",
								)}
							>
								{en ? "Pricing" : pt ? "Planos" : "Preise"}
							</Link>
						</li>
						<li>
							<JoinDiscordButton
								label={
									en ? undefined : pt ? "Entrar no Discord" : "Zum Discord"
								}
								variant="nav"
								placement="nav"
							/>
						</li>
						<li>
							<NavPricingButton />
						</li>
						{!user && (
							<li>
								<Link
									href="/login"
									className="inline-flex min-h-9 items-center rounded-full border border-ani-line px-4 text-sm font-semibold text-ani-text transition-colors hover:border-ani-control-border-hover hover:text-ani-text"
								>
									{tr("Sign in")}
								</Link>
							</li>
						)}
					</ul>

					{/* Mobile and tablet share one drawer and one breakpoint. */}
					<div className="flex items-center gap-1 xl:hidden">
						<span className="inline-flex min-h-11 min-w-11 items-center justify-center">
							<NavPricingLink
								label={en ? "Install" : pt ? "Instalar" : "Installieren"}
								className="inline-flex min-h-11 items-center rounded-full border border-ani-control-border px-3 text-sm font-semibold text-ani-text transition-colors hover:bg-ani-hover"
							/>
						</span>
						{!user && (
							<Link
								href="/login"
								className="hidden sm:inline-flex min-h-11 items-center rounded-full border border-ani-line px-3 text-xs font-semibold text-ani-text transition-colors hover:border-ani-control-border-hover hover:text-ani-text"
							>
								{tr("Sign in")}
							</Link>
						)}
						<button
							ref={menuToggle}
							type="button"
							className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-ani-text transition-colors hover:bg-ani-hover hover:text-ani-text"
							aria-expanded={menuOpen}
							aria-controls="mobile-nav-menu"
							aria-label={menuOpen ? tr("Close menu") : tr("Open menu")}
							onClick={(event) => {
								// Move focus out of the account disclosure before opening the drawer.
								event.currentTarget.focus();
								setMenuOpen((open) => !open);
							}}
						>
							{menuOpen ? (
								<X className="h-6 w-6" aria-hidden="true" />
							) : (
								<Menu className="h-6 w-6" aria-hidden="true" />
							)}
						</button>
					</div>
					{user && (
						<UserMenu
							user={user}
							compact={!desktop}
							onOpen={() => setMenuOpen(false)}
						/>
					)}
				</div>
			</div>

			{menuOpen && !desktop && (
				<>
					<button
						type="button"
						className="fixed inset-0 z-[45] bg-black/50 xl:hidden touch-none"
						aria-label={tr("Close menu")}
						onClick={() => setMenuOpen(false)}
					/>
					<div
						id="mobile-nav-menu"
						data-scroll-lock-scrollable
						className="fixed inset-x-0 top-[calc(4.25rem+var(--safe-top))] z-[46] max-h-[min(70dvh,calc(100dvh-4.25rem-var(--safe-top)))] overflow-y-auto overscroll-contain border-b border-ani-line bg-ani-canvas px-4 py-4 xl:hidden"
						role="dialog"
						aria-modal="true"
						aria-label={
							en
								? "Mobile navigation menu"
								: pt
									? "Menu de navegação"
									: "Navigationsmenü"
						}
					>
						<ul className="flex flex-col gap-1">
							<NavMenu
								id="platforms"
								label={en ? "Platforms" : pt ? "Plataformas" : "Plattformen"}
								groups={groups}
								footerLink={en ? platformsFooterLink : undefined}
								active={isPlatformsPath(pathname)}
								variant="mobile"
								onNavigate={() => setMenuOpen(false)}
							/>
							<NavMenu
								id="guides"
								label={en ? "Guides" : pt ? "Guias" : "Anleitungen"}
								groups={guides}
								active={isGuidesPath(pathname)}
								variant="mobile"
								onNavigate={() => setMenuOpen(false)}
							/>
							<li>
								<Link
									href={pricePath}
									className="flex min-h-11 items-center rounded-lg px-3 text-base text-ani-muted transition-colors hover:bg-ani-hover hover:text-ani-text"
									onClick={() => setMenuOpen(false)}
								>
									{en ? "Pricing" : pt ? "Planos" : "Preise"}
								</Link>
							</li>
							<li>
								<JoinDiscordButton
									label={
										en ? undefined : pt ? "Entrar no Discord" : "Zum Discord"
									}
									variant="nav"
									placement="nav_mobile"
									touchTarget
									className="w-full"
									onClick={() => setMenuOpen(false)}
								/>
							</li>
							<li>
								<Link
									href={localizedPath("/", lang) + "#faq"}
									className="flex min-h-11 items-center rounded-lg px-3 text-base text-ani-muted transition-colors hover:bg-ani-hover hover:text-ani-text"
									onClick={() => setMenuOpen(false)}
								>
									FAQ
								</Link>
							</li>
							<li className="pt-2" onClick={() => setMenuOpen(false)}>
								<NavPricingButton />
							</li>
							{!user && (
								<li className="mt-2 border-t border-ani-line pt-2">
									<Link
										href="/login"
										className="flex min-h-11 items-center rounded-lg px-3 text-base font-semibold text-ani-text transition-colors hover:bg-ani-hover hover:text-ani-text"
										onClick={() => setMenuOpen(false)}
									>
										{tr("Sign in")}
									</Link>
								</li>
							)}
						</ul>
					</div>
				</>
			)}
		</nav>
	);
}
