import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const description = "장르, 방영 연대, 에피소드 수로 애니메이션을 골라 보세요.";
export const metadata = koreanMetadata("/tools/random-anime-generator", "애니메이션 무작위 추천", description);

export default function Page() {
  return <LocalizedPickerPage locale="ko" list="anime" path="/ko/tools/random-anime-generator" heading={["애니메이션", "무작위 추천"]}
    description={description} hint="방영 중인 작품은 에피소드 수가 달라질 수 있습니다." />;
}
