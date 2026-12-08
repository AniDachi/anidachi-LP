import { applyLanguage, type LanguagePreference } from "./locale";

const key = "anidachi.language.v1";
let ready: Promise<void> | undefined;
let revision = 0;

// Register before reading. A slow initial read must never overwrite a newer
// selection from the popup. The preference belongs to the browser profile.
export function startLanguageSync(): Promise<void> {
	if (ready) return ready;
	try {
		const storage = globalThis.chrome?.storage;
		if (!storage?.local?.get || !storage.onChanged?.addListener) return Promise.resolve();
		storage.onChanged.addListener((changes, area) => {
			if (area !== "local" || !(key in changes)) return;
			revision++;
			applyLanguage(changes[key]?.newValue);
		});
		const initial = revision;
		ready = Promise.resolve(storage.local.get(key)).then((data) => {
			if (revision === initial) applyLanguage(data?.[key]);
		}).catch(() => {
			// Continue in automatic mode when storage is temporarily unavailable.
		});
		return ready;
	} catch {
		// A context may already be invalidated during an extension update.
		return Promise.resolve();
	}
}

export async function saveLanguage(value: LanguagePreference): Promise<void> {
	await startLanguageSync();
	const before = revision;
	await chrome.storage.local.set({ [key]: value });
	// The storage event can arrive before or after the write completes.
	if (revision === before) {
		revision++;
		applyLanguage(value);
	}
}
