import { languagePreference, currentLocale } from "./locale";

// Only for the visitor's own navigation. Never put this hint on a shared invite.
export function websiteForViewer(url: URL): string {
	const preference = languagePreference();
	if (url.pathname === "/pricing") {
		if (currentLocale() === "pt-BR") url.pathname = "/pt-br/planos";
	} else if (
		preference !== "auto" &&
		/^\/(account|room|extension\/connect)(\/|$)/.test(url.pathname)
	) {
		url.searchParams.set("lang", preference);
	}
	return url.href;
}
