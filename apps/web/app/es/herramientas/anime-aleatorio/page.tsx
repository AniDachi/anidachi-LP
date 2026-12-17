import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const description = "Descubre una serie de anime por género, década y número de episodios.";
export const metadata = spanishMetadata("/tools/random-anime-generator", "Elige un anime al azar", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="anime" path="/es/herramientas/anime-aleatorio" heading={["Elige un anime", "al azar"]}
    description={description} hint="El signo + indica que la serie continúa o tiene más episodios anunciados. La década corresponde al estreno de la serie." />;
}
