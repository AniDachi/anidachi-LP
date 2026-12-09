import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { platforms } from "@/lib/locale/pt";

export const metadata = brazilMetadata(
	"/watch-crunchyroll-together",
	"Como assistir Crunchyroll com amigos online | AniDachi",
	platforms["crunchyroll"][1],
);
export default function Page() {
	return <BrazilPlatform platform="crunchyroll" />;
}
