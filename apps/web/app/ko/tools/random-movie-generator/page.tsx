import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const description = "장르, 상영 시간, 관람 등급별로 영화를 골라 보세요.";
export const metadata = koreanMetadata("/tools/random-movie-generator", "영화 무작위 추천", description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="main" path="/ko/tools/random-movie-generator" heading={["영화", "무작위 추천"]}
    description={description} hint="관람 등급은 미국 기준입니다." />;
}
