import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";
import { dePickerPages } from "@/lib/locale/picker-pages/de";
import { DISNEY_MOVIES } from "@/lib/movies";

const path = "/de/tools/disney-zufallsfilm";
const title = "Disney-Zufallsgenerator: Film für heute";
const description = `Disney-Zufallsgenerator mit ${DISNEY_MOVIES.length} Filmen von Disney, Pixar, Marvel und Star Wars. Nach Reihe, Jahrzehnt oder US-Freigabe filtern und würfeln.`;
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-disney-movie-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="disney" path={path} heading={["Disney-Zufallsgenerator", "mit Pixar, Marvel und Star Wars"]}
    description={description} copy={dePickerPages.disney} hint="Kombiniere eine Reihe mit einem Jahrzehnt oder einer US-Freigabe. Für einen Familienabend prüfe zusätzlich die örtliche Altersempfehlung." />;
}
