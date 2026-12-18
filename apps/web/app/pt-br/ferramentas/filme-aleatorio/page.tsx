import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { ptPickerPages } from "@/lib/locale/picker-pages/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { MAIN_MOVIES } from "@/lib/movies";

const description = `Filme aleatório entre ${MAIN_MOVIES.length} títulos: um sorteador de filmes por gênero, duração e classificação. Jogue os dados e deixe os amigos descartarem.`;
export const metadata = brazilMetadata("/tools/random-movie-generator", "Roleta de filmes: sorteie um filme aleatório | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="main" path="/pt-br/ferramentas/filme-aleatorio" heading={["Roleta de filmes:", "sorteie um filme aleatório"]}
    description={description} hint="As classificações seguem o sistema dos Estados Unidos." copy={ptPickerPages.main} />;
}
