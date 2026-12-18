import { BrazilLanding } from "@/components/brazil-platform";
import { brazilMetadata } from "@/lib/locale/pt-metadata";
import { ptPages } from "@/lib/locale/pt-pages";

const page = ptPages.watch2gether;
export const metadata = brazilMetadata(page.en, page.title, page.description);

export default function Page() {
	return <BrazilLanding page={page} />;
}
