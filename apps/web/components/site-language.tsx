"use client";

import { localizedHref } from "@/lib/hreflang";
import {
	useCallback,
	createContext,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
	browserLanguage,
	language,
	pathLanguage,
	preferenceCookie,
	sharedPage,
	visitCookie,
	type SiteLanguage,
} from "@/lib/locale/site";

const Context = createContext<SiteLanguage>("en");
export const useSiteLanguage = () => useContext(Context);

export function useSiteHref() {
	const lang = useSiteLanguage();
	return useCallback((href: string) => localizedHref(href, lang), [lang]);
}

export function savedLanguage(name: string) {
	return language(
		document.cookie
			.split("; ")
			.find((c) => c.startsWith(name + "="))
			?.split("=")[1],
	);
}

export function remember(lang: SiteLanguage, persistent = false) {
	const flags =
		"; Path=/; SameSite=Lax" +
		(window.location.protocol === "https:" ? "; Secure" : "");
	document.cookie = visitCookie + "=" + lang + flags;
	if (persistent)
		document.cookie =
			preferenceCookie + "=" + lang + "; Max-Age=31536000" + flags;
}

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
	const path = usePathname() || "/";
	// Only this dynamic route needs search params. Public pages stay statically renderable.
	return path === "/extension"
		? <InstallLanguage>{children}</InstallLanguage>
		: <LanguageProvider path={path} shared={sharedPage(path)}>{children}</LanguageProvider>;
}

function InstallLanguage({ children }: { children: ReactNode }) {
	const shared = sharedPage("/extension", useSearchParams());
	return <LanguageProvider path="/extension" shared={shared}>{children}</LanguageProvider>;
}

function LanguageProvider({ path, shared, children }: { path: string; shared: boolean; children: ReactNode }) {
	const [choice, setChoice] = useState<SiteLanguage>("en");
	const current = shared ? choice : pathLanguage(path);
	useEffect(() => {
		const explicit =
			shared &&
			language(new URLSearchParams(location.search).get("lang"));
		const selected =
			explicit ||
			savedLanguage(visitCookie) ||
			savedLanguage(preferenceCookie) ||
			browserLanguage(navigator.languages.join(","));
		setChoice(selected);
		if (explicit) remember(explicit);
		else if (!shared && pathLanguage(path) !== "en")
			remember(pathLanguage(path));
		const update = (event: Event) =>
			setChoice(language((event as CustomEvent).detail) ?? selected);
		window.addEventListener("ani-language", update);
		return () => window.removeEventListener("ani-language", update);
	}, [path, shared]);
	useEffect(() => {
		document.documentElement.lang = current;
	}, [current]);
	return <Context.Provider value={current}>{children}</Context.Provider>;
}

export function RequestLanguage({
	value,
	children,
	account = false,
}: {
	value: SiteLanguage;
	children: ReactNode;
	account?: boolean;
}) {
	useEffect(() => {
		if (account) remember(value);
		window.dispatchEvent(new CustomEvent("ani-language", { detail: value }));
	}, [value, account]);
	return (
		<Context.Provider value={value}>
			<div lang={value} className="contents">
				{children}
			</div>
		</Context.Provider>
	);
}
