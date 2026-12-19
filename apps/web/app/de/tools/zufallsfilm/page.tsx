import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";
import { dePickerPages } from "@/lib/locale/picker-pages/de";
import { MAIN_MOVIES } from "@/lib/movies";

const path = "/de/tools/zufallsfilm";
const title = "Film-Zufallsgenerator: Welcher Film heute?";
const description = `Film-Zufallsgenerator mit ${MAIN_MOVIES.length} Filmen. Nach Genre, Länge und US-Freigabe filtern, Zufallsfilm würfeln und Freunde per Veto mitentscheiden lassen.`;
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-movie-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="main" path={path} heading={["Film-Zufallsgenerator", "für euren Filmabend"]}
    description={description} copy={dePickerPages.main} hint="Für einen kurzen Abend wähle „Unter 90 Min.“. US-Freigaben unterscheiden sich von der deutschen FSK." />;
}
