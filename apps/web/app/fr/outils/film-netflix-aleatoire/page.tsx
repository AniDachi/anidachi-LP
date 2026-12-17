import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const description = "Choisis un film Netflix selon tes envies et le temps disponible.";
export const metadata = frenchMetadata("/tools/random-netflix-movie-generator", "Un film Netflix au hasard", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="netflix" path="/fr/outils/film-netflix-aleatoire" heading={["Un film Netflix", "au hasard"]}
    description={description} hint="Les titres disponibles peuvent varier selon le pays." />;
}
