import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { italianMetadata } from "@/lib/locale/it-metadata";
import { itPickerPages } from "@/lib/locale/picker-pages/it";
import { NETFLIX_MOVIES } from "@/lib/movies";

const total = NETFLIX_MOVIES.length;
const description = `Netflix Roulette con ${total} film originali Netflix: filtra per genere e durata, estrai un film random e lascia che gli amici lo accettino o scartino.`;
export const metadata = italianMetadata("/tools/random-netflix-movie-generator", `Netflix Roulette: estrai uno dei ${total} film originali`, description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="netflix" path="/it/strumenti/film-casuale-netflix" heading={["Netflix Roulette:", "un film originale random"]}
    description={description} hint="I titoli disponibili possono variare in base al Paese." copy={itPickerPages.netflix} />;
}
