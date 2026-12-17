import { howToStepsKo } from "@/components/how-it-works";
import { HomeClient } from "@/components/home/home-client";
import { FAQPageJsonLd, HowToJsonLd, SoftwareApplicationJsonLd } from "@/components/json-ld";
import { koHomeFAQ } from "@/lib/locale/ko-home";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

export const metadata = koreanMetadata("/", "멀리 있는 친구와 영화, 드라마, 애니메이션 함께 보기",
  "Chrome에서 친구들과 Netflix, Prime Video, Disney+, Crunchyroll 영상을 함께 시청하세요. 재생을 동기화하고 채팅과 영상 통화를 즐길 수 있습니다.");
export const revalidate = 300;

export default function KoreanHomePage() {
  return (
    <>
      <HomeClient locale="ko" />
      <SoftwareApplicationJsonLd locale="ko" />
      <FAQPageJsonLd questions={koHomeFAQ} />
      <HowToJsonLd name="AniDachi로 영상을 함께 보는 방법"
        description="확장 프로그램을 설치하고 로그인한 뒤 방을 만들어 친구들과 영화와 드라마를 함께 시청하세요."
        steps={howToStepsKo} />
    </>
  );
}
