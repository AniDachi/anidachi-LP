import { getPlanPolicy } from "@anidachi/protocol";
import type { PickerPages } from "../picker-pages";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { filterSeries } from "@/lib/anime-picker";
import { MAIN_MOVIES, NETFLIX_MOVIES, DISNEY_MOVIES } from "@/lib/movies";
import { MAX_SHARED_VETOES, filterMovies } from "@/lib/movie-picker";

// Korean pages leave out Hulu and HBO Max: neither is sold in South Korea.
const platforms = "넷플릭스, 크런치롤, 유튜브, 프라임 비디오, 디즈니+";
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const price = `Free에서는 하루 30분 동안 나를 포함해 최대 ${FREE_ROOM}명이 같이 볼 수 있어요. Plus와 Pro는 하루 시간 제한이 없어요. 초대받은 친구는 무료로 들어와요.`;
const movieTime = "영화 한 편은 30분보다 기니까 보기 전에 [요금제](/ko/pricing)를 확인하세요.";
const noApp = "휴대폰이나 TV 앱은 없어요.";

const main = MAIN_MOVIES.length;
const mainShort = filterMovies(MAIN_MOVIES, { length: "short" }).length;
const mainHorror = filterMovies(MAIN_MOVIES, { genre: "Horror" }).length;
const mainUnrated = MAIN_MOVIES.filter((movie) => !movie.rating).length;

const anime = ANIME_SERIES.length;
const animeOneSeason = filterSeries(ANIME_SERIES, { length: "one-season" }).length;
const animeLong = filterSeries(ANIME_SERIES, { length: "long" }).length;
const animeRomance = filterSeries(ANIME_SERIES, { genre: "Romance" }).length;

const netflix = NETFLIX_MOVIES.length;
const netflixComedy = filterMovies(NETFLIX_MOVIES, { genre: "Comedy" }).length;
const netflixShort = filterMovies(NETFLIX_MOVIES, { length: "short" }).length;

const disney = DISNEY_MOVIES.length;
const disneyCount = (genre: string) => filterMovies(DISNEY_MOVIES, { genre }).length;
const disneyG = DISNEY_MOVIES.filter((movie) => movie.rating === "G").length;
const disneyUnrated = DISNEY_MOVIES.filter((movie) => !movie.rating).length;

/** thing with its particles, e.g. ["영화가", "영화를", "영화는"]. */
const vetoAnswer = ([subject, object, topic]: [string, string, string]) =>
  `‘공유’를 눌러 링크를 보내세요. 친구에게도 같은 ${subject} 보여요. 친구는 ‘수락하고 답장’으로 좋다고 답하거나 ‘제외’를 눌러 다른 ${object} 뽑아요. 제외한 ${topic} 최근 ${MAX_SHARED_VETOES}편까지 링크에 같이 담겨요.`;
const noStreamingInfo =
  "아니요. 스트리밍 목록은 나라와 시기에 따라 바뀌고, 저희는 이를 확인하지 않아요. 정하기 전에 쓰는 서비스에서 제목을 검색해 보세요.";

export const koPickerPages: PickerPages = {
  main: {
    sections: [
      {
        id: "how",
        heading: "랜덤 영화 추천은 이렇게 작동해요",
        paras: [
          `랜덤 영화 추천 도구예요. 잘 알려진 영화 ${main}편 중에서 한 편을 골라 줘요. 장르, 길이, 관람 등급을 정하고 ‘주사위 굴리기’를 누르세요. 뽑은 영화는 친구에게 보내서 같이 정할 수 있어요.`,
          "마음에 안 들면 ‘다시 뽑기’를 누르세요. 방금 나온 영화는 목록에 그대로 남아요. 조건에 맞는 영화가 하나뿐일 때를 빼면 같은 영화가 두 번 연속으로 나오지 않아요.",
          `공포 영화와 디즈니 영화는 목록에서 가장 큰 묶음이에요. 그래서 다른 장르에도 기회가 가도록 뽑힐 확률을 조금 낮췄어요. 공포 영화만 보고 싶다면 장르를 공포로 두세요. ${mainHorror}편 중에서 뽑아요.`,
          `시간이 부족하다면 길이를 ‘90분 미만’으로 두세요. ${mainShort}편이 90분이 안 돼요. 관람 등급은 미국 기준이에요. 볼 서비스를 이미 정했다면 [넷플릭스 룰렛](/ko/tools/random-netflix-movie-generator)이나 [랜덤 디즈니 영화 추천](/ko/tools/random-disney-movie-generator)을 써 보세요.`,
        ],
      },
      {
        id: "group",
        heading: "친구들과 같이 영화 고르기",
        paras: [
          "한 번 굴린 다음 ‘공유’를 눌러 단톡방에 링크를 보내세요. 링크를 연 친구에게도 같은 영화가 보여요. 친구는 ‘수락하고 답장’으로 좋다고 답하거나 ‘제외’를 눌러 다른 영화를 뽑을 수 있어요. 그다음 링크를 다음 사람에게 넘기면 돼요.",
          `제외한 영화는 링크에 같이 담겨서 다시 나오지 않아요. 링크에는 최근에 제외한 영화가 ${MAX_SHARED_VETOES}편까지 저장돼요. 시작하기 전에 한 사람당 제외는 한 번씩만 쓰자고 정해 두세요. 그러지 않으면 밤새 고르기만 할 수도 있어요.`,
        ],
      },
      {
        id: "roulette",
        heading: "영화 룰렛, 돌림판과는 뭐가 달라요?",
        paras: [
          "영화 룰렛이나 돌림판은 보통 비어 있어요. 후보를 직접 적어 넣어야 돌릴 수 있어요. 그래서 이미 후보가 몇 편 있을 때 쓰기 좋아요.",
          `이 도구는 ${main}편으로 미리 정해 둔 목록에서 뽑아요. 장르와 길이, 등급으로 범위를 좁힐 수 있고, 친구가 링크에서 바로 제외할 수도 있어요. 아무도 볼 영화를 떠올리지 못할 때 더 쓸모 있어요.`,
        ],
      },
      {
        id: "watch",
        heading: "뽑은 영화 같이 보기",
        paras: [
          `친구가 각자 다른 집에 있다면 결과 화면에서 ‘시청하기’를 누르세요. AniDachi는 컴퓨터의 Chrome에서 쓰는 확장 프로그램이에요. ${platforms}에서 모두의 재생을 맞춰 줘요. 영화는 각자 자기 계정으로 틀어요. ${noApp}`,
          `${price} ${movieTime} 설정 방법은 [영화 같이보기 앱](/ko/watch-party-app) 페이지에 정리해 뒀어요.`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `목록에 있는 영화 ${main}편 전체`,
      intro: `장르별로 정리한 영화 ${main}편이에요. 2026년 12월에 마지막으로 업데이트했어요. 영화마다 장르를 하나만 붙여서 무서운 코미디는 공포에 들어가 있을 수 있어요.`,
    },
    faqHeading: "자주 묻는 질문",
    faq: [
      {
        question: "오늘 밤 볼 영화는 어떻게 정해요?",
        answer: `볼 수 있는 시간과 원하는 장르를 고른 다음 주사위를 굴리세요. 딱히 정한 게 없으면 조건 없이 ${main}편 전체에서 뽑고, 아직 안 본 영화가 나오면 그걸로 정하세요.`,
      },
      {
        question: "아이와 볼 영화만 뽑을 수 있어요?",
        answer: `관람 등급을 ‘G만’이나 ‘PG 이하’로 두세요. 목록 중 ${mainUnrated}편은 미국 등급 정보가 없어서 이 필터를 켜면 빠져요. 재생하기 전에 등급을 한 번 더 확인하세요.`,
      },
      { question: "어디서 볼 수 있는지도 알려 줘요?", answer: noStreamingInfo },
      { question: "친구는 영화를 어떻게 제외해요?", answer: vetoAnswer(["영화가", "영화를", "영화는"]) },
      {
        question: "영화 목록은 어디서 가져왔어요?",
        answer: "제목, 연도, 길이, 등급, 장르는 Wikidata를 바탕으로 했어요. 잘 알려진 영화로 정해 둔 목록이라 아주 최근 영화는 없을 수 있어요.",
      },
    ],
  },

  anime: {
    sections: [
      {
        id: "how",
        heading: "랜덤 애니 추천은 이렇게 작동해요",
        paras: [
          `랜덤 애니 추천 도구예요. 애니메이션 시리즈 ${anime}편 중에서 한 편을 뽑아 줘요. 장르, 에피소드 수, 방영 연대를 고르고 ‘주사위 굴리기’를 누르세요. 오늘 볼 애니만 빨리 정하고 싶다면 필터 없이 굴려도 돼요.`,
          "조건에 맞는 작품은 모두 같은 확률로 나와요. 한 작품에 장르가 최대 세 개까지 붙어요. 그래서 로맨틱 코미디는 로맨스와 코미디 양쪽에서 나와요. 조건에 맞는 작품이 하나뿐일 때를 빼면 같은 작품이 두 번 연속으로 나오지 않아요. 극장판은 목록에 없어요.",
        ],
      },
      {
        id: "group",
        heading: "친구와 같이 애니 고르기",
        paras: [
          "한 번 굴린 다음 ‘공유’를 눌러 단톡방에 링크를 보내세요. 친구에게도 같은 작품이 보여요. 친구는 ‘수락하고 답장’을 누르거나 ‘제외’를 눌러 다시 뽑아요. 제외한 작품은 링크에 담겨서 다시 나오지 않아요.",
          "시리즈는 영화보다 오래 봐야 해요. 그러니 모두가 보고 싶은 작품이어야 끝까지 같이 볼 수 있어요. 한 사람당 제외 한 번씩으로 정해 두면 공평하게 고를 수 있어요.",
        ],
      },
      {
        id: "wheel",
        heading: "애니 돌림판과는 뭐가 달라요?",
        paras: [
          "애니 돌림판은 직접 적어 넣은 제목 안에서만 돌아가요. 보통 몇십 개 정도라 이미 후보가 있을 때 편해요.",
          `이 주사위는 ${anime}편으로 미리 정해 둔 목록에서 뽑아요. 장르, 길이, 연대로 범위를 좁힐 수 있고, 친구가 링크에서 바로 제외할 수도 있어요. 아무도 떠오르는 작품이 없을 때 더 쓸모 있어요.`,
        ],
      },
      {
        id: "what-to-watch",
        heading: "무슨 애니를 볼까요?",
        paras: [
          `먼저 볼 수 있는 시간을 생각해 보세요. ${animeOneSeason}편은 13화 이하라 주말에 다 볼 수 있어요. 한 편이 보통 24분 정도라 12화면 5시간쯤 걸려요. ${animeLong}편은 100화가 넘으니 매주 조금씩 보는 게 좋아요.`,
          `그다음 분위기를 고르세요. 예를 들어 로맨스 작품은 ${animeRomance}편이에요. 새로 나온 작품을 찾는다면 [이번 주 크런치롤 방영표](/ko/tools/crunchyroll-schedule)를 확인하세요.`,
        ],
      },
      {
        id: "watch",
        heading: "뽑은 애니 같이 보기",
        paras: [
          `친구가 각자 다른 집에 있다면 결과 화면에서 ‘시청하기’를 누르세요. AniDachi는 컴퓨터의 Chrome에서 쓰는 확장 프로그램이에요. ${platforms}에서 모두의 재생을 맞춰 줘요. 에피소드는 각자 자기 계정으로 틀어요. ${noApp}`,
          `${price} 자세한 방법은 [크런치롤 같이보기](/ko/watch-crunchyroll-together)에서 확인하세요.`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `목록에 있는 애니 ${anime}편 전체`,
      intro: `애니메이션 시리즈 ${anime}편을 대표 장르별로 한 번씩 정리했어요. 2026년 12월에 마지막으로 업데이트했어요.`,
    },
    faqHeading: "자주 묻는 질문",
    faq: [
      {
        question: "짧은 애니만 뽑을 수 있어요?",
        answer: `네. 길이를 ‘13화 이하’로 두면 짧은 작품 ${animeOneSeason}편 중에서 뽑아요. 한 편이 24분 정도라 12화면 5시간쯤 걸려요.`,
      },
      { question: "어디서 볼 수 있는지도 알려 줘요?", answer: noStreamingInfo },
      {
        question: "아이와 봐도 되는 작품만 있어요?",
        answer: "아니요. 폭력적이거나 성인 취향인 작품도 있고, 연령 필터는 없어요. 아이와 보기 전에 관람 등급을 꼭 확인하세요.",
      },
      { question: "친구는 애니를 어떻게 제외해요?", answer: vetoAnswer(["작품이", "작품을", "작품은"]) },
      {
        question: "애니 목록은 어떻게 만들었어요?",
        answer: "작품과 장르는 저희가 골랐고, 연도와 에피소드 수, 포스터는 TMDB 자료예요. 잘 알려진 시리즈로 정해 둔 목록이라 극장판과 아주 새로운 작품은 없어요.",
      },
    ],
  },

  netflix: {
    sections: [
      {
        id: "roulette",
        heading: "오리지널만 담은 넷플릭스 룰렛",
        paras: [
          `이 넷플릭스 룰렛은 넷플릭스 오리지널 영화 ${netflix}편 중에서 한 편을 뽑아요. 장르나 길이를 고르고 ‘주사위 굴리기’를 누르세요. 뽑은 영화는 친구에게 보내서 수락하거나 제외하게 할 수 있어요.`,
          "다른 넷플릭스 룰렛을 쓰면 우리나라에는 없는 영화가 걸릴 때가 많아요. 이 도구는 넷플릭스가 직접 공개한 영화만 담았어요. 로마, 결혼 이야기, 버드 박스, 올드 가드 같은 영화예요. 목록은 짧지만 열 수 없는 영화가 나올 가능성은 낮아요.",
          "보통 룰렛이나 돌림판은 후보를 직접 적어 넣어야 돌아가요. 이 도구는 미리 정해 둔 목록에서 뽑고, 필터와 친구 제외 기능이 있어요.",
        ],
      },
      {
        id: "filters",
        heading: "넷플릭스 룰렛 필터",
        paras: [
          `필터는 장르와 길이 두 가지예요. 코미디가 ${netflixComedy}편으로 가장 많아요. 짧게 보고 싶다면 길이를 ‘90분 미만’으로 두세요. 이 목록에서는 ${netflixShort}편이에요.`,
          "관람 등급 필터는 없어요. 이 영화들은 대부분 저희 자료에 미국 등급이 없기 때문이에요. 아이와 보기 전에 넷플릭스에서 등급을 확인하세요.",
          `선택지를 넓히고 싶다면 [랜덤 영화 추천](/ko/tools/random-movie-generator)을 써 보세요. 여러 제작사의 영화 ${main}편 중에서 뽑아요.`,
        ],
      },
      {
        id: "group",
        heading: "친구와 같이 고르기",
        paras: [
          `‘공유’를 눌러 링크를 보내면 친구에게도 같은 영화가 보여요. 친구는 ‘수락하고 답장’으로 답하거나 ‘제외’를 눌러 다시 뽑아요. 제외한 영화는 최근 ${MAX_SHARED_VETOES}편까지 링크에 담겨서 다시 나오지 않아요.`,
        ],
      },
      {
        id: "watch",
        heading: "넷플릭스에서 같이 보기",
        paras: [
          "다른 집에 있는 친구와 같은 장면을 보려면 AniDachi로 [넷플릭스 같이보기](/ko/netflix-watch-party)를 시작하세요. 컴퓨터의 Chrome에서 각자 자기 넷플릭스 계정으로 영화를 열면, 방이 모두의 재생을 같은 초에 맞춰 줘요.",
          `${price} ${movieTime}`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `목록에 있는 넷플릭스 영화 ${netflix}편 전체`,
      intro: `장르별로 정리한 넷플릭스 오리지널 영화 ${netflix}편이에요. 2026년 12월에 마지막으로 업데이트했어요. AniDachi는 넷플릭스와 제휴하지 않은 별도 서비스예요.`,
    },
    faqHeading: "자주 묻는 질문",
    faq: [
      {
        question: "넷플릭스에 있는 모든 영화 중에서 뽑아요?",
        answer: `아니요. 넷플릭스 오리지널로 공개된 영화 ${netflix}편 중에서만 뽑아요. 다른 회사에서 들여온 영화는 나라마다 들어왔다 빠지기 때문에 넣지 않았어요.`,
      },
      {
        question: "한국 넷플릭스에도 다 있어요?",
        answer: "나라별로 확인하지는 않아요. 오리지널은 들여온 영화보다 여러 나라에서 볼 수 있는 편이지만, 친구를 부르기 전에 넷플릭스에서 제목을 검색해 보세요.",
      },
      {
        question: "넷플릭스 시리즈도 뽑을 수 있어요?",
        answer: "아니요. 하룻밤에 다 볼 수 있도록 영화만 뽑아요. 시리즈를 찾는다면 랜덤 애니 추천을 써 보세요.",
      },
      {
        question: "아이와 볼 영화만 고를 수 있어요?",
        answer: "이 도구에는 관람 등급 필터가 없어요. 대부분의 영화에 미국 등급 정보가 없기 때문이에요. 아이와 볼 때는 넷플릭스에서 등급을 먼저 확인하거나, 등급 필터가 있는 랜덤 디즈니 영화 추천을 써 보세요.",
      },
      {
        question: "같이 보려면 모두 넷플릭스 계정이 있어야 해요?",
        answer: "네, 각자 넷플릭스를 볼 수 있어야 해요. AniDachi는 컴퓨터의 Chrome에서 재생만 맞춰 주고, 친구에게 영화를 대신 틀어 주지는 않아요.",
      },
    ],
  },

  disney: {
    sections: [
      {
        id: "wheel",
        heading: "후보가 이미 채워진 디즈니 영화 돌림판",
        paras: [
          `랜덤 디즈니 영화 추천 도구예요. 디즈니, 픽사, 마블 스튜디오, 루카스필름 영화 ${disney}편 중에서 한 편을 뽑아 줘요. 컬렉션, 개봉 연대, 관람 등급을 고르고 ‘주사위 굴리기’를 누르세요. 결과는 친구에게 보내서 수락하거나 제외하게 할 수 있어요.`,
          `보통 돌림판은 처음 돌리기 전에 제목을 하나하나 적어 넣어야 해요. 이 주사위에는 이미 영화가 들어 있어요. 디즈니 애니메이션 ${disneyCount("Disney animation")}편, 실사 영화 ${disneyCount("Live action")}편, 픽사 ${disneyCount("Pixar")}편, 마블 스튜디오 ${disneyCount("Marvel Studios")}편, 스타워즈 ${disneyCount("Star Wars")}편이에요.`,
        ],
      },
      {
        id: "marathon",
        heading: "연대별로 굴려서 디즈니 마라톤 하기",
        paras: [
          "연대를 고르고 세 번 굴리면 테마가 있는 영화의 밤이 돼요. 1990년대를 고르면 알라딘, 라이온 킹, 뮬란 같은 영화가 나와요. 같은 제목이 애니메이션과 실사 리메이크로 두 번 있기도 해요. 제목 아래 연도를 확인하세요.",
          "이 도구에는 길이 필터가 없어요. 대신 컬렉션으로 픽사나 마블 영화만 뽑을 수 있고, 관람 등급으로도 거를 수 있어요. 등급은 미국 기준이에요. 디즈니 말고 다른 영화도 보고 싶다면 [랜덤 영화 추천](/ko/tools/random-movie-generator)을 써 보세요.",
        ],
      },
      {
        id: "group",
        heading: "가족, 친구와 같이 고르기",
        paras: [
          `‘공유’를 눌러 링크를 보내면 상대에게도 같은 영화가 보여요. ‘수락하고 답장’으로 답하거나 ‘제외’를 눌러 다시 뽑으면 돼요. 제외한 영화는 최근 ${MAX_SHARED_VETOES}편까지 링크에 담겨요. 고르기 어렵다면 한 사람당 제외 한 번씩만 쓰고, 끝까지 남은 첫 영화를 보세요.`,
        ],
      },
      {
        id: "watch",
        heading: "디즈니+에서 같이 보기",
        paras: [
          "다른 도시에 사는 가족과 볼 때는 AniDachi로 [디즈니플러스 같이보기](/ko/disney-plus-watch-party)를 시작하세요. 컴퓨터의 Chrome에서 집마다 자기 디즈니+ 계정으로 영화를 틀면 재생, 일시정지, 이동이 모두 맞춰져요.",
          `${price} ${movieTime}`,
        ],
      },
    ],
    list: {
      id: "list",
      heading: `목록에 있는 디즈니 영화 ${disney}편 전체`,
      intro: `컬렉션별로 정리한 영화 ${disney}편이에요. 2026년 12월에 마지막으로 업데이트했어요. AniDachi는 디즈니와 제휴하지 않은 별도 서비스예요.`,
    },
    faqHeading: "자주 묻는 질문",
    faq: [
      {
        question: "어떤 디즈니 영화를 볼까요?",
        answer: "컬렉션이나 연대를 고른 다음 굴리세요. 의견이 안 맞으면 한 사람당 제외를 한 번씩 주고, 끝까지 남은 첫 영화를 보세요.",
      },
      {
        question: "픽사나 마블 영화만 뽑을 수 있어요?",
        answer: `네. 컬렉션을 픽사(${disneyCount("Pixar")}편), Marvel Studios(${disneyCount("Marvel Studios")}편), Star Wars(${disneyCount("Star Wars")}편) 중 하나로 두세요.`,
      },
      {
        question: "모두 디즈니+에 있어요?",
        answer: "확인하지 않아서 장담할 수 없어요. 볼 수 있는 영화는 나라마다 달라요. 친구를 부르기 전에 디즈니+에서 제목을 검색해 보세요.",
      },
      {
        question: "어린아이와 볼 영화만 뽑을 수 있어요?",
        answer: `관람 등급을 ‘G만’으로 두면 ${disneyG}편 중에서 뽑아요. 목록 중 ${disneyUnrated}편은 미국 등급 정보가 없어서 등급 필터를 켜면 빠져요.`,
      },
    ],
  },
};
