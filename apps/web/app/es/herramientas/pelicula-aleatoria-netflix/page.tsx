import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";
import { esPickerPages } from "@/lib/locale/picker-pages/es";

const description = "Netflix Roulette: una película de Netflix aleatoria entre sus originales. Filtra por género y duración, tira los dados y deja que tus amigos la descarten.";
export const metadata = spanishMetadata("/tools/random-netflix-movie-generator", "Netflix Roulette: película de Netflix al azar", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="netflix" path="/es/herramientas/pelicula-aleatoria-netflix" heading={["Netflix", "Roulette"]}
    description={description} hint="La selección es una lista de referencia. El catálogo de Netflix cambia según el país." copy={esPickerPages.netflix} />;
}
