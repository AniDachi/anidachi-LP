import Link from "next/link";
import { localizedPath } from "@/lib/hreflang";
import { AnidachiLogoLink } from "./anidachi-logo";
import { LanguageSwitcher } from "./language-switcher";

export function LocalizedFooter({ lang }: { lang: "de" | "pt-BR" }) {
	const pt = lang === "pt-BR";
	const groups = [
		[
			"AniDachi",
			[
				["/extension", pt ? "Instalar extensão" : "Erweiterung installieren"],
				["/room-code", pt ? "Entrar em uma sala" : "Raum beitreten"],
				["/pricing", pt ? "Planos" : "Preise"],
				["/account", pt ? "Minha conta" : "Mein Konto"],
			],
		],
		[
			pt ? "Plataformas" : "Plattformen",
			[
				["/netflix-watch-party", "Netflix"],
				["/watch-youtube-together", "YouTube"],
				["/watch-crunchyroll-together", "Crunchyroll"],
				["/prime-video-watch-party", "Prime Video"],
				["/disney-plus-watch-party", "Disney+"],
				["/hulu-watch-party", "Hulu"],
				["/hbo-max-watch-party", "HBO Max"],
			],
		],
		[
			pt ? "Ajuda" : "Hilfe",
			[
				["/contact", pt ? "Contato" : "Kontakt"],
				["/guides", pt ? "Guias (inglês)" : "Anleitungen"],
				...(lang === "de" ? [["/tools", "Tools"], ["/about", "Über uns"], ["/security", "Sicherheit"]] as const : []),
				["/privacy", pt ? "Privacidade (inglês)" : "Datenschutz"],
				[
					"/terms",
					pt ? "Termos de uso (inglês)" : "Nutzungsbedingungen",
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
