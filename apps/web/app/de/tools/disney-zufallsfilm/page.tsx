import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/tools/disney-zufallsfilm";
const title = "Disney-Film auslosen";
const description = "Lose einen Film von Disney, Pixar, Marvel oder aus dem Star-Wars-Universum aus.";
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-disney-movie-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="disney" path={path} heading={["Disney-Film", "auslosen"]}
    description={description} hint="Kombiniere eine Reihe mit einem Jahrzehnt oder einer US-Freigabe. Für einen Familienabend prüfe zusätzlich die örtliche Altersempfehlung." />;
}
