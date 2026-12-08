/** Only enable a locale once all of its domains have shipped. */
export type Locale = "en" | "pt-BR";
export type LanguagePreference = "auto" | Locale;
const available = ["en"] as const satisfies readonly Locale[];

// Adding a language to available makes it required in every domain at compile time.
// Draft languages can be translated one domain at a time without exposing them.
type Translations<T> = Record<Exclude<(typeof available)[number], "en">, T>
	& Partial<Record<Exclude<Locale, "en">, T>>;

export function resolveLocale(
	preference: LanguagePreference,
	browserLanguage: string,
	supported: readonly Locale[] = available,
): Locale {
	const language = (preference === "auto" ? browserLanguage : preference)
		.trim()
		.replaceAll("_", "-")
		.toLowerCase();
	return supported.find((locale) => locale.toLowerCase() === language) ?? "en";
}

// The English-only release needs no asynchronous storage read on first paint.
// Keep the UI locale independent of streaming-site metadata and document.lang.
// Chrome applies a UI language change on restart. All modules, including
// background notifications, use the same choice for the life of this context.
// The offscreen document only has chrome.runtime, and tests may have no chrome.
function readBrowserLanguage(): string {
	try {
		// The website also renders extension components. Its previews have no
		// extension runtime and must match the server-rendered English markup.
		const { chrome } = globalThis as {
			chrome?: { runtime?: { id?: string }; i18n?: { getUILanguage?: () => string } };
		};
		return chrome?.runtime?.id ? chrome.i18n?.getUILanguage?.() ?? "en" : "en";
	} catch {
		// WXT also evaluates entry modules at build time with a stub Chrome API.
		return "en";
	}
}

const activeLocale = resolveLocale("auto", readBrowserLanguage());
export function currentLocale(): Locale {
	return activeLocale;
}

/**
 * Keep each domain independently importable in content scripts and the worker.
 * The English catalog defines the required keys and formatter signatures.
 * Resolve at use time. Missing translations fall back to the English message.
 */
export function defineMessages<T extends object>(
	english: T,
	translations: Translations<NoInfer<T>>,
): (locale?: Locale) => T {
	const catalogs = new Map<Locale, T>([["en", english]]);
	for (const [locale, translation] of Object.entries(translations)) {
		catalogs.set(locale as Locale, { ...english, ...translation });
	}
	return (locale = currentLocale()) => catalogs.get(locale) ?? english;
}
