"use client";

import { homePlatformList } from "@/lib/home-platforms";
import { useState } from "react";
import Link from "next/link";
import {
	ArrowRight,
	Bookmark,
	ChevronDown,
	Link as LinkIcon,
	MessageCircle,
	Monitor,
	Users,
	Video,
	type LucideIcon,
} from "lucide-react";
import { AnidachiLogo } from "@/components/anidachi-logo";
import { inferPageTemplateFromPath, trackConversion } from "@/lib/conversion-events";
import type { PageLocale } from "@/lib/locale/ui-strings";
import styles from "./compare-table.module.css";

const alternatives = [
	{
		id: "teleparty",
		label: "Teleparty",
		shortLabel: "Teleparty",
		source: "https://www.teleparty.com/support",
	},
	{
		// Replaced Crunchyroll Party on 30 Nov 2026 (ANI-36): its best-known extension was removed
		// from the Chrome Web Store on 29 Mar 2025. Facts from lib/watch-party-apps.ts (checked 23 Nov 2026).
		id: "watch2gether",
		label: "Watch2Gether",
		shortLabel: "W2G",
		source: "https://w2g.tv/en/",
	},
	{
		id: "discord",
		label: "Discord",
		shortLabel: "Discord",
		source:
			"https://support.discord.com/hc/en-us/articles/360040816151-Go-Live-and-Screen-Share",
	},
] as const;
type Alternative = (typeof alternatives)[number]["id"];
type Product = "anidachi" | Alternative;

// Teleparty and Discord re-checked 2026-11-30, Watch2Gether 2026-11-23; the section notes link the sources.
// "Not listed" means undocumented there, never a claim of feature absence.
const rows: {
	feature: string;
	icon: LucideIcon;
	values: Record<Product, string>;
}[] = [
	{
		feature: "Platforms",
		icon: Monitor,
		values: {
			anidachi: homePlatformList("en"),
			teleparty: "Netflix, Disney+, Hulu, HBO Max, Amazon, YouTube + more",
			watch2gether: "YouTube, Vimeo + more; Netflix, Amazon & Disney+ via its extension",
			discord: "Shared app or screen",
		},
	},
	{
		feature: "Watching together",
		icon: Users,
		values: {
			anidachi: "Synced players",
			teleparty: "Synced players",
			watch2gether: "Shared room player",
			discord: "Screen sharing",
		},
	},
	{
		feature: "Chat & reactions",
		icon: MessageCircle,
		values: {
			anidachi: "On your video",
			teleparty: "Chat sidebar · Custom chat (Premium)",
			watch2gether: "Text chat in the room",
			discord: "Channel or DM · Message reactions",
		},
	},
	{
		feature: "Voice & video",
		icon: Video,
		values: {
			anidachi: "Built in",
			teleparty: "Premium",
			watch2gether: "Webcams",
			discord: "Built in",
		},
	},
	{
		feature: "Invites",
		icon: LinkIcon,
		values: {
			anidachi: "Friends, groups & links",
			teleparty: "Party link",
			watch2gether: "Room link, no account",
			discord: "Server or call",
		},
	},
	{
		feature: "Watch progress",
		icon: Bookmark,
		values: {
			anidachi: "Save on Plus / Pro",
			teleparty: "Not listed",
			watch2gether: "Not listed",
			discord: "Not listed",
		},
	},
];

/** German labels and values for /de, same rows and order as `rows` (checked 2026-09-30). */
const ROWS_DE: { feature: string; values: Record<Product, string> }[] = [
	{ feature: "Dienste", values: { anidachi: homePlatformList("de"), teleparty: "Netflix, Disney+, Hulu, HBO Max, Amazon, YouTube und mehr", watch2gether: "YouTube, Vimeo und mehr; Netflix, Amazon & Disney+ über die Erweiterung", discord: "Geteilte App oder geteilter Bildschirm" } },
	{ feature: "Zusammen schauen", values: { anidachi: "Synchrone Player", teleparty: "Synchrone Player", watch2gether: "Gemeinsamer Raum-Player", discord: "Bildschirm teilen" } },
	{ feature: "Chat & Reaktionen", values: { anidachi: "Direkt auf dem Video", teleparty: "Chat-Seitenleiste · Eigener Chat (Premium)", watch2gether: "Text-Chat im Raum", discord: "Kanal oder DM · Reaktionen auf Nachrichten" } },
	{ feature: "Sprache & Video", values: { anidachi: "Eingebaut", teleparty: "Premium", watch2gether: "Webcams", discord: "Eingebaut" } },
	{ feature: "Einladungen", values: { anidachi: "Freunde, Gruppen & Links", teleparty: "Party-Link", watch2gether: "Raum-Link, ohne Konto", discord: "Server oder Anruf" } },
	{ feature: "Schaufortschritt", values: { anidachi: "Speichern mit Plus / Pro", teleparty: "Nicht angegeben", watch2gether: "Nicht angegeben", discord: "Nicht angegeben" } },
];

const rowsPt = [
  ["Plataformas","Netflix, Prime Video, Disney+, Hulu no Disney+, HBO Max, YouTube e Crunchyroll","Netflix, Disney+, Hulu, HBO Max, Amazon, YouTube e outras","YouTube, Vimeo e outras. Netflix, Amazon e Disney+ com a extensão","Aplicativo ou tela compartilhada"],
  ["Como assistir","Players sincronizados","Players sincronizados","Player da sala","Compartilhamento de tela"],
  ["Chat e reações","No vídeo","Chat lateral e chat personalizado no Premium","Chat da sala","Canal ou mensagem direta"],
  ["Voz e vídeo","Integrados","Premium","Webcams","Integrados"],
  ["Convites","Código, link, amigos e grupos","Link","Link sem cadastro","Servidor ou chamada"],
  ["Progresso","Salvo no Plus e no Pro","Não informado","Não informado","Não informado"],
].map(([feature,anidachi,teleparty,watch2gether,discord])=>({feature,values:{anidachi,teleparty,watch2gether,discord}}));

const rowsKo = [
  ["플랫폼", homePlatformList("ko"), "넷플릭스, 디즈니+, Amazon, 유튜브 등", "유튜브, Vimeo 등. 확장 프로그램으로 넷플릭스, Amazon, 디즈니+ 지원", "앱 또는 화면 공유"],
  ["재생", "플레이어 동기화", "플레이어 동기화", "방 내 플레이어", "화면 공유"],
  ["채팅 및 리액션", "영상 위에 표시", "사이드 채팅 및 Premium 맞춤 설정", "방 채팅", "채널 또는 개인 메시지"],
  ["음성 및 영상 통화", "기본 제공", "Premium", "웹캠", "기본 제공"],
  ["초대", "코드, 링크, 친구 및 그룹", "링크", "계정 없이 링크로 참여", "서버 또는 통화"],
  ["시청 진행률", "Plus 또는 Pro로 저장", "명시되지 않음", "명시되지 않음", "명시되지 않음"],
].map(([feature, anidachi, teleparty, watch2gether, discord]) => ({ feature, values: { anidachi, teleparty, watch2gether, discord } }));
const rowsIt = [
  ["Piattaforme", homePlatformList("it"), "Netflix, Disney+, Hulu, HBO Max, Amazon, YouTube e altre", "YouTube, Vimeo e altre. Netflix, Amazon e Disney+ con l’estensione", "App o condivisione dello schermo"],
  ["Riproduzione", "Lettori sincronizzati", "Lettori sincronizzati", "Lettore della stanza", "Condivisione dello schermo"],
  ["Chat e reazioni", "Sul video", "Chat laterale e personalizzazione con Premium", "Chat della stanza", "Canale o messaggi privati"],
  ["Voce e video", "Integrati", "Premium", "Webcam", "Integrati"],
  ["Inviti", "Codice, link, amici e gruppi", "Link", "Link senza account", "Server o chiamata"],
  ["Progressi", "Salvati con Plus o Pro", "Non specificato", "Non specificato", "Non specificato"],
].map(([feature, anidachi, teleparty, watch2gether, discord]) => ({ feature, values: { anidachi, teleparty, watch2gether, discord } }));
const rowsFr = [
  ["Plateformes", homePlatformList("fr"), "Netflix, Disney+, Hulu, HBO Max, Amazon, YouTube et d’autres", "YouTube, Vimeo et d’autres. Netflix, Amazon et Disney+ avec l’extension", "Application ou partage d’écran"],
  ["Lecture", "Lecteurs synchronisés", "Lecteurs synchronisés", "Lecteur du salon", "Partage d’écran"],
  ["Chat et réactions", "Sur la vidéo", "Chat latéral et personnalisation avec Premium", "Chat du salon", "Canal ou messages privés"],
  ["Voix et vidéo", "Intégrées", "Premium", "Webcams", "Intégrées"],
  ["Invitations", "Code, lien, amis et groupes", "Lien", "Lien sans compte", "Serveur ou appel"],
  ["Progression", "Enregistrée avec Plus ou Pro", "Non précisé", "Non précisé", "Non précisé"],
].map(([feature, anidachi, teleparty, watch2gether, discord]) => ({ feature, values: { anidachi, teleparty, watch2gether, discord } }));

const rowsEs = [
  ["Plataformas", homePlatformList("es"), "Netflix, Disney+, Hulu, HBO Max, Amazon, YouTube y otras", "YouTube, Vimeo y otras. Netflix, Amazon y Disney+ con la extensión", "Aplicación o pantalla compartida"],
  ["Cómo se ve", "Reproductores sincronizados", "Reproductores sincronizados", "Reproductor de la sala", "Pantalla compartida"],
  ["Chat y reacciones", "Sobre el video", "Chat lateral y chat personalizado en Premium", "Chat de la sala", "Canal o mensajes directos"],
  ["Voz y video", "Integrados", "Premium", "Cámaras web", "Integrados"],
  ["Invitaciones", "Código, enlace, amigos y grupos", "Enlace", "Enlace sin cuenta", "Servidor o llamada"],
  ["Progreso", "Se guarda con Plus o Pro", "Sin información", "Sin información", "Sin información"],
].map(([feature, anidachi, teleparty, watch2gether, discord]) => ({ feature, values: { anidachi, teleparty, watch2gether, discord } }));

const COPY = {
	ko: {
		title: "같이 보기 서비스 비교",
		compareWith: "AniDachi와 비교할 서비스",
		comparing: (name: string) => "AniDachi와 " + name + " 비교",
		caption: "AniDachi, Teleparty, Watch2Gether, 디스코드 화면 공유 기능 비교",
		feature: "기능",
		sources: "출처 및 세부 내용",
		note1: "Teleparty와 디스코드는 2026년 11월 30일, Watch2Gether는 2026년 11월 23일에 확인했어요. ‘명시되지 않음’은 해당 출처에서 이 기능을 언급하지 않았다는 뜻이에요.",
		note2: "Plus와 Pro에서는 시청 진행률을 저장해요. Free에서도 기존 기록을 확인하고 이어 볼 수 있어요. 재생을 동기화하려면 참여자 모두 해당 작품을 재생할 수 있어야 해요.",
		sourcesList: "비교 자료 출처",
		plans: "요금제 보기",
		plansHref: "/ko/pricing",
	},
	it: {
		title: "Confronta le soluzioni per guardare video insieme",
		compareWith: "Confronta AniDachi con",
		comparing: (name: string) => "Confronto tra AniDachi e " + name,
		caption: "Funzioni di AniDachi, Teleparty, Watch2Gether e condivisione dello schermo su Discord.",
		feature: "Funzione",
		sources: "Fonti e dettagli",
		note1: "Abbiamo consultato Teleparty e Discord il 30 novembre 2026 e Watch2Gether il 23 novembre 2026. «Non specificato» indica che la fonte citata non menziona la funzione.",
		note2: "Plus e Pro salvano i progressi. Con Free puoi consultare la cronologia e riprendere un video. Per sincronizzare i lettori tutti devono avere accesso al contenuto.",
		sourcesList: "Fonti del confronto",
		plans: "Vedi i piani",
		plansHref: "/it/prezzi",
	},
	fr: {
		title: "Compare les solutions pour regarder des vidéos ensemble",
		compareWith: "Comparer AniDachi avec",
		comparing: (name: string) => "Comparaison entre AniDachi et " + name,
		caption: "Fonctionnalités d’AniDachi, de Teleparty, de Watch2Gether et du partage d’écran sur Discord.",
		feature: "Fonctionnalité",
		sources: "Sources et détails",
		note1: "Nous avons consulté Teleparty et Discord le 30 novembre 2026 et Watch2Gether le 23 novembre 2026. « Non précisé » indique que la source citée ne mentionne pas cette fonction.",
		note2: "Plus et Pro enregistrent ta progression. Avec Free, tu peux consulter ton historique et reprendre une vidéo. Chaque personne doit avoir accès au contenu pour synchroniser les lecteurs.",
		sourcesList: "Sources du comparatif",
		plans: "Voir les formules",
		plansHref: "/fr/tarifs",
	},
	es: {
		title: "Compara AniDachi con otras opciones para ver videos juntos",
		compareWith: "Comparar AniDachi con",
		comparing: (name: string) => "Comparación de AniDachi con " + name,
		caption: "Funciones de AniDachi, Teleparty, Watch2Gether y pantalla compartida de Discord.",
		feature: "Función",
		sources: "Fuentes y detalles",
		note1: "Consultamos Teleparty y Discord el 30 de noviembre de 2026 y Watch2Gether el 23 de noviembre de 2026. «Sin información» indica que la fuente enlazada no documenta esa función.",
		note2: "Plus y Pro guardan tu progreso. Con Free puedes consultar el historial guardado y reanudar videos. Cada participante necesita acceso al contenido para sincronizar los reproductores.",
		sourcesList: "Fuentes de la comparación",
		plans: "Ver planes",
		plansHref: "/es/precios",
	},
	en: {
		title: "How AniDachi compares on Netflix, Crunchyroll and more",
		compareWith: "Compare AniDachi with",
		comparing: (name: string) => `Comparing AniDachi with ${name}.`,
		caption: "Watch party features compared with Teleparty, Watch2Gether and Discord screen sharing.",
		feature: "Feature",
		sources: "Sources & details",
		note1: "Teleparty and Discord checked on November 30, 2026; Watch2Gether on November 23, 2026. “Not listed” means the linked product information does not document the feature. Discord is compared using screen sharing.",
		note2: "AniDachi saves progress on Plus and Pro. Your saved history and resume remain available on Free. Everyone needs their own access to the video when using synchronized players.",
		sourcesList: "Comparison sources",
		plans: "Explore plans",
		plansHref: "/pricing",
	},
  "pt-BR": {
    title:"AniDachi e outros apps de watch party, comparados", compareWith:"Comparar o AniDachi com",comparing:(name:string)=>"Comparando o AniDachi com "+name+".",
    caption:"Recursos do AniDachi, Teleparty, Watch2Gether e Discord.",feature:"Recurso",sources:"Fontes e detalhes",
    note1:"Teleparty e Discord foram consultados em 30 de novembro de 2026 e Watch2Gether em 23 de novembro de 2026. Quando a documentação não menciona um recurso, indicamos que ele não foi informado. No Discord, consideramos o compartilhamento de tela.",
    note2:"O AniDachi salva seu progresso nos planos Plus e Pro. No Free, você ainda pode retomar vídeos já salvos. Cada pessoa precisa de acesso ao vídeo para assistir em sincronia.",
    sourcesList:"Fontes da comparação",plans:"Conheça os planos",plansHref:"/pt-br/planos"
  },
	de: {
		title: "AniDachi im Vergleich",
		compareWith: "AniDachi vergleichen mit",
		comparing: (name: string) => `AniDachi im Vergleich mit ${name}.`,
		caption: "Watchparty-Funktionen im Browser im Vergleich mit Bildschirmteilen auf Discord.",
		feature: "Funktion",
		sources: "Quellen & Details",
		note1: "Teleparty und Discord geprüft am 30. November 2026, Watch2Gether am 23. November 2026. „Nicht angegeben“ heißt, dass die verlinkten Produktinfos die Funktion nicht beschreiben. Discord wird mit Bildschirmteilen verglichen.",
		note2: "AniDachi speichert den Fortschritt mit Plus und Pro. Gespeicherter Verlauf und Fortsetzen bleiben mit Free verfügbar. Bei synchronen Playern braucht jeder eigenen Zugriff auf das Video.",
		sourcesList: "Quellen des Vergleichs",
		plans: "Pläne ansehen",
		plansHref: "#pricing",
	},
} as const;

export function CompareTable({ locale = "en" }: { locale?: PageLocale } = {}) {
	const copy = COPY[locale];
	const de = locale === "de";
	const translated = { ko: rowsKo, it: rowsIt, fr: rowsFr, es: rowsEs, de: ROWS_DE, "pt-BR": rowsPt, en: undefined }[locale];
	const shownRows = translated ? rows.map((row, i) => ({ ...row, ...translated[i] })) : rows;
	const [selected, setSelected] = useState<Alternative>("teleparty");
	const selectedLabel = alternatives.find(
		(item) => item.id === selected,
	)!.label;
	return (
		<section
			id="compare"
			className={styles.section}
			aria-labelledby="compare-title"
		>
			<div className={styles.container}>
				<header className={styles.header}>
					<h2 id="compare-title">{copy.title}</h2>
				</header>
				<div
					className={styles.selector}
					role="group"
					aria-label={copy.compareWith}
				>
					{alternatives.map((product) => (
						<button
							key={product.id}
							type="button"
							aria-label={product.label}
							aria-pressed={selected === product.id}
							aria-controls="home-comparison"
							onClick={() => setSelected(product.id)}
						>
							{product.shortLabel}
						</button>
					))}
				</div>
				<p
					className={styles.selectionStatus}
					aria-live="polite"
					aria-atomic="true"
				>
					{copy.comparing(selectedLabel)}
				</p>
				<table className={styles.table} id="home-comparison">
					<caption className="sr-only">
						{copy.caption}
					</caption>
					<thead>
						<tr>
							<th scope="col" className={styles.featureHeading}>
								<span className="sr-only">{copy.feature}</span>
							</th>
							<th scope="col" className={styles.ours}>
								<span className={styles.brandHeading}>
									<AnidachiLogo size={24} aria-hidden />
									<span>AniDachi</span>
								</span>
							</th>
							{alternatives.map((product) => (
								<th
									key={product.id}
									scope="col"
									className={styles.alternative}
									data-selected={selected === product.id}
									aria-label={product.label}
								>
									<span className={styles.fullLabel}>{product.label}</span>
									<span className={styles.shortLabel} aria-hidden="true">
										{product.shortLabel}
									</span>
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{shownRows.map((row) => (
							<tr key={row.feature}>
								<th scope="row">
									<span className={styles.featureLabel}>
										<row.icon size={19} strokeWidth={1.5} aria-hidden="true" />
										<span>{row.feature}</span>
									</span>
								</th>
								<td className={styles.ours}>{row.values.anidachi}</td>
								{alternatives.map((product) => (
									<td
										key={product.id}
										className={styles.alternative}
										data-selected={selected === product.id}
									>
										{row.values[product.id]}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
				<div className={styles.footer}>
					<details className={styles.notes}>
						<summary>
							{copy.sources} <ChevronDown size={15} aria-hidden="true" />
						</summary>
						<div className={styles.notesContent}>
							<p>{copy.note1}</p>
							<p>{copy.note2}</p>
							<ul aria-label={copy.sourcesList}>
								{alternatives.map((product) => (
									<li key={product.id}>
										<a
											href={product.source}
											target="_blank"
											rel="noopener noreferrer"
										>
											{product.label}
										</a>
									</li>
								))}
								<li>
									<a
										href="https://dev.teleparty.com/premium"
										target="_blank"
										rel="noopener noreferrer"
									>
										Teleparty Premium
									</a>
								</li>
								<li>
									<a
										href="https://support.discord.com/hc/en-us/articles/12102061808663-Reactions-and-Super-Reactions-FAQ"
										target="_blank"
										rel="noopener noreferrer"
									>
										{locale === "ko" ? "디스코드 리액션" : "Discord reactions"}
									</a>
								</li>
							</ul>
						</div>
					</details>
					<Link
						href={copy.plansHref}
						className={styles.planLink}
						onClick={() => {
							trackConversion("cta_click", {
								page_path: locale === "en" ? "/" : "/" + locale.toLowerCase(),
								page_template: inferPageTemplateFromPath(locale === "en" ? "/" : "/" + locale.toLowerCase()),
								placement: "home_compare",
								cta_variant: "compare_pricing",
							});
						}}
					>
						{copy.plans} <ArrowRight size={17} aria-hidden="true" />
					</Link>
				</div>
			</div>
		</section>
	);
}
