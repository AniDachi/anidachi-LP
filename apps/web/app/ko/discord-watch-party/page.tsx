import { LocalizedLanding } from "@/components/localized-landing";
import { koLanding, koPages } from "@/lib/locale/ko-hubs";
import { koreanMetadata } from "@/lib/locale/ko-metadata";

const page = koPages["discord-party"];
export const metadata = koreanMetadata(page.en, page.title, page.description);

export default function Page() {
  return <LocalizedLanding page={page} config={koLanding} />;
}
