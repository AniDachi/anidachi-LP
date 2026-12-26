import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";
import { esPickerPages } from "@/lib/locale/picker-pages/es";

const description = "Ruleta de películas de Disney, Pixar, Marvel y Star Wars: gira entre 266 títulos, filtra por colección, década o edad y elige en grupo.";
export const metadata = spanishMetadata("/tools/random-disney-movie-generator", "Ruleta de películas de Disney: elige una al azar", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="disney" path="/es/herramientas/pelicula-aleatoria-disney" heading={["Ruleta de películas", "de Disney"]}
    description={description} hint="Usa los filtros de colección, década y clasificación para elegir en grupo." copy={esPickerPages.disney} />;
}
