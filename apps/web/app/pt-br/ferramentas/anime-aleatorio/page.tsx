import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { ANIME_SERIES } from "@/lib/anime-picker/list";
import { ptPickerPages } from "@/lib/locale/picker-pages/pt";
import { brazilMetadata } from "@/lib/locale/pt-metadata";

const description = `Roleta de anime com ${ANIME_SERIES.length} séries: sorteie um anime aleatório por gênero, episódios e década e deixe os amigos aceitarem ou descartarem.`;
export const metadata = brazilMetadata("/tools/random-anime-generator", "Roleta de anime: sorteie um anime aleatório | AniDachi", description);

export default function Page() {
  return <LocalizedPickerPage locale="pt-BR" list="anime" path="/pt-br/ferramentas/anime-aleatorio" heading={["Roleta de anime:", "sorteie um anime aleatório"]}
    description={description} hint="A quantidade de episódios pode mudar se a série ainda estiver em andamento." copy={ptPickerPages.anime} />;
}
