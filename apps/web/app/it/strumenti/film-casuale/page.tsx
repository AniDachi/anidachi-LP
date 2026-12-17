import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { italianMetadata } from "@/lib/locale/it-metadata";

const description = "Trova un film per genere, durata e classificazione per età.";
export const metadata = italianMetadata("/tools/random-movie-generator", "Scegli un film a caso", description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="main" path="/it/strumenti/film-casuale" heading={["Scegli un film", "a caso"]}
    description={description} hint="Le classificazioni sono quelle degli Stati Uniti." />;
}
