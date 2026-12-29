"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Chrome } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FAQSection } from "@/components/faq-section";
import { inferPageTemplateFromPath, trackConversion } from "@/lib/conversion-events";
import { extensionInstallFaq } from "@/lib/extension-install-faq";
import { ptFAQ } from "@/lib/locale/pt";
import { itExtensionInstallFaq } from "@/lib/locale/it-extension";
import { koExtensionInstallFaq } from "@/lib/locale/ko-extension";
import { frExtensionInstallFaq } from "@/lib/locale/fr-extension";
import { esExtensionInstallFaq } from "@/lib/locale/es-extension";
import { localizedPath } from "@/lib/hreflang";
import { deExtensionInstallFaq } from "@/lib/locale/de-extension";
import type { PageLocale } from "@/lib/locale/ui-strings";
import {
	chromeWebStoreUrlFor,
	INSTALL_HUB_PATH,
	isSafeInstallNextPath,
} from "@/lib/install-cta";
import { OverlayUsingGuide } from "@/components/overlay-using-guide";
import { UpcomingPlatforms } from "@/components/upcoming-platforms";
import { isMobileInstallDevice } from "@/lib/mobile-install";
import { InstallLink } from "@/components/install-link";
import { AnidachiLogo } from "@/components/anidachi-logo";
import styles from "./extension-install.module.css";
import { ExtensionWelcomeHero } from "./extension-welcome-hero";
import type { ExtensionWelcome } from "@/lib/extension-welcome";

type BrowserKind = "chrome" | "edge" | "other";

function detectBrowser(ua: string): BrowserKind {
	if (/Edg\//i.test(ua)) return "edge";
	if (/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) return "chrome";
	return "other";
}

const COPY = {
	ko: {
		titleMobile: "컴퓨터에서 친구와 같이 보세요",
		title: "Chrome에 AniDachi 추가",
		mobileNote: "컴퓨터의 Chrome에서 이 페이지를 열어 AniDachi를 설치하세요.",
		buttonMobile: "AniDachi 설치",
		button: "Chrome에 추가",
		browserNote: "컴퓨터의 Chrome 또는 Edge에서 확장 프로그램을 설치하세요.",
		returnLabel: "초대로 돌아가기",
		returnText: "이미 설치하셨나요? 초대받은 방에 참여하세요.",
		returnLink: "방 열기",
		faqTitle: "자주 묻는 질문",
	},
	it: {
		titleMobile: "Guarda video con gli amici sul computer",
		title: "Aggiungi AniDachi a Chrome",
		mobileNote: "Apri questa pagina in Chrome sul computer per installare AniDachi.",
		buttonMobile: "Installa AniDachi",
		button: "Aggiungi a Chrome",
		browserNote: "Usa Chrome o Edge sul computer per installare l’estensione.",
		returnLabel: "Torna all’invito",
		returnText: "L’estensione è già installata? Il tuo invito è pronto.",
		returnLink: "Apri stanza",
		faqTitle: "Domande frequenti",
	},
	fr: {
		titleMobile: "Regarde des vidéos avec tes amis sur ton ordinateur",
		title: "Ajoute AniDachi à Chrome",
		mobileNote: "Ouvre cette page dans Chrome sur ton ordinateur pour installer AniDachi.",
		buttonMobile: "Installer AniDachi",
		button: "Ajouter à Chrome",
		browserNote: "Utilise Chrome ou Edge sur ordinateur pour installer l’extension.",
		returnLabel: "Retour à l’invitation",
		returnText: "L’extension est déjà installée ? Ton invitation est prête.",
		returnLink: "Ouvrir le salon",
		faqTitle: "Questions fréquentes",
	},
	es: {
		titleMobile: "Ve videos con tus amigos desde tu computadora",
		title: "Añade AniDachi a Chrome",
		mobileNote: "Abre esta página en Chrome desde tu computadora para instalar AniDachi.",
		buttonMobile: "Instalar AniDachi",
		button: "Añadir a Chrome",
		browserNote: "Usa Chrome o Edge en una computadora para instalar la extensión.",
		returnLabel: "Volver a la invitación",
		returnText: "¿Ya la instalaste? Tu invitación está lista.",
		returnLink: "Abrir la sala",
		faqTitle: "Preguntas frecuentes",
	},
	"pt-BR": {
		titleMobile: "Assista com amigos no computador",
		title: "Adicione o AniDachi ao Chrome",
		mobileNote:
			"Abra esta página no Chrome do computador para instalar o AniDachi.",
		buttonMobile: "Instalar o AniDachi",
		button: "Adicionar ao Chrome",
		browserNote:
			"Use o Chrome ou o Edge no computador para instalar a extensão.",
		returnLabel: "Voltar ao convite",
		returnText: "Já instalou? Seu convite está pronto.",
		returnLink: "Abrir a sala",
		faqTitle: "Perguntas frequentes",
	},
	en: {
		titleMobile: "Watch together on desktop",
		title: "Add AniDachi to Chrome",
		mobileNote:
			"Open this page in Chrome on your computer to install AniDachi.",
		buttonMobile: "Install AniDachi",
		button: "Add to Chrome",
		browserNote: "Use desktop Chrome or Edge to install the extension.",
		returnLabel: "Return to your invitation",
		returnText: "Already installed? Your invitation is ready.",
		returnLink: "Open the watchroom",
		faqTitle: "Questions",
	},
	de: {
		titleMobile: "Zusammen schauen am Computer",
		title: "AniDachi zu Chrome hinzufügen",
		mobileNote:
			"Öffne diese Seite in Chrome auf deinem Computer, um AniDachi zu installieren.",
		buttonMobile: "AniDachi installieren",
		button: "Zu Chrome hinzufügen",
		browserNote:
			"Nutze Chrome oder Edge auf dem Computer, um die Erweiterung zu installieren.",
		returnLabel: "Zurück zu deiner Einladung",
		returnText: "Schon installiert? Deine Einladung wartet.",
		returnLink: "Raum öffnen",
		faqTitle: "Fragen",
	},
} as const;

export function ExtensionInstallHub({
	welcome,
	extensionId,
	locale = "en",
}: {
	welcome?: ExtensionWelcome;
	extensionId?: string | null;
	/** The post-install welcome flow stays on /extension. */
	locale?: PageLocale;
}) {
	const de = locale === "de";
	const copy = COPY[locale];
	const pt = locale === "pt-BR";
	const hubPath = localizedPath(INSTALL_HUB_PATH, locale);
	const hubTemplate = inferPageTemplateFromPath(hubPath);
	const searchParams = useSearchParams();
	const nextPath = isSafeInstallNextPath(searchParams.get("next"));
	const [isMobile, setIsMobile] = useState(false);
	const [browser, setBrowser] = useState<BrowserKind>("chrome");
	const desktopInstallUrl = useMemo(() => {
		if (typeof window === "undefined") return hubPath;
		return window.location.href;
	}, [hubPath]);

	useEffect(() => {
		const ua = navigator.userAgent;
		setIsMobile(isMobileInstallDevice(navigator));
		setBrowser(detectBrowser(ua));
	}, []);

	useEffect(() => {
		trackConversion("install_hub_view", {
			page_path: hubPath,
			page_template: hubTemplate,
			placement: "install_hub",
			cta_variant: "install_hub",
		});
	}, [hubPath, hubTemplate]);

	function onStoreClick() {
		trackConversion("cta_click", {
			page_path: hubPath,
			page_template: hubTemplate,
			placement: "install_hub",
			cta_variant: "chrome_web_store",
		});
	}

	return (
		<div className={styles.hub}>
			{welcome ? (
				<ExtensionWelcomeHero welcome={welcome} extensionId={extensionId} />
			) : (
				<section
					className={styles.installIntro}
					aria-labelledby="install-title"
				>
					<AnidachiLogo
						size={52}
						priority
						aria-hidden
						className={styles.introMark}
					/>
					<h1 id="install-title" className={styles.title}>
						{isMobile ? copy.titleMobile : copy.title}
					</h1>
					{isMobile ? (
						<p className={styles.mobileNote}>{copy.mobileNote}</p>
					) : null}
					<div className={styles.action}>
						<Button
							asChild
							size="control"
							variant="cream"
							className={styles.installButton}
						>
							<InstallLink
								href={chromeWebStoreUrlFor(locale)}
								shareHref={desktopInstallUrl}
								storePlacement="install_hub"
								target="_blank"
								rel="noopener noreferrer"
								onClick={onStoreClick}
							>
								<Chrome className="size-6" aria-hidden="true" />
								{isMobile ? copy.buttonMobile : copy.button}
								<span className="sr-only">{locale === "ko" ? ", Chrome 웹 스토어" : " — Chrome Web Store"}</span>
							</InstallLink>
						</Button>
					</div>
					{!isMobile && browser === "other" ? (
						<p className={styles.browserNote}>{copy.browserNote}</p>
					) : null}
				</section>
			)}

			{nextPath && !isMobile ? (
				<aside className={styles.returnNotice} aria-label={copy.returnLabel}>
					<p>{copy.returnText}</p>
					<Link href={nextPath}>
						{copy.returnLink} <span aria-hidden="true">→</span>
					</Link>
				</aside>
			) : null}

			{/* Supported platforms as clickable logos; each links its watch party hub (owner, 30 Nov 2026). */}
			<UpcomingPlatforms locale={locale} compact />

			<OverlayUsingGuide locale={locale} />

			<FAQSection
				title={copy.faqTitle}
				questions={
					{ ko: koExtensionInstallFaq, it: itExtensionInstallFaq, fr: frExtensionInstallFaq, es: esExtensionInstallFaq, "pt-BR": ptFAQ, de: deExtensionInstallFaq, en: extensionInstallFaq }[locale]
				}
				moreLabel={locale === "ko" ? "질문 더 보기" : locale === "fr" ? "Plus de questions" : locale === "it" ? "Altre domande" : locale === "es" ? "Más preguntas" : pt ? "Mais perguntas" : de ? "Mehr Fragen" : undefined}
				fewerLabel={locale === "ko" ? "질문 접기" : locale === "fr" ? "Moins de questions" : locale === "it" ? "Meno domande" : locale === "es" ? "Menos preguntas" : pt ? "Menos perguntas" : de ? "Weniger Fragen" : undefined}
				compact
			/>
		</div>
	);
}
