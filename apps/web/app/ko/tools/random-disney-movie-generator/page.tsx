import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";
import { koPickerPages } from "@/lib/locale/picker-pages/ko";
import { DISNEY_MOVIES } from "@/lib/movies";

const title = `랜덤 디즈니 영화 추천: 디즈니·픽사·마블 ${DISNEY_MOVIES.length}편`;
const description = `랜덤 디즈니 영화 추천 도구예요. 디즈니, 픽사, 마블, 스타워즈 영화 ${DISNEY_MOVIES.length}편을 컬렉션, 연대, 등급으로 골라 돌림판처럼 뽑아요.`;
export const metadata = koreanMetadata("/tools/random-disney-movie-generator", title, description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="disney" path="/ko/tools/random-disney-movie-generator" heading={["랜덤 디즈니 영화", "추천"]}
    description={description} hint="해당 영화가 내 지역의 카탈로그에 있는지 확인하세요." copy={koPickerPages.disney} />;
}
