"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Pricing } from "./pricing";
import { OnboardingTokenSchema } from "@anidachi/protocol";

type Props = {
	headingLevel?: 1 | 2;
	showPlanMatrix?: boolean;
};

// The Free allowance every page already states. The live offer replaces it when it differs.
const published = { publishedHostingModel: "daily_free20" } as const;

function SelectedPricing(props: Props) {
	const search = useSearchParams();
	const period = search.get("billing") === "yearly" ? "yearly" : "monthly";
	const parsed = search.getAll("onboarding").length === 1 ? OnboardingTokenSchema.safeParse(search.get("onboarding")) : null;
	const onboarding = parsed?.success ? parsed.data : undefined;
	return (
		<Pricing
			{...props}
			{...published}
			key={`${period}:${onboarding ?? ""}`}
			initialPeriod={period}
			onboarding={onboarding}
		/>
	);
}

/**
 * The public page stays static, so the query string is only known in the browser. Until then the
 * shared HTML carries the real plans with the monthly period selected, for visitors and for
 * crawlers that don't run JavaScript. Amounts depend on the country and stay out of that HTML
 * (Pricing shows a dash); the pricing FAQ lists them for every region.
 */
export function PricingSelection(props: Props) {
	return (
		<Suspense fallback={<Pricing {...props} {...published} />}>
			<SelectedPricing {...props} />
		</Suspense>
	);
}
