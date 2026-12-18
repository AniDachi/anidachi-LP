import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { NETFLIX_MOVIES } from "@/lib/movies";
import { frenchMetadata } from "@/lib/locale/fr-metadata";
import { frPickerPages } from "@/lib/locale/picker-pages/fr";

const description = `Netflix Roulette avec ${NETFLIX_MOVIES.length} films originaux Netflix. Filtre par genre et durée, lance les dés, et tes amis gardent ou écartent le film.`;
export const metadata = frenchMetadata("/tools/random-netflix-movie-generator", "Netflix Roulette : un film Netflix au hasard", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="netflix" path="/fr/outils/film-netflix-aleatoire" heading={["Netflix Roulette :", "un film Netflix au hasard"]}
    description={description} hint="Les titres disponibles peuvent varier selon le pays."
    copy={frPickerPages.netflix} />;
}
