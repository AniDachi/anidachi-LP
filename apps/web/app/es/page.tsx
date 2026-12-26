import { howToStepsEs } from "@/components/how-it-works";
import { HomeClient } from "@/components/home/home-client";
import { FAQPageJsonLd, HowToJsonLd, SoftwareApplicationJsonLd } from "@/components/json-ld";
import { esHomeFAQ } from "@/lib/locale/es-home";
import { spanishMetadata } from "@/lib/locale/es-metadata";

export const metadata = spanishMetadata("/", "Watch Party: ver películas, series y anime juntos",
  "Crea una watch party para ver videos juntos a distancia: Netflix, Prime Video, Disney+, Crunchyroll y más, en sincronía, con chat, voz y cámara.");
export const revalidate = 300;

export default function SpanishHomePage() {
  return (
    <>
      <HomeClient locale="es" />
      <SoftwareApplicationJsonLd locale="es" />
      <FAQPageJsonLd questions={esHomeFAQ} />
      <HowToJsonLd name="Cómo ver videos juntos con AniDachi"
        description="Instala AniDachi, inicia sesión y crea una sala para ver una película o serie con tus amigos."
        steps={howToStepsEs} />
    </>
  );
}
