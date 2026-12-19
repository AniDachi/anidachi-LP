import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { italianMetadata } from "@/lib/locale/it-metadata";
import { itPickerPages } from "@/lib/locale/picker-pages/it";

const total = ANIME_SERIES.length;
const description = `Anime random tra ${total} serie: filtra per genere, episodi e decennio, tira i dadi e manda l’anime a caso agli amici. Gratis, senza registrazione.`;
export const metadata = italianMetadata("/tools/random-anime-generator", `Anime random: estrai una serie tra ${total} titoli`, description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="anime" path="/it/strumenti/anime-casuale" heading={["Generatore di anime", "random"]}
    description={description} hint="Per le serie in corso il numero degli episodi può cambiare." copy={itPickerPages.anime} />;
}
