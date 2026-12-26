import { getPlanPolicy } from "@anidachi/protocol";
import { koScreenQuestion } from "./ko-home";
import type { LandingBlock, LandingLocale, LandingPage } from "./landing";

/**
 * Korean platform hubs and the Netflix on Discord guide, on the same blocks as the French and
 * Brazilian pages. Targets: lib/seo-onpage/targets.ts. Keyword Planner exact, Korean, South Korea,
 * 17 Dec 2026: people search "같이보기" (not "함께 보기") and write brands in Hangul. Facts come
 * from the English partner of each page (checked 30 Nov and 1 Dec 2026); the Teleparty price was
 * checked again on 17 Dec 2026. "넷플릭스 파티" stays out of titles and H1s (ANI-37). HBO Max and
 * Hulu aren't sold in South Korea, so their pages (ANI-121, 18 Dec 2026) say so first, point to the
 * services that work here and stay out of koLanding.links.
 */
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const install = {
	name: "AniDachi 설치하기",
	text: "컴퓨터의 Chrome에 확장 프로그램을 추가하고 AniDachi에 로그인하세요. 친구도 똑같이 하면 돼요.",
};
const createRoom = {
	name: "방 만들기",
	text: "플레이어 오른쪽 위에 있는 AniDachi 캡슐을 누르고 ‘방 만들기’를 누르세요.",
};
const invite = (title: string) => ({
	name: "친구 초대하기",
	text: `링크나 6자리 코드를 보내세요. 친구는 무료로 들어와요. 각자 자기 계정으로 ${title} 열면 같은 장면을 동시에 볼 수 있어요.`,
});

const TELEPARTY_SUPPORT = { href: "https://www.teleparty.com/support", label: "텔레파티 고객지원 FAQ" };
const NETFLIX = "/ko/netflix-watch-party";
const CRUNCHYROLL = "/ko/watch-crunchyroll-together";
const YOUTUBE = "/ko/watch-youtube-together";
const DISCORD_GUIDE = "/ko/guides/how-to-screen-share-netflix-on-discord";
const CHECKED = "2026년 11월 30일부터 12월 17일 사이";

const discordScreen = "검게 나올 때가 많음(DRM 영상)";
const TELEPARTY_PRICE = "무료, Premium은 월 6.59달러";
const DISCORD_PRICE = "무료, 고화질은 Nitro 필요";
const hostQuestion = {
	question: "재생은 누가 조작하나요?",
	answer: "방장이 해요. 방장이 재생하거나 멈추거나 다른 장면으로 넘기면 모두의 영상이 따라가요. 잠깐 멈추고 싶으면 채팅이나 통화로 말해 주세요.",
};
const roomGrid = [
	{ title: "각자 자기 계정으로", body: "다른 사람의 화면을 받아 보는 게 아니에요. 각자의 플레이어에서 원본 영상이 나와요." },
	{ title: "통화 포함", body: "채팅, 리액션, 음성 및 영상 통화를 플레이어 옆에서 바로 쓸 수 있어요. 추가 요금은 없어요." },
	{ title: "친구는 무료 참여", body: "방에 들어올 수 있는 인원은 방장의 요금제에 따라 정해져요." },
];
const capsuleHelp = (service: string) => ({
	title: "캡슐이 안 보일 때",
	body: `Chrome에서 확장 프로그램이 켜져 있는지 확인하고 ${service} 탭을 새로고침하세요.`,
});
const browserHelp = { title: "브라우저", body: "컴퓨터의 Chrome을 쓰세요. Safari, Firefox, 모바일 앱에서는 작동하지 않아요." };

export const koLanding: LandingLocale = {
	locale: "ko",
	home: "홈",
	faqLabel: "자주 묻는 질문",
	date: "2026-12-17",
	modified: "2026-12-26",
	rooms: `최대 ${FREE_ROOM}명(Free), ${PLUS_ROOM}명(Plus), ${PRO_ROOM}명(Pro)`,
	free: `Free는 하루 30분, 최대 ${FREE_ROOM}명. Plus와 Pro는 하루 시간 제한 없음`,
	price: {
		id: "price",
		heading: "AniDachi는 무료인가요?",
		toc: "무료인가요?",
		paras: [
			"네, 무료로 시작할 수 있어요. Free에서는 나를 포함해 최대 {FREE_ROOM}명이 들어오는 방을 만들고 하루 30분 동안 같이 볼 수 있어요. 초대받은 친구는 무료로 들어와요. Plus와 Pro는 하루 시간 제한이 없어요. [요금제 비교하기](/ko/pricing).",
		],
	},
	phone: {
		id: "phone",
		heading: "휴대폰이나 TV에서도 되나요?",
		toc: "휴대폰과 TV",
		paras: [
			"아니요. AniDachi는 컴퓨터의 Chrome에서만 작동하고, 휴대폰이나 TV용 앱은 없어요. 휴대폰으로 초대를 받았다면 같은 링크를 컴퓨터에서 열어 주세요.",
		],
	},
	// Each page answers its own questions, as the English hubs do.
	faq: [],
	more: {
		heading: "다른 서비스도 같이 보기",
		intro:
			"AniDachi는 Prime Video와 디즈니+에서도 쓸 수 있어요. 라프텔, 티빙, 쿠팡플레이, 웨이브, 왓챠는 지원하지 않아요. 처음이라면 [온라인 같이보기 시작하기](/ko)부터 읽어 보세요.",
	},
	links: [
		{ href: NETFLIX, label: "넷플릭스 같이보기" },
		{ href: YOUTUBE, label: "유튜브 같이보기" },
		{ href: CRUNCHYROLL, label: "크런치롤 같이보기" },
		{ href: "/ko/disney-plus-watch-party", label: "디즈니플러스 같이보기" },
		{ href: "/ko/prime-video-watch-party", label: "프라임 비디오 같이보기" },
		{ href: "/ko/hulu-watch-party", label: "훌루 같이보기 (디즈니+)" },
		{ href: "/ko/hbo-max-watch-party", label: "HBO Max 같이보기 (한국 미판매)" },
		{ href: DISCORD_GUIDE, label: "디스코드 넷플릭스 화면공유" },
		{ href: "/ko/discord-watch-party", label: "디스코드 유튜브 같이보기" },
		{ href: "/ko/watch-party-app", label: "영화 같이보기 앱" },
		{ href: "/ko/guides/watch2gether-alternatives-for-anime", label: "Watch2Gether 대안" },
	],
	// Not shown: every Korean page passes its own platform list.
	huluLabel: "",
	sources: (checked) => `${checked}에 확인한 출처:`,
	disclaimer: (names) => `AniDachi는 ${names}와 제휴 관계가 아니에요.`,
	affiliates: (name) => `${name}, 텔레파티`,
};

const discordBlock = (service: string): LandingBlock => ({
	id: "discord",
	heading: `디스코드로 ${service} 같이 보기`,
	toc: `디스코드로 ${service} 보기`,
	paras: [
		`디스코드 통화에서 ${service} 화면을 공유하면 친구에게는 소리만 들리고 화면은 검게 나올 때가 많아요. 영상을 보호하는 DRM 때문이에요. 대화는 디스코드로 계속하고, 영상은 각자 자기 계정으로 틀어 AniDachi로 맞추면 돼요.`,
		`화면공유 방법과 시도해 볼 설정은 [디스코드 넷플릭스 화면공유](${DISCORD_GUIDE})에 정리했어요.`,
	],
});

export const koPages = {
	netflix: {
		en: "/netflix-watch-party",
		name: "넷플릭스",
		title: "넷플릭스 같이보기: 친구와 동시시청하는 법",
		description:
			"넷플릭스 같이보기 방법을 알려 드려요. 각자 자기 계정으로 Chrome에서 친구와 넷플릭스 동시시청을 하고 채팅과 통화도 할 수 있어요. 친구는 무료로 참여해요.",
		h1: "넷플릭스 같이보기",
		heroLead: "넷플릭스에는 같이보기 버튼이 없어요. AniDachi를 설치하면 멀리 있는 친구와 같은 장면을 동시에 볼 수 있어요.",
		cta: "넷플릭스 같이보기 시작",
		answer: {
			strong:
				"넷플릭스 같이보기는 컴퓨터의 Chrome에서 AniDachi로 할 수 있어요. 넷플릭스에는 자체 기능이 없어서 확장 프로그램이 필요해요. 각자 자기 넷플릭스 계정으로 같은 작품을 틀면 AniDachi가 재생 위치를 맞춰 줘요.",
			rest: "방에서 채팅, 리액션, 음성 및 영상 통화를 할 수 있고 친구는 무료로 들어와요.",
		},
		howto: {
			heading: "넷플릭스 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{
					name: "넷플릭스에서 작품 열기",
					text: "내 넷플릭스 계정으로 로그인하고 영화나 에피소드를 재생하세요. 주소가 netflix.com/watch/ 뒤에 숫자가 붙은 형태면 돼요.",
				},
				createRoom,
				invite("같은 작품을"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "넷플릭스에 같이보기 기능이 있나요?",
				toc: "자체 기능이 있나요?",
				paras: [
					"없어요. 2026년 11월 30일에 넷플릭스 고객센터를 확인했는데, 여럿이 같이 보거나 재생을 맞추는 기능은 안내하지 않았어요. 그래서 AniDachi나 텔레파티 같은 확장 프로그램을 쓰거나 통화 중에 화면을 공유해야 해요.",
				],
			},
			{
				id: "with-friends",
				heading: "멀리 있는 친구와 넷플릭스 동시시청하기",
				toc: "친구와 동시시청",
				paras: [
					"모두 컴퓨터의 Chrome에서 자기 넷플릭스 계정으로 같은 작품을 여세요. 한 명이 방을 만들고 초대를 보내면 그때부터 모두의 영상이 같은 장면에 맞춰져요. 하나, 둘, 셋을 세고 동시에 재생 버튼을 누를 필요가 없어요.",
					"대화는 방 안의 통화로 해도 되고 디스코드로 해도 돼요. Free 방에는 방장을 포함해 최대 {FREE_ROOM}명이 들어올 수 있어요. 친구가 다른 나라에 있다면 시간을 미리 정하고 시작 몇 분 전에 작품을 열어 두세요.",
				],
			},
			{
				id: "account",
				heading: "모두 넷플릭스 계정이 있어야 하나요?",
				toc: "계정이 필요한가요?",
				paras: [
					"네. 넷플릭스를 동기화하는 확장 프로그램은 모두 같은 방식이에요. 각자의 브라우저가 넷플릭스에서 영상을 직접 불러와요. AniDachi도 텔레파티도 마찬가지예요.",
					"친구에게 비밀번호를 빌려주면 안 되냐고요? 넷플릭스 고객센터는 계정을 한 가구에 사는 사람끼리만 쓰라고 안내해요. 따로 사는 친구는 자기 계정이 있어야 해요. AniDachi 계정은 별개예요. 초대받은 친구는 Free 계정으로 방에 들어올 수 있어요.",
				],
				grid: roomGrid,
			},
			{
				id: "not-working",
				heading: "넷플릭스 같이보기가 안 될 때",
				toc: "안 될 때",
				paras: ["누군가 다른 페이지나 다른 에피소드를 열어 둔 경우가 가장 많아요. 다시 설치하기 전에 아래 항목부터 확인하세요."],
				bullets: [
					{ title: "페이지", body: "AniDachi는 netflix.com/watch/ 재생 화면에서 작동해요. 홈이나 작품 소개 화면이라면 먼저 재생을 누르세요." },
					{ title: "에피소드", body: "시즌과 회차를 서로 말로 확인하세요. 3화와 4화는 맞출 수 없어요." },
					{ title: "나라별 작품", body: "넷플릭스 작품은 나라마다 달라요. 한 명이라도 작품을 찾지 못하면 모두 열 수 있는 작품으로 바꾸세요." },
					{ title: "프로필", body: "키즈 프로필이나 관람 등급 제한 때문에 작품이 안 보일 수 있어요. 작품이 보이는 프로필로 바꾸세요." },
					browserHelp,
					capsuleHelp("넷플릭스"),
				],
			},
			{
				id: "netflix-party",
				heading: "넷플릭스 파티는 어떻게 됐나요?",
				toc: "넷플릭스 파티",
				paras: [
					"넷플릭스 파티(Netflix Party)는 2020년 10월에 텔레파티(Teleparty)로 이름을 바꿨어요. 다른 서비스도 지원하기 시작했기 때문이에요. 넷플릭스가 만든 기능은 아니었고, 플레이어 옆에 채팅창을 붙여 주는 다른 회사의 Chrome 확장 프로그램이었어요.",
					"여기서 말하는 파티는 같은 작품을 동시에 보는 거예요. 계정을 나눠 쓰거나 요금을 나눠 낼 사람을 모으는 파티가 아니에요. 지금 친구와 넷플릭스 파티를 하려면 텔레파티나 AniDachi를 쓰면 돼요. 둘 다 각자 자기 넷플릭스 계정으로 보고 재생 위치만 맞춰요.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, 텔레파티, 디스코드 비교",
				toc: "비교",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "텔레파티" },
						{ id: "discord", label: "디스코드 화면공유" },
					],
					rows: [
						{ feature: "사용 환경", values: { anidachi: "컴퓨터의 Chrome", teleparty: "브라우저, 모바일 앱", discord: "컴퓨터에서 통화" } },
						{ feature: "넷플릭스 화면", values: { anidachi: "각자의 플레이어", teleparty: "각자의 플레이어", discord: discordScreen } },
						{ feature: "음성 및 영상 통화", values: { anidachi: "방에 포함", teleparty: "Premium만 가능", discord: "통화에서 가능" } },
						{ feature: "참여 인원", values: { anidachi: "{ROOMS}", teleparty: "1,000명 이상", discord: "Go Live 방송당 최대 50명" } },
						{ feature: "방장 요금", values: { anidachi: "{FREE}", teleparty: TELEPARTY_PRICE, discord: DISCORD_PRICE } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "텔레파티로 넷플릭스 보기",
				toc: "텔레파티",
				paras: [
					"텔레파티 무료 버전은 넷플릭스 재생을 맞추고 글자 채팅을 지원해요. 음성 및 영상 통화를 하려면 Teleparty Premium이 필요해요. 2026년 12월 17일에 확인한 텔레파티 FAQ 기준으로 월 6.59달러, 연 47.88달러예요.",
					"휴대폰으로 보는 친구가 있거나 인원이 아주 많으면 텔레파티가 맞아요. 통화 요금 없이 얼굴 보고 이야기하면서 보고 싶다면 AniDachi를 쓰세요.",
				],
			},
		],
		after: [discordBlock("넷플릭스")],
		ctaBand: {
			heading: "다음 넷플릭스는 친구와 같이 보세요",
			body: "보고 싶은 영화나 에피소드에서 방을 만들고 초대를 보내세요.",
		},
		faq: [
			{
				question: "넷플릭스 파티는 아직 있나요?",
				answer:
					"그 이름으로는 없어요. 다른 회사가 만든 Chrome 확장 프로그램이었고 2020년부터 텔레파티라고 불러요. 친구와 넷플릭스를 동시에 보려면 텔레파티나 AniDachi를 쓰세요. 각자 자기 넷플릭스 계정으로 보고 재생 위치가 맞춰져요.",
			},
			{
				question: "넷플릭스 파티는 계정을 공유하는 건가요?",
				answer:
					"아니요. 같은 작품을 동시에 보는 거예요. 계정을 나눠 쓰거나 요금을 나눠 내는 파티와는 달라요. 넷플릭스는 계정을 한 가구 안에서만 쓰라고 안내하니, 따로 사는 친구는 자기 계정으로 봐야 해요.",
			},
			{
				question: "휴대폰으로 넷플릭스를 같이 볼 수 있나요?",
				answer:
					"AniDachi로는 안 돼요. 컴퓨터의 Chrome에서만 작동해요. 휴대폰으로 봐야 한다면 텔레파티를 확인해 보세요. 고객지원 페이지에서 Android와 iOS 앱을 안내해요.",
			},
			{
				question: "넷플릭스 같이보기에는 몇 명까지 들어올 수 있나요?",
				answer:
					`방장을 포함해 Free는 ${FREE_ROOM}명, Plus는 ${PLUS_ROOM}명, Pro는 ${PRO_ROOM}명까지예요. 친구는 무료로 들어와요. 카메라는 동시에 4개까지 켤 수 있어요.`,
			},
			{
				question: "영상통화하면서 넷플릭스를 같이 볼 수 있나요?",
				answer:
					"네. AniDachi 방에는 동기화된 플레이어 옆에 음성 및 영상 통화가 있어요. 영화를 보면서 서로 얼굴을 보고 이야기할 수 있어요.",
			},
			{
				question: "친구도 영상을 멈출 수 있나요?",
				answer:
					"AniDachi에서는 방장이 방 전체의 재생, 멈춤, 장면 이동을 조작해요. 친구가 채팅이나 통화로 멈춰 달라고 하면 방장이 모두의 영상을 멈춰요.",
			},
			{
				question: "텔레파티를 쓰려면 모두 넷플릭스가 있어야 하나요?",
				answer:
					"네. 텔레파티 FAQ에 따르면 참여자마다 그 서비스의 계정과 텔레파티 확장 프로그램이나 앱이 필요해요. AniDachi도 마찬가지예요.",
			},
			{
				question: "화면공유하면 넷플릭스가 왜 검게 나오나요?",
				answer:
					"넷플릭스는 영상 캡처를 막아 둬요. 그래서 디스코드나 Zoom 같은 앱으로 화면을 공유하면 친구에게는 검은 화면이 보일 때가 많아요. 각자 자기 넷플릭스 플레이어로 보고 재생만 맞추면 이 문제가 없어요.",
			},
			{
				question: "넷플릭스 파티 확장 프로그램은 어디서 찾나요?",
				answer:
					"Chrome 웹 스토어에서 Teleparty를 검색하세요. 이름이 ‘Netflix Party is now Teleparty’로 되어 있어요. 비슷한 이름의 다른 확장 프로그램도 있으니 teleparty.com으로 연결되는지 확인하세요. AniDachi는 별개의 확장 프로그램이에요.",
			},
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://chromewebstore.google.com/detail/netflix-party-is-now-tele/oocalimimngaihdkbihfgmpkcpnmlaoa", label: "Chrome 웹 스토어의 텔레파티" },
			{ href: "https://help.netflix.com/ko/node/123277", label: "넷플릭스 고객센터: 계정 공유" },
		],
		checked: CHECKED,
		anchor: "넷플릭스 같이보기",
		worksOn: ["넷플릭스", "크런치롤", "유튜브", "디즈니+", "Prime Video"],
	},

	crunchyroll: {
		en: "/watch-crunchyroll-together",
		name: "크런치롤",
		title: "크런치롤 같이보기: 친구와 애니 동시시청",
		description:
			"크런치롤 같이보기로 친구와 애니를 동시에 보세요. 각자 자기 계정으로 Chrome에서 보면서 채팅과 통화도 할 수 있어요. Free로도 방을 만들 수 있어요.",
		h1: "크런치롤 같이보기",
		heroLead: "컴퓨터의 Chrome에서 친구와 애니를 같이 보세요. AniDachi가 재생 위치를 맞춰 주고, 보면서 바로 이야기할 수 있어요.",
		cta: "크런치롤 같이보기 시작",
		answer: {
			strong:
				"크런치롤 같이보기는 컴퓨터의 Chrome에 AniDachi를 설치하면 할 수 있어요. 각자 자기 크런치롤 계정으로 같은 에피소드를 틀면 재생이 맞춰지고 채팅, 리액션, 통화를 할 수 있어요.",
			rest: "크런치롤이 지원하는 방법은 SharePlay인데, FaceTime 통화 중에 iPhone, iPad, Apple TV에서만 돼요.",
		},
		howto: {
			heading: "크런치롤 애니 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{ name: "크런치롤에서 에피소드 열기", text: "crunchyroll.com에 로그인하고 에피소드를 재생하세요. 시즌과 회차는 미리 정해 두세요." },
				createRoom,
				invite("같은 에피소드를"),
			],
		},
		before: [
			{
				id: "korea",
				heading: "한국 크런치롤에서도 되나요?",
				toc: "한국에서 되나요?",
				paras: [
					"네. 크런치롤은 2026년 10월 한국에 정식 출시했고 한국어 자막을 제공해요. crunchyroll.com에서 재생되는 에피소드라면 AniDachi로 같이 볼 수 있어요.",
					"쿠팡플레이의 크런치롤 패스로 보는 작품은 안 돼요. 쿠팡플레이 안에서 재생되는데, AniDachi는 crunchyroll.com에서만 작동하기 때문이에요. 라프텔도 지원하지 않아요.",
				],
			},
			{
				id: "own-feature",
				heading: "크런치롤에 같이보기 기능이 있나요?",
				toc: "자체 기능이 있나요?",
				paras: [
					"브라우저에는 없어요. iPhone, iPad, Apple TV용 크런치롤 앱은 FaceTime 통화 중에 SharePlay를 지원해요. 그래서 모두 Apple 기기가 있고 각자 구독도 해야 해요. 컴퓨터로 본다면 AniDachi 같은 Chrome 확장 프로그램이 필요해요.",
				],
			},
			{
				id: "crunchyroll-party",
				heading: "Crunchyroll Party 확장 프로그램은 어떻게 됐나요?",
				toc: "Crunchyroll Party",
				paras: [
					"Crunchyroll Party는 크런치롤이 만든 게 아니에요. 여러 비공식 확장 프로그램이 이 이름을 썼어요. 그중 사용자가 약 10,000명으로 가장 많이 알려진 프로그램은 2025년 3월 29일 Chrome 웹 스토어에서 내려갔고, Chrome-Stats에는 악성코드 때문이라고 나와요. 비슷한 이름의 작은 확장 프로그램이 아직 있으니 설치하기 전에 누가 만들었는지 꼭 확인하세요.",
					"AniDachi도 크런치롤 재생을 맞추고 채팅을 지원해요. 음성 및 영상 통화도 포함돼 있어요.",
				],
			},
			{
				id: "with-friends",
				heading: "멀리 있는 친구와 애니 같이보기",
				toc: "애니 같이보기",
				paras: [
					"모두 컴퓨터의 Chrome에서 자기 크런치롤 계정으로 같은 에피소드를 여세요. 한 명이 방을 만들고 초대를 보내면 돼요. 명장면에서 방장이 멈추면 모두의 화면이 같이 멈추니, 놓치는 사람 없이 이야기할 수 있어요.",
					"음성과 자막은 자기 지역에서 제공하는 것 중에 각자 고르면 돼요. 누구는 더빙으로, 누구는 자막으로 본다면 시작하기 전에 에피소드 길이가 같은지 비교해 보세요.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, 텔레파티, SharePlay, 디스코드 비교",
				toc: "비교",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "텔레파티" },
						{ id: "shareplay", label: "SharePlay" },
						{ id: "discord", label: "디스코드 화면공유" },
					],
					rows: [
						{ feature: "사용 환경", values: { anidachi: "컴퓨터의 Chrome", teleparty: "확장 프로그램, Premium만 가능", shareplay: "FaceTime 중인 iPhone, iPad, Apple TV", discord: "컴퓨터에서 통화" } },
						{ feature: "크런치롤 화면", values: { anidachi: "각자의 플레이어", teleparty: "각자의 플레이어", shareplay: "각자의 플레이어", discord: discordScreen } },
						{ feature: "음성 및 영상 통화", values: { anidachi: "방에 포함", teleparty: "Premium만 가능", shareplay: "FaceTime에서 가능", discord: "통화에서 가능" } },
						{ feature: "방장 요금", values: { anidachi: "{FREE}", teleparty: "Premium 월 6.59달러", shareplay: "각자 크런치롤 구독", discord: DISCORD_PRICE } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "텔레파티로 크런치롤 보기",
				toc: "텔레파티",
				paras: [
					"텔레파티에서 크런치롤을 보려면 방장이 Teleparty Premium을 결제해야 해요. 2026년 12월 17일에 확인한 텔레파티 FAQ 기준으로 월 6.59달러, 연 47.88달러예요. 초대받은 사람은 무료로 들어와요. AniDachi는 Free에서도 크런치롤 방을 만들 수 있고 통화도 포함돼요.",
				],
			},
			{
				id: "account",
				heading: "모두 크런치롤을 구독해야 하나요?",
				toc: "구독이 필요한가요?",
				paras: [
					"네. AniDachi는 각자의 플레이어를 맞출 뿐, 다른 사람의 영상을 보내 주지 않아요. 그래서 친구마다 크런치롤 구독이 있어야 하고, 그 나라에서 에피소드를 볼 수 있어야 해요. 가장 저렴한 Fan 구독이면 충분해요.",
				],
				grid: [{ title: "Fan 구독이면 충분", body: "방을 쓰려고 더 비싼 크런치롤 구독으로 바꿀 필요가 없어요." }, ...roomGrid.slice(1)],
			},
			{
				id: "not-working",
				heading: "크런치롤 같이보기가 안 될 때",
				toc: "안 될 때",
				bullets: [
					{ title: "사이트", body: "주소가 crunchyroll.com인지 확인하세요. 쿠팡플레이에서 연 작품은 맞출 수 없어요." },
					{ title: "에피소드", body: "시즌, 회차, 제목을 비교하세요. 다른 에피소드끼리는 맞출 수 없어요." },
					{ title: "더빙과 자막", body: "버전이 다르면 길이가 다를 수 있어요. 재생 시간이 다르면 같은 버전으로 바꾸세요." },
					{ title: "나라별 작품", body: "친구가 있는 나라에서 작품을 볼 수 없다면 모두 열 수 있는 작품을 고르세요." },
					browserHelp,
					capsuleHelp("크런치롤"),
				],
			},
		],
		after: [discordBlock("크런치롤")],
		ctaBand: {
			heading: "다음 화는 친구와 같이 보세요",
			body: "보고 싶은 에피소드에서 방을 만들고 초대를 보내세요.",
		},
		faq: [
			{
				question: "쿠팡플레이 크런치롤 패스로도 같이 볼 수 있나요?",
				answer: "아니요. AniDachi는 crunchyroll.com에서 재생되는 영상만 맞춰요. 쿠팡플레이 안에서 보는 작품은 지원하지 않아요.",
			},
			{
				question: "크런치롤을 같이 보려면 Teleparty Premium이 필요한가요?",
				answer: "텔레파티를 쓸 때만 필요해요. 텔레파티는 크런치롤을 Premium에서만 지원해요. AniDachi는 Free로 방을 만들 수 있고 친구는 무료로 들어와요.",
			},
			{
				question: "더빙과 자막을 각자 고를 수 있나요?",
				answer: "네. 크런치롤이 그 지역에서 제공하는 음성과 자막 중에 각자 고르면 돼요. 버전마다 길이가 같은지만 확인하세요.",
			},
			{
				question: "크런치롤에서 SharePlay를 쓸 수 있나요?",
				answer: "네, Apple 기기에서 돼요. FaceTime 통화를 시작하고 iPhone, iPad, Apple TV의 크런치롤 앱에서 에피소드를 고르세요. 각자 구독이 필요해요. Windows, Android, 브라우저에서는 SharePlay가 작동하지 않아요.",
			},
			{
				question: "계정 하나로 두 명이 크런치롤을 볼 수 있나요?",
				answer: "같이보기를 할 때는 기대하지 않는 게 좋아요. 계정은 한 가구용이고, 동시에 볼 수 있는 화면 수도 요금제마다 정해져 있어요. 친구마다 자기 계정으로 에피소드를 여세요.",
			},
			{
				question: "크런치롤을 무료로 같이 볼 수 있나요?",
				answer: "AniDachi는 무료로 쓸 수 있어요. Free는 하루 30분이고 친구는 무료로 들어와요. 하지만 에피소드를 열려면 각자 크런치롤 구독이 필요해요.",
			},
			{
				question: "텔레파티가 크런치롤에서 왜 안 맞나요?",
				answer: "먼저 방장이 Teleparty Premium을 쓰는지 확인하세요. 크런치롤에는 꼭 필요해요. 그다음 각자 연 에피소드가 같은지 보고, 다른 스트리밍 확장 프로그램을 끄고 탭을 새로고침하세요.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.invenglobal.com/articles/26942/major-anime-streaming-platform-crunchyroll-officially-launches-service-in-korea", label: "Inven Global: 크런치롤 한국 정식 출시" },
			{ href: "https://www.crunchyroll.com/news/latest/2022/2/28/crunchyroll-ios-app-lets-you-watch-together-with-shareplay-support", label: "Crunchyroll News: SharePlay 지원" },
			TELEPARTY_SUPPORT,
			{ href: "https://chrome-stats.com/d/doiccohjdlfcjejcpoddcolekfgipkna", label: "Chrome-Stats: 삭제된 Crunchyroll Party" },
		],
		checked: CHECKED,
		anchor: "크런치롤 같이보기",
		worksOn: ["크런치롤", "넷플릭스", "유튜브", "디즈니+", "Prime Video"],
	},

	youtube: {
		en: "/watch-youtube-together",
		name: "유튜브",
		title: "유튜브 같이보기: 친구와 동시시청하는 법",
		description:
			"유튜브 같이보기 방법과 유튜브 같이 보는 사이트를 비교했어요. 친구와 Chrome에서 같은 영상을 동시시청하면서 채팅과 통화를 해 보세요. 친구는 무료로 참여해요.",
		h1: "유튜브 같이보기",
		heroLead: "각자 자기 유튜브 탭에서 보면 돼요. 재생, 멈춤, 장면 이동은 AniDachi가 맞춰 주고 채팅과 통화도 할 수 있어요.",
		cta: "유튜브 같이보기 시작",
		answer: {
			strong:
				"유튜브 같이보기를 하려면 컴퓨터의 Chrome에 AniDachi를 설치하고 youtube.com/watch에서 영상을 여세요. ‘방 만들기’를 누르고 초대를 보내면 돼요. 각자의 플레이어에서 재생, 멈춤, 장면 이동이 같이 움직여요.",
			rest: "설치 없이 유튜브만 볼 거라면 Watch2Gether 같은 사이트도 있어요.",
		},
		howto: {
			heading: "유튜브 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{ name: "유튜브에서 영상 열기", text: "주소에 youtube.com/watch가 들어간 영상 페이지를 여세요. Shorts, 다른 사이트에 삽입된 영상, 유튜브 홈에서는 안 돼요." },
				createRoom,
				{ name: "친구 초대하기", text: "링크나 6자리 코드를 보내세요. 친구는 무료로 들어와요. 각자 같은 영상을 열면 동시에 볼 수 있어요." },
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "유튜브에 같이보기 기능이 있나요?",
				toc: "자체 기능이 있나요?",
				paras: [
					"iPhone과 iPad에서는 SharePlay로 같이 볼 수 있어요. 시작하는 사람에게 유튜브 프리미엄(YouTube Premium)이 있어야 해요. 컴퓨터의 일반 영상에는 같이보기 버튼이 없어서 AniDachi, Watch2Gether, 텔레파티 같은 도구를 써요.",
				],
			},
			{
				id: "with-friends",
				heading: "친구와 유튜브 동시시청하기",
				toc: "친구와 동시시청",
				paras: [
					"모두 컴퓨터의 Chrome에서 같은 영상의 youtube.com/watch 페이지를 여세요. 한 명이 방을 만들고 초대를 보내면 친구는 무료로 들어와요. 모두의 영상이 같은 장면에 맞춰지고 채팅, 리액션, 통화를 할 수 있어요.",
					"공개 영상은 대부분 로그인하지 않아도 재생돼요. 그래도 로그인하면 내 설정이 그대로 유지되고, 유튜브 프리미엄을 쓰는 사람은 평소처럼 광고 없이 볼 수 있어요.",
				],
			},
			{
				id: "watch2gether",
				heading: "유튜브 같이 보는 사이트: Watch2Gether와 AniDachi",
				toc: "같이 보는 사이트",
				paras: [
					"둘 다 유튜브 영상을 맞춰 줘요. 친구가 아무것도 설치하고 싶지 않다면 Watch2Gether가 편해요. 계정 없이 브라우저에서 방이 열리고 웹캠과 음성도 쓸 수 있어요. 무료 사이트에는 Watch2Gether 광고가 나오고, 유료로 바꿔도 유튜브 광고는 나올 수 있다고 안내해요. Watch2Gether 페이지는 2026년 11월 19일에 확인했어요.",
					"모두 컴퓨터의 Chrome을 쓴다면 AniDachi를 고르세요. 각자 자기 youtube.com 탭에서 자기 계정으로 보니까 설정과 유튜브 프리미엄이 그대로 적용돼요. 같은 확장 프로그램으로 [넷플릭스 같이보기](/ko/netflix-watch-party)와 [크런치롤 같이보기](/ko/watch-crunchyroll-together)도 할 수 있어요.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, Watch2Gether, 텔레파티 비교",
				toc: "비교",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "teleparty", label: "텔레파티" },
					],
					rows: [
						{ feature: "사용 환경", values: { anidachi: "컴퓨터의 Chrome", w2g: "브라우저, 설치 불필요", teleparty: "컴퓨터용 확장 프로그램" } },
						{ feature: "유튜브 계정과 프리미엄", values: { anidachi: "각자의 계정", w2g: "방에 삽입된 플레이어", teleparty: "각자의 계정" } },
						{ feature: "음성 및 영상 통화", values: { anidachi: "방에 포함", w2g: "웹캠과 음성 포함", teleparty: "Premium만 가능" } },
						{ feature: "방장 요금", values: { anidachi: "{FREE}", w2g: "광고 있는 무료, 유료 요금제", teleparty: TELEPARTY_PRICE } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "텔레파티로 유튜브 보기",
				toc: "텔레파티",
				paras: [
					"넷플릭스 파티로 시작한 텔레파티는 무료 버전에서도 유튜브를 지원해요. 재생을 맞추고 글자로 채팅할 수 있어요. 음성 및 영상 통화에는 Teleparty Premium이 필요하고, 2026년 12월 17일에 확인한 FAQ 기준으로 월 6.59달러, 연 47.88달러예요. 인원이 아주 많으면 텔레파티가, 통화까지 하고 싶으면 AniDachi가 맞아요.",
				],
			},
			{
				id: "account",
				heading: "유튜브 계정이나 프리미엄이 필요한가요?",
				toc: "계정이 필요한가요?",
				paras: [
					"꼭 필요하지는 않아요. 공개 영상은 대부분 로그인 없이 재생돼요. 다만 AniDachi가 영상을 대신 보내 주지는 않으니 각자 자기 탭에서 영상 페이지를 열어야 해요.",
				],
				grid: [
					{ title: "내 계정 그대로", body: "각자 자기 계정과 설정으로 봐요. 유튜브 프리미엄도 그대로 적용돼요." },
					...roomGrid.slice(1),
				],
			},
			{
				id: "not-working",
				heading: "유튜브 같이보기가 안 될 때",
				toc: "안 될 때",
				bullets: [
					{ title: "페이지", body: "주소가 youtube.com/watch로 시작하는지 확인하세요. Shorts와 다른 사이트에 삽입된 영상은 안 돼요." },
					{ title: "영상", body: "주소에 있는 영상 ID가 같은지 비교하세요. 제목이 비슷한 다른 영상일 수 있어요." },
					{ title: "시청 제한", body: "연령 제한이나 비공개 설정이 있거나 일부 나라에서만 볼 수 있는 영상인지 확인하세요." },
					{ title: "광고", body: "누군가에게 광고가 나오면 끝날 때까지 기다리세요. 광고가 끝나면 재생이 다시 맞춰져요." },
					browserHelp,
					capsuleHelp("유튜브"),
				],
			},
		],
		after: [
			{
				id: "discord",
				heading: "디스코드로 유튜브 같이 보기",
				toc: "디스코드로 유튜브 보기",
				paras: [
					"디스코드에는 여럿이 유튜브를 보는 Watch Together 활동이 있어요. 유튜브 영상만 볼 때는 가장 빠른 방법이에요. 다만 내 유튜브 계정을 쓰지 않아서 프리미엄이 있어도 광고가 나와요.",
					"각자 자기 계정으로 보고 싶다면 디스코드는 통화에만 쓰고 영상은 AniDachi 방에서 맞추세요. 넷플릭스를 공유할 때 화면이 검게 나온다면 [디스코드 넷플릭스 화면공유](/ko/guides/how-to-screen-share-netflix-on-discord)를 확인하세요.",
				],
			},
		],
		ctaBand: {
			heading: "다음 유튜브 영상은 친구와 같이 보세요",
			body: "보고 싶은 영상에서 방을 만들고 초대를 보내세요.",
		},
		faq: [
			{
				question: "어떤 유튜브 영상을 같이 볼 수 있나요?",
				answer: "youtube.com/watch 페이지에서 열리는 일반 영상이에요. Shorts, 다른 사이트에 삽입된 영상, 유튜브 홈은 지원하지 않아요.",
			},
			{
				question: "설치 없이 유튜브를 같이 볼 수 있나요?",
				answer: "Watch2Gether는 브라우저에서 바로 열려서 설치가 필요 없어요. AniDachi는 컴퓨터의 Chrome에 확장 프로그램을 설치해야 하지만, 각자 자기 유튜브 계정으로 볼 수 있어요.",
			},
			{
				question: "유튜브 프리미엄이 있어야 하나요?",
				answer: "아니요. 일반 영상은 프리미엄 없이도 재생돼요. 각자 평소처럼 자기 플레이어에서 보면 돼요.",
			},
			{
				question: "친구와 유튜브를 같이 보기에 가장 좋은 앱은 무엇인가요?",
				answer: "상황에 따라 달라요. 컴퓨터의 Chrome이라면 AniDachi가 각자 계정의 영상을 맞춰 주고 통화도 포함돼요. 설치하기 싫다면 브라우저에서 열리는 Watch2Gether가 있어요. iPhone과 iPad에서는 유튜브가 SharePlay를 지원하는데, 시작하는 사람에게 유튜브 프리미엄이 있어야 해요.",
			},
			{
				question: "텔레파티는 유튜브에서도 되나요?",
				answer: "네. 무료 버전은 영상을 맞추고 텍스트 채팅을 제공해요. 음성 및 영상 통화는 Teleparty Premium이 필요해요. AniDachi는 모든 방에 통화가 포함돼 있어요.",
			},
			hostQuestion,
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "디스코드 Watch Together FAQ(영어)" },
		],
		checked: "2026년 11월 19일부터 12월 17일 사이",
		anchor: "유튜브 같이보기",
		worksOn: ["유튜브", "넷플릭스", "크런치롤", "디즈니+", "Prime Video"],
		notAffiliated: "유튜브, Watch2Gether, 텔레파티",
	},

	"prime-video": {
		en: "/prime-video-watch-party",
		name: "프라임 비디오",
		title: "프라임 비디오 같이보기: 친구와 동시시청하는 법",
		description:
			"Amazon은 2024년에 Prime Video Watch Party를 없앴어요. 지금은 Chrome에서 AniDachi로 프라임 비디오 같이보기를 해요. 각자 자기 계정으로 봐요.",
		h1: "프라임 비디오 같이보기",
		heroLead: "Amazon이 Prime Video의 Watch Party를 없앴어요. AniDachi로 Chrome에서 다시 같이 볼 수 있어요.",
		cta: "프라임 비디오 같이보기 시작",
		answer: {
			strong:
				"Amazon은 2024년에 Prime Video의 Watch Party를 없앴어요. 지금 프라임 비디오(아마존 프라임) 같이보기를 하려면 AniDachi 같은 확장 프로그램을 써요. 각자 자기 계정으로 영화를 틀고 재생은 같이 맞춰져요.",
			rest: "방에서 채팅, 리액션, 음성 및 영상 통화를 할 수 있어요. 친구는 무료로 들어와요.",
		},
		howto: {
			heading: "프라임 비디오 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{ name: "primevideo.com에서 작품 열기", text: "Chrome에서 primevideo.com에 로그인하고 영화나 에피소드를 재생하세요. 시리즈라면 시즌과 회차를, 영화라면 러닝타임을 맞춰 보세요." },
				createRoom,
				invite("같은 작품을"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "Amazon Prime Video Watch Party는 아직 있나요?",
				toc: "Amazon Watch Party",
				paras: [
					"없어요. Watch Party가 있을 때는 Prime 회원이 친구들과 같은 작품을 동시에 틀고 채팅할 수 있었어요. Amazon은 2024년에 따로 알리지 않고 이 기능을 닫았어요. 당시 보도에 따르면 2024년 4월 2일에 도움말 페이지와 함께 사라졌고, 지금까지 돌아오지 않았어요.",
					"그보다 몇 달 전에는 디즈니+도 그룹워치(GroupWatch)를 없앴어요. 그래서 지금은 다른 회사가 만든 도구를 써야 해요.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, 텔레파티, 디스코드 비교",
				toc: "비교",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "텔레파티" },
						{ id: "own", label: "Amazon Watch Party" },
						{ id: "discord", label: "디스코드 화면공유" },
					],
					rows: [
						{ feature: "지금 사용 가능", values: { anidachi: "yes", teleparty: "yes", own: "아니요(2024년 종료)", discord: "yes" } },
						{ feature: "프라임 비디오 화면", values: { anidachi: "각자의 플레이어", teleparty: "각자의 플레이어", own: "각자의 플레이어(종료 전)", discord: discordScreen } },
						{ feature: "음성 및 영상 통화", values: { anidachi: "방에 포함", teleparty: "Premium만 가능", own: "no", discord: "통화로 가능" } },
						{ feature: "인원", values: { anidachi: "{ROOMS}", teleparty: "1,000명 이상", own: "최대 100명(종료 전)", discord: "Go Live 방송당 최대 50명" } },
						{ feature: "방장 요금", values: { anidachi: "{FREE}", teleparty: TELEPARTY_PRICE, own: "Prime에 포함", discord: DISCORD_PRICE } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "텔레파티로 프라임 비디오 보기",
				toc: "텔레파티",
				paras: [
					"넷플릭스 파티로 시작한 텔레파티는 무료 버전에서도 Prime Video를 지원해요. 재생을 맞추고 글자로 채팅할 수 있어요. 음성 및 영상 통화에는 Teleparty Premium이 필요하고, 2026년 12월 17일에 확인한 FAQ 기준으로 월 6.59달러, 연 47.88달러예요.",
					"휴대폰으로 보는 사람이 있거나 인원이 아주 많으면 텔레파티가 맞아요. 돈을 더 내지 않고 얼굴을 보며 통화하고 싶으면 AniDachi가 맞아요. 설정과 자주 생기는 문제는 [텔레파티 Prime Video 가이드(영어)](/guides/teleparty-prime-video)에 있어요.",
				],
			},
			{
				id: "options",
				heading: "지금 쓸 수 있는 방법",
				toc: "방법 정리",
				grid: [
					{ title: "확장 프로그램", body: "AniDachi가 모두의 플레이어를 맞추고 채팅과 통화를 더해 줘요." },
					{ title: "카운트다운", body: "모두 같은 작품을 열고 셋을 세면 재생을 눌러요. 무료이고 TV에서도 되지만, 멈출 때마다 다시 세야 해요." },
					{ title: "화면공유", body: "한 사람이 통화에서 화면을 공유해요. Prime Video는 DRM 때문에 화면이 검게 나올 때가 많아요." },
				],
			},
			{
				id: "account",
				heading: "각자 Prime 계정이 필요한가요?",
				toc: "계정이 필요한가요?",
				paras: [
					"각자 Prime Video에서 같은 작품을 열 수 있어야 해요. AniDachi는 따로 떨어진 플레이어를 이어 줄 뿐, 다른 사람에게 영상을 보내지 않아요.",
					"Amazon 계정 하나를 나눠 쓰는 건 일부만 도움이 돼요. Prime Video 이용 규칙에 따르면 동시에 세 개까지 재생할 수 있지만, 같은 영상은 두 기기에서만 볼 수 있어요. 두 명은 계정 하나로 되지만 세 번째 사람은 자기 계정이 필요해요.",
				],
			},
			{
				id: "rentals",
				heading: "대여 작품, 채널, 광고",
				toc: "대여와 채널",
				paras: [
					"AniDachi는 primevideo.com에서 대여하거나 구매한 영화, 채널, 생중계에서도 작동해요. 대여는 결제한 계정에서만 볼 수 있어서 각자 영화를 대여해야 해요. 채널 콘텐츠는 그 채널을 구독해야 볼 수 있어요.",
					"광고가 나와도 괜찮아요. 광고가 끝나면 방이 다시 맞춰져요.",
				],
			},
			{
				id: "not-working",
				heading: "프라임 비디오 같이보기가 안 될 때",
				toc: "안 될 때",
				bullets: [
					{ title: "사이트", body: "Amazon 쇼핑 페이지가 아니라 primevideo.com에서 여세요. 로그인한 뒤 초대 링크를 다시 누르세요." },
					{ title: "다른 버전", body: "같은 영화가 여러 번 나올 때가 있어요. 방장과 개봉 연도, 러닝타임, 언어를 비교하세요." },
					{ title: "다른 나라", body: "볼 수 있는 작품은 나라마다 달라요. 모이기 전에 모두 작품을 열 수 있는지 확인하세요." },
					browserHelp,
					capsuleHelp("Prime Video"),
				],
			},
		],
		after: [discordBlock("프라임 비디오")],
		ctaBand: {
			heading: "다음 프라임 비디오 영화는 친구와 같이 보세요",
			body: "영화를 열고 방을 만든 뒤 친구에게 링크를 보내세요.",
		},
		faq: [
			{
				question: "Amazon Prime Video Watch Party는 아직 있나요?",
				answer: "없어요. Amazon이 2024년에 공식 발표 없이 Prime Video에서 없앴어요. 지금은 AniDachi나 텔레파티 같은 확장 프로그램으로 같이 봐요.",
			},
			{
				question: "대여한 영화도 같이 볼 수 있나요?",
				answer: "네, 구매한 영화도 돼요. 다만 각자 자기 계정으로 영화를 대여하거나 구매해야 해요.",
			},
			{
				question: "광고가 있는 작품도 같이 볼 수 있나요?",
				answer: "네. 광고 시작 시점은 서로 다를 수 있어요. 광고가 끝나면 AniDachi가 영화나 에피소드를 다시 맞춰요.",
			},
			{
				question: "Amazon 계정 하나를 같이 써도 되나요?",
				answer: "두 명까지는 돼요. Prime Video는 계정 하나로 최대 세 곳에서 동시에 볼 수 있지만, 같은 작품은 두 기기까지만 돼요. 세 번째 사람은 자기 계정이 필요해요.",
			},
			{
				question: "디스코드로 프라임 비디오를 공유할 수 있나요?",
				answer: "화면을 공유할 수는 있지만 DRM으로 보호된 영상이라 친구에게는 검게 보일 때가 많아요. 대화는 디스코드로 하고 작품은 각자 자기 계정으로 여세요.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.howtogeek.com/prime-video-watch-party-shutdown/", label: "How-To Geek: Prime Video Watch Party 종료(영어)" },
			{ href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Prime Video 이용 규칙" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "프라임 비디오 같이보기",
		worksOn: ["Prime Video", "넷플릭스", "유튜브", "크런치롤", "디즈니+"],
		notAffiliated: "Amazon, 텔레파티",
	},

	"disney-plus": {
		en: "/disney-plus-watch-party",
		name: "디즈니플러스",
		title: "디즈니플러스 같이보기: 그룹워치 대신 동시시청",
		description:
			"디즈니플러스 그룹워치는 2023년에 끝났어요. 지금은 Chrome에서 AniDachi로 디즈니플러스 같이보기를 해요. 각자 자기 계정으로, 채팅과 통화도 돼요.",
		h1: "디즈니플러스 같이보기",
		heroLead: "디즈니+는 2023년에 그룹워치를 없앴어요. AniDachi로 컴퓨터의 Chrome에서 다시 같이 볼 수 있어요.",
		cta: "디즈니플러스 같이보기 시작",
		answer: {
			strong:
				"디즈니+는 2023년에 그룹워치(GroupWatch)를 없앴어요. 지금 디즈니플러스 같이보기를 하려면 컴퓨터의 Chrome에서 AniDachi를 써요. 각자 자기 계정으로 영화나 에피소드를 틀고 재생은 같이 맞춰져요.",
			rest: "방에서 채팅, 리액션, 음성 및 영상 통화를 할 수 있어요. 친구는 무료로 들어와요.",
		},
		howto: {
			heading: "디즈니플러스 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{ name: "디즈니+에서 작품 열기", text: "disneyplus.com에 로그인하고 모두 볼 수 있는 영화나 에피소드를 고르세요." },
				createRoom,
				invite("같은 작품을"),
			],
		},
		before: [
			{
				id: "own-feature",
				heading: "디즈니플러스 그룹워치는 어떻게 됐나요?",
				toc: "그룹워치",
				paras: [
					"디즈니+는 2023년 9월 18일에 모든 나라에서 그룹워치를 없앴어요. 2020년에 나온 이 기능으로 최대 7명이 같은 작품을 동시에 틀고 리액션을 보낼 수 있었어요. 디즈니는 이유를 공개하지 않았고 그룹워치는 돌아오지 않았어요.",
					"AniDachi는 그룹워치처럼 각자의 플레이어를 맞춰 줘요. 방에는 글자 채팅과 음성 및 영상 통화도 있어요.",
				],
			},
			{
				id: "with-friends",
				heading: "친구와 디즈니+ 동시시청하기",
				toc: "친구와 동시시청",
				paras: [
					"각자 자기 Chrome 탭에서 자기 계정으로 디즈니+를 열면 AniDachi가 플레이어를 같은 장면에 맞춰요. 다른 사람 화면을 흐릿하게 받아 보는 게 아니에요. 방장이 멈추거나 되감으면 모두의 플레이어가 따라가요.",
					"디즈니+ 계정을 여러 명이 나눠 쓰는 ‘파티’와는 달라요. AniDachi는 계정을 나누지 않고, 각자 자기 디즈니+로 같은 장면을 보게 해 줘요.",
				],
			},
			{
				id: "compare",
				heading: "AniDachi, 텔레파티, 디스코드 비교",
				toc: "비교",
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "텔레파티" },
						{ id: "own", label: "디즈니+ 그룹워치" },
						{ id: "discord", label: "디스코드 화면공유" },
					],
					rows: [
						{ feature: "지금 사용 가능", values: { anidachi: "yes", teleparty: "yes", own: "아니요(2023년 9월 18일 종료)", discord: "yes" } },
						{ feature: "디즈니+ 화면", values: { anidachi: "각자의 플레이어", teleparty: "각자의 플레이어", own: "각자의 플레이어(종료 전)", discord: discordScreen } },
						{ feature: "음성 및 영상 통화", values: { anidachi: "방에 포함", teleparty: "Premium만 가능", own: "no", discord: "통화로 가능" } },
						{ feature: "인원", values: { anidachi: "{ROOMS}", teleparty: "1,000명 이상", own: "최대 7명(종료 전)", discord: "Go Live 방송당 최대 50명" } },
						{ feature: "방장 요금", values: { anidachi: "{FREE}", teleparty: TELEPARTY_PRICE, own: "디즈니+에 포함", discord: DISCORD_PRICE } },
					],
				},
			},
			{
				id: "teleparty",
				heading: "텔레파티로 디즈니+ 보기",
				toc: "텔레파티",
				paras: [
					"텔레파티도 무료 버전에서 디즈니+를 지원해요. 재생을 맞추고 글자로 채팅할 수 있어요. 음성 및 영상 통화에는 Teleparty Premium이 필요하고, 2026년 12월 17일에 확인한 FAQ 기준으로 월 6.59달러, 연 47.88달러예요. 채팅만 할 거라면 텔레파티로 충분하고, 얼굴을 보며 이야기하고 싶다면 AniDachi에 통화가 들어 있어요. 설정과 자주 생기는 문제는 [텔레파티 디즈니+ 가이드(영어)](/guides/teleparty-disney-plus)에 있어요.",
				],
			},
			{
				id: "account",
				heading: "각자 디즈니+ 계정이 필요한가요?",
				toc: "계정이 필요한가요?",
				paras: [
					"네. 확장 프로그램은 각자의 플레이어에서 작품을 재생해요. 그래서 모두 디즈니+ 이용권이 있어야 하고, 같은 작품이 자기 나라에서 열려야 해요.",
				],
				grid: [
					{ title: "각자 자기 계정으로", body: "계정을 나누지 않아요. 각자의 플레이어에서 원본 영상이 나와요." },
					...roomGrid.slice(1),
				],
			},
			{
				id: "not-working",
				heading: "디즈니플러스 같이보기가 안 될 때",
				toc: "안 될 때",
				bullets: [
					{ title: "프로필", body: "키즈 프로필이나 연령 제한 때문에 작품이 막혔는지 확인하세요." },
					{ title: "다른 버전", body: "부가 영상, 예고편, 다른 버전은 길이가 달라요. 방장과 러닝타임을 비교하세요." },
					{ title: "다른 나라", body: "디즈니+ 작품 목록은 나라마다 달라요. 미리 모두 작품을 열 수 있는지 확인하세요." },
					browserHelp,
					capsuleHelp("디즈니+"),
				],
			},
		],
		after: [discordBlock("디즈니플러스")],
		ctaBand: {
			heading: "다음 디즈니+ 영화는 친구와 같이 보세요",
			body: "고른 영화나 에피소드에서 방을 만들고 친구에게 초대를 보내세요.",
		},
		faq: [
			{
				question: "디즈니플러스 그룹워치는 아직 있나요?",
				answer: "없어요. 디즈니+가 2023년 9월 18일에 모든 나라에서 그룹워치를 없앴고, 다시 생기지 않았어요. 지금은 AniDachi나 텔레파티 같은 확장 프로그램으로 같이 봐요.",
			},
			{
				question: "디즈니플러스 파티와 같은 건가요?",
				answer: "아니요. 디즈니플러스 파티는 보통 계정 하나를 여러 명이 나눠 쓰는 걸 말해요. AniDachi는 각자 자기 계정으로 보면서 재생만 맞춰 줘요.",
			},
			{
				question: "광고가 있는 요금제에서도 되나요?",
				answer: "네. 광고가 나와도 AniDachi가 방의 재생을 맞춰 줘요.",
			},
			{
				question: "텔레파티는 디즈니+에서도 되나요?",
				answer: "네. 무료 버전은 디즈니+ 재생을 맞추고 텍스트 채팅을 제공해요. 음성 및 영상 통화는 Teleparty Premium이 필요해요. AniDachi는 모든 방에 통화가 포함돼 있어요.",
			},
			{
				question: "디스코드로 디즈니+를 공유할 수 있나요?",
				answer: "화면을 공유할 수는 있지만 DRM으로 보호된 영상이라 소리만 들리고 검게 보일 때가 많아요. 대화는 디스코드로 하고 작품은 각자 자기 계정으로 여세요.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features", label: "TechRadar: 디즈니+ 그룹워치 종료(영어)" },
			{ href: "https://thestreamable.com/disney-plus-discontinues-groupwatch-feature-is-move-intended-to-get-more-customers-on-disney-plus-basic", label: "The Streamable: 그룹워치 종료(영어)" },
			TELEPARTY_SUPPORT,
		],
		checked: CHECKED,
		anchor: "디즈니플러스 같이보기",
		worksOn: ["디즈니+", "넷플릭스", "유튜브", "크런치롤", "Prime Video"],
		notAffiliated: "디즈니, 텔레파티",
	},

	"discord-party": {
		en: "/discord-watch-party",
		name: "디스코드",
		title: "디스코드 유튜브 같이보기: Watch Together와 영화 보는 법",
		description:
			"디스코드 유튜브 같이보기는 Watch Together로 해요. 디스코드 영화 같이보기를 할 때 화면공유와 AniDachi 중 무엇이 맞는지도 비교했어요.",
		h1: "디스코드 유튜브 같이보기",
		heroLead: "유튜브는 디스코드의 Watch Together로 바로 볼 수 있어요. 영화와 애니는 디스코드로 통화하면서 각자 자기 계정으로 맞춰 보세요.",
		cta: "디스코드 같이보기 시작",
		answer: {
			strong:
				"디스코드 유튜브 같이보기는 Watch Together 활동으로 해요. 음성 채널이나 통화에서 앱 런처 버튼을 누르고 Watch Together를 고르면, 모두 같은 유튜브 재생목록을 동시에 봐요. 다만 유튜브 계정에 로그인할 수 없어서 유튜브 프리미엄이 있어도 광고가 나와요.",
			rest: "넷플릭스, 크런치롤 같은 서비스의 영화는 Watch Together로 열 수 없어요. 그럴 때는 디스코드 통화를 그대로 두고, 각자 컴퓨터의 Chrome에서 자기 계정으로 영화를 틀어 AniDachi로 맞추세요.",
		},
		howto: {
			heading: "디스코드 유튜브 같이보기 방법: Watch Together 시작하기",
			toc: "Watch Together 시작하기",
			steps: [
				{
					name: "음성 채널에 들어가기",
					text: "서버의 음성 채널에 들어가거나 개인 메시지, 그룹 메시지에서 통화를 시작하세요. 컴퓨터에서는 먼저 사용자 설정 > 고급에서 하드웨어 가속을 켜 두세요. 디스코드의 모든 활동에 필요해요.",
				},
				{
					name: "앱 런처에서 Watch Together 고르기",
					text: "통화 화면 아래에 있는 앱 런처 버튼을 누르고 Watch Together를 고르세요. 처음 한 번은 디스코드가 승인을 요청해요.",
				},
				{
					name: "재생목록에 영상 넣기",
					text: "활동 안의 검색창에서 유튜브 영상을 찾거나 유튜브 링크를 붙여넣고 +를 누르세요. 영상은 재생목록 순서대로 나와요.",
				},
				{
					name: "친구 부르기",
					text: "같은 통화에 있는 친구는 내가 시작한 활동에 들어올 수 있어요. 친구도 처음 한 번은 승인해야 해요.",
				},
			],
		},
		before: [
			{
				id: "watch-together",
				heading: "디스코드 Watch Together는 어떻게 작동하나요?",
				toc: "Watch Together 작동 방식",
				paras: [
					"Watch Together는 디스코드의 활동(Activities) 중 하나예요. 활동은 통화 안에서 열리는 작은 앱이에요. 모두 하나의 유튜브 재생목록을 함께 만들고, 디스코드가 재생과 멈춤을 맞춰 줘요. 컴퓨터, 브라우저, 휴대폰의 디스코드에서 모두 쓸 수 있어요.",
					"모드는 두 가지예요. 호스트 모드에서는 활동을 시작한 사람이 재생, 멈춤, 장면 이동, 건너뛰기, 재생목록 순서를 정해요. 다른 사람은 영상을 추가만 할 수 있어요. 공유 모드에서는 모두 재생목록과 영상을 조작할 수 있고, 한 사람이 누른 버튼이 모두에게 적용돼요.",
					"디스코드는 사람이 많으면 호스트 모드를, 적으면 공유 모드를 권해요. 휴대폰에서는 재생목록 탭의 자물쇠 버튼으로 모드를 바꿔요.",
				],
			},
			{
				id: "watch-together-problems",
				heading: "디스코드 같이보기가 안 될 때",
				toc: "안 될 때",
				paras: ["Watch Together에서 자주 생기는 문제와 해결 방법이에요."],
				bullets: [
					{
						title: "중간에 멈춰요",
						body: "여럿이 볼 때는 한 사람당 180분, 혼자 볼 때는 30분까지 재생돼요. 그다음에는 10분 동안 쉬어야 해요. 이 시간은 다른 서버나 통화로 옮겨도 이어져요. 호스트의 시간이 다 되면 시간이 남은 사람에게 호스트가 넘어가고, 원래 호스트에게 돌아오지 않아요. 30분 동안 아무도 활동을 건드리지 않아도 멈춰요.",
					},
					{
						title: "유튜브 프리미엄인데 광고가 나와요",
						body: "Watch Together는 유튜브의 삽입형 플레이어를 쓰고 유튜브 계정 로그인을 지원하지 않아요. 그래서 활동 안에서는 프리미엄 혜택이 적용되지 않아요.",
					},
					{
						title: "친구 목소리만 들리고 영상 소리가 안 들려요",
						body: "활동 소리는 컴퓨터의 기본 출력 장치로 나와요. 디스코드 음성이 다른 장치를 쓰고 있다면 디스코드가 아니라 Windows 작업 표시줄의 스피커 아이콘이나 Mac의 시스템 설정에서 출력 장치를 바꾸세요.",
					},
					{
						title: "앱 런처 버튼이 안 보여요",
						body: "서버 관리자가 내 역할, 채널, 카테고리에서 ‘활동 사용’ 권한을 꺼 두었을 수 있어요. 컴퓨터에서는 하드웨어 가속이 켜져 있어야 활동이 시작돼요.",
					},
				],
			},
			{
				id: "three-ways",
				heading: "Watch Together, 화면공유, AniDachi 비교",
				toc: "세 가지 방법 비교",
				paras: [
					"친구들은 이미 디스코드에 모여 있으니, 결국 영상을 무엇으로 보여 줄지 고르는 문제예요. 디스코드에는 Watch Together와 화면공유(Go Live)가 있고, 둘 다 에피소드 한 편이나 영화 한 편을 끝까지 보기에는 한계가 있어요. 세 번째 방법은 대화만 디스코드로 하고 영상은 각자 자기 계정으로 보는 거예요.",
				],
				compare: {
					columns: [
						{ id: "activity", label: "Watch Together" },
						{ id: "golive", label: "화면공유(Go Live)" },
						{ id: "anidachi", label: "디스코드 통화 + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "볼 수 있는 것", values: { activity: "유튜브만", golive: "아무 창이나 화면", anidachi: "넷플릭스, 크런치롤, 유튜브, 디즈니+, Prime Video" } },
						{ feature: "넷플릭스와 크런치롤", values: { activity: "no", golive: discordScreen, anidachi: "yes" } },
						{ feature: "영상이 나오는 곳", values: { activity: "유튜브 삽입형 플레이어", golive: "방송하는 사람의 화면", anidachi: "각자의 계정과 플레이어" } },
						{ feature: "화질", values: { activity: "유튜브 삽입형 플레이어 화질", golive: "최대 720p, 30fps. Nitro는 최대 4K, 60fps", anidachi: "각자의 구독과 인터넷 속도에 따라 다름" } },
						{ feature: "시간 제한", values: { activity: "여럿이면 1인당 180분(혼자 30분), 그다음 10분 휴식", golive: "안내된 제한 없음", anidachi: "Free는 하루 30분, Plus와 Pro는 제한 없음" } },
						{ feature: "참여 인원", values: { activity: "안내 없음", golive: "시청자 50명과 방송하는 사람", anidachi: "{ROOMS}" } },
						{ feature: "요금", values: { activity: "디스코드가 요금을 안내하지 않음", golive: DISCORD_PRICE, anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "which",
				heading: "어떤 방법을 써야 할까요?",
				toc: "어떤 방법을 쓸까요?",
				bullets: [
					{
						title: "Watch Together(짧은 유튜브 영상과 뮤직비디오)",
						body: "디스코드에 들어 있고 휴대폰에서도 돼요. 누구나 재생목록에 영상을 넣을 수 있어요. 다른 사이트는 열 수 없고, 오래 보면 180분 제한에 걸려요.",
					},
					{
						title: "화면공유(잠깐 보여 줄 때)",
						body: "게임, 웹사이트, DRM이 없는 짧은 영상에 좋아요. 모두 한 사람의 방송을 보니까 화질과 지연은 그 사람의 인터넷에 따라 달라요.",
					},
					{
						title: "디스코드 통화 + AniDachi(애니, 영화, 긴 유튜브 영상)",
						body: "각자 컴퓨터의 Chrome에서 자기 계정으로 같은 작품을 틀고 AniDachi가 재생을 맞춰요. 대화는 디스코드로 계속해요. 세 방법 중 넷플릭스와 크런치롤이 되는 건 이것뿐이에요. 디스코드 없이 AniDachi 방의 통화만 써도 돼요.",
					},
				],
			},
			{
				id: "movies",
				heading: "디스코드 영화 같이보기",
				toc: "영화 같이보기",
				paras: [
					"영화를 볼 때는 디스코드 기능만으로 부족해요. Watch Together는 유튜브만 재생하고, 넷플릭스나 크런치롤을 화면공유하면 친구에게 검은 화면이 보일 때가 많아요. 이유와 시도해 볼 설정은 [디스코드 넷플릭스 화면공유](/ko/guides/how-to-screen-share-netflix-on-discord)에 정리했어요. 내 컴퓨터에 있는 영상 파일이나 DRM이 없는 페이지는 화면공유로 보여 줄 수 있어요.",
					"스트리밍 서비스의 영화라면 이렇게 하세요. 모두 디스코드 통화에 그대로 있고, 각자 Chrome에서 자기 계정으로 같은 영화를 틀면 AniDachi가 재생을 맞춰요. 영화는 그 나라에서 볼 수 있는 작품이어야 해요.",
				],
				steps: [
					install,
					{
						name: "디스코드 통화에 들어가기",
						text: "음성 채널에 들어가거나 개인 메시지, 그룹 메시지에서 통화를 시작하세요. 목소리가 두 번 들리지 않게 AniDachi 마이크는 꺼 두세요.",
					},
					{
						name: "각자 같은 영화 열기",
						text: "모두 컴퓨터의 Chrome에서 같은 서비스의 같은 영화를 자기 계정으로 여세요.",
					},
					{
						name: "방을 만들고 초대 붙여넣기",
						text: "방장이 플레이어의 AniDachi 캡슐에서 방을 만들고 초대 링크를 디스코드 채팅에 붙여넣어요. 친구는 무료로 들어와요.",
					},
				],
			},
			{
				id: "cost",
				heading: "누가 무엇을 내야 하나요?",
				toc: "비용",
				paras: [
					"디스코드로 같이 볼 때 드는 비용은 두 가지예요. 영상을 볼 권한과, 재생을 맞추는 도구예요. 디스코드 통화와 화면공유는 무료이고 Nitro는 화면공유 화질만 올려 줘요. 디스코드의 Watch Together FAQ에는 요금 안내가 없어요. 영상 쪽 비용은 서비스마다 달라요.",
				],
				grid: [
					{ title: "말하는 사람은 디스코드 계정", body: "어떤 방법으로 영상을 보든 통화는 똑같아요. 서버나 채널을 옮길 필요가 없어요." },
					{ title: "각자의 스트리밍 계정", body: "넷플릭스와 크런치롤은 각자 자기 계정으로 로그인하고, 그 나라에서 작품을 볼 수 있어야 해요. 유튜브 영상은 대부분 구독이 필요 없어요." },
					{ title: "AniDachi는 컴퓨터의 Chrome", body: "휴대폰으로 보는 친구는 디스코드 통화에는 있을 수 있지만, 휴대폰으로 AniDachi 방에 들어올 수는 없어요." },
					{ title: "방장만 요금제를 골라요", body: `Free는 하루 30분, 방장을 포함해 최대 ${FREE_ROOM}명이에요. Plus와 Pro는 하루 시간 제한이 없어요. 다른 사람은 무료로 들어와요.` },
				],
			},
			{
				id: "services",
				heading: "서비스별 디스코드 같이보기",
				toc: "서비스별 방법",
				paras: [
					"디스코드 쪽은 언제나 같아요. 음성 채널에 들어가거나 통화를 시작하면 돼요. 달라지는 건 영상이 있는 곳이에요. 첫 모임 전에 모두 [AniDachi를 Chrome에 추가](/ko/extension)해 두면 오프닝이 나오는 동안 설치하느라 바쁘지 않아요.",
				],
				subs: [
					{
						id: "youtube",
						heading: "디스코드로 유튜브 보기",
						paras: [
							"짧은 영상을 재생목록으로 볼 때는 Watch Together를 쓰세요. youtube.com/watch 영상을 내 계정과 내 화질로, 180분 제한 없이 보려면 AniDachi로 바꾸세요. Shorts와 다른 사이트에 삽입된 영상은 안 돼요. 자세한 방법은 [유튜브 같이보기](/ko/watch-youtube-together)에 있어요.",
						],
					},
					{
						id: "netflix",
						heading: "디스코드로 넷플릭스 보기",
						paras: [
							"넷플릭스는 컴퓨터에서 화면공유하면 검게 나오고, 디스코드 모바일 앱에서는 아예 공유할 수 없다고 디스코드가 안내해요. 통화는 디스코드로, 영상은 각자의 넷플릭스로 보세요. [넷플릭스 같이보기](/ko/netflix-watch-party)에서 자세히 알려 드려요.",
						],
					},
					{
						id: "crunchyroll",
						heading: "디스코드로 크런치롤 보기",
						paras: [
							"크런치롤도 화면공유하면 검게 나올 때가 많고 Watch Together로는 열 수 없어요. 모두 crunchyroll.com에서 자기 계정으로 같은 에피소드를 열고, 방장이 AniDachi 방을 만들어 초대를 디스코드에 붙여넣으세요. 가장 저렴한 Fan 구독이면 충분해요. [크런치롤 같이보기](/ko/watch-crunchyroll-together)를 확인하세요.",
						],
					},
					{
						id: "disney-plus",
						heading: "디스코드로 디즈니+ 보기",
						paras: [
							"디즈니+는 2023년에 그룹워치를 없앴고, 화면공유하면 검게 나와요. 광고가 있는 요금제를 포함해 각자 자기 디즈니+ 계정으로 보면 돼요. [디즈니플러스 같이보기](/ko/disney-plus-watch-party)를 확인하세요.",
						],
					},
					{
						id: "prime-video",
						heading: "디스코드로 Prime Video 보기",
						paras: [
							"Prime Video도 DRM으로 보호돼서 화면공유하면 보통 검게 나와요. 각자 자기 Amazon 계정으로 작품을 열고, 대여 작품은 각자 대여해야 해요. [프라임 비디오 같이보기](/ko/prime-video-watch-party)를 확인하세요.",
						],
					},
				],
			},
		],
		after: [
			{
				id: "server",
				heading: "디스코드 서버에서 같이보기 모임 여는 팁",
				toc: "서버 모임 팁",
				paras: ["매주 서버에서 애니를 같이 본다면 조금만 준비해도 훨씬 편해요. 자주 생기는 문제와 미리 막는 방법이에요."],
				bullets: [
					{ title: "디스코드 이벤트로 일정 잡기", body: "서버 이벤트를 만들면 멤버가 시간을 확인하고 시작할 때 알림을 받아요. 음성 채널 이벤트는 최대 99명까지이고, 이벤트를 만들려면 ‘이벤트 만들기’ 권한이 필요해요." },
					{ title: "인원에 맞게 방 고르기", body: `AniDachi 방에는 Free는 ${FREE_ROOM}명, Plus 방장은 ${PLUS_ROOM}명, Pro 방장은 ${PRO_ROOM}명까지 들어와요. 서버 인원이 더 많으면 방장 두 명이 같은 에피소드로 방을 두 개 여세요.` },
					{ title: "하루 전에 작품 확인하기", body: "모두 그 서비스의 계정이 있어야 하고, 볼 수 있는 작품은 나라마다 달라요. 작품과 회차를 미리 올려 두고 재생되는지 확인해 달라고 하세요." },
					{ title: "음성 채널은 하나만", body: "디스코드로 이야기한다면 AniDachi 마이크를 꺼 두세요. AniDachi 통화를 쓴다면 V 키를 누르는 동안만 말하는 기능으로 조용한 장면에 잡음이 들어가지 않게 하세요." },
					{ title: "헤드폰 쓰기", body: "스피커를 쓰면 영상 소리가 마이크로 들어가서 모두에게 조금 늦게 한 번 더 들려요." },
					{ title: "초대 링크는 모임 사람만 보는 곳에", body: "공지 채널보다 이벤트의 텍스트 채널이나 비공개 스레드에 링크를 올리세요." },
					{ title: "역할 권한부터 확인하기", body: "화면공유는 음성 채널의 ‘영상’ 권한이, Watch Together는 ‘활동 사용’ 권한이 필요해요. 버튼이 안 보이는 사람이 있으면 다른 것보다 역할부터 확인하세요." },
					{ title: "방장 신호에 맞춰 시작하기", body: "방에 모두 들어온 게 보이면 방장이 재생을 눌러요. 늦게 온 사람은 같은 작품을 열고 초대로 들어오면 지금 장면부터 같이 봐요." },
				],
			},
		],
		ctaBand: {
			heading: "다음 디스코드 같이보기는 영화로 해 보세요",
			body: "디스코드 통화는 그대로 두고, AniDachi를 설치해 영화에서 방을 만든 뒤 초대를 붙여넣으세요. Free는 하루 30분이고 친구는 무료로 들어와요.",
		},
		faq: [
			{
				question: "디스코드 Watch Together는 무료인가요?",
				answer:
					"디스코드의 Watch Together FAQ에는 요금 안내가 없어요. 유튜브 삽입형 플레이어로 재생하고, 여럿이 볼 때 1인당 180분이 지나면 멈춰요. 유튜브 계정에 로그인할 수 없어서 프리미엄이 있어도 광고가 나와요.",
			},
			{
				question: "Watch Together로 넷플릭스도 볼 수 있나요?",
				answer: "아니요. Watch Together는 유튜브만 재생해요. 넷플릭스는 디스코드로 통화하면서 각자 자기 계정으로 틀고 AniDachi로 재생을 맞추세요.",
			},
			{
				question: "디스코드로 몇 명까지 같이 볼 수 있나요?",
				answer: `화면공유(Go Live)는 방송하는 사람 외에 시청자 50명까지예요. AniDachi 방은 방장을 포함해 Free는 ${FREE_ROOM}명, Plus는 ${PLUS_ROOM}명, Pro는 ${PRO_ROOM}명까지예요.`,
			},
			{
				question: "AniDachi를 쓰려면 디스코드 통화를 나가야 하나요?",
				answer: "아니요. 평소처럼 디스코드 통화에서 이야기하세요. 목소리가 두 번 들리지 않게 AniDachi 마이크만 꺼 두면 돼요. AniDachi는 재생 맞추기, 채팅, 리액션을 맡아요.",
			},
			{
				question: "디스코드 서버에 봇을 추가해야 하나요?",
				answer: "아니요. AniDachi는 디스코드 봇이나 활동이 아니라 Chrome 확장 프로그램이에요. 영상은 각자의 Chrome 탭에서 나오고, 디스코드는 옆에 켜 두고 통화에만 써요.",
			},
		],
		sources: [
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "디스코드: Watch Together FAQ(영어)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26593412574359-How-to-Use-Apps", label: "디스코드: How to Use Apps(영어)" },
			{ href: "https://support.discord.com/hc/ko/articles/360040816151", label: "디스코드: Go Live와 화면공유" },
			{ href: "https://support.discord.com/hc/ko/articles/360058862134", label: "디스코드: 모바일 화면공유" },
			{ href: "https://support.discord.com/hc/ko/articles/4409494125719", label: "디스코드: 서버 이벤트" },
		],
		checked: "2026년 11월 30일",
		anchor: "디스코드 유튜브 같이보기",
		breadcrumbName: "디스코드 같이보기",
		worksOn: ["디스코드 통화", "유튜브", "넷플릭스", "크런치롤", "디즈니+", "Prime Video"],
		worksOnLabel: "함께 쓸 수 있는 서비스",
		notAffiliated: "디스코드, 넷플릭스, 크런치롤, 유튜브",
		more: {
			heading: "다른 같이보기 가이드",
			intro: "서비스마다 방법을 따로 정리했어요. 어떤 도구를 쓸지 고민이라면 [영화 같이보기 앱](/ko/watch-party-app) 비교를, 처음이라면 [온라인 같이보기 시작하기](/ko)를 읽어 보세요.",
			links: [
				{ href: DISCORD_GUIDE, label: "디스코드 넷플릭스 화면공유" },
				{ href: YOUTUBE, label: "유튜브 같이보기" },
				{ href: NETFLIX, label: "넷플릭스 같이보기" },
				{ href: CRUNCHYROLL, label: "크런치롤 같이보기" },
				{ href: "/ko/watch-party-app", label: "영화 같이보기 앱" },
			],
		},
	},

	watch2gether: {
		en: "/guides/watch2gether-alternatives-for-anime",
		name: "Watch2Gether",
		title: "Watch2Gether 대안: 넷플릭스와 애니를 같이 보려면",
		description:
			"Watch2Gether로 넷플릭스와 크런치롤 애니도 같이 볼 수 있을까요? 잘하는 점과 한계, AniDachi와 Kosmi 같은 Watch2Gether 대안을 비교했어요.",
		h1: "Watch2Gether 대안 비교: 넷플릭스와 애니도 될까요?",
		heroLead: "Watch2Gether는 유튜브를 같이 보기 좋은 무료 사이트예요. 넷플릭스나 크런치롤 애니를 통화하며 본다면 다른 도구가 맞을 수 있어요.",
		cta: "AniDachi 무료로 시작",
		answer: {
			strong:
				"Watch2Gether(워치투게더)는 가입 없이 방을 만들어 유튜브를 같이 보기 좋은 무료 사이트예요. 넷플릭스는 확장 프로그램으로 된다고 안내하지만 크런치롤은 언급하지 않아요. 넷플릭스나 크런치롤 애니를 통화하며 보려면 AniDachi, 무료 영상통화를 원하면 Kosmi, 지원 서비스가 많은 걸 원하면 텔레파티가 맞아요.",
			rest: "다른 회사의 정보는 각 회사 페이지에서 2026년 11월 23일에 확인했어요. 텔레파티 요금은 12월 17일에 다시 확인했어요.",
		},
		howto: {
			heading: "AniDachi로 넷플릭스와 애니 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{ name: "작품 열기", text: "넷플릭스, 크런치롤, 유튜브, 디즈니+, Prime Video 중 하나에서 영화나 에피소드를 재생하세요." },
				createRoom,
				invite("같은 작품을"),
			],
		},
		before: [
			{
				id: "what",
				heading: "Watch2Gether는 어떤 사이트인가요?",
				toc: "Watch2Gether란?",
				paras: [
					"Watch2Gether(w2g.tv)는 브라우저에서 바로 여는 같이보기 사이트예요. 가입하지 않고 방을 만들어 링크를 보내면 돼요. 방에서는 유튜브, Vimeo 같은 영상을 재생목록에 넣고 글자 채팅과 웹캠으로 이야기할 수 있어요.",
					"Watch2Gether는 넷플릭스, Amazon, 디즈니+도 Chrome, Firefox, Opera, Edge용 확장 프로그램으로 지원한다고 안내해요. 이때도 모두 자기 넷플릭스 계정이 있어야 해요. 무료로 쓸 수 있어요.",
				],
				bullets: [
					{ title: "잘하는 점", body: "설치도 계정도 없이 링크 하나로 시작해요. 휴대폰 브라우저에서도 열려요. 유튜브 재생목록을 빠르게 만들 때 아주 편해요." },
					{ title: "멈추는 곳", body: "크런치롤은 언급하지 않아요. 음성 통화는 따로 없고 글자 채팅과 웹캠으로 이야기해요. 유료 스트리밍 서비스는 확장 프로그램이 필요해요." },
				],
			},
			{
				id: "compared",
				heading: "Watch2Gether 대안 비교",
				toc: "한눈에 비교",
				paras: [
					"어떤 도구를 쓰든 스트리밍 서비스는 각자 볼 수 있어야 해요. 다른 점은 어디서 작동하는지, 어떤 서비스를 지원하는지, 통화에 돈이 드는지예요.",
				],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "kosmi", label: "Kosmi" },
						{ id: "syncup", label: "SyncUp" },
						{ id: "teleparty", label: "텔레파티" },
						{ id: "w2g", label: "Watch2Gether" },
					],
					rows: [
						{ feature: "사용 방식", values: { anidachi: "Chrome 확장 프로그램, 각자의 플레이어", kosmi: "공유 브라우저가 있는 웹사이트", syncup: "웹사이트, 스트리밍용 확장 프로그램", teleparty: "브라우저 확장 프로그램, 모바일 앱", w2g: "웹사이트, 계정 필요 없음" } },
						{ feature: "휴대폰", values: { anidachi: "no", kosmi: "yes", syncup: "유튜브와 웹 영상만", teleparty: "앱은 지원 서비스가 더 적음", w2g: "브라우저에서" } },
						{ feature: "넷플릭스", values: { anidachi: "yes", kosmi: "모든 스트리밍 서비스라고 안내", syncup: "확장 프로그램으로", teleparty: "무료", w2g: "확장 프로그램으로 지원한다고 안내" } },
						{ feature: "크런치롤", values: { anidachi: "yes", kosmi: "언급 없음", syncup: "확장 프로그램으로", teleparty: "Premium만", w2g: "언급 없음" } },
						{ feature: "음성 및 영상 통화", values: { anidachi: "음성과 영상, 플레이어 옆", kosmi: "음성과 영상, 무료", syncup: "음성, 무료는 하루 1시간", teleparty: "Premium만", w2g: "웹캠과 글자 채팅" } },
						{ feature: "요금", values: { anidachi: "{FREE}", kosmi: "무료, Premium 선택", syncup: "무료, Plus 월 3.99달러", teleparty: TELEPARTY_PRICE, w2g: "무료" } },
					],
				},
			},
			{
				id: "picks",
				heading: "Watch2Gether 대안과 각각 맞는 사람",
				toc: "대안별 추천",
				bullets: [
					{
						title: "AniDachi(넷플릭스, 크런치롤을 통화하며 볼 때)",
						body: "컴퓨터의 Chrome에서 넷플릭스, 크런치롤, 유튜브, 디즈니+, Prime Video의 각자 플레이어를 맞춰요. 친구는 무료로 들어오고 채팅, 리액션, 음성 및 영상 통화를 플레이어 옆에서 써요. Free는 하루 30분, 방장 포함 최대 {FREE_ROOM}명이고 Plus와 Pro는 하루 시간 제한이 없어요.",
					},
					{
						title: "Kosmi(무료 영상통화 방이 필요할 때)",
						body: "링크로 여는 방이에요. Kosmi는 카드 없이 무료이고 음성, 영상, 메시지가 들어 있다고 안내해요. 공유 브라우저로 넷플릭스, 유튜브 등 어떤 스트리밍 서비스든 볼 수 있다고 해요. 모바일 앱이 있지만 컴퓨터나 태블릿을 권해요. Premium은 선택이에요.",
					},
					{
						title: "SyncUp(무료 웹 방과 스트리밍 확장 프로그램)",
						body: "계정 없이 유튜브, Twitch 같은 웹 영상을 보는 무료 방이 있고 컴퓨터와 휴대폰에서 돼요. 컴퓨터용 확장 프로그램을 설치하면 넷플릭스, 디즈니+, Prime Video, 크런치롤 등도 돼요. 무료는 음성 채팅 하루 1시간, 방 최대 5명이에요. Plus(월 3.99달러, 연 39.99달러)는 음성 제한을 없애고 방을 50명으로 늘려요. 영상통화는 안내하지 않아요.",
					},
					{
						title: "텔레파티(지원 서비스가 많은 걸 원할 때)",
						body: "예전 이름이 넷플릭스 파티인 확장 프로그램이에요. Chrome, Edge, Safari, Opera에서 돼요. 넷플릭스, 유튜브, 디즈니+, Prime Video는 무료로 글자 채팅과 함께 볼 수 있어요. 크런치롤과 음성 및 영상 통화는 Premium이 필요하고, 2026년 12월 17일 기준 월 6.59달러, 연 47.88달러예요. 모바일 앱은 확장 프로그램보다 지원 서비스가 적어요.",
					},
					{
						title: "Rave(Android와 컴퓨터 앱)",
						body: "Rave FAQ는 유튜브, 넷플릭스, Prime Video, 디즈니+, 크런치롤 등을 지원하고 음성과 글자 채팅, 인원 제한 없음, 광고 있는 무료 앱을 안내해요. Android, Windows, Mac, Linux, Chromebook용 앱이 있어요. FAQ에는 iPhone과 iPad가 아직 있지만 rave.io에는 Apple이 App Store에서 Rave를 내렸다는 안내가 있어요. 유튜브와 Amazon에서 대여하거나 구매한 작품은 지원하지 않아요.",
					},
					{
						title: "디스코드(영상이 아니라 통화용)",
						body: "Watch Together 활동은 유튜브만 재생하고, 넷플릭스 같은 유료 서비스를 화면공유하면 보통 검은 화면이 나와요. 통화는 디스코드로 하고 영상은 같이보기 도구로 맞추세요. 자세한 내용은 [디스코드 유튜브 같이보기](/ko/discord-watch-party)에 있어요.",
					},
				],
			},
			{
				id: "by-platform",
				heading: "플랫폼별 Watch2Gether 같은 사이트",
				toc: "플랫폼별",
				subs: [
					{
						id: "netflix",
						heading: "넷플릭스",
						paras: [
							"Watch2Gether는 확장 프로그램으로 넷플릭스가 된다고 안내하고, 모두 자기 계정이 필요해요. 보면서 이야기하고 싶다면 AniDachi는 플레이어 옆에 음성 및 영상 통화를 붙여 주고, 텔레파티는 넷플릭스에서 무료로 글자 채팅을 지원해요. 방법은 [넷플릭스 같이보기](/ko/netflix-watch-party)에 있어요.",
						],
					},
					{
						id: "anime",
						heading: "크런치롤과 애니",
						paras: [
							"Watch2Gether는 크런치롤을 언급하지 않아요. AniDachi는 각자의 크런치롤 플레이어를 맞추고 친구는 무료로 들어와요. Rave와 SyncUp 확장 프로그램도 크런치롤을 지원한다고 안내해요. 라프텔은 AniDachi가 지원하지 않아요. 방법은 [크런치롤 같이보기](/ko/watch-crunchyroll-together)에 있어요.",
						],
					},
					{
						id: "youtube",
						heading: "유튜브",
						paras: [
							"재생목록을 빠르게 만들 때는 Watch2Gether가 정말 편해요. 가장 비슷한 무료 대안은 SyncUp이에요. 디스코드의 Watch Together는 통화 안에서 유튜브를 재생해요. AniDachi는 각자 로그인한 youtube.com 영상 페이지에서 보니까 유튜브 프리미엄도 그대로 적용되고, 플레이어 옆에서 통화도 할 수 있어요. 방법은 [유튜브 같이보기](/ko/watch-youtube-together)에 있어요.",
						],
					},
				],
			},
			{
				id: "stay",
				heading: "Watch2Gether를 계속 써도 될 때",
				toc: "계속 써도 될 때",
				paras: [
					"친구들이 주로 유튜브를 보고, 계정 만들기나 설치를 싫어하고, 글자 채팅과 웹캠이면 충분하다면 Watch2Gether로 충분해요. 무료이고 휴대폰에서도 돼요.",
					"넷플릭스나 크런치롤 애니를 각자 자기 계정으로 보면서 목소리로 이야기하고 싶을 때 AniDachi를 써 보세요. 모두 컴퓨터의 Chrome이 있어야 해요.",
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "다음 애니는 통화하며 같이 보세요",
			body: "보고 싶은 에피소드나 영화에서 방을 만들고 초대를 보내세요. 친구는 무료로 들어와요.",
		},
		faq: [
			{
				question: "가장 좋은 Watch2Gether 대안은 무엇인가요?",
				answer: "무엇을 보느냐에 따라 달라요. 넷플릭스나 크런치롤을 통화하며 보려면 AniDachi, 기기에 상관없이 무료 영상통화를 원하면 Kosmi, 무료 웹 방과 스트리밍 확장 프로그램을 같이 쓰려면 SyncUp, 지원 서비스가 많고 글자 채팅이면 충분하면 텔레파티예요.",
			},
			{
				question: "Watch2Gether로 넷플릭스를 볼 수 있나요?",
				answer: "Watch2Gether는 넷플릭스, Amazon, 디즈니+를 브라우저 확장 프로그램으로 지원한다고 안내해요(2026년 11월 23일 확인). 모두 자기 넷플릭스 계정이 있어야 해요. AniDachi, 텔레파티, SyncUp 확장 프로그램도 넷플릭스를 맞춰요.",
			},
			{
				question: "Watch2Gether로 애니를 볼 수 있나요?",
				answer: "Watch2Gether 사이트는 크런치롤을 언급하지 않아요. 크런치롤이라면 AniDachi가 각자의 플레이어를 맞추고 친구는 무료로 들어와요. Rave와 SyncUp 확장 프로그램도 크런치롤을 안내하고, 텔레파티는 Premium이 필요해요.",
			},
			{
				question: "Watch2Gether는 무료인가요?",
				answer: "네. Watch2Gether는 무료이고 계정 없이 방을 만들 수 있어요. 넷플릭스, Amazon, 디즈니+를 볼 때는 Watch2Gether 확장 프로그램과 각자의 구독이 필요해요.",
			},
			{
				question: "휴대폰에서도 Watch2Gether를 쓸 수 있나요?",
				answer: "네, 휴대폰 브라우저에서 열려요. AniDachi는 컴퓨터의 Chrome에서만 작동해요. 휴대폰으로 볼 친구가 많다면 Kosmi나 Rave(Android)도 확인해 보세요.",
			},
			{
				question: "Watch2Gether 같은 무료 사이트가 있나요?",
				answer: `네. Kosmi는 음성과 영상 채팅까지 무료이고, SyncUp은 계정 없이 유튜브와 웹 영상을 보는 무료 방이 있어요. AniDachi는 친구가 무료로 들어오고, Free 방장은 하루 30분 동안 최대 ${FREE_ROOM}명과 볼 수 있어요.`,
			},
		],
		sources: [
			{ href: "https://w2g.tv/en/", label: "Watch2Gether" },
			{ href: "https://kosmi.io/", label: "Kosmi" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi: 텔레파티 대안 페이지" },
			{ href: "https://syncup.tv/faq", label: "SyncUp FAQ" },
			{ href: "https://syncup.tv/extension", label: "SyncUp 확장 프로그램" },
			{ href: "https://syncup.tv/plus", label: "SyncUp Plus" },
			TELEPARTY_SUPPORT,
			{ href: "https://www.teleparty.com/premium", label: "Teleparty Premium" },
			{ href: "https://rave.io/faq", label: "Rave FAQ" },
			{ href: "https://rave.io/", label: "Rave(App Store 안내)" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "디스코드 Watch Together FAQ(영어)" },
		],
		checked: "2026년 11월 23일부터 12월 17일 사이",
		anchor: "Watch2Gether 대안",
		breadcrumbParent: { name: "유튜브 같이보기", url: YOUTUBE },
		breadcrumbName: "Watch2Gether 대안",
		worksOn: ["넷플릭스", "크런치롤", "유튜브", "디즈니+", "Prime Video"],
		notAffiliated: "Watch2Gether, Kosmi, SyncUp, 텔레파티, Rave, 디스코드",
		itemList: [
			{ name: "AniDachi", url: "/ko/extension" },
			{ name: "넷플릭스 같이보기", url: NETFLIX },
			{ name: "크런치롤 같이보기", url: CRUNCHYROLL },
		],
	},

	app: {
		en: "/watch-party-app",
		name: "AniDachi",
		title: "영화 같이보기 앱: 친구와 온라인으로 보는 법 비교",
		description:
			"멀리 있는 친구와 영화 같이보기, 어떤 앱이 좋을까요? AniDachi, 텔레파티, Watch2Gether, Rave, Kosmi의 지원 서비스, 통화, 요금을 비교했어요.",
		h1: "영화 같이보기 앱",
		heroLead: "넷플릭스, 디즈니+, Prime Video, 유튜브, 크런치롤에서 멀리 있는 친구와 영화를 보세요. 각자 자기 계정으로, 모두 같은 장면에서요.",
		cta: "Chrome에 추가하기",
		answer: {
			strong:
				"영화 같이보기는 컴퓨터의 Chrome에 AniDachi를 설치하면 할 수 있어요. 넷플릭스, 디즈니+, Prime Video, 유튜브, 크런치롤에서 각자 자기 계정으로 같은 영화를 틀면 재생이 맞춰지고, 채팅과 음성 및 영상 통화도 할 수 있어요.",
			rest: "휴대폰으로 볼 친구가 있다면 Kosmi나 Rave(Android)를, 설치 없이 유튜브만 볼 거라면 Watch2Gether를 확인해 보세요.",
		},
		howto: {
			heading: "친구와 온라인으로 영화 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{ name: "영화 열기", text: "스트리밍 서비스에 로그인하고 Chrome에서 영화나 에피소드를 재생하세요." },
				createRoom,
				invite("같은 영화를"),
			],
		},
		before: [
			{
				id: "how",
				heading: "영화 같이보기 앱은 어떻게 작동하나요?",
				toc: "작동 방식",
				paras: [
					"AniDachi는 화면을 공유하지 않아요. 각자의 브라우저가 스트리밍 서비스에서 영화를 직접 불러오고, AniDachi는 재생, 멈춤, 장면 이동만 맞춰요. 그래서 화질은 각자의 요금제 그대로이고, 화면공유할 때 생기는 검은 화면도 없어요.",
					"방장이 재생을 조작하면 모두의 영화가 따라가요. 영화를 보면서 플레이어 옆에서 채팅, 리액션, 음성 및 영상 통화를 할 수 있어요.",
				],
			},
			{
				id: "ways",
				heading: "멀리 있는 친구와 영화 보는 세 가지 방법",
				toc: "세 가지 방법",
				grid: [
					{ title: "같이보기 앱", body: "AniDachi 같은 확장 프로그램이 모두의 플레이어를 맞추고 채팅과 통화를 더해 줘요. 멈추거나 장면을 넘겨도 모두 같이 움직여요." },
					{ title: "카운트다운", body: "모두 같은 영화를 열고 셋을 세면 재생을 눌러요. 무료이고 TV에서도 되지만, 멈출 때마다 다시 세야 해요." },
					{ title: "화면공유", body: "한 사람이 통화에서 화면을 공유해요. 넷플릭스, 디즈니+, Prime Video는 DRM 때문에 친구에게 화면이 검게 나올 때가 많아요." },
				],
			},
			{
				id: "services",
				heading: "AniDachi로 영화 같이보기가 되는 서비스",
				toc: "지원 서비스",
				paras: ["모든 서비스에서 같은 확장 프로그램을 써요."],
				bullets: [
					{ title: "넷플릭스", body: "netflix.com/watch/ 재생 화면에서 돼요. [넷플릭스 같이보기](/ko/netflix-watch-party)를 확인하세요." },
					{ title: "디즈니+", body: "영화와 시리즈 모두 되고, 광고가 있는 요금제도 돼요. [디즈니플러스 같이보기](/ko/disney-plus-watch-party)를 확인하세요." },
					{ title: "Prime Video", body: "primevideo.com에서 돼요. 광고가 있어도, 대여한 영화도 돼요. 대여는 각자 해야 해요. [프라임 비디오 같이보기](/ko/prime-video-watch-party)를 확인하세요." },
					{ title: "유튜브", body: "youtube.com/watch 영상 페이지에서 돼요. Shorts는 안 돼요. [유튜브 같이보기](/ko/watch-youtube-together)를 확인하세요." },
					{ title: "크런치롤", body: "가장 저렴한 Fan 구독부터 모든 구독에서 돼요. [크런치롤 같이보기](/ko/watch-crunchyroll-together)를 확인하세요." },
				],
				note: "라프텔, 티빙, 쿠팡플레이, 웨이브, 왓챠는 지원하지 않아요. 쿠팡플레이의 크런치롤 패스로 보는 작품도 안 돼요.",
			},
			{
				id: "compare",
				heading: "영화 같이보기 앱 비교: AniDachi, 텔레파티, Watch2Gether, Rave, Kosmi",
				toc: "앱 비교",
				paras: ["각 앱이 자기 페이지에서 안내하는 서비스를 비교했어요. ‘언급 없음’은 그 페이지에서 해당 서비스를 찾지 못했다는 뜻이에요."],
				compare: {
					columns: [
						{ id: "anidachi", label: "AniDachi", highlight: true },
						{ id: "teleparty", label: "텔레파티" },
						{ id: "w2g", label: "Watch2Gether" },
						{ id: "rave", label: "Rave" },
						{ id: "kosmi", label: "Kosmi" },
					],
					rows: [
						{ feature: "사용 방식", values: { anidachi: "Chrome 확장 프로그램, 각자의 플레이어", teleparty: "확장 프로그램, 모바일 앱", w2g: "웹사이트, 일부 서비스는 확장 프로그램", rave: "휴대폰과 컴퓨터용 앱", kosmi: "공유 브라우저가 있는 웹사이트" } },
						{ feature: "휴대폰", values: { anidachi: "no", teleparty: "앱은 지원 서비스가 더 적음", w2g: "yes", rave: "Android, App Store에서 내려감", kosmi: "yes" } },
						{ feature: "넷플릭스", values: { anidachi: "yes", teleparty: "yes", w2g: "확장 프로그램으로", rave: "yes", kosmi: "공유 브라우저로" } },
						{ feature: "디즈니+", values: { anidachi: "yes", teleparty: "yes", w2g: "확장 프로그램으로", rave: "yes", kosmi: "공유 브라우저로" } },
						{ feature: "Prime Video", values: { anidachi: "yes", teleparty: "yes", w2g: "확장 프로그램으로", rave: "yes", kosmi: "공유 브라우저로" } },
						{ feature: "유튜브", values: { anidachi: "yes", teleparty: "yes", w2g: "yes", rave: "yes", kosmi: "yes" } },
						{ feature: "크런치롤", values: { anidachi: "yes", teleparty: "Premium만", w2g: "언급 없음", rave: "yes", kosmi: "언급 없음" } },
						{ feature: "음성 및 영상 통화", values: { anidachi: "포함, 플레이어 옆", teleparty: "Premium만", w2g: "글자 채팅과 웹캠", rave: "음성과 글자 채팅", kosmi: "무료" } },
						{ feature: "요금", values: { anidachi: "{FREE}", teleparty: "무료, Premium은 월 6.59달러 또는 연 47.88달러", w2g: "무료, 계정 필요 없음", rave: "광고 있는 무료, Premium은 광고 없음", kosmi: "무료, Premium 선택" } },
					],
				},
			},
			{
				id: "no-install",
				heading: "설치 없이 영화 같이보기",
				toc: "설치 없이",
				paras: [
					"Watch2Gether와 Kosmi는 브라우저에서 바로 열려요. Watch2Gether는 유튜브를 볼 때 특히 편해요. Kosmi는 공유 브라우저를 열어서 모두 같은 화면을 봐요. 더 자세한 비교는 [Watch2Gether 대안](/ko/guides/watch2gether-alternatives-for-anime)에 있어요.",
					"AniDachi 같은 확장 프로그램을 쓰면 각자 자기 플레이어에서 자기 요금제 화질로 영화를 봐요. 화면을 공유하지 않으니까 넷플릭스나 Prime Video에서 흔히 생기는 검은 화면도 없어요.",
				],
			},
			{
				id: "account",
				heading: "모두 스트리밍 서비스를 구독해야 하나요?",
				toc: "구독이 필요한가요?",
				paras: [
					"네. 각자 그 서비스를 볼 수 있어야 하고, 같은 영화가 자기 나라에서 나와야 해요. AniDachi는 영화를 보내 주지 않고 각자의 플레이어를 맞출 뿐이에요. 초대받은 친구의 AniDachi 계정은 무료예요.",
				],
			},
			{
				id: "occasions",
				heading: "상황별로 필요한 것",
				toc: "상황별",
				bullets: [
					{ title: "장거리 연애나 멀리 사는 친구", body: "둘이서 보거나 최대 {FREE_ROOM}명이라면 Free 방으로 충분해요. 처음이라면 [온라인 같이보기 시작하기](/ko)부터 읽어 보세요." },
					{ title: "애니 보는 밤", body: "crunchyroll.com에서 같은 에피소드를 열고 [크런치롤 같이보기](/ko/watch-crunchyroll-together) 방을 만드세요." },
					{ title: "디스코드 친구들", body: "통화는 디스코드로 계속하고 영상은 AniDachi로 맞추세요. [디스코드 유튜브 같이보기](/ko/discord-watch-party)에서 방법을 골라 보세요." },
					{ title: "영화 한 편을 끝까지", body: "Free는 하루 30분이에요. 영화 한 편을 다 보려면 [Plus와 Pro 요금제](/ko/pricing)를 확인하세요." },
				],
			},
			{
				id: "tips",
				heading: "영화 같이보기 전에 확인할 것",
				toc: "시작 전 확인",
				bullets: [
					{ title: "나라별 작품", body: "볼 수 있는 영화는 나라마다 달라요. 친구가 다른 나라에 있다면 모두 영화를 열 수 있는지 미리 확인하세요." },
					{ title: "같은 버전", body: "같은 영화가 여러 버전으로 나올 때가 있어요. 방장과 러닝타임, 더빙과 자막 여부를 비교하세요." },
					{ title: "시작 시간", body: "시간을 미리 정하고 시작 몇 분 전에 영화를 열어 두세요. 늦게 온 친구도 초대로 들어오면 지금 장면부터 봐요." },
					{ title: "헤드폰", body: "통화하면서 스피커를 쓰면 영화 소리가 마이크로 들어가 두 번 들려요. 헤드폰을 쓰면 깔끔해요." },
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "다음 영화는 친구와 같이 보세요",
			body: "AniDachi를 설치하고 영화를 연 다음 친구에게 초대를 보내세요.",
		},
		faq: [
			{
				question: "가장 좋은 영화 같이보기 앱은 무엇인가요?",
				answer: "무엇으로 보느냐에 따라 달라요. 컴퓨터에서 넷플릭스, 디즈니+, Prime Video, 유튜브, 크런치롤을 통화하며 본다면 AniDachi가 맞아요. 휴대폰이라면 Kosmi나 Android의 Rave를, 설치 없이 유튜브만 볼 거라면 Watch2Gether를 확인해 보세요.",
			},
			{
				question: "휴대폰으로 영화를 같이 볼 수 있는 앱이 있나요?",
				answer: "AniDachi는 컴퓨터의 Chrome에서만 작동해요. Kosmi는 휴대폰 브라우저에서 열리고 Rave는 Android 앱이 있어요. Rave 사이트에는 Apple이 App Store에서 앱을 내렸다는 안내가 있어요(2026년 11월 23일 확인).",
			},
			{
				question: "티빙이나 왓챠 영화도 같이 볼 수 있나요?",
				answer: "아니요. AniDachi는 라프텔, 티빙, 쿠팡플레이, 웨이브, 왓챠를 지원하지 않아요. 넷플릭스, 디즈니+, Prime Video, 유튜브, 크런치롤에서 볼 수 있는 영화를 골라 주세요.",
			},
			{
				question: "화면을 공유해야 하나요?",
				answer: "아니요. 각자 스트리밍 서비스에서 영화를 틀고 AniDachi는 재생만 맞춰요. 그래서 친구에게 검은 화면이 보이지 않아요.",
			},
			{
				question: "모든 서비스에서 되는 같이보기 확장 프로그램이 있나요?",
				answer: "아직 없어요. AniDachi는 넷플릭스, 디즈니+, Prime Video, 유튜브, 크런치롤에서 같은 확장 프로그램 하나로 작동해요.",
			},
		],
		sources: [
			TELEPARTY_SUPPORT,
			{ href: "https://w2g.tv", label: "Watch2Gether" },
			{ href: "https://rave.io/faq", label: "Rave FAQ" },
			{ href: "https://rave.io/", label: "Rave(App Store 안내)" },
			{ href: "https://kosmi.io/teleparty-alternative/", label: "Kosmi" },
		],
		checked: "2026년 11월 19일부터 12월 17일 사이",
		anchor: "영화 같이보기 앱",
		worksOn: ["넷플릭스", "디즈니+", "Prime Video", "유튜브", "크런치롤"],
		notAffiliated: "텔레파티, Watch2Gether, Rave, Kosmi",
	},

	"hbo-max": {
		en: "/hbo-max-watch-party",
		name: "HBO Max",
		title: "HBO Max 같이보기: 한국에서 할 수 있나요?",
		description:
			"HBO Max 같이보기, 한국에서 될까요? HBO Max는 한국에서 판매되지 않고 HBO 작품은 쿠팡플레이에 있어요. 한국에서 같이보기가 되는 서비스를 알려 드려요.",
		h1: "HBO Max 같이보기",
		heroLead: "HBO Max는 한국에서 판매되지 않아요. 한국에서는 넷플릭스, 디즈니+, 프라임 비디오, 유튜브, 크런치롤로 친구와 같이 볼 수 있어요.",
		cta: "Chrome에 추가하기",
		answer: {
			strong:
				"한국에서는 HBO Max 같이보기를 할 수 없어요. HBO Max는 한국에서 판매되지 않고, 2025년 3월부터 HBO와 HBO Max 오리지널은 쿠팡플레이에서 독점으로 나와요. AniDachi는 쿠팡플레이를 지원하지 않아요.",
			rest: "대신 넷플릭스, 디즈니+, 프라임 비디오, 유튜브, 크런치롤은 컴퓨터의 Chrome에서 AniDachi로 같이 볼 수 있어요.",
		},
		howto: {
			heading: "한국에서 친구와 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{
					name: "지원하는 서비스에서 작품 열기",
					text: "넷플릭스, 디즈니+, 프라임 비디오, 유튜브, 크런치롤 중에서 모두 볼 수 있는 작품을 고르고 플레이어를 여세요.",
				},
				createRoom,
				invite("같은 작품을"),
			],
		},
		before: [
			{
				id: "korea",
				heading: "HBO Max는 한국에서 볼 수 있나요?",
				toc: "한국에서 볼 수 있나요?",
				paras: [
					"아니요. HBO Max는 한국에서 판매되지 않아요. 2025년 3월부터는 쿠팡플레이가 HBO와 HBO Max 오리지널의 한국 독점 서비스예요(코리아타임스, 2025년 3월 12일 보도).",
					"AniDachi는 쿠팡플레이를 지원하지 않아요. 그래서 쿠팡플레이로 보는 HBO 드라마는 AniDachi로 같이 볼 수 없어요.",
				],
			},
			{
				id: "korea-services",
				heading: "한국에서 같이보기가 되는 서비스",
				toc: "되는 서비스",
				paras: ["아래 서비스는 컴퓨터의 Chrome에서 AniDachi로 같이 볼 수 있어요. 각자 자기 계정으로 보고, 재생은 같이 맞춰져요."],
				bullets: [
					{ title: "넷플릭스", body: "[넷플릭스 같이보기](/ko/netflix-watch-party)에서 방법을 확인하세요." },
					{ title: "디즈니+", body: "[디즈니플러스 같이보기](/ko/disney-plus-watch-party)에서 방법을 확인하세요." },
					{ title: "프라임 비디오", body: "[프라임 비디오 같이보기](/ko/prime-video-watch-party)에서 방법을 확인하세요." },
					{ title: "유튜브", body: "[유튜브 같이보기](/ko/watch-youtube-together)에서 방법을 확인하세요." },
					{ title: "크런치롤", body: "[크런치롤 같이보기](/ko/watch-crunchyroll-together)에서 방법을 확인하세요." },
				],
				note: "라프텔, 티빙, 쿠팡플레이, 웨이브, 왓챠는 지원하지 않아요.",
			},
			{
				id: "own-feature",
				heading: "HBO Max에는 자체 같이보기 기능이 있나요?",
				toc: "자체 기능",
				paras: [
					"Apple 기기의 SharePlay뿐이에요. HBO Max 고객센터에 따르면 모두 iPhone, iPad, Apple TV, Apple Vision Pro를 써야 하고, 광고 없는 요금제와 성인 프로필이 필요해요. 한 번에 최대 32명이 같이 볼 수 있어요. 컴퓨터, Android 휴대폰, 광고가 있는 요금제에서는 안 돼요.",
					"이 기능도 HBO Max 구독이 있어야 쓸 수 있어서 한국에서는 쓸 수 없어요.",
				],
			},
			{
				id: "abroad",
				heading: "다른 나라 친구들은 HBO Max로 같이 볼 수 있나요?",
				toc: "다른 나라 친구",
				paras: [
					"HBO Max가 판매되는 나라에 사는 친구들끼리라면 돼요. 모두 자기 HBO Max 계정이 있고 같은 작품이 자기 나라에서 열리면, 컴퓨터의 Chrome에서 AniDachi로 재생을 맞출 수 있어요. 한국에 있는 사람은 HBO Max를 볼 수 없으니 그 방에서 같이 볼 수 없어요.",
					"텔레파티도 HBO Max를 지원해요. 여기서도 각자 HBO Max 구독이 필요해요. 음성 및 영상 통화는 Teleparty Premium에서만 되고, 2026년 12월 17일에 확인한 FAQ 기준으로 월 6.59달러, 연 47.88달러예요.",
				],
				bullets: [
					{ title: "작품이 안 보일 때", body: "HBO Max 작품 목록은 나라마다 달라요. 시작하기 전에 모두 같은 작품을 열 수 있는지 확인하세요." },
					{ title: "광고", body: "광고가 있는 요금제도 돼요. 광고가 나오는 동안에도 방은 같이 맞춰져요." },
					{ title: "브라우저", body: "컴퓨터의 Chrome에서 hbomax.com을 여세요. 휴대폰과 TV 앱에서는 작동하지 않아요." },
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "한국에서 되는 서비스로 같이 보세요",
			body: "넷플릭스, 디즈니+, 프라임 비디오, 유튜브, 크런치롤에서 작품을 열고 방을 만들어 친구를 초대하세요.",
		},
		faq: [
			{
				question: "한국에서 HBO Max 같이보기를 할 수 있나요?",
				answer: "아니요. HBO Max는 한국에서 판매되지 않아요. HBO 오리지널은 쿠팡플레이에서 나오는데, AniDachi는 쿠팡플레이를 지원하지 않아요.",
			},
			{
				question: "쿠팡플레이에서 HBO 드라마를 같이 볼 수 있나요?",
				answer: "AniDachi로는 안 돼요. AniDachi는 넷플릭스, 디즈니+, 프라임 비디오, 유튜브, 크런치롤에서 작동하고 쿠팡플레이는 지원하지 않아요.",
			},
			{
				question: "디스코드 화면공유로 HBO Max를 보면 되나요?",
				answer: "디스코드에서 HBO Max 화면을 공유하면 DRM 때문에 친구에게 화면이 검게 나올 때가 많아요. 화면공유 대신 각자 자기 계정으로 보고 재생을 맞추는 쪽이 확실해요.",
			},
		],
		sources: [
			{ href: "https://help.hbomax.com/us/Answer/Detail/000002582", label: "HBO Max 고객센터: SharePlay(영어)" },
			{ href: "https://www.engadget.com/maxs-shareplay-feature-for-ios-is-now-available-to-all-ad-free-subscribers-040624031.html", label: "Engadget: 광고 없는 요금제의 SharePlay(영어)" },
			TELEPARTY_SUPPORT,
		],
		checked: "2026년 11월 30일부터 12월 18일 사이",
		anchor: "HBO Max 같이보기",
		worksOn: ["넷플릭스", "디즈니+", "프라임 비디오", "유튜브", "크런치롤"],
		worksOnLabel: "한국에서 쓸 수 있는 서비스",
		notAffiliated: "HBO Max, 쿠팡플레이, Apple",
	},

	hulu: {
		en: "/hulu-watch-party",
		name: "훌루",
		title: "훌루 같이보기: 한국에서 Hulu 작품 보는 법",
		description:
			"훌루 같이보기, 한국에서 될까요? Hulu는 따로 판매되지 않아요. 디즈니+에 Hulu 타일이 보이면 그 작품은 AniDachi로 같이 볼 수 있어요.",
		h1: "훌루 같이보기",
		heroLead: "Hulu는 한국에서 따로 판매되지 않아요. 디즈니+에 Hulu 타일이 보인다면 그 작품은 디즈니+ 플레이어에서 친구와 같이 볼 수 있어요.",
		cta: "Chrome에 추가하기",
		answer: {
			strong:
				"훌루 같이보기를 하려고 해도 Hulu는 한국에서 따로 판매되지 않아요. 디즈니는 2025년 10월 8일 미국 밖 디즈니+의 ‘Star’ 타일을 ‘Hulu’ 타일로 바꿨지만, 한국도 바뀌었는지는 확인하지 못했어요. 디즈니+에 Hulu 타일이 보이면 그 작품은 디즈니+에서 나오고, AniDachi로 같이 볼 수 있어요.",
			rest: "각자 자기 디즈니+ 계정으로 같은 작품을 틀면 재생이 맞춰지고, 채팅과 음성 및 영상 통화도 할 수 있어요.",
		},
		howto: {
			heading: "디즈니+에서 Hulu 작품 같이 보는 방법",
			toc: "같이 보는 법",
			steps: [
				install,
				{
					name: "디즈니+에서 작품 열기",
					text: "Chrome에서 disneyplus.com에 로그인하고 홈에 Hulu 타일이 있는지 보세요. 있다면 그 안에서, 없다면 디즈니+에서 모두 볼 수 있는 작품을 고르세요.",
				},
				createRoom,
				invite("같은 작품을"),
			],
		},
		before: [
			{
				id: "korea",
				heading: "한국에서 Hulu를 볼 수 있나요?",
				toc: "한국에서 볼 수 있나요?",
				paras: [
					"Hulu는 한국에서 따로 가입할 수 있는 서비스가 아니에요. 디즈니는 2025년 10월 8일에 미국 밖 디즈니+에서 ‘Star’ 타일의 이름을 ‘Hulu’로 바꿨어요. 작품은 그대로이고 이름만 바뀌었어요.",
					"일본을 뺀 나라에 모두 적용됐다는 보도가 있지만, 한국은 저희가 확인하지 못했어요.",
				],
			},
			{
				id: "where",
				heading: "Hulu 작품은 디즈니+ 어디에 있나요?",
				toc: "Hulu 작품 위치",
				paras: [
					"Hulu 타일이 있는 나라에서는 디즈니+ 홈 화면의 Hulu 타일에 있어요. 예전에 Star 타일에 있던 작품들이에요. 이 작품도 디즈니+ 플레이어에서 열려요.",
					"한국 디즈니+에 Hulu 타일이 보이지 않는다면, 지금 디즈니+에서 볼 수 있는 작품으로 같이 보면 돼요.",
				],
			},
			{
				id: "with-friends",
				heading: "친구와 Hulu 작품 동시시청하기",
				toc: "동시시청",
				paras: [
					"AniDachi는 컴퓨터 Chrome의 디즈니+ 플레이어에서 작동해요. Hulu 타일의 작품도 디즈니+ 플레이어에서 열리니까 다른 디즈니+ 작품처럼 같이 볼 수 있어요. hulu.com은 지원하지 않아요.",
					"각자 자기 디즈니+ 계정이 있어야 하고, 같은 작품이 자기 나라에서 열려야 해요. 방장이 멈추거나 되감으면 모두의 플레이어가 따라가요. 자세한 방법은 [디즈니플러스 같이보기](/ko/disney-plus-watch-party)에 있어요.",
				],
				grid: roomGrid,
			},
			{
				id: "what-happened",
				heading: "Hulu Watch Party는 어떻게 됐나요?",
				toc: "Hulu Watch Party",
				paras: [
					"Hulu의 자체 기능이던 Watch Party는 이제 없어요. 저희가 2026년 11월 25일에 Hulu 계정으로 확인했어요. 2020년 5월에 광고 없는 요금제용으로 나왔고, 2020년 12월부터 모든 구독자가 쓸 수 있었어요. 컴퓨터에서 최대 8명이 재생을 맞추고 채팅할 수 있었지만 음성과 영상 통화는 없었어요.",
					"디즈니+도 2023년에 그룹워치를 없앴어요. 그래서 지금은 두 서비스 모두 같이보기 버튼이 없고, AniDachi 같은 확장 프로그램으로 같이 봐요.",
				],
			},
		],
		after: [],
		ctaBand: {
			heading: "디즈니+ 작품을 친구와 같이 보세요",
			body: "디즈니+에서 고른 영화나 에피소드를 열고 방을 만들어 친구에게 초대를 보내세요.",
		},
		faq: [
			{
				question: "한국에서 Hulu에 가입할 수 있나요?",
				answer: "아니요. Hulu는 한국에서 따로 판매되지 않아요. 디즈니+에 Hulu 타일이 보이면 그 작품은 디즈니+ 구독으로 볼 수 있어요.",
			},
			{
				question: "Hulu Watch Party는 아직 있나요?",
				answer: "없어요. 2026년 11월 25일에 Hulu 계정으로 확인했을 때 자체 Watch Party 기능은 사라졌어요. 지금은 AniDachi 같은 확장 프로그램으로 같이 봐요.",
			},
			{
				question: "Hulu 타일이 안 보이면 어떻게 하나요?",
				answer: "한국 디즈니+에 Hulu 타일이 있는지는 저희가 확인하지 못했어요. 타일이 없다면 지금 디즈니+에서 볼 수 있는 작품을 골라 같이 보면 돼요.",
			},
			{
				question: "모두 디즈니+ 계정이 있어야 하나요?",
				answer: "네. AniDachi는 각자의 플레이어를 맞출 뿐 영상을 보내 주지 않아요. 그래서 모두 디즈니+ 이용권이 있어야 하고 같은 작품이 열려야 해요. 초대받은 친구의 AniDachi 계정은 무료예요.",
			},
			hostQuestion,
		],
		sources: [
			{ href: "https://techcrunch.com/2020/05/28/hulu-launches-a-new-watch-party-feature-for-virtual-viewing-parties-and-chat/", label: "TechCrunch: Hulu Watch Party 출시(영어, 2020년 5월)" },
			{ href: "https://www.macrumors.com/2020/12/02/hulu-watch-party-now-available/", label: "MacRumors: 모든 구독자에게 Watch Party 제공(영어, 2020년 12월)" },
			{ href: "https://www.tvinsider.com/1243201/when-is-hulu-shutting-down-2026/", label: "TV Insider: Hulu와 디즈니+ 앱 통합(영어)" },
		],
		checked: "2026년 11월 25일부터 12월 18일 사이",
		anchor: "훌루 같이보기",
		worksOn: ["디즈니+", "넷플릭스", "프라임 비디오", "유튜브", "크런치롤"],
		worksOnLabel: "한국에서 쓸 수 있는 서비스",
		notAffiliated: "디즈니, Hulu",
	},

	discord: {
		en: "/guides/how-to-screen-share-netflix-on-discord",
		name: "넷플릭스",
		title: "디스코드 넷플릭스 화면공유: 검은 화면 해결 방법",
		description:
			"디스코드 넷플릭스 화면공유 방법과 검은 화면이 나오는 이유, 해결 방법을 정리했어요. 화면공유 없이 친구와 동시에 보는 법도 알려 드려요.",
		h1: "디스코드 넷플릭스 화면공유",
		heroLead: "디스코드로 넷플릭스를 공유하면 검은 화면이 나올 때가 많아요. 대화는 디스코드로 하고, 영화는 각자 자기 계정으로 동시에 보세요.",
		cta: "넷플릭스 같이보기 시작",
		answer: {
			strong:
				"디스코드에서 넷플릭스를 화면공유하려면 Chrome에서 영화를 열고 Go Live로 그 창을 공유하세요. 하지만 넷플릭스 영상은 DRM으로 보호돼서 친구에게 검은 화면만 보일 때가 많아요. 하드웨어 가속을 끄면 나올 때도 있지만 항상 되지는 않아요.",
			rest: "화면공유 없이 보는 방법도 있어요. 디스코드 통화는 그대로 두고, 각자 Chrome에서 자기 넷플릭스 계정으로 영화를 틀어 AniDachi로 맞추세요.",
		},
		howto: {
			heading: "검은 화면 없이 디스코드로 통화하며 넷플릭스 보는 법",
			toc: "검은 화면 없이 보기",
			steps: [
				{
					name: "디스코드 통화 유지하기",
					text: "평소 쓰는 음성 채널이나 개인 통화, 그룹 통화에 그대로 있으세요. 넷플릭스 탭은 공유하지 마세요. 디스코드로는 목소리만 들으면 돼요.",
				},
				install,
				{
					name: "각자 같은 작품 열기",
					text: "모두 Chrome에서 자기 넷플릭스 계정으로 로그인하고 같은 영화나 에피소드를 여세요.",
				},
				{
					name: "방을 만들고 디스코드에 초대 붙여넣기",
					text: "플레이어 오른쪽 위에 있는 AniDachi 캡슐을 누르고 ‘방 만들기’를 누르세요. 링크를 디스코드 채팅에 붙여넣으면 친구가 무료로 들어오고 영상이 맞춰져요.",
				},
			],
		},
		before: [
			{
				id: "why-black",
				heading: "디스코드 화면공유에서 검은 화면이 나오는 이유",
				toc: "검은 화면이 나오는 이유",
				paras: [
					"화면을 공유하면 디스코드가 창의 화면을 캡처해서 다른 사람에게 보내요. 게임이나 일반 웹사이트는 이 방법으로 잘 보여요.",
					"넷플릭스는 영상을 보호해요. Chrome에서는 Widevine이라는 모듈을 쓰는데, 이렇게 보호된 영상은 화면 캡처에 나오지 않아요. 그래서 자막, 재생 바, 마우스 커서는 보이는데 영화가 있어야 할 자리만 검게 나와요. 소리는 다른 경로로 전달되기 때문에 친구에게 소리만 들리는 경우가 많아요.",
					"디스코드 오류도, 그래픽 카드 고장도 아니에요. Prime Video, 디즈니+, 크런치롤도 똑같아요.",
				],
			},
			{
				id: "go-live",
				heading: "디스코드에서 넷플릭스 화면공유하는 방법",
				toc: "화면공유 방법",
				paras: ["Go Live는 음성 채널과 개인 통화에서 똑같이 작동해요. 친구에게 영화 소리가 들리게 하려면 Windows나 macOS용 디스코드 앱을 쓰세요."],
				steps: [
					{ name: "음성 채널에 들어가거나 통화 걸기", text: "서버에서는 방송 권한이 있는 음성 채널에 들어가세요. 개인 메시지에서는 전화나 카메라 아이콘으로 통화를 시작하세요." },
					{ name: "Chrome에서 넷플릭스 열기", text: "Chrome 창에서 영화나 에피소드를 재생하세요." },
					{ name: "화면공유 아이콘 누르기", text: "서버에서는 왼쪽 아래 음성 패널에 있어요. 개인 통화에서는 통화 버튼들 사이에 있어요." },
					{ name: "Chrome 창을 골라 방송 시작하기", text: "창이나 전체 화면을 고르고 화질을 선택하세요. Nitro가 없으면 최대 720p, 초당 30프레임이에요." },
				],
			},
			{
				id: "fix-black-screen",
				heading: "디스코드 화면공유 검은 화면 해결: 하드웨어 가속 끄기",
				toc: "검은 화면 해결",
				paras: [
					"친구에게 검은 화면이 보이면 보통 두 가지 설정을 꺼 봐요. Chrome의 그래픽 가속과 디스코드의 하드웨어 가속이에요. 이렇게 해서 화면이 나오는 사람도 있어요.",
				],
				steps: [
					{ name: "Chrome에서 가속 끄기", text: "Chrome 설정에서 시스템 메뉴를 열고 그래픽 가속(하드웨어 가속)을 끈 다음 Chrome을 다시 시작하세요." },
					{ name: "디스코드에서 가속 끄기", text: "톱니바퀴 아이콘으로 사용자 설정을 열고 음성 및 비디오에서 하드웨어 가속을 끄세요." },
					{ name: "창 다시 공유하기", text: "영화를 재생하고 Chrome 창을 다시 공유한 뒤 친구에게 화면이 보이는지 물어보세요." },
					{ name: "Chrome 설정 되돌리기", text: "영화가 끝나면 다시 켜세요. 켜 두어야 Chrome이 더 잘 작동해요." },
				],
				note: "항상 되는 방법은 아니에요. 브라우저, 컴퓨터, 그래픽 카드에 따라 결과가 다르고 업데이트 후에 달라질 수도 있어요. 화면이 나오더라도 친구는 조금 늦은 복사본을 보게 되고, 멈추는 것도 방송하는 사람만 할 수 있어요. 넷플릭스 이용 약관도 계정을 한 가구 안에서만 쓰도록 정하고 있어요.",
			},
			{
				id: "compare",
				heading: "화면공유와 디스코드+AniDachi 비교",
				toc: "비교",
				compare: {
					columns: [
						{ id: "share", label: "디스코드 화면공유" },
						{ id: "anidachi", label: "디스코드 통화 + AniDachi", highlight: true },
					],
					rows: [
						{ feature: "넷플릭스 화면", values: { share: "검게 나올 때가 많음. 가속을 끄면 나오기도 함", anidachi: "각자의 넷플릭스 플레이어" } },
						{ feature: "화질", values: { share: "최대 720p, 30fps. Nitro는 최대 4K, 60fps", anidachi: "각자의 구독과 인터넷 속도에 따라 다름" } },
						{ feature: "지연", values: { share: "친구에게 조금 늦게 보임", anidachi: "모두 같은 장면" } },
						{ feature: "모두 넷플릭스가 필요한가요?", values: { share: "넷플릭스 약관은 계정을 한 가구로 제한", anidachi: "네, 각자 자기 계정 사용" } },
						{ feature: "참여 인원", values: { share: "Go Live 방송당 최대 50명", anidachi: "{ROOMS}" } },
						{ feature: "요금", values: { share: DISCORD_PRICE, anidachi: "{FREE}" } },
					],
				},
			},
			{
				id: "mobile",
				heading: "휴대폰에서 디스코드로 넷플릭스를 공유할 수 있나요?",
				toc: "휴대폰에서",
				paras: [
					"아니요. 디스코드의 모바일 화면공유 도움말을 보면 넷플릭스는 앱에서 화면도 소리도 공유하지 못하게 해요.",
					"AniDachi도 모바일 앱은 없어요. 대신 기기를 두 대 쓰면 돼요. 휴대폰으로는 디스코드 통화를 하고, 영화는 컴퓨터에서 AniDachi로 맞춰 보세요.",
				],
			},
			{
				id: "movies",
				heading: "디스코드로 영화 같이 보는 법",
				toc: "디스코드로 영화 보기",
				paras: [
					"디스코드에는 여럿이 영상을 보는 Watch Together 활동이 있지만 유튜브만 재생돼요. 내 유튜브 계정을 쓰지 않아서 프리미엄이 있어도 광고가 나와요.",
					"유튜브 영상이라면 이 방법이 가장 빨라요. 각자 계정으로 보고 싶다면 [유튜브 같이보기](/ko/watch-youtube-together)를 확인하세요. 넷플릭스 영화라면 디스코드로 통화하면서 AniDachi 방에서 영상을 맞추세요. 자세한 방법은 [넷플릭스 같이보기](/ko/netflix-watch-party)에 있어요.",
				],
			},
		],
		after: [],
		phone: false,
		ctaBand: {
			heading: "검은 화면 없이 넷플릭스를 같이 보세요",
			body: "통화는 디스코드로 계속하고, 영화에서 AniDachi 방을 만드세요.",
		},
		faq: [
			koScreenQuestion,
			{
				question: "디스코드에서 넷플릭스가 왜 검은 화면으로 나오나요?",
				answer: "넷플릭스가 Widevine으로 영상을 보호하기 때문이에요. 디스코드는 창을 캡처하지만 보호된 영상은 캡처하지 못해요. 그래서 친구에게 소리는 들려도 화면은 검게 나와요.",
			},
			{
				question: "하드웨어 가속을 끄면 검은 화면이 해결되나요?",
				answer: "될 때도 있어요. 브라우저, 컴퓨터, 그래픽 카드에 따라 다르고 업데이트 후에 다시 안 될 수도 있어요. 영화를 다 보면 Chrome 설정을 다시 켜세요.",
			},
			{
				question: "디스코드로 넷플릭스를 공유하면 불법인가요?",
				answer: "저희가 법률 조언을 드릴 수는 없어요. 넷플릭스 이용 약관은 서비스를 개인적으로, 한 가구 안에서만 쓰도록 하고 콘텐츠 보호를 우회하지 못하게 해요. 각자 자기 계정으로 보면 화면을 공유할 필요가 없어요.",
			},
			{
				question: "모두 넷플릭스를 구독해야 하나요?",
				answer: "네, 동시에 보려면 필요해요. 각자 자기 넷플릭스 계정이 있어야 하고 그 나라에서 작품을 볼 수 있어야 해요. AniDachi 방은 초대받은 친구에게 무료예요.",
			},
		],
		sources: [
			{ href: "https://support.discord.com/hc/ko/articles/360040816151", label: "디스코드: Go Live와 화면공유" },
			{ href: "https://support.discord.com/hc/ko/articles/360058862134", label: "디스코드: 모바일 화면공유" },
			{ href: "https://support-apps.discord.com/hc/en-us/articles/26502500234519-Watch-Together-FAQ", label: "디스코드: Watch Together FAQ(영어)" },
			{ href: "https://help.netflix.com/legal/termsofuse", label: "넷플릭스 이용 약관" },
			{ href: "https://help.netflix.com/ko/node/27451", label: "넷플릭스 고객센터: M7701-1003 오류(Chrome의 Widevine)" },
		],
		checked: "2026년 12월 1일",
		anchor: "디스코드 넷플릭스 화면공유",
		breadcrumbParent: { name: "넷플릭스 같이보기", url: NETFLIX },
		worksOn: ["디스코드 통화", "넷플릭스"],
		worksOnLabel: "함께 쓸 수 있는 서비스",
		notAffiliated: "넷플릭스, 디스코드",
	},
} satisfies Record<string, LandingPage>;
