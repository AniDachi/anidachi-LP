import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { italianMetadata } from "@/lib/locale/it-metadata";

const description = "Scegli un film Netflix secondo i tuoi gusti e il tempo a disposizione.";
export const metadata = italianMetadata("/tools/random-netflix-movie-generator", "Un film Netflix a caso", description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="netflix" path="/it/strumenti/film-casuale-netflix" heading={["Un film Netflix", "a caso"]}
    description={description} hint="I titoli disponibili possono variare in base al Paese." />;
}
