import { PickerPageDe } from "@/components/tools/picker-page-de";
import { languageAlternates } from "@/lib/hreflang";

const path = "/de/tools/netflix-zufallsfilm";
const title = "Netflix-Film auslosen";
const description = "Finde einen Netflix-Film für euren Abend nach Genre und Laufzeit.";
export const metadata = {
  title: title, description,
  alternates: languageAlternates({ en: "/tools/random-netflix-movie-generator", de: path }, "de"),
  openGraph: { title, description, url: path, locale: "de_DE", images: ["/opengraph-image.png"] },
};

export default function Page() {
  return <PickerPageDe list="netflix" path={path} heading={["Netflix-Film", "auslosen"]}
    description={description} hint="Für eine Komödie in Spielfilmlänge wähle „Komödie“ und „90 bis 120 Min.“. Die Auswahl umfasst eine eigene Liste von Netflix-Filmen." />;
}
