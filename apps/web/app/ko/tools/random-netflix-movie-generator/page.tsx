import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";
import { koPickerPages } from "@/lib/locale/picker-pages/ko";
import { NETFLIX_MOVIES } from "@/lib/movies";

const title = `넷플릭스 룰렛: 오리지널 영화 ${NETFLIX_MOVIES.length}편 랜덤 추천`;
const description = `넷플릭스 룰렛: 오리지널 영화 ${NETFLIX_MOVIES.length}편 중 한 편을 랜덤 추천받아요. 장르와 길이로 고르고, 친구가 링크에서 제외할 수 있어요.`;
export const metadata = koreanMetadata("/tools/random-netflix-movie-generator", title, description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="netflix" path="/ko/tools/random-netflix-movie-generator" heading={["넷플릭스 룰렛", "오리지널 영화 뽑기"]}
    description={description} hint="국가마다 시청할 수 있는 작품이 달라요." copy={koPickerPages.netflix} />;
}
