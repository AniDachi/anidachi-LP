/** Only enable a locale once all of its domains have shipped. */
export type Locale = "en" | "pt-BR";
export type LanguagePreference = "auto" | Locale;
const available = ["en", "pt-BR"] as const satisfies readonly Locale[];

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

// One store per extension context. Website previews stay on the default and
// never subscribe to extension storage. The streaming page language is unrelated.
const browserLanguage = readBrowserLanguage();
let preference: LanguagePreference = "auto";
let activeLocale = resolveLocale(preference, browserLanguage);
const listeners = new Set<() => void>();

export function currentLocale(): Locale {
	return activeLocale;
}

export function languagePreference(): LanguagePreference {
	return preference;
}

export function subscribeLanguage(listener: () => void) {
	listeners.add(listener);
	return () => { listeners.delete(listener); };
}

export function applyLanguage(value: unknown) {
	const next = value === "pt-BR" || value === "en" ? value : "auto";
	if (next === preference) return;
	preference = next;
	activeLocale = resolveLocale(next, browserLanguage);
	for (const listener of listeners) listener();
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
