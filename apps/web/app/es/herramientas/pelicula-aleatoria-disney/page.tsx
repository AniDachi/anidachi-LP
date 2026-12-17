import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const description = "Encuentra una película de Disney, Pixar, Marvel o Star Wars.";
export const metadata = spanishMetadata("/tools/random-disney-movie-generator", "Película de Disney al azar", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="disney" path="/es/herramientas/pelicula-aleatoria-disney" heading={["Película de Disney", "al azar"]}
    description={description} hint="Usa los filtros de colección, década y clasificación para elegir en grupo." />;
}
