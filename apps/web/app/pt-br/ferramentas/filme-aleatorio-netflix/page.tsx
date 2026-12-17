import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const description = "Escolha um filme da Netflix de acordo com o seu tempo e o gênero favorito do grupo.";
export const metadata = brazilMetadata("/tools/random-netflix-movie-generator", "Um filme da Netflix aleatório | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="netflix" path="/pt-br/ferramentas/filme-aleatorio-netflix" heading={["Um filme da Netflix", "aleatório"]}
    description={description} hint="O catálogo varia conforme a região." />;
}
