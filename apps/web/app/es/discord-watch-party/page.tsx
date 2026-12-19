import { LocalizedLanding } from "@/components/localized-landing";
import { esLanding, esPages } from "@/lib/locale/es-hubs";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const page = esPages["discord-party"];
export const metadata = spanishMetadata(page.en, page.title, page.description);

export default function Page() {
  return <LocalizedLanding page={page} config={esLanding} />;
}
