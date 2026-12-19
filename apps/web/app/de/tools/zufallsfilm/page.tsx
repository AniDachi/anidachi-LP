import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/tools/zufallsfilm";
const title = "Zufälligen Film finden";
const description = "Wähle ein Genre, eine Filmlänge oder eine US-Altersfreigabe und lass den Zufall entscheiden.";
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-movie-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="main" path={path} heading={["Zufälligen Film", "finden"]}
    description={description} hint="Für einen kurzen Abend wähle „Unter 90 Min.“. US-Freigaben unterscheiden sich von der deutschen FSK." />;
}
