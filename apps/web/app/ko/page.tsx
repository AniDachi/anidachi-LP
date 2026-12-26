import { howToStepsKo } from "@/components/how-it-works";
import { HomeClient } from "@/components/home/home-client";
import { FAQPageJsonLd, HowToJsonLd, SoftwareApplicationJsonLd } from "@/components/json-ld";
import { koHomeFAQ } from "@/lib/locale/ko-home";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

export const metadata = koreanMetadata("/", "온라인 같이보기: 친구와 영화·드라마·애니 워치파티",
  "멀리 있는 친구와 온라인 같이보기, 워치파티를 시작하세요. 넷플릭스, 유튜브, 디즈니+, 크런치롤, Prime Video를 Chrome에서 동시에 보며 채팅과 통화를 할 수 있어요.");
export const revalidate = 300;

export default function KoreanHomePage() {
  return (
    <>
      <HomeClient locale="ko" />
      <SoftwareApplicationJsonLd locale="ko" />
      <FAQPageJsonLd questions={koHomeFAQ} />
      <HowToJsonLd name="AniDachi로 영상을 같이 보는 방법"
        description="확장 프로그램을 설치하고 로그인한 뒤 방을 만들어 친구들과 영화와 드라마를 같이 보세요."
        steps={howToStepsKo} />
    </>
  );
}
