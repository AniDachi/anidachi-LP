import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { platforms } from "@/lib/locale/pt";

export const metadata = brazilMetadata(
	"/disney-plus-watch-party",
	"Como assistir Disney+ com amigos online | AniDachi",
	platforms["disney-plus"][1],
);
export default function Page() {
	return <BrazilPlatform platform="disney-plus" />;
}
