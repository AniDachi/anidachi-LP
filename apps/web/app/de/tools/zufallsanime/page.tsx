import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/tools/zufallsanime";
const title = "Zufälligen Anime finden";
const description = "Entdecke eine Anime-Serie nach Genre, Jahrzehnt und Folgenzahl.";
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-anime-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="anime" path={path} heading={["Zufälligen Anime", "finden"]}
    description={description} hint="Mit „Bis 13 Folgen“ findest du kurze Serien. Ein Pluszeichen zeigt, dass die Serie weiterläuft oder neue Folgen angekündigt sind. Das Jahrzehnt bezieht sich auf den Start der Serie." />;
}
