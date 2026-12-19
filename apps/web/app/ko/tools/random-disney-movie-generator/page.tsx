import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const description = "컬렉션과 개봉 연대, 관람 등급에 맞춰 디즈니 영화를 추천받으세요.";
export const metadata = koreanMetadata("/tools/random-disney-movie-generator", "디즈니 영화 무작위 추천", description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="disney" path="/ko/tools/random-disney-movie-generator" heading={["디즈니 영화", "무작위 추천"]}
    description={description} hint="해당 영화가 내 지역의 카탈로그에 있는지 확인하세요." />;
}
