import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { frenchMetadata } from "@/lib/locale/fr-metadata";
import { frPickerPages } from "@/lib/locale/picker-pages/fr";

const description = `Anime aléatoire parmi ${ANIME_SERIES.length} séries. Filtre par genre, épisodes et décennie, puis lance les dés. Une roulette anime à partager entre amis.`;
export const metadata = frenchMetadata("/tools/random-anime-generator", "Anime aléatoire : tire un animé au hasard", description);

export default function Page() {
  return <LocalizedPickerPage locale="fr" list="anime" path="/fr/outils/anime-aleatoire" heading={["Anime aléatoire :", "tire un animé au hasard"]}
    description={description} hint="Pour les séries en cours, le nombre d’épisodes peut évoluer."
    copy={frPickerPages.anime} />;
}
