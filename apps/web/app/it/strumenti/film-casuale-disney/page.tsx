import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { italianMetadata } from "@/lib/locale/it-metadata";
import { itPickerPages } from "@/lib/locale/picker-pages/it";
import { DISNEY_MOVIES } from "@/lib/movies";

const total = DISNEY_MOVIES.length;
const description = `Film Disney random tra ${total} titoli Disney, Pixar, Marvel e Star Wars. Filtra per raccolta, decennio o età e manda il film a caso agli amici.`;
export const metadata = italianMetadata("/tools/random-disney-movie-generator", "Film Disney random: Disney, Pixar, Marvel e Star Wars", description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="disney" path="/it/strumenti/film-casuale-disney" heading={["Generatore di film Disney", "random"]}
    description={description} hint="Verifica che il film sia disponibile nel tuo catalogo Disney+." copy={itPickerPages.disney} />;
}
