import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { platforms } from "@/lib/locale/pt";

export const metadata = brazilMetadata(
	"/netflix-watch-party",
	"Como assistir Netflix com amigos online | AniDachi",
	platforms["netflix"][1],
);
export default function Page() {
	return <BrazilPlatform platform="netflix" />;
}
