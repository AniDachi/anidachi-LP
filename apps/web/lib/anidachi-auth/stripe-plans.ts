import type { BillingCurrency } from "../pricing-region";
import type Stripe from "stripe";
import type { BillingPeriod } from "../billing-view";
import {
	FREE_PLAN_CODE,
	maxPlanCode,
	normalizePaidPlanCode,
	normalizePlanCode,
	type PaidPlanCode,
	type PlanCode,
} from "./plan-entitlements";
import { stripeEnvForMode } from "./stripe-env";

const ACTIVE_SUBSCRIPTION_STATUSES = new Set(["active", "trialing"]);

export type SubscriptionPlanSnapshot = {
	planCode: PlanCode;
	status: string;
	currentPeriodEnd: string | null;
};

export function stripePriceIdForPlanCode(
	planCode: PaidPlanCode,
	billingPeriod: BillingPeriod = "monthly",
	currency: BillingCurrency = "usd",
): string | null {
	if (currency === "brl" || currency === "eur") {
		return stripeEnvForMode(
			`STRIPE_PRICE_ID_${planCode.toUpperCase()}_${currency.toUpperCase()}_${billingPeriod.toUpperCase()}`,
		) ?? null;
	}
	if (billingPeriod === "yearly") {
		// An unavailable annual price must never fall back to monthly billing.
		return (
			stripeEnvForMode(`STRIPE_PRICE_ID_${planCode.toUpperCase()}_YEARLY`) ??
			null
		);
	}
	return (
		stripeEnvForMode(
			`STRIPE_PRICE_ID_${planCode.toUpperCase()}_BLACK_FRIDAY`,
		) ?? regularMonthlyPriceId(planCode)
	);
}

// The original monthly IDs still identify subscriptions sold before Black Friday.
export function regularMonthlyPriceId(planCode: PaidPlanCode): string | null {
	if (planCode === "plus") {
		return (
			stripeEnvForMode("STRIPE_PRICE_ID_PLUS") ??
			process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PLUS ??
			process.env.STRIPE_PRICE_ID_CRUNCHYROLL_SUBSCRIBER ??
			process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_CRUNCHYROLL_SUBSCRIBER ??
			null
		);
	}

	return (
		stripeEnvForMode("STRIPE_PRICE_ID_PRO") ??
		process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PRO ??
		process.env.STRIPE_PRICE_ID_ANIME_JUNKIE ??
		process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_ANIME_JUNKIE ??
		null
	);
}

// Archived annual prices remain valid for existing subscriptions and webhooks.
// Never use these recognition-only aliases in stripePriceIdForPlanCode.
function legacyYearlyPriceIds(plan: "PLUS" | "PRO"): string[] {
	return ["TEST", "LIVE"].flatMap((mode) =>
		(process.env[`STRIPE_PRICE_IDS_${plan}_YEARLY_LEGACY_${mode}`] ?? "")
			.split(",")
			.map((id) => id.trim())
			.filter(Boolean),
	);
}

export function subscribedCurrency(priceId: string): BillingCurrency {
	for (const code of ["eur", "brl"] as const) {
		for (const plan of ["plus", "pro"] as const) {
			if (priceId && (stripePriceIdForPlanCode(plan, "monthly", code) === priceId ||
				stripePriceIdForPlanCode(plan, "yearly", code) === priceId)) return code;
		}
	}
	// The legacy monthly and annual catalogs are denominated in dollars.
	return "usd";
}

export function stripePlanCodeForPriceId(
	priceId: string | null | undefined,
): PaidPlanCode | null {
	if (!priceId) return null;
	// Match against every known plus/pro price id (both modes + legacy) so the
	// webhook resolves the plan regardless of which env mode produced the event.
	const plusIds = [
		stripePriceIdForPlanCode("plus", "monthly", "eur"),
		stripePriceIdForPlanCode("plus", "yearly", "eur"),
		stripePriceIdForPlanCode("plus", "monthly", "brl"),
		stripePriceIdForPlanCode("plus", "yearly", "brl"),
		...legacyYearlyPriceIds("PLUS"),
		process.env.STRIPE_PRICE_ID_PLUS_BLACK_FRIDAY_TEST,
		process.env.STRIPE_PRICE_ID_PLUS_BLACK_FRIDAY_LIVE,
		process.env.STRIPE_PRICE_ID_PLUS_BLACK_FRIDAY,
		process.env.STRIPE_PRICE_ID_PLUS_YEARLY_TEST,
		process.env.STRIPE_PRICE_ID_PLUS_YEARLY_LIVE,
		process.env.STRIPE_PRICE_ID_PLUS_YEARLY,
		process.env.STRIPE_PRICE_ID_PLUS_TEST,
		process.env.STRIPE_PRICE_ID_PLUS_LIVE,
		process.env.STRIPE_PRICE_ID_PLUS,
		process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PLUS,
		process.env.STRIPE_PRICE_ID_CRUNCHYROLL_SUBSCRIBER,
		process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_CRUNCHYROLL_SUBSCRIBER,
	].filter((id): id is string => Boolean(id));
	if (plusIds.includes(priceId)) return "plus";

	const proIds = [
		stripePriceIdForPlanCode("pro", "monthly", "eur"),
		stripePriceIdForPlanCode("pro", "yearly", "eur"),
		stripePriceIdForPlanCode("pro", "monthly", "brl"),
		stripePriceIdForPlanCode("pro", "yearly", "brl"),
		...legacyYearlyPriceIds("PRO"),
		process.env.STRIPE_PRICE_ID_PRO_BLACK_FRIDAY_TEST,
		process.env.STRIPE_PRICE_ID_PRO_BLACK_FRIDAY_LIVE,
		process.env.STRIPE_PRICE_ID_PRO_BLACK_FRIDAY,
		process.env.STRIPE_PRICE_ID_PRO_YEARLY_TEST,
		process.env.STRIPE_PRICE_ID_PRO_YEARLY_LIVE,
		process.env.STRIPE_PRICE_ID_PRO_YEARLY,
		process.env.STRIPE_PRICE_ID_PRO_TEST,
		process.env.STRIPE_PRICE_ID_PRO_LIVE,
		process.env.STRIPE_PRICE_ID_PRO,
		process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PRO,
		process.env.STRIPE_PRICE_ID_ANIME_JUNKIE,
		process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_ANIME_JUNKIE,
	].filter((id): id is string => Boolean(id));
	if (proIds.includes(priceId)) return "pro";

	return null;
}

export function subscriptionStatusGrantsPaidAccess(status: string): boolean {
	return ACTIVE_SUBSCRIPTION_STATUSES.has(status);
}

export function effectivePlanForSubscription(
	snapshot: SubscriptionPlanSnapshot,
	now = new Date(),
): PlanCode {
	if (!subscriptionStatusGrantsPaidAccess(snapshot.status))
		return FREE_PLAN_CODE;
	if (
		!snapshot.currentPeriodEnd ||
		!Number.isFinite(Date.parse(snapshot.currentPeriodEnd))
	)
		throw new Error("Subscription expiry authority unavailable");
	if (Date.parse(snapshot.currentPeriodEnd) <= now.getTime())
		return FREE_PLAN_CODE;
	return snapshot.planCode;
}

export function effectivePlanFromSubscriptions(
	subscriptions: SubscriptionPlanSnapshot[],
	now = new Date(),
): PlanCode {
	return maxPlanCode(
		subscriptions.map((subscription) =>
			effectivePlanForSubscription(subscription, now),
		),
	);
}

export function planCodeFromStripeMetadata(
	metadata: Stripe.Metadata | null | undefined,
): PlanCode | null {
	if (!metadata?.planCode) return null;
	return normalizePlanCode(metadata.planCode);
}

export function paidPlanCodeFromStripeSubscription(
	subscription: Stripe.Subscription,
): PaidPlanCode | null {
	const firstPriceId = subscription.items.data[0]?.price.id;
	const fromPrice = stripePlanCodeForPriceId(firstPriceId);
	if (fromPrice) return fromPrice;

	return normalizePaidPlanCode(subscription.metadata.planCode);
}

export function currentPeriodEndIso(
	subscription: Stripe.Subscription,
): string | null {
	const currentPeriodEnd = subscription.items.data[0]?.current_period_end;
	if (
		typeof currentPeriodEnd !== "number" ||
		!Number.isFinite(currentPeriodEnd)
	)
		return null;
	// Flexible portal cancellations use cancel_at rather than cancel_at_period_end.
	// A scheduled end can shorten paid access, but cannot extend the paid period.
	const cancelAt = subscription.cancel_at;
	const effectiveEnd =
		typeof cancelAt === "number" && Number.isFinite(cancelAt) && cancelAt > 0
			? Math.min(currentPeriodEnd, cancelAt)
			: currentPeriodEnd;
	return new Date(effectiveEnd * 1000).toISOString();
}

export function stripeSubscriptionCancellationScheduled(
	subscription: Stripe.Subscription,
): boolean {
	return (
		subscription.cancel_at_period_end ||
		(typeof subscription.cancel_at === "number" &&
			Number.isFinite(subscription.cancel_at) &&
			subscription.cancel_at > 0)
	);
}
