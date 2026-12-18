import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";
import { dePickerPages } from "@/lib/locale/picker-pages/de";
import { ANIME_SERIES } from "@/lib/anime-picker/list";

const path = "/de/tools/zufallsanime";
const title = "Anime-Zufallsgenerator: Welcher Anime heute?";
const description = `Anime-Zufallsgenerator mit ${ANIME_SERIES.length} Serien. Nach Genre, Folgenzahl und Jahrzehnt filtern, würfeln und Freunde zusagen oder ein Veto einlegen lassen.`;
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-anime-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="anime" path={path} heading={["Anime-Zufallsgenerator", "für eure nächste Serie"]}
    description={description} copy={dePickerPages.anime} hint="Mit „Bis 13 Folgen“ findest du kurze Serien. Ein Pluszeichen zeigt, dass die Serie weiterläuft oder neue Folgen angekündigt sind. Das Jahrzehnt bezieht sich auf den Start der Serie." />;
}
