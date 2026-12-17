import { LocalizedPlatform } from "@/components/localized-platform";
import { languageAlternates } from "@/lib/hreflang";
import { dePlatforms } from "@/lib/locale/de-platforms";

const page = dePlatforms["disney-plus"];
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
	return <LocalizedPlatform page={page} path={path} locale="de" date="2026-12-17"
		home="Startseite" plans="Tarife vergleichen" install="AniDachi installieren"
		related={[{ href: "/de/tools/disney-zufallsfilm", label: "Disney-Film auslosen" }, ...Object.entries(dePlatforms).filter(([, other]) => other !== page)
			.map(([id, other]) => ({ href: "/de/" + id + "-watchparty", label: other.title }))]} />;
}
