import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { italianMetadata } from "@/lib/locale/it-metadata";
import { itPickerPages } from "@/lib/locale/picker-pages/it";
import { MAIN_MOVIES } from "@/lib/movies";

const total = MAIN_MOVIES.length;
const description = `Film random tra ${total} titoli: scegli genere, durata ed età, tira i dadi e manda il film a caso agli amici. Loro possono accettarlo o scartarlo.`;
export const metadata = italianMetadata("/tools/random-movie-generator", `Film random: estrai un film tra ${total} titoli`, description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="main" path="/it/strumenti/film-casuale" heading={["Generatore di film", "random"]}
    description={description} hint="Le classificazioni sono quelle degli Stati Uniti." copy={itPickerPages.main} />;
}
