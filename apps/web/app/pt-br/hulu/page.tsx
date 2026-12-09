import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { platforms } from "@/lib/locale/pt";

export const metadata = brazilMetadata(
	"/hulu-watch-party",
	"Como assistir Hulu no Disney+ com amigos online | AniDachi",
	platforms["hulu"][1],
);
export default function Page() {
	return <BrazilPlatform platform="hulu" />;
}
