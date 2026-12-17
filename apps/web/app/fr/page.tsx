import { howToStepsFr } from "@/components/how-it-works";
import { HomeClient } from "@/components/home/home-client";
import { FAQPageJsonLd, HowToJsonLd, SoftwareApplicationJsonLd } from "@/components/json-ld";
import { frHomeFAQ } from "@/lib/locale/fr-home";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

export const metadata = frenchMetadata("/", "Regarder des films, des séries et des animés ensemble à distance",
  "Regarde Netflix, Prime Video, Disney+, Crunchyroll et bien plus avec tes amis dans Chrome. Synchronise la vidéo, discute et active la caméra.");
export const revalidate = 300;

export default function FrenchHomePage() {
  return (
    <>
      <HomeClient locale="fr" />
      <SoftwareApplicationJsonLd locale="fr" />
      <FAQPageJsonLd questions={frHomeFAQ} />
      <HowToJsonLd name="Comment regarder des vidéos ensemble avec AniDachi"
        description="Installe AniDachi, connecte-toi et crée un salon pour regarder un film ou une série avec tes amis."
        steps={howToStepsFr} />
    </>
  );
}
