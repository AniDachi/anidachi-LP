import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const description = "Sorteie uma série por gênero, década e número de episódios.";
export const metadata = brazilMetadata("/tools/random-anime-generator", "Escolha um anime aleatório | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="anime" path="/pt-br/ferramentas/anime-aleatorio" heading={["Escolha um anime", "aleatório"]}
    description={description} hint="A quantidade de episódios pode mudar se a série ainda estiver em andamento." />;
}
