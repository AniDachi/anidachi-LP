import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const description = "Tire au sort un film Disney par collection, décennie ou classification par âge.";
export const metadata = frenchMetadata("/tools/random-disney-movie-generator", "Un film Disney au hasard", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="disney" path="/fr/outils/film-disney-aleatoire" heading={["Un film Disney", "au hasard"]}
    description={description} hint="Vérifie que le film est disponible dans ton catalogue Disney+." />;
}
