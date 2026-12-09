import { headers } from "next/headers";
import {
	browserLanguage,
	language,
	preferenceCookie,
	visitCookie,
	type SiteLanguage,
} from "./site";

// Resolve only on request-bound screens. Never vary cached marketing HTML by visitor.
export async function requestLanguage(
	account?: unknown,
): Promise<SiteLanguage> {
	return requestLanguageFromHeaders(await headers(), account);
}

export function requestLanguageFromHeaders(
	h: Headers,
	account?: unknown,
): SiteLanguage {
	const parts = (h.get("cookie") ?? "")
		.split(";")
		.map((s) => s.trim().split("="));
	const read = (key: string) => language(parts.find(([k]) => k === key)?.[1]);
	return (
		read(visitCookie) ??
		language(account) ??
		read(preferenceCookie) ??
		browserLanguage(h.get("accept-language"))
	);
}
