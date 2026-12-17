import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const description = "Sorteie um filme por gênero, duração e classificação indicativa.";
export const metadata = brazilMetadata("/tools/random-movie-generator", "Escolha um filme aleatório | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="main" path="/pt-br/ferramentas/filme-aleatorio" heading={["Escolha um filme", "aleatório"]}
    description={description} hint="As classificações seguem o sistema dos Estados Unidos." />;
}
