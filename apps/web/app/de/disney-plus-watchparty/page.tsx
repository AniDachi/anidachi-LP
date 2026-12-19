import { LocalizedLanding } from "@/components/localized-landing";
import { languageAlternates } from "@/lib/hreflang";
import { deLanding, dePages } from "@/lib/locale/de-hubs";

const page = dePages["disney-plus"];
const path = "/de/disney-plus-watchparty";
export const metadata = {
	title: { absolute: page.title },
	description: page.description,
	alternates: languageAlternates({ en: "/disney-plus-watch-party", de: path }, "de"),
	openGraph: {
		title: page.title, description: page.description, locale: "de_DE", url: path,
		images: ["/opengraph-image.png"],
	},
	twitter: { card: "summary_large_image", title: page.title, description: page.description, images: ["/opengraph-image.png"] },
};

export default function Page() {
	return <LocalizedLanding page={page} config={deLanding} />;
}
