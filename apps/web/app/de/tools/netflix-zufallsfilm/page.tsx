import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";
import { dePickerPages } from "@/lib/locale/picker-pages/de";
import { NETFLIX_MOVIES } from "@/lib/movies";

const path = "/de/tools/netflix-zufallsfilm";
const title = "Netflix Roulette: zufälliger Netflix-Film";
const description = `Netflix Roulette mit ${NETFLIX_MOVIES.length} Netflix-Originalen. Der Netflix-Zufallsgenerator filtert nach Genre und Länge, Freunde legen per Link ein Veto ein.`;
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-netflix-movie-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="netflix" path={path} heading={["Netflix Roulette", "mit Netflix-Originalen"]}
    description={description} copy={dePickerPages.netflix} hint="Für eine Komödie in Spielfilmlänge wähle „Komödie“ und „90 bis 120 Min.“. Die Auswahl umfasst eine eigene Liste von Netflix-Filmen." />;
}
