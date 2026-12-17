import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const description = "Trouve une série selon son genre, sa décennie et son nombre d’épisodes.";
export const metadata = frenchMetadata("/tools/random-anime-generator", "Choisis un animé au hasard", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="anime" path="/fr/outils/anime-aleatoire" heading={["Choisis un animé", "au hasard"]}
    description={description} hint="Pour les séries en cours, le nombre d’épisodes peut évoluer." />;
}
