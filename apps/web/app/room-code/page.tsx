import { requestLanguage } from "@/lib/locale/server";
import { language } from "@/lib/locale/site";
import { RequestLanguage } from "@/components/site-language";
import { AuthMinimalNav } from "@/components/auth-minimal-nav";
import type { Metadata } from "next";
import { RoomCodeForm } from "./room-code-form";

export const metadata: Metadata = {
	title: "Join a room",
	robots: { index: false, follow: false },
};

export default async function RoomCodePage({
	searchParams,
}: {
	searchParams: Promise<{ lang?: string }>;
}) {
	const locale =
		language((await searchParams).lang) ?? (await requestLanguage());
	return (
		<RequestLanguage value={locale}>
			<AuthMinimalNav />
			<RoomCodeForm locale={locale} />
		</RequestLanguage>
	);
}
