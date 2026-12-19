import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const description = "Busca una película por género, duración y clasificación de edad.";
export const metadata = spanishMetadata("/tools/random-movie-generator", "Elige una película al azar", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="main" path="/es/herramientas/pelicula-aleatoria" heading={["Elige una película", "al azar"]}
    description={description} hint="La clasificación se refiere a Estados Unidos." />;
}
