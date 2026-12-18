import { LocalizedLanding } from "@/components/localized-landing";
import { languageAlternates } from "@/lib/hreflang";
import { deLanding, dePages } from "@/lib/locale/de-hubs";

const page = dePages["prime-video"];
const path = "/de/prime-video-watchparty";
export const metadata = {
	title: { absolute: page.title },
	description: page.description,
	alternates: languageAlternates({ en: "/prime-video-watch-party", de: path }, "de"),
	openGraph: {
		title: page.title, description: page.description, locale: "de_DE", url: path,
		images: ["/opengraph-image.png"],
	},
	twitter: { card: "summary_large_image", title: page.title, description: page.description, images: ["/opengraph-image.png"] },
};

export default function Page() {
	return <LocalizedLanding page={page} config={deLanding} />;
}
