import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";
import { koPickerPages } from "@/lib/locale/picker-pages/ko";
import { MAIN_MOVIES } from "@/lib/movies";

const title = `랜덤 영화 추천: 영화 ${MAIN_MOVIES.length}편 중 주사위로 고르기`;
const description = `랜덤 영화 추천 도구로 영화 ${MAIN_MOVIES.length}편 중 한 편을 뽑아요. 장르, 길이, 관람 등급을 고르고, 영화 룰렛처럼 굴린 뒤 친구와 링크로 정해요.`;
export const metadata = koreanMetadata("/tools/random-movie-generator", title, description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="main" path="/ko/tools/random-movie-generator" heading={["랜덤 영화", "추천"]}
    description={description} hint="관람 등급은 미국 기준이에요." copy={koPickerPages.main} />;
}
