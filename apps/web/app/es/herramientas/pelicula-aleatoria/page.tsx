import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";
import { esPickerPages } from "@/lib/locale/picker-pages/es";

const description = "Ruleta de películas gratis: elige una película aleatoria por género, duración o edad y deja que tus amigos la acepten o la descarten.";
export const metadata = spanishMetadata("/tools/random-movie-generator", "Ruleta de películas: elige una película al azar", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="main" path="/es/herramientas/pelicula-aleatoria" heading={["Ruleta de", "películas"]}
    description={description} hint="La clasificación se refiere a Estados Unidos." copy={esPickerPages.main} />;
}
