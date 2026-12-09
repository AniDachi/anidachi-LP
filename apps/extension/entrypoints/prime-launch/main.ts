import { primeText } from "../../src/i18n/prime";
import { startLanguageSync } from "../../src/i18n/storage";
import { currentLocale } from "../../src/i18n/locale";

await startLanguageSync();
document.documentElement.lang = currentLocale();
document.title = primeText().launchTitle;

// Compatibility redirect for a launch tab left open by an older extension.
// Current launches navigate directly from the background.
const root = document.getElementById("root")!;
root.textContent = primeText().opening;
const result = await chrome.runtime
	.sendMessage({
		type: "ANIDACHI_PRIME_LAUNCH",
		action: "read",
	})
	.catch(() => null);
if (result?.status !== "ready") {
	root.textContent =
		primeText().expired;
}
export {};
