import { howToStepsFr } from "@/components/how-it-works";
import { HomeClient } from "@/components/home/home-client";
import { FAQPageJsonLd, HowToJsonLd, SoftwareApplicationJsonLd } from "@/components/json-ld";
import { frHomeFAQ } from "@/lib/locale/fr-home";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

export const metadata = frenchMetadata("/", "Watch Party à distance : films, séries et animés",
  "Organise une watch party à distance dans Chrome : Netflix, Prime Video, Disney+, Crunchyroll et bien plus, synchronisés, avec chat, micro et caméra.");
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
