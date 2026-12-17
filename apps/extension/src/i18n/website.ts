import { languagePreference, currentLocale, languages } from "./locale";

// Only for the visitor's own navigation. Never put this hint on a shared invite.
export function websiteForViewer(url: URL): string {
	const preference = languagePreference();
	if (url.pathname === "/extension") {
		url.pathname = languages[currentLocale()].install;
	} else if (url.pathname === "/pricing") {
		url.pathname = languages[currentLocale()].pricing;
	} else if (
		preference !== "auto" &&
		/^\/(account|room|checkout|extension\/connect)(\/|$)/.test(url.pathname)
	) {
		url.searchParams.set("lang", preference);
	}
	return url.href;
}
