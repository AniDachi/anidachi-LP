import { getPlanPolicy } from "@anidachi/protocol";
import { koHomeFAQ } from "./ko-home";
import type { LandingBlock, LandingLocale, LandingPage } from "./landing";

/**
 * Korean platform hubs and the Netflix on Discord guide, on the same blocks as the French and
 * Brazilian pages. Targets: lib/seo-onpage/targets.ts. Keyword Planner exact, Korean, South Korea,
 * 17 Dec 2026: people search "같이보기" (not "함께 보기") and write brands in Hangul. Facts come
 * from the English partner of each page (checked 30 Nov and 1 Dec 2026); the Teleparty price was
 * checked again on 17 Dec 2026. "넷플릭스 파티" stays out of titles and H1s (ANI-37). HBO Max and
 * Hulu are left out because they aren't sold in South Korea.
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
	faq: [koHomeFAQ[5], koHomeFAQ[7], koHomeFAQ[8]],
	more: {
		heading: "다른 서비스도 같이 보기",
		intro:
			"AniDachi는 Prime Video와 디즈니+에서도 쓸 수 있어요. 라프텔, 티빙, 쿠팡플레이, 웨이브, 왓챠는 지원하지 않아요. 처음이라면 [영화, 드라마, 애니 같이보기](/ko)부터 읽어 보세요.",
	},
	links: [
		{ href: NETFLIX, label: "넷플릭스 같이보기" },
		{ href: YOUTUBE, label: "유튜브 같이보기" },
		{ href: CRUNCHYROLL, label: "크런치롤 같이보기" },
		{ href: DISCORD_GUIDE, label: "디스코드 넷플릭스 화면공유" },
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
			"넷플릭스 같이보기 방법을 알려 드려요. 친구와 각자 자기 계정으로 Chrome에서 동시시청하고 채팅과 통화도 할 수 있어요. 친구는 무료로 참여해요.",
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
			hostQuestion,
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
			"유튜브 같이보기 방법과 사이트를 비교했어요. 친구와 Chrome에서 같은 영상을 동시시청하면서 채팅과 통화를 해 보세요. 친구는 무료로 참여해요.",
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
