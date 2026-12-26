import { GuideDirectory, type GuideDirectoryGroup } from "@/components/guide-directory";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const title = "영화·유튜브 같이보기 가이드: 방 만들기와 참여";
export const metadata = koreanMetadata("/guides", title, "Chrome에서 방을 만들고 코드로 친구의 방에 참여하는 방법과 재생 문제 해결 방법을 알아보세요.");

const GROUPS: GuideDirectoryGroup[] = [
	{
		heading: "플랫폼별 가이드",
		items: [
			{ href: "/ko/netflix-watch-party", label: "넷플릭스 같이보기", text: "멀리 있는 친구와 넷플릭스를 동시시청하는 법, 넷플릭스 파티의 현재, 재생이 안 맞을 때 해결법." },
			{ href: "/ko/disney-plus-watch-party", label: "디즈니플러스 같이보기", text: "그룹워치가 끝난 뒤 디즈니+를 같이 보는 방법." },
			{ href: "/ko/prime-video-watch-party", label: "프라임 비디오 같이보기", text: "Amazon Watch Party가 없어진 뒤 Prime Video를 같이 보는 방법, 대여 작품 포함." },
			{ href: "/ko/watch-crunchyroll-together", label: "크런치롤 같이보기", text: "각자 자기 계정으로 애니를 같이 보는 방법, 무료 요금제 포함." },
			{ href: "/ko/watch-youtube-together", label: "유튜브 같이보기", text: "유튜브 동시시청 방법과 Watch2Gether, 텔레파티, 디스코드 비교." },
			{ href: "/ko/discord-watch-party", label: "디스코드 같이보기", text: "통화는 디스코드로 하고 영상은 AniDachi로 맞추는 방법." },
		],
	},
	{
		heading: "다른 가이드",
		items: [
			{ href: "/ko/guides/how-to-screen-share-netflix-on-discord", label: "디스코드 넷플릭스 화면공유", text: "화면이 검게 나오는 이유와 시도해 볼 설정." },
			{ href: "/ko/guides/watch2gether-alternatives-for-anime", label: "Watch2Gether 대안", text: "Watch2Gether로 크런치롤이나 넷플릭스가 안 열릴 때 쓸 도구." },
			{ href: "/ko/watch-party-app", label: "영화 같이보기 앱", text: "AniDachi가 작동하는 서비스와 작품별로 여는 곳." },
		],
	},
	{
		heading: "무엇을 볼지 고르는 도구",
		items: [
			{ href: "/ko/tools/crunchyroll-schedule", label: "크런치롤 편성표", text: "이번 주 새 에피소드와 공개 시간." },
			{ href: "/ko/tools/random-anime-generator", label: "랜덤 애니 추천", text: "장르와 길이를 고르면 애니를 무작위로 골라 줘요." },
			{ href: "/ko/tools/random-movie-generator", label: "랜덤 영화 추천", text: "오늘 같이 볼 영화를 무작위로 골라 줘요." },
			{ href: "/ko/tools/random-netflix-movie-generator", label: "넷플릭스 룰렛", text: "넷플릭스 오리지널 영화 중에서 무작위로 골라 줘요." },
			{ href: "/ko/tools/random-disney-movie-generator", label: "랜덤 디즈니 영화 추천", text: "디즈니 영화 중에서 무작위로 골라 줘요." },
		],
	},
	{
		heading: "시작하기 전에",
		items: [
			{ href: "/ko/extension", label: "Chrome 확장 프로그램", text: "AniDachi 설치와 플레이어 컨트롤 위치." },
			{ href: "/ko/pricing", label: "요금제", text: "Free에 포함된 것과 Plus, Pro가 필요한 경우." },
		],
	},
];

export default function Page() {
  return (
    <MarketingArticle path="/ko/guides" title={title} updated="2026년 12월 26일" locale="ko">
      <h2>방 만들기 및 참여</h2>
      <p>각자 컴퓨터에 <Link href="/ko/extension">Chrome 확장 프로그램</Link>을 설치하고 AniDachi와 스트리밍 서비스에 로그인하세요. 영상을 열고 ‘방 만들기’를 누르세요. 초대 링크와 코드는 플레이어 또는 확장 프로그램의 방 탭에 있어요.</p>
      <p>컴퓨터에서 링크를 여세요. 코드를 받았다면 <Link href="/room-code?lang=ko">여기에 숫자 6자리를 입력하세요</Link>. 앞자리 0도 포함하세요. 같이 볼 친구에게만 초대를 공유하세요.</p>
      <GuideDirectory groups={GROUPS.slice(0, 2)} />
      <h2>통화, 소리 및 재생 문제</h2>
      <p>디스코드에서 넷플릭스를 공유할 때 화면이 검게 나오면 <Link href="/ko/guides/how-to-screen-share-netflix-on-discord">디스코드 넷플릭스 화면공유</Link>를 확인하세요. 통화는 디스코드로 계속하고 영상만 AniDachi로 맞춰도 돼요.</p>
      <p>소리가 울리면 한쪽의 음성 채팅만 사용하고 헤드폰을 착용하세요. 카메라나 마이크가 보이지 않으면 브라우저와 시스템의 권한을 확인하세요. <Link href="/ko/extension#using">플레이어 컨트롤</Link>에서 기기를 선택할 수 있어요.</p>
      <p>친구가 에피소드를 찾지 못하면 시즌, 번호, 버전과 각 계정의 이용 권한을 비교하세요. 영상을 따로 열고 초대를 다시 이용하세요. 문제가 계속되면 <Link href="/contact?lang=ko">문의해 주세요</Link>. 로그인 코드나 비공개 방 링크는 보내지 마세요.</p>
      <GuideDirectory groups={GROUPS.slice(2)} />
    </MarketingArticle>
  );
}
