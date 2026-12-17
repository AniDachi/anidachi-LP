"use client";

import { useRef } from "react";
import { PricingSelection } from "@/components/pricing-selection";
import { Hero } from "@/components/hero";
import { HowItWorks } from "@/components/how-it-works";
import { UpcomingPlatforms } from "@/components/upcoming-platforms";
import { MainAppFeatures } from "@/components/main-app-features";
import { ChromeExtensionDemo } from "@/components/chrome-extension-demo";
import { CompareTable } from "@/components/compare-table";
import { StoreReviews } from "@/components/store-reviews";
import { HomeFAQ } from "./home-faq";
import { PlatformWatchParty } from "./platform-watch-party";
import { useHomeScrollAssist } from "@/lib/use-home-scroll-assist";
import { UI_STRINGS, type PageLocale } from "@/lib/locale/ui-strings";
import styles from "./home-sections.module.css";

export function HomeClient({
	locale = "en",
}: { locale?: PageLocale } = {}) {
	const de = locale === "de";
	const pageRef = useRef<HTMLElement>(null);
	useHomeScrollAssist(pageRef);
	return (
		<main
			ref={pageRef}
			id="main-content"
			className={`${styles.page} min-h-screen bg-ani-canvas`}
		>
			<Hero locale={locale} />
			<ChromeExtensionDemo title={locale === "it" ? "Una serata con gli amici" : locale === "ko" ? "친구와 함께 보는 모습" : locale==="fr" ? "Une séance entre amis, en images" : locale==="es" ? "Así se ve una sala con tus amigos" : locale==="pt-BR" ? "Veja como é assistir com amigos" : de ? "So sieht es aus" : "Watch movies and shows together online"} />
			<HowItWorks locale={locale} />
			<UpcomingPlatforms locale={locale} />
			<PlatformWatchParty locale={locale} />
			<CompareTable locale={locale} />
			<MainAppFeatures locale={locale} />
			<PricingSelection />
			<StoreReviews locale={locale} title={locale==="en" ? undefined : UI_STRINGS[locale].reviewsTitle} />
			<HomeFAQ locale={locale} />
		</main>
	);
}
