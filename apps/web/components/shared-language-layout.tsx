import type { ReactNode } from "react";
import { requestLanguage } from "@/lib/locale/server";
import { RequestLanguage } from "./site-language";

export async function SharedLanguageLayout({
	children,
}: {
	children: ReactNode;
}) {
	return (
		<RequestLanguage value={await requestLanguage()}>
			{children}
		</RequestLanguage>
	);
}
