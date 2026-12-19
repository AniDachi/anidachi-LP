import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";
import { koPickerPages } from "@/lib/locale/picker-pages/ko";
import { ANIME_SERIES } from "@/lib/anime-picker/list";

const title = `랜덤 애니 추천: 애니 ${ANIME_SERIES.length}편 중 오늘 볼 작품 고르기`;
const description = `랜덤 애니 추천 도구로 애니메이션 ${ANIME_SERIES.length}편 중 한 편을 뽑아요. 장르, 에피소드 수, 방영 연대로 고르고 친구와 링크로 같이 정해요.`;
export const metadata = koreanMetadata("/tools/random-anime-generator", title, description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="anime" path="/ko/tools/random-anime-generator" heading={["랜덤 애니", "추천"]}
    description={description} hint="방영 중인 작품은 에피소드 수가 달라질 수 있어요." copy={koPickerPages.anime} />;
}
