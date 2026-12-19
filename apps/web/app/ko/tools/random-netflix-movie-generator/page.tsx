import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const description = "취향과 시청할 수 있는 시간에 맞춰 넷플릭스 영화를 골라 보세요.";
export const metadata = koreanMetadata("/tools/random-netflix-movie-generator", "넷플릭스 영화 무작위 추천", description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="netflix" path="/ko/tools/random-netflix-movie-generator" heading={["넷플릭스 영화", "무작위 추천"]}
    description={description} hint="국가마다 시청할 수 있는 작품이 달라요." />;
}
