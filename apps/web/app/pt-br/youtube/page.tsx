import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { platforms } from "@/lib/locale/pt";

export const metadata = brazilMetadata(
	"/watch-youtube-together",
	"Como assistir YouTube com amigos online | AniDachi",
	platforms["youtube"][1],
);
export default function Page() {
	return <BrazilPlatform platform="youtube" />;
}
