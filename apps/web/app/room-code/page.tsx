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
	const de = (await searchParams).lang === "de";
	return (
		<>
			<AuthMinimalNav
				backHref={de ? "/de" : "/"}
				backLabel={de ? "Zur Startseite" : "Back to home"}
			/>
			<RoomCodeForm de={de} />
		</>
	);
}
