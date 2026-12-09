import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { platforms } from "@/lib/locale/pt";

export const metadata = brazilMetadata(
	"/hbo-max-watch-party",
	"Como assistir HBO Max com amigos online | AniDachi",
	platforms["hbo-max"][1],
);
export default function Page() {
	return <BrazilPlatform platform="hbo-max" />;
}
