import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const description = "Encuentra una película de Netflix por género y duración.";
export const metadata = spanishMetadata("/tools/random-netflix-movie-generator", "Película de Netflix al azar", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="netflix" path="/es/herramientas/pelicula-aleatoria-netflix" heading={["Película de Netflix", "al azar"]}
    description={description} hint="La selección es una lista de referencia. El catálogo de Netflix cambia según el país." />;
}
