import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { MAIN_MOVIES } from "@/lib/movies";
import { frenchMetadata } from "@/lib/locale/fr-metadata";
import { frPickerPages } from "@/lib/locale/picker-pages/fr";

const description = `Film aléatoire parmi ${MAIN_MOVIES.length} films. Filtre par genre, durée et âge, lance les dés, et tes amis gardent ou écartent le film. Une roulette film gratuite.`;
export const metadata = frenchMetadata("/tools/random-movie-generator", "Film aléatoire : tire un film au hasard", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="main" path="/fr/outils/film-aleatoire" heading={["Film aléatoire :", "tire un film au hasard"]}
    description={description} hint="Les classifications sont celles des États-Unis."
    copy={frPickerPages.main} />;
}
