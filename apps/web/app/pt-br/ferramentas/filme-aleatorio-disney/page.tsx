import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const description = "Escolha um filme da Disney por coleção, década e classificação indicativa.";
export const metadata = brazilMetadata("/tools/random-disney-movie-generator", "Um filme da Disney aleatório | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="disney" path="/pt-br/ferramentas/filme-aleatorio-disney" heading={["Um filme da Disney", "aleatório"]}
    description={description} hint="Confira se o filme está disponível para todos no Disney+." />;
}
