import { LocalizedPickerPage } from "@/components/tools/localized-picker-page";
import { spanishMetadata } from "@/lib/locale/es-metadata";
import { esPickerPages } from "@/lib/locale/picker-pages/es";

const description = "Ruleta de anime gratis: saca un anime aleatorio por género, década o número de episodios y deja que tus amigos lo acepten o descarten.";
export const metadata = spanishMetadata("/tools/random-anime-generator", "Ruleta de anime: elige un anime aleatorio", description);

export default function Page() {
  return <LocalizedPickerPage locale="es" list="anime" path="/es/herramientas/anime-aleatorio" heading={["Ruleta de", "anime"]}
    description={description} hint="El signo + indica que la serie continúa o tiene más episodios anunciados. La década corresponde al estreno de la serie." copy={esPickerPages.anime} />;
}
