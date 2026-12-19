import { LocalizedLanding } from "@/components/localized-landing";
import { frLanding, frPages } from "@/lib/locale/fr-hubs";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const page = frPages["disney-plus"];
export const metadata = frenchMetadata(page.en, page.title, page.description);

export default function Page() {
  return <LocalizedLanding page={page} config={frLanding} />;
}
