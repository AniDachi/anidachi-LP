"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isUnreleasedPath } from "@/lib/hreflang";
import type { PageLocale } from "@/lib/locale/ui-strings";
import styles from "./platform-watch-party.module.css";

/**
 * Homepage platform tabs, styled like the "30 free minutes a day" section.
 *
 * English (owner, 15 Dec 2026, ANI-38/ANI-7): Crunchyroll is the default tab and the only real
 * H2, because the English homepage is the page Google shows for Crunchyroll searches. Each other
 * platform's "<P> watch party" search belongs to its hub (lib/seo-onpage/targets.ts,
 * ownedElsewhere), so those titles are styled text, not headings.
 *
 * German and Brazilian (ANI-113, 16 Dec 2026): the tabs follow local demand.
 * - Keyword Planner monthly searches, Netflix / Prime Video / Crunchyroll / Disney+ / YouTube / HBO Max:
 *   - Germany, Austria, Switzerland: about 2,140 / 430 / 420 / 230 / 230 / 30.
 *   - Brazil: about 2,340 / 180 / 160 / 70 / 50 / 20.
 * - Netflix is the default tab. No Hulu, because it isn't sold in either market.
 * - The localized homepages rank for no platform search, so no tab title is a heading. The
 *   section has one neutral H2, and each tab links its local hub.
 * - The Teleparty rows leave out the USD price: EUR and BRL pricing hasn't been checked.
 *
 * Facts come from each hub page (dates checked there), from pricing-copy (Free: 30 minutes a day,
 * up to 4 people) and from Teleparty's support FAQ (free services and Premium, read 15 Dec 2026).
 */
type Platform = {
	id: string;
	name: string;
	hub: string;
	/** Link text for the hub. Defaults to the locale's guide label. */
	guide?: string;
	description: ReactNode;
	own: { label: string; value: string };
	teleparty: string;
	secondary?: { href: string; label: string };
};

type Copy = {
	/** Neutral section H2 for the localized homepages. English uses the Crunchyroll panel title. */
	heading?: string;
	tablist: string;
	title: (name: string) => ReactNode;
	guide: (name: string) => string;
	compare: (name: string) => string;
	ours: ReactNode;
	note: string;
	platforms: Platform[];
};

const FREE_LINE = "The Free plan covers 30 minutes a day for up to 4 people.";
const TELEPARTY_FREE = "Free with text chat; voice and video need Premium";

const EN: Copy = {
	tablist: "Watch party by streaming service",
	title: (name) => (
		<>
			{name} watch party.
			<br />
			<span>Free to host.</span>
		</>
	),
	guide: (name) => `${name} watch party guide`,
	compare: (name) => `Ways to watch ${name} together`,
	ours: <><strong>Free plan</strong>, calls included, desktop Chrome</>,
	note: "Teleparty details from its support page, checked 15 Dec 2026.",
	platforms: [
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
	],
};

const DE_FREE = "Mit Free habt ihr 30 Minuten am Tag für bis zu 4 Personen.";
const DE_TELEPARTY_FREE = "Kostenlos mit Textchat; Sprach- und Videoanruf nur mit Premium";
const DE_SYNC = "und AniDachi hält den Raum synchron";

const DE: Copy = {
	heading: "Watchparty für jeden Streamingdienst",
	tablist: "Watchparty nach Streamingdienst",
	title: (name) => (
		<>
			{name} Watchparty.
			<br />
			<span>Kostenlos starten.</span>
		</>
	),
	guide: (name) => `${name} Watchparty: Anleitung`,
	compare: (name) => `So schaut ihr ${name} zusammen`,
	ours: <><strong>Free-Plan</strong>, Anrufe inklusive, Chrome am Computer</>,
	note: "Teleparty-Angaben von der Support-Seite von Teleparty, geprüft am 15. Dezember 2026.",
	platforms: [
		{
			id: "netflix",
			name: "Netflix",
			hub: "/de/netflix-watchparty",
			description: <>Netflix hat keine eingebaute Watchparty. Jede Person spielt den Titel im eigenen Netflix-Konto ab, {DE_SYNC}, mit Chat, Reaktionen, Sprach- und Videoanruf. {DE_FREE}</>,
			teleparty: DE_TELEPARTY_FREE,
			own: { label: "Netflix selbst", value: "Keine Funktion. Netflix Party war die Erweiterung eines Drittanbieters, heute Teleparty" },
			secondary: { href: "/de/netflix-auf-discord-streamen", label: "Netflix auf Discord streamen" },
		},
		{
			id: "prime-video",
			name: "Prime Video",
			hub: "/de/prime-video-watchparty",
			description: <>Amazon hat die eigene Watch Party 2024 eingestellt. Jede Person spielt den Titel im eigenen Prime-Video-Konto ab, {DE_SYNC}, Werbung eingeschlossen, mit Chat und Anrufen. {DE_FREE}</>,
			teleparty: DE_TELEPARTY_FREE,
			own: { label: "Amazon Watch Party", value: "2024 aus Prime Video entfernt" },
		},
		{
			id: "crunchyroll",
			name: "Crunchyroll",
			hub: "/de/crunchyroll-watchparty",
			description: <>Jede Person schaut die Folge im eigenen Crunchyroll-Konto, {DE_SYNC}, mit Chat, Reaktionen, Sprach- und Videoanruf. {DE_FREE}</>,
			teleparty: "Crunchyroll hosten geht nur mit Premium",
			own: { label: "Crunchyroll SharePlay", value: "Nur iPhone, iPad und Apple TV, in einem FaceTime-Anruf" },
		},
		{
			id: "disney-plus",
			name: "Disney+",
			hub: "/de/disney-plus-watchparty",
			description: <>Disney+ hat GroupWatch 2023 eingestellt. Jede Person spielt den Titel im eigenen Disney+-Konto ab, {DE_SYNC}, Werbung eingeschlossen, mit Chat und Anrufen. {DE_FREE}</>,
			teleparty: DE_TELEPARTY_FREE,
			own: { label: "Disney+ GroupWatch", value: "Im September 2023 entfernt" },
		},
		{
			id: "youtube",
			name: "YouTube",
			hub: "/de/youtube-watchparty",
			description: <>YouTube hat am Computer keinen Button zum gemeinsamen Schauen. Jede Person schaut im eigenen Player, mit dem eigenen YouTube Premium, {DE_SYNC}, mit Chat und Anrufen. {DE_FREE}</>,
			teleparty: DE_TELEPARTY_FREE,
			own: { label: "YouTube SharePlay", value: "Nur iPhone und iPad, gestartet von einem Premium-Mitglied" },
		},
		{
			id: "hbo-max",
			name: "HBO Max",
			hub: "/de/hbo-max-watchparty",
			description: <>Das SharePlay von HBO Max braucht Apple-Geräte und ein werbefreies Abo. AniDachi läuft auf hbomax.com in Chrome am Computer, mit jedem Abo, Werbung eingeschlossen, mit Chat und Anrufen. {DE_FREE}</>,
			teleparty: DE_TELEPARTY_FREE,
			own: { label: "HBO Max SharePlay", value: "Nur Apple-Geräte und werbefreie Abos" },
		},
	],
};

const PT_FREE = "No plano Free, são 30 minutos por dia para até 4 pessoas.";
const PT_TELEPARTY_FREE = "Grátis com chat de texto; voz e vídeo só no Premium";
const PT_SYNC = "e o AniDachi mantém a sala em sincronia";

// Link text matches each Brazilian hub's H1 (lib/locale/pt-hubs.ts).
const PT: Copy = {
	heading: "Watch party em qualquer streaming",
	tablist: "Watch party por serviço de streaming",
	title: (name) => (
		<>
			Watch party {name}.
			<br />
			<span>Crie de graça.</span>
		</>
	),
	guide: (name) => `Watch Party ${name}: guia`,
	compare: (name) => `Como assistir ${name} junto`,
	ours: <><strong>Plano Free</strong>, chamadas incluídas, Chrome no computador</>,
	note: "Dados do Teleparty da página de suporte dele, conferidos em 15 de dezembro de 2026.",
	platforms: [
		{
			id: "netflix",
			name: "Netflix",
			hub: "/pt-br/netflix-watch-party",
			description: <>A Netflix não tem watch party própria. Cada pessoa dá o play na própria conta da Netflix, {PT_SYNC}, com chat, reações, voz e vídeo. {PT_FREE}</>,
			teleparty: PT_TELEPARTY_FREE,
			own: { label: "Opção da Netflix", value: "Nenhuma. A Netflix Party era uma extensão de terceiros, hoje Teleparty" },
			secondary: { href: "/pt-br/como-transmitir-netflix-no-discord", label: "Como transmitir Netflix no Discord" },
		},
		{
			id: "prime-video",
			name: "Prime Video",
			hub: "/pt-br/prime-video-watch-party",
			guide: "Watch Party no Prime Video: guia",
			description: <>A Amazon acabou com a Watch Party do Prime Video em 2024. Cada pessoa dá o play na própria conta, {PT_SYNC}, com anúncios, chat e chamadas. {PT_FREE}</>,
			teleparty: PT_TELEPARTY_FREE,
			own: { label: "Watch Party da Amazon", value: "Removida do Prime Video em 2024" },
		},
		{
			id: "crunchyroll",
			name: "Crunchyroll",
			hub: "/pt-br/crunchyroll-watch-party",
			guide: "Crunchyroll Party: guia",
			description: <>Cada pessoa assiste ao episódio na própria conta da Crunchyroll, {PT_SYNC}, com chat, reações, voz e vídeo. {PT_FREE}</>,
			teleparty: "Criar sala na Crunchyroll só no Premium",
			own: { label: "SharePlay da Crunchyroll", value: "Só iPhone, iPad e Apple TV, em uma chamada do FaceTime" },
		},
		{
			id: "disney-plus",
			name: "Disney+",
			hub: "/pt-br/disney-plus-watch-party",
			guide: "Watch Party Disney Plus: guia",
			description: <>O Disney+ tirou o GroupWatch em 2023. Cada pessoa dá o play na própria conta, {PT_SYNC}, com anúncios, chat e chamadas. {PT_FREE}</>,
			teleparty: PT_TELEPARTY_FREE,
			own: { label: "GroupWatch do Disney+", value: "Removido em setembro de 2023" },
		},
		{
			id: "youtube",
			name: "YouTube",
			hub: "/pt-br/youtube-watch-party",
			guide: "Watch Party no YouTube: guia",
			description: <>No computador, o YouTube não tem botão para assistir junto. Cada pessoa assiste no próprio player, com o próprio YouTube Premium, {PT_SYNC}, com chat e chamadas. {PT_FREE}</>,
			teleparty: PT_TELEPARTY_FREE,
			own: { label: "SharePlay do YouTube", value: "Só iPhone e iPad, iniciado por um assinante Premium" },
		},
		{
			id: "hbo-max",
			name: "HBO Max",
			hub: "/pt-br/hbo-max-watch-party",
			description: <>O SharePlay da HBO Max exige aparelhos Apple e um plano sem anúncios. O AniDachi funciona no hbomax.com, no Chrome do computador, em qualquer plano, com chat e chamadas. {PT_FREE}</>,
			teleparty: PT_TELEPARTY_FREE,
			own: { label: "SharePlay da HBO Max", value: "Só aparelhos Apple e planos sem anúncios" },
		},
	],
};

const koFree = "무료 채팅 제공. 음성 및 영상 통화는 Premium 필요";
const itFree = "Chat di testo gratuita. Voce e video con Premium";
const frFree = "Chat écrit gratuit. Voix et vidéo avec Premium";
// HBO Max and Hulu aren't sold in South Korea. The Prime Video and Disney+ guides are hidden from
// search, so those tabs link to the install page.
const KO: Copy = {
	heading: "플랫폼별로 같이 보는 방법",
	tablist: "플랫폼 선택",
	title: (name) => <>친구와 {name} 같이보기<br /><span>무료로 시작하세요.</span></>,
	guide: (name) => name + " 같이보기 가이드",
	compare: (name) => name + " 같이 보는 방법 비교",
	ours: <><strong>Free 요금제</strong> 컴퓨터의 Chrome에서 통화 지원</>,
	note: "2026년 12월 15일에 확인한 Teleparty 도움말 기준이에요.",
	platforms: [
		{
			id: "netflix", name: "넷플릭스", hub: "/ko/netflix-watch-party",
			description: "각자 본인 계정으로 같은 영화를 여세요. AniDachi로 재생을 동기화하고 채팅, 리액션과 통화를 즐길 수 있어요. Free에서는 최대 4명이 하루 30분 동안 같이 볼 수 있어요.",
			teleparty: koFree,
			own: { label: "넷플릭스 자체 기능", value: "없어요. 넷플릭스 파티(Netflix Party)는 다른 회사의 확장 프로그램이고 지금은 텔레파티(Teleparty)예요." },
			secondary: { href: "/ko/guides/how-to-screen-share-netflix-on-discord", label: "디스코드 넷플릭스 화면공유" },
		},
		{
			id: "prime-video", name: "Prime Video", hub: "/ko/extension", guide: "AniDachi 설치하기",
			description: "모두 시청할 수 있는 작품을 골라 링크를 공유하세요. 각자 자신의 Prime Video 계정으로 영상을 재생해요.",
			teleparty: koFree,
			own: { label: "Amazon Watch Party", value: "2024년 Prime Video에서 서비스 종료" },
		},
		{
			id: "crunchyroll", name: "크런치롤", hub: "/ko/watch-crunchyroll-together",
			description: "친구와 에피소드를 공유하세요. 각자 음성과 자막을 선택할 수 있고 AniDachi가 재생 위치를 맞춰 줘요.",
			teleparty: "크런치롤 방을 만들려면 Premium 필요",
			own: { label: "크런치롤 SharePlay", value: "FaceTime 통화 중 iPhone, iPad, Apple TV에서만 가능" },
		},
		{
			id: "disney-plus", name: "디즈니+", hub: "/ko/extension", guide: "AniDachi 설치하기",
			description: "Chrome 확장 프로그램으로 디즈니+에서 방을 만드세요. 탭을 바꾸지 않고 영상 위에서 채팅하고 리액션을 보낼 수 있어요.",
			teleparty: koFree,
			own: { label: "디즈니+ GroupWatch", value: "2023년 9월 서비스 종료" },
		},
		{
			id: "youtube", name: "유튜브", hub: "/ko/watch-youtube-together",
			description: "유튜브 영상의 전체 시청 페이지를 열고 친구를 초대하세요. 광고가 끝나면 재생이 다시 동기화돼요.",
			teleparty: koFree,
			own: { label: "유튜브 SharePlay", value: "iPhone과 iPad만 지원하며 Premium 회원이 시작해야 해요." },
		},
	],
};
const IT: Copy = {
	heading: "Come guardare insieme su ogni piattaforma",
	tablist: "Scegli una piattaforma",
	title: (name) => <>Guardate {name} insieme.<br /><span>Inizia gratis.</span></>,
	guide: (name) => "Guida a " + name,
	compare: (name) => "Modi per guardare " + name + " insieme",
	ours: <><strong>Piano Free</strong> con chiamate in Chrome sul computer</>,
	note: "Informazioni dalla guida di Teleparty consultata il 15 dicembre 2026.",
	platforms: [
		{
			id: "netflix", name: "Netflix", hub: "/it/netflix-watch-party",
			description: "Aprite lo stesso film con i vostri account. AniDachi sincronizza la riproduzione e aggiunge chat, reazioni e chiamate. Free include 30 minuti al giorno per un massimo di 4 persone.",
			teleparty: itFree,
			own: { label: "Netflix", value: "Nessuna funzione integrata. Netflix Party era un’estensione indipendente che oggi si chiama Teleparty." },
			secondary: { href: "/it/come-streammare-netflix-su-discord", label: "Guardare Netflix con Discord" },
		},
		{
			id: "prime-video", name: "Prime Video", hub: "/it/prime-video-watch-party",
			description: "Scegli un titolo disponibile per tutto il gruppo e condividi il link. Ognuno avvia il video dal proprio account Prime Video.",
			teleparty: itFree,
			own: { label: "Amazon Watch Party", value: "Rimosso da Prime Video nel 2024" },
		},
		{
			id: "crunchyroll", name: "Crunchyroll", hub: "/it/crunchyroll-watch-party",
			description: "Condividi l’episodio con gli amici. Ognuno sceglie la traccia audio e i sottotitoli. AniDachi sincronizza i lettori.",
			teleparty: "Serve Premium per creare una stanza Crunchyroll",
			own: { label: "SharePlay su Crunchyroll", value: "Solo su iPhone, iPad e Apple TV durante una chiamata FaceTime" },
		},
		{
			id: "disney-plus", name: "Disney+", hub: "/it/disney-plus-watch-party",
			description: "Crea una stanza su Disney+ con l’estensione per Chrome. Chatta e reagisci sul video senza cambiare scheda.",
			teleparty: itFree,
			own: { label: "GroupWatch di Disney+", value: "Rimosso a settembre 2023" },
		},
		{
			id: "youtube", name: "YouTube", hub: "/it/youtube-watch-party",
			description: "Apri la pagina completa di un video YouTube e invita gli amici. La riproduzione si risincronizza dopo la pubblicità.",
			teleparty: itFree,
			own: { label: "SharePlay su YouTube", value: "Solo su iPhone e iPad. Un utente Premium avvia la visione." },
		},
		{
			id: "hbo-max", name: "HBO Max", hub: "/it/hbo-max-watch-party",
			description: "Guarda una serie con gli amici. Tutti devono avere accesso allo stesso episodio nella propria area geografica.",
			teleparty: itFree,
			own: { label: "SharePlay su HBO Max", value: "Solo su dispositivi Apple con un abbonamento senza pubblicità" },
		},
	],
};
const FR: Copy = {
	heading: "Comment regarder ensemble sur chaque plateforme",
	tablist: "Choisis une plateforme",
	title: (name) => <>Regardez {name} ensemble.<br /><span>Commence gratuitement.</span></>,
	guide: (name) => "Guide " + name,
	compare: (name) => "Solutions pour regarder " + name + " ensemble",
	ours: <><strong>Formule Free</strong> avec appels dans Chrome sur ordinateur</>,
	note: "Informations issues de l’aide de Teleparty consultée le 15 décembre 2026.",
	platforms: [
		{
			id: "netflix", name: "Netflix", hub: "/fr/netflix-watch-party",
			description: "Ouvrez le même film sur vos comptes respectifs. AniDachi synchronise la lecture et ajoute le chat, les réactions et les appels. Free inclut 30 minutes par jour pour 4 personnes maximum.",
			teleparty: frFree,
			own: { label: "Netflix", value: "Pas de fonction intégrée. Netflix Party était une extension indépendante qui s’appelle aujourd’hui Teleparty." },
			secondary: { href: "/fr/netflix-sur-discord", label: "Regarder Netflix avec Discord" },
		},
		{
			id: "prime-video", name: "Prime Video", hub: "/fr/prime-video-watch-party",
			description: "Choisis un titre disponible pour tout le groupe et partage le lien. Chacun lance la vidéo depuis son propre compte Prime Video.",
			teleparty: frFree,
			own: { label: "Amazon Watch Party", value: "Retiré de Prime Video en 2024" },
		},
		{
			id: "crunchyroll", name: "Crunchyroll", hub: "/fr/crunchyroll-watch-party",
			description: "Partage l’épisode avec tes amis. Chacun choisit sa piste audio et ses sous-titres, AniDachi synchronise les lecteurs.",
			teleparty: "Premium est nécessaire pour créer un salon Crunchyroll",
			own: { label: "SharePlay sur Crunchyroll", value: "Uniquement sur iPhone, iPad et Apple TV lors d’un appel FaceTime" },
		},
		{
			id: "disney-plus", name: "Disney+", hub: "/fr/disney-plus-watch-party",
			description: "Crée un salon sur Disney+ avec l’extension Chrome. Discute et réagis sur la vidéo sans changer d’onglet.",
			teleparty: frFree,
			own: { label: "GroupWatch de Disney+", value: "Retiré en septembre 2023" },
		},
		{
			id: "youtube", name: "YouTube", hub: "/fr/youtube-watch-party",
			description: "Ouvre la page complète d’une vidéo YouTube et invite tes amis. La lecture se resynchronise après les publicités.",
			teleparty: frFree,
			own: { label: "SharePlay sur YouTube", value: "Uniquement sur iPhone et iPad. Un membre Premium lance la séance." },
		},
		{
			id: "hbo-max", name: "HBO Max", hub: "/fr/hbo-max-watch-party",
			description: "Regarde une série avec tes amis. Chacun doit avoir accès au même épisode dans sa région.",
			teleparty: frFree,
			own: { label: "SharePlay sur HBO Max", value: "Uniquement sur les appareils Apple avec un abonnement sans publicité" },
		},
	],
};

const esFree = "Gratis con chat de texto. Voz y video con Premium";
const ES: Copy = {
	heading: "Cómo ver videos juntos en cada plataforma",
	tablist: "Elige una plataforma",
	title: (name) => <>Ver {name} juntos.<br /><span>Empieza gratis.</span></>,
	guide: (name) => "Guía de " + name,
	compare: (name) => "Opciones para ver " + name + " juntos",
	ours: <><strong>Plan Free</strong> con llamadas en Chrome para computadora</>,
	note: "Información de la página de ayuda de Teleparty consultada el 15 de diciembre de 2026.",
	platforms: [
		{
			id: "netflix", name: "Netflix", hub: "/es/netflix-watch-party",
			description: "Abre la misma película en cada cuenta. AniDachi sincroniza la reproducción y añade chat, reacciones y llamadas. Free incluye 30 minutos diarios para hasta 4 personas.",
			teleparty: esFree,
			own: { label: "Netflix", value: "Sin función propia. Netflix Party era una extensión independiente que hoy se llama Teleparty." },
			secondary: { href: "/es/como-transmitir-netflix-en-discord", label: "Ver Netflix con Discord" },
		},
		{
			id: "prime-video", name: "Prime Video", hub: "/es/prime-video-watch-party",
			description: "Elige un título disponible para todos y comparte el enlace. Cada uno reproduce el video desde su propia cuenta de Prime Video.",
			teleparty: esFree,
			own: { label: "Amazon Watch Party", value: "Se retiró de Prime Video en 2024" },
		},
		{
			id: "crunchyroll", name: "Crunchyroll", hub: "/es/crunchyroll-watch-party",
			description: "Comparte el episodio con tus amigos. Cada uno elige su audio y subtítulos y AniDachi sincroniza los reproductores.",
			teleparty: "Para crear una sala de Crunchyroll se necesita Premium",
			own: { label: "SharePlay de Crunchyroll", value: "Solo en iPhone, iPad y Apple TV en una llamada de FaceTime" },
		},
		{
			id: "disney-plus", name: "Disney+", hub: "/es/disney-plus-watch-party",
			description: "Crea una sala en Disney+ con la extensión de Chrome. Usa el chat y las reacciones sobre el video sin cambiar de pestaña.",
			teleparty: esFree,
			own: { label: "GroupWatch de Disney+", value: "Se retiró en septiembre de 2023" },
		},
		{
			id: "youtube", name: "YouTube", hub: "/es/youtube-watch-party",
			description: "Abre la página completa de un video de YouTube e invita a tus amigos. Después de los anuncios, la reproducción se vuelve a sincronizar.",
			teleparty: esFree,
			own: { label: "SharePlay de YouTube", value: "Solo en iPhone y iPad. Lo inicia un miembro Premium." },
		},
		{
			id: "hbo-max", name: "HBO Max", hub: "/es/hbo-max-watch-party",
			description: "Mira una serie con tus amigos. Cada uno necesita tener acceso al mismo episodio en su región.",
			teleparty: esFree,
			own: { label: "SharePlay de HBO Max", value: "Solo en dispositivos Apple y con planes sin anuncios" },
		},
	],
};

const COPY: Record<PageLocale, Copy> = { ko: KO, it: IT, fr: FR, es: ES, en: EN, de: DE, "pt-BR": PT };
export function PlatformWatchParty({ locale = "en" }: { locale?: PageLocale } = {}) {
	const copy = COPY[locale];
	const platforms = copy.platforms;
	const en = locale === "en";
	const [active, setActive] = useState(0);
	const tabs = useRef<(HTMLButtonElement | null)[]>([]);

	const select = (index: number) => {
		const next = (index + platforms.length) % platforms.length;
		setActive(next);
		tabs.current[next]?.focus();
	};
	const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
		if (event.key === "ArrowRight") select(active + 1);
		else if (event.key === "ArrowLeft") select(active - 1);
		else if (event.key === "Home") select(0);
		else if (event.key === "End") select(platforms.length - 1);
		else return;
		event.preventDefault();
	};

	return (
		<section
			className={styles.section}
			id={en ? "crunchyroll" : "watch-party"}
			aria-labelledby={en ? "crunchyroll-watch-party-title" : "watch-party-title"}
		>
			<div className={styles.inner}>
				{copy.heading ? (
					<h2 id="watch-party-title" className={styles.heading}>{copy.heading}</h2>
				) : null}
				<div className={styles.tabs} role="tablist" aria-label={copy.tablist}>
					{platforms.map((platform, index) => (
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
				{platforms.map((platform, index) => {
					const title = copy.title(platform.name);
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
								{en && platform.id === "crunchyroll" ? (
									<h2 id="crunchyroll-watch-party-title" className={styles.title}>{title}</h2>
								) : (
									<p className={styles.title}>{title}</p>
								)}
								<p className={styles.description}>{platform.description}</p>
								<div className={styles.actions}>
									{/* A hub from a later release wave isn't live yet in production. */}
									{isUnreleasedPath(platform.hub) ? null : (
										<Link className={styles.primary} href={platform.hub}>
											{platform.guide ?? copy.guide(platform.name)} <ArrowRight size={17} aria-hidden="true" />
										</Link>
									)}
									{platform.secondary ? (
										<Link className={styles.secondary} href={platform.secondary.href}>
											{platform.secondary.label}
										</Link>
									) : null}
								</div>
							</div>
							<figure className={styles.compare} aria-label={copy.compare(platform.name)}>
								<dl>
									<div className={`${styles.row} ${styles.ours}`}>
										<dt>AniDachi</dt>
										<dd>{copy.ours}</dd>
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
								<figcaption className={styles.note}>{copy.note}</figcaption>
							</figure>
						</div>
					);
				})}
			</div>
		</section>
	);
}
