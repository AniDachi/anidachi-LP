import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { DISNEY_MOVIES } from "@/lib/movies";
import { frenchMetadata } from "@/lib/locale/fr-metadata";
import { frPickerPages } from "@/lib/locale/picker-pages/fr";

const description = `Film Disney aléatoire parmi ${DISNEY_MOVIES.length} films Disney, Pixar, Marvel et Star Wars. Filtre par collection, décennie ou âge, puis lance les dés.`;
export const metadata = frenchMetadata("/tools/random-disney-movie-generator", "Film Disney aléatoire : Disney, Pixar, Marvel", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="disney" path="/fr/outils/film-disney-aleatoire" heading={["Film Disney aléatoire :", "tire un Disney au hasard"]}
    description={description} hint="Vérifie que le film est disponible dans ton catalogue Disney+."
    copy={frPickerPages.disney} />;
}
