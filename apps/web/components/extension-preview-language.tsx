"use client";

import {
	createContext,
	useContext,
	useLayoutEffect,
	type ReactNode,
} from "react";
import {
	applyLanguage,
	languagePreference,
} from "../../extension/src/i18n/locale";
import type { PageLocale } from "@/lib/locale/ui-strings";
import { translator } from "@/lib/locale/messages";

// One website document shows one extension language. German visitors see the
// English controls that Chrome actually installs, with German instructions.
const PreviewLanguage = createContext<"en" | "pt-BR">("en");
export const usePreviewLanguage = () => useContext(PreviewLanguage);
export const usePreviewText = () => translator(usePreviewLanguage());

export function ExtensionPreviewLanguage({
	locale,
	children,
}: {
	locale: PageLocale;
	children: ReactNode;
}) {
	const language = locale === "pt-BR" ? locale : "en";
	// Imported extension controls read their own in-memory catalog at render time.
	// They mount in client-only shadow roots. Never change a shared SSR locale,
	// write extension storage, or carry a previous route's language into a preview.
	useLayoutEffect(() => {
		const previous = languagePreference();
		applyLanguage(language);
		return () => applyLanguage(previous);
	}, [language]);
	return (
		<PreviewLanguage.Provider key={language} value={language}>
			{children}
		</PreviewLanguage.Provider>
	);
}
