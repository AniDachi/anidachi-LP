/** Register only complete catalogs. Use native names even when the UI is in another language. */
export const languages = {
	en: { name: "English", pricing: "/pricing", install: "/extension" },
	it: { name: "Italiano", pricing: "/it/prezzi", install: "/it/estensione" },
	ko: { name: "한국어", pricing: "/ko/pricing", install: "/ko/extension" },
	fr: { name: "Français", pricing: "/fr/tarifs", install: "/fr/extension" },
	es: { name: "Español", pricing: "/es/precios", install: "/es/extension" },
	de: { name: "Deutsch", pricing: "/de/preise", install: "/de/erweiterung" },
	"pt-BR": { name: "Português (Brasil)", pricing: "/pt-br/planos", install: "/pt-br/extensao" },
} as const;
export type Locale = keyof typeof languages;
export type LanguagePreference = "auto" | Locale;
export const available = Object.keys(languages) as Locale[];
export function isLocale(value: unknown): value is Locale {
	return typeof value === "string" && Object.prototype.hasOwnProperty.call(languages, value);
}

type Translations<T> = Record<Exclude<Locale, "en">, T>;

export function resolveLocale(
	preference: LanguagePreference,
	browserLanguage: string,
	supported: readonly Locale[] = available,
): Locale {
	const language = (preference === "auto" ? browserLanguage : preference)
		.trim()
		.replaceAll("_", "-")
		.toLowerCase();
	// Only use a base language if we ship it. pt-PT must not fall through to pt-BR.
	const exact = supported.find((locale) => locale.toLowerCase() === language);
	const base = language.split("-")[0];
	return exact ?? supported.find((locale) => locale === base) ?? "en";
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
	const next = isLocale(value) ? value : "auto";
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
