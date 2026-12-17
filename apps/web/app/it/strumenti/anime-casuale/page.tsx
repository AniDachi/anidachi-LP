import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { italianMetadata } from "@/lib/locale/it-metadata";

const description = "Trova una serie per genere, decennio e numero di episodi.";
export const metadata = italianMetadata("/tools/random-anime-generator", "Scegli un anime a caso", description);

export default function Page() {
  return <LocalizedPickerPage locale="it" list="anime" path="/it/strumenti/anime-casuale" heading={["Scegli un anime", "a caso"]}
    description={description} hint="Per le serie in corso il numero degli episodi può cambiare." />;
}
