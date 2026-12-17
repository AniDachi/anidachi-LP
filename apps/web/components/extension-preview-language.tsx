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

// One website document shows one extension language.
const PreviewLanguage = createContext<PageLocale>("en");
export const usePreviewLanguage = () => useContext(PreviewLanguage);
export const usePreviewText = () => translator(usePreviewLanguage());

export function ExtensionPreviewLanguage({
	locale,
	children,
}: {
	locale: PageLocale;
	children: ReactNode;
}) {
	// Imported extension controls read their own in-memory catalog at render time.
	// They mount in client-only shadow roots. Never change a shared SSR locale,
	// write extension storage, or carry a previous route's language into a preview.
	useLayoutEffect(() => {
		const previous = languagePreference();
		applyLanguage(locale);
		return () => applyLanguage(previous);
	}, [locale]);
	return (
		<PreviewLanguage.Provider key={locale} value={locale}>
			{children}
		</PreviewLanguage.Provider>
	);
}
