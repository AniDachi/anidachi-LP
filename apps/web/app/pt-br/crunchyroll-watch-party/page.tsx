import { BrazilPlatform } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { ptHubs } from "@/lib/locale/pt-hubs";

const hub = ptHubs["crunchyroll"];
export const metadata = brazilMetadata(hub.en, hub.title, hub.description);

export default function Page() {
	return <BrazilPlatform platform="crunchyroll" />;
}
