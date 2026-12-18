import { LocalizedLanding } from "@/components/localized-landing";
import { itLanding, itPages } from "@/lib/locale/it-hubs";
import { italianMetadata } from "@/lib/locale/it-metadata";

const page = itPages["hbo-max"];
export const metadata = italianMetadata(page.en, page.title, page.description);

export default function Page() {
  return <LocalizedLanding page={page} config={itLanding} />;
}
