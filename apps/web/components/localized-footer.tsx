import type { SiteLanguage } from "@/lib/locale/site";
import { translator } from "@/lib/locale/messages";
import Link from "next/link";
import { platformLabel } from "@/lib/home-platforms";
import { localizedPath } from "@/lib/hreflang";
import { AnidachiLogoLink } from "./anidachi-logo";
import { LanguageSwitcher } from "./language-switcher";

export function LocalizedFooter({ lang }: { lang: Exclude<SiteLanguage, "en"> }) {
	const tr = translator(lang);
	const groups = [
		[
			"AniDachi",
			[
				["/extension", tr("Install extension")],
				["/room-code", tr("Join a room")],
				["/pricing", tr("Pricing")],
				["/account", tr("My account")],
			],
		],
		[
			tr("Platforms"),
			[
				["/netflix-watch-party", platformLabel("Netflix", lang)],
				["/watch-youtube-together", platformLabel("YouTube", lang)],
				["/watch-crunchyroll-together", platformLabel("Crunchyroll", lang)],
				["/prime-video-watch-party", "Prime Video"],
				["/disney-plus-watch-party", platformLabel("Disney+", lang)],
				// HBO Max and Hulu aren't sold in South Korea.
				...(lang === "ko" ? [] : [["/hulu-watch-party", platformLabel("Hulu", lang)], ["/hbo-max-watch-party", "HBO Max"]] as const),
			],
		],
		[
			tr("Help"),
			[
				["/contact", tr("Contact")],
				["/guides", tr("All guides")],
				...(localizedPath("/tools", lang) !== "/tools" ? [["/tools", tr("Tools")], ["/about", tr("About us")], ["/security", tr("Security")]] as const : []),
				["/privacy", tr("Privacy")],
				[
					"/terms",
					tr("Terms of use"),
				],
			],
		],
	] as const;
	return (
		<footer className="border-t border-ani-line py-12 text-ani-text">
			<div className="mx-auto grid max-w-7xl gap-8 px-6 pb-10 sm:grid-cols-2 lg:grid-cols-4">
				<div>
					<AnidachiLogoLink />
				</div>
				{groups.map(([heading, items]) => (
					<section key={heading}>
						<h2 className="mb-4 font-semibold">{heading}</h2>
						<ul className="space-y-2 text-sm text-ani-muted">
							{items.map(([href, label]) => (
								<li key={href}>
									<Link
										className="hover:text-ani-text"
										href={localizedPath(href, lang)}
									>
										{label}
									</Link>
								</li>
							))}
						</ul>
					</section>
				))}
			</div>
			<LanguageSwitcher />
		</footer>
	);
}
