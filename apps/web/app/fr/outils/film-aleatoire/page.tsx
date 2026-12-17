import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const description = "Trouve un film par genre, durée et classification par âge.";
export const metadata = frenchMetadata("/tools/random-movie-generator", "Choisis un film au hasard", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="main" path="/fr/outils/film-aleatoire" heading={["Choisis un film", "au hasard"]}
    description={description} hint="Les classifications sont celles des États-Unis." />;
}
