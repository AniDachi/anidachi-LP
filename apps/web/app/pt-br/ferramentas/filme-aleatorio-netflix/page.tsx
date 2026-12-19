import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { ptPickerPages } from "@/lib/locale/picker-pages/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { NETFLIX_MOVIES } from "@/lib/movies";

const description = `Netflix Roulette com ${NETFLIX_MOVIES.length} filmes originais. Sorteie um filme aleatório da Netflix por gênero e duração e deixe os amigos descartarem.`;
export const metadata = brazilMetadata("/tools/random-netflix-movie-generator", "Netflix Roulette: filme aleatório da Netflix | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="netflix" path="/pt-br/ferramentas/filme-aleatorio-netflix" heading={["Netflix Roulette:", "um filme aleatório da Netflix"]}
    description={description} hint="O catálogo varia conforme a região." copy={ptPickerPages.netflix} />;
}
