import { getPlanPolicy } from "@anidachi/protocol";
import { LocalizedLanding } from "@/components/localized-landing";
import type { LandingLocale } from "@/lib/locale/landing";
import { ptHubOrder, ptHubs, type PtHub, type PtHubKey } from "@/lib/locale/pt-hubs";
import { brazilPaths } from "@/lib/locale/site";

const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const brazil: LandingLocale = {
	locale: "pt-BR",
	home: "Início",
	faqLabel: "Perguntas frequentes",
	date: "2026-12-09",
	modified: "2026-12-26",
	rooms: `Até ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) ou ${PRO_ROOM} (Pro)`,
	free: `Free: 30 minutos por dia para até ${FREE_ROOM} pessoas; Plus e Pro sem limite diário`,
	price: {
		id: "price",
		heading: "O AniDachi é grátis?",
		toc: "É grátis?",
		paras: [
			"Sim, para começar. No plano Free, você cria salas para até {FREE_ROOM} pessoas, contando com você, e assiste com o grupo por 30 minutos por dia. Os convidados entram de graça. Com Plus ou Pro, não há limite diário. [Ver os planos](/pt-br/planos).",
		],
	},
	phone: {
		id: "phone",
		heading: "Funciona no celular ou na TV?",
		toc: "Celular ou TV",
		paras: [
			"Com o AniDachi, não. Ele funciona no Chrome do computador e não tem app de celular nem de TV. Se alguém recebeu o convite no celular, basta abrir o mesmo link no computador.",
		],
	},
	// Each page answers its own questions, as the English hubs do.
	faq: [],
	more: {
		heading: "Watch party em outras plataformas",
		intro:
			"O AniDachi funciona com Netflix, Prime Video, Disney+, HBO Max, YouTube e Crunchyroll, além dos títulos do Hulu no Disney+. Para começar pelo básico, veja como [assistir filmes juntos a distância](/pt-br).",
	},
	links: [
		...ptHubOrder.map((key) => ({ href: brazilPaths[ptHubs[key].en], label: ptHubs[key].anchor })),
		{ href: "/pt-br/como-transmitir-netflix-no-discord", label: "Como transmitir Netflix no Discord" },
		{ href: "/pt-br/discord-watch-party", label: "Discord tela preta" },
		{ href: "/pt-br/app-para-assistir-filme-junto", label: "App para assistir filme junto" },
		{ href: "/pt-br/alternativas-ao-watch2gether", label: "Watch2Gether e alternativas" },
		{ href: "/pt-br/ferramentas/calendario-crunchyroll", label: "Calendário Crunchyroll" },
	],
	worksOnLabel: "Funciona hoje em",
	huluLabel: "Hulu no Disney+",
	sources: (checked) => `Fontes, conferidas ${checked.startsWith("entre") ? "" : "em "}${checked}:`,
	disclaimer: (names) => `O AniDachi não é afiliado ${names}.`,
	affiliates: (name) => `ao ${name} nem ao Teleparty`,
};

/** A Brazilian page. Copy: lib/locale/pt-hubs.ts (platform hubs) and lib/locale/pt-pages.ts. */
export function BrazilLanding({ page }: { page: PtHub }) {
	return <LocalizedLanding page={page} config={brazil} />;
}

/** A Brazilian platform hub. */
export function BrazilPlatform({ platform }: { platform: PtHubKey }) {
	return <BrazilLanding page={ptHubs[platform]} />;
}
