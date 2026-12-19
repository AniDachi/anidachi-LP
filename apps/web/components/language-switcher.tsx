"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { englishPath, localizedPaths, switchPath } from "@/lib/hreflang";
import {
	browserLanguage,
	language,
	languages,
	supportedLanguages,
	preferenceCookie,
	sharedPage,
	type SiteLanguage,
} from "@/lib/locale/site";
import { remember, savedLanguage, useSiteLanguage } from "./site-language";

const suggestions: Record<SiteLanguage, string> = {
	en: "View in English",
	de: "Auf Deutsch ansehen",
	es: "Ver en español",
	ko: "한국어로 보기",
	it: "Visualizza in italiano",
	fr: "Voir en français",
	"pt-BR": "Ver em português",
};
const labels = { en: "Language", de: "Sprache", es: "Idioma", ko: "언어", fr: "Langue", it: "Lingua", "pt-BR": "Idioma" };
const errors = {
	en: "Could not save your language. Try again.",
	ko: "언어를 저장하지 못했어요. 다시 시도하세요.",
	it: "Impossibile salvare la lingua. Riprova.",
	fr: "Impossible d’enregistrer ta langue. Réessaie.",
	es: "No se pudo guardar el idioma. Inténtalo de nuevo.",
	de: "Sprache konnte nicht gespeichert werden. Bitte erneut versuchen.",
	"pt-BR": "Não foi possível salvar o idioma. Tente de novo.",
};


export function LanguageSwitcher({
	compact = false,
	account,
	owner,
	suggest = false,
}: {
	compact?: boolean;
	account?: unknown;
	owner?: string;
	suggest?: boolean;
}) {
	const path = usePathname() || "/";
	const current = useSiteLanguage();
	const root = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const [error, setError] = useState(false);
	const [busy, setBusy] = useState(false);
	const [hint, setHint] = useState<SiteLanguage>();
	const [suffix, setSuffix] = useState("");
	useEffect(() => {
		setSuffix(window.location.search + window.location.hash);
		setOpen(false);
		const preferred =
			language(account) ??
			savedLanguage(preferenceCookie) ??
			browserLanguage(
				window.navigator.languages?.join(",") ?? window.navigator.language,
			);
		setHint(
			suggest &&
				!sharedPage(path, new URLSearchParams(window.location.search)) &&
				current === "en" &&
				preferred !== current &&
				localizedPaths(englishPath(path))[preferred] &&
				!document.cookie.includes("ani_hide_language=1")
				? preferred
				: undefined,
		);
	}, [account, current, path, suggest]);
	useEffect(() => {
		if (!open) return;
		const close = (e: PointerEvent) => {
			if (!root.current?.contains(e.target as Node)) setOpen(false);
		};
		document.addEventListener("pointerdown", close);
		return () => document.removeEventListener("pointerdown", close);
	}, [open]);
	async function choose(next: SiteLanguage) {
		if (busy) return;
		setBusy(true);
		setError(false);
		try {
			const res = await fetch("/api/language", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ language: next, owner }),
			});
			if (!res.ok) throw Error();
			remember(next, true);
			window.location.assign(
				switchPath(path, window.location.search, window.location.hash, next),
			);
		} catch {
			setBusy(false);
			setError(true);
			setOpen(true);
		}
	}
	function links() {
		const url = new URL(suffix || "/", "https://local.invalid/");
		const shared = sharedPage(path, url.searchParams);
		const equivalents = localizedPaths(englishPath(path));
		const homes = localizedPaths("/");
		return supportedLanguages.map((lang) => {
			const homeOnly = !shared && !equivalents[lang];
			if (homeOnly && !homes[lang]) return null;
			return (
				<a
					key={lang}
					lang={lang}
					hrefLang={lang}
					href={switchPath(path, url.search, url.hash, lang)}
					aria-current={lang === current ? "page" : undefined}
					className="flex min-h-10 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-ani-muted hover:bg-white/10 hover:text-ani-text focus-visible:outline aria-[current=page]:text-ani-text"
					onClick={(e) => {
						if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
							e.preventDefault();
							void choose(lang);
						}
					}}
				>
					{languages[lang]}
					{homeOnly
						? " · " + { en: "Home", de: "Startseite", es: "Inicio", ko: "홈", fr: "Accueil", it: "Home", "pt-BR": "Início" }[lang]
						: ""}
					{compact && lang === current && <Check size={16} aria-hidden />}
				</a>
			);
		});
	}
	const message = error && (
		<p role="alert" className="p-2 text-sm text-red-300">
			{errors[current]}
		</p>
	);
	if (!compact)
		return (
			<nav
				aria-label={labels[current]}
				className="mb-3 flex flex-wrap justify-center"
			>
				{links()}
				{message}
			</nav>
		);
	return (
		<div
			ref={root}
			className="relative shrink-0 text-ani-text"
			onPointerEnter={(e) => {
				if (e.pointerType === "mouse") setOpen(true);
			}}
			onPointerLeave={(e) => {
				if (e.pointerType === "mouse") setOpen(false);
			}}
			onBlur={(e) => {
				if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
			}}
			onKeyDown={(e) => {
				if (e.key === "Escape") {
					setOpen(false);
					trigger.current?.focus();
				}
			}}
		>
			<button
				ref={trigger}
				type="button"
				aria-label={labels[current] + ", " + languages[current]}
				aria-expanded={open}
				onClick={() => setOpen(!open)}
				className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 text-xs font-semibold hover:bg-white/10 focus-visible:outline"
			>
				<Globe size={16} aria-hidden />
				{current.split("-")[0].toUpperCase()}
				<ChevronDown size={13} aria-hidden />
			</button>
			{open && (
				<div className="fixed inset-x-3 top-16 z-[110] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:w-52 sm:pt-1">
					<nav
						aria-label={labels[current]}
						aria-busy={busy}
						className="rounded-2xl border border-white/15 bg-[#19191e] p-1.5 shadow-xl"
					>
						{links()}
						{message}
					</nav>
				</div>
			)}
			{!open && hint && (
				<div className="fixed left-3 top-16 z-[100] sm:absolute sm:left-auto sm:right-0 sm:top-full mt-1 flex w-max items-center rounded-xl border border-white/15 bg-[#19191e] px-2 shadow-xl">
					<button
						type="button"
						lang={hint}
						className="p-2 text-sm"
						onClick={() => void choose(hint)}
					>
						{suggestions[hint]}
					</button>
					<button
						type="button"
						aria-label={{ en: "Dismiss", ko: "닫기", fr: "Fermer", it: "Chiudi", es: "Cerrar", de: "Schließen", "pt-BR": "Fechar" }[current]}
						className="p-2"
						onClick={() => {
							document.cookie = "ani_hide_language=1; Path=/; SameSite=Lax";
							setHint(undefined);
						}}
					>
						×
					</button>
				</div>
			)}
		</div>
	);
}
