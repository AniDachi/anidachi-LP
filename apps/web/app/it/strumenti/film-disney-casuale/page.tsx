import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { italianMetadata } from "@/lib/locale/it-metadata";

const description = "Estrai un film Disney per raccolta, decennio o classificazione per età.";
export const metadata = italianMetadata("/tools/random-disney-movie-generator", "Un film Disney a caso", description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="disney" path="/it/strumenti/film-disney-casuale" heading={["Un film Disney", "a caso"]}
    description={description} hint="Verifica che il film sia disponibile nel tuo catalogo Disney+." />;
}
