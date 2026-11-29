import { howToSteps } from "@/components/how-it-works";
import { HomeClient } from "@/components/home/home-client";
import {
	SoftwareApplicationJsonLd,
	FAQPageJsonLd,
	HowToJsonLd,
} from "@/components/json-ld";
import { homeFAQ } from "@/lib/home-faq";
import type { Metadata } from "next";
import { languageAlternates } from "@/lib/hreflang";

export const metadata: Metadata = {
	alternates: languageAlternates({ en: "/", de: "/de" }, "en"),
};

export const revalidate = 300;

export default function Home() {
	const previewBlackFriday =
		process.env.VERCEL_ENV === "preview" &&
		process.env.VERCEL_GIT_COMMIT_REF === "staging";
	return (
		<>
			<HomeClient previewBlackFriday={previewBlackFriday} />
			<SoftwareApplicationJsonLd />
			<FAQPageJsonLd questions={homeFAQ} />
			<HowToJsonLd
				name="How to Watch Together with AniDachi"
				description="Install AniDachi, sign in, and create or join a room to watch YouTube, Crunchyroll, or Netflix together."
				steps={howToSteps}
			/>
		</>
	);
}
