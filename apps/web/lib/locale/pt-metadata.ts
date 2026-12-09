import type { Metadata } from "next";
import { languageAlternates } from "../hreflang";
import { brazilPaths } from "./site";

export function brazilMetadata(
	en: string,
	title: string,
	description: string,
): Metadata {
	const url = brazilPaths[en];
	if (!url) throw Error("Missing Brazilian route for " + en);
	const images = [
		{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "AniDachi" },
	];
	return {
		title: { absolute: title },
		description,
		alternates: languageAlternates({ en }, "pt-BR"),
		openGraph: {
			title,
			description,
			url,
			locale: "pt_BR",
			siteName: "AniDachi",
			type: "website",
			images,
		},
		twitter: { card: "summary_large_image", title, description, images },
	};
}
