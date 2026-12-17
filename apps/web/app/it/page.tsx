import { howToStepsIt } from "@/components/how-it-works";
import { HomeClient } from "@/components/home/home-client";
import { FAQPageJsonLd, HowToJsonLd, SoftwareApplicationJsonLd } from "@/components/json-ld";
import { itHomeFAQ } from "@/lib/locale/it-home";
import { italianMetadata } from "@/lib/locale/it-metadata";

export const metadata = italianMetadata("/", "Guardare film, serie e anime insieme a distanza",
  "Guarda Netflix, Prime Video, Disney+, Crunchyroll e altro con gli amici su Chrome. Sincronizza il video, usa la chat e attiva la videocamera.");
export const revalidate = 300;

export default function ItalianHomePage() {
  return (
    <>
      <HomeClient locale="it" />
      <SoftwareApplicationJsonLd locale="it" />
      <FAQPageJsonLd questions={itHomeFAQ} />
      <HowToJsonLd name="Come guardare video insieme con AniDachi"
        description="Installa AniDachi, accedi e crea una stanza per guardare un film o una serie con gli amici."
        steps={howToStepsIt} />
    </>
  );
}
