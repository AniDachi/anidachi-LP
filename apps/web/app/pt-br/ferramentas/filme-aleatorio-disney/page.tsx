import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { ptPickerPages } from "@/lib/locale/picker-pages/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { DISNEY_MOVIES } from "@/lib/movies";

const description = `Roleta de filmes da Disney com ${DISNEY_MOVIES.length} títulos da Disney, Pixar, Marvel e Star Wars. Filtre por coleção, década e classificação.`;
export const metadata = brazilMetadata("/tools/random-disney-movie-generator", "Roleta de filmes da Disney, Pixar e Marvel | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="disney" path="/pt-br/ferramentas/filme-aleatorio-disney" heading={["Roleta de filmes", "da Disney"]}
    description={description} hint="Confira se o filme está disponível para todos no Disney+." copy={ptPickerPages.disney} />;
}
