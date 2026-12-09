import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { platforms } from "@/lib/locale/pt";

export const metadata = brazilMetadata(
	"/prime-video-watch-party",
	"Como assistir Prime Video com amigos online | AniDachi",
	platforms["prime-video"][1],
);
export default function Page() {
	return <BrazilPlatform platform="prime-video" />;
}
