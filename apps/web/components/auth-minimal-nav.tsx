"use client";
import { useTranslate } from "@/components/message";

import { localizedPath } from "@/lib/hreflang";
import { useSiteLanguage } from "./site-language";
import { LanguageSwitcher } from "./language-switcher";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnidachiLogoLink } from "@/components/anidachi-logo";

export function AuthMinimalNav({
	backHref = "/",
	backLabel,
	hint,
}: {
	backHref?: string;
	backLabel?: string;
	hint?: string;
}) {
	const tr = useTranslate();
	const lang = useSiteLanguage();
	return (
		<nav
			aria-label={tr("Authentication")}
			className="sticky top-0 z-[90] border-b border-brand-border bg-background/80 pt-safe-top backdrop-blur-xl"
		>
			<div className="mx-auto flex min-h-14 max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
				<AnidachiLogoLink
					size={28}
					wordmarkClassName="hidden whitespace-nowrap text-foreground sm:inline"
					className="min-h-11"
					priority
				/>
				<div className="ml-auto mr-2 shrink-0">
					<LanguageSwitcher compact />
				</div>
				<Link
					href={localizedPath(backHref, lang)}
					className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground/60 transition-colors hover:text-brand-orange-bright"
				>
					<ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
					{!backLabel || backLabel === "Back to home"
						? tr("Back to home")
						: backLabel === "Account"
							? tr("Account")
							: backLabel}
				</Link>
			</div>
			{hint ? (
				<p className="border-t border-brand-border bg-brand-surface/60 px-4 py-2 text-center text-xs text-foreground/55 sm:px-6">
					{hint ===
					"After sign-in, return to Chrome on your computer to finish connecting the extension."
						? tr(hint)
						: hint}
				</p>
			) : null}
		</nav>
	);
}
