import type { BillingCurrency } from "../pricing-region";
import { readPendingTrialActivation } from "./cardless-trial-status";
import type { PricingOffer } from "../pricing-offer";
import { resolveAccountEntitlements } from "./account-entitlements";
import { db, listSubscriptionsForUser } from "./db";
import { readPricingPrice } from "./pricing-catalog";
import { stripePriceIdForPlanCode, subscribedCurrency } from "./stripe-plans";

const defaults = {
	pendingActivation: readPendingTrialActivation,
	readPrice: readPricingPrice,
	priceId: stripePriceIdForPlanCode,
	access: resolveAccountEntitlements,
	subscriptions: listSubscriptionsForUser,
	now: Date.now,
	async policy() {
		const { data, error } = await db()
			.from("hosting_commercial_policy")
			.select(
				"activation_at,trials_enabled,cardless_trials_enabled,revision,free20_enabled",
			)
			.eq("singleton", true)
			.abortSignal(AbortSignal.timeout(8000))
			.single();
		if (error || !data) throw new Error("Pricing policy unavailable");
		return data as {
			activation_at: string | null;
			trials_enabled: boolean;
			cardless_trials_enabled?: boolean;
			free20_enabled?: boolean;
			revision?: number;
		};
	},
};
export async function getPricingOffer(
	userId: string | null,
	deps = defaults,
	currency: BillingCurrency = "usd",
): Promise<PricingOffer> {
	// Resolve the account currency before reading prices. Travel or a locale
	// change must never switch the catalog of a running subscription.
	const account = userId ? await Promise.all([
		deps.access(userId, new Date(deps.now())),
		deps.subscriptions(userId),
		deps.pendingActivation(userId),
	]) : null;
	if (account) {
		const current = account[1].find(s => ["active", "trialing", "past_due", "unpaid"].includes(s.status));
		if (current?.stripe_price_id) currency = subscribedCurrency(current.stripe_price_id);
	}
	// Annual configuration is independent: its absence cannot disable monthly sales.
	const yearly = Promise.all(
		(["plus", "pro"] as const).map(async (plan) => {
			const id = deps.priceId(plan, "yearly", currency);
			if (!id) throw new Error("Yearly price unavailable");
			const price = await deps.readPrice(id, true, "yearly");
			if (price.currency !== currency) throw new Error("Yearly currency mismatch");
			return price;
		}),
	)
		.then(([plus, pro]) => ({ plus, pro }))
		.catch(() => null);
	const [plus, pro] = await Promise.all(
		(["plus", "pro"] as const).map(async (plan) => {
			const id = deps.priceId(plan, "monthly", currency);
			if (!id) throw new Error("Price unavailable");
			const price = await deps.readPrice(id, true);
			if (price.currency !== currency) throw new Error("Monthly currency mismatch");
			return price;
		}),
	);
	if (userId && account) {
		const [access, subscriptions, pendingTrialActivation] = account;
		const [yearlyPrices, commercialPolicy] = await Promise.all([yearly, deps.policy()]);
		const paidHostingActive =
			access.hosting?.hostingActivationAt != null &&
			Date.parse(access.hosting.hostingActivationAt) <=
				Date.parse(access.history.serverTime);
		if (subscriptions.some((s) => s.user_id !== userId) || !access.hosting)
			throw new Error("Offer authority unavailable");
		const manage =
			!!pendingTrialActivation ||
			access.policy.planCode !== "free" ||
			subscriptions.some(
				(s) => !["canceled", "incomplete_expired"].includes(s.status),
			);
		const now = Date.parse(access.history.serverTime);
		if (!Number.isFinite(now)) throw new Error("Offer authority unavailable");
		const activation = Date.parse(access.hosting.hostingActivationAt ?? "");
		const currentActivation = Date.parse(commercialPolicy.activation_at ?? "");
		// Eligibility and offer terms are separate reads. Only the same
		// policy revision and activation may be combined into an offer.
		const offerAuthorityCurrent =
			Number.isSafeInteger(commercialPolicy.revision) &&
			(commercialPolicy.revision ?? 0) > 0 &&
			commercialPolicy.revision === access.hosting.hostingPolicyVersion &&
			((commercialPolicy.activation_at === null &&
				access.hosting.hostingActivationAt === null) ||
				(Number.isFinite(currentActivation) &&
					currentActivation === activation));
		const trialAvailable =
			!manage && (currency !== "brl" || commercialPolicy.cardless_trials_enabled === true) &&
			paidHostingActive &&
			offerAuthorityCurrent &&
			commercialPolicy.trials_enabled === true &&
			access.hosting.trialEligibility === "eligible";
		const expiry = Date.parse(access.selectedPlanExpiresAt ?? "");
		const validForMs = Math.max(
			0,
			Math.min(
				60_000,
				activation > now ? activation - now : 60_000,
				access.policy.planCode !== "free" && Number.isFinite(expiry)
					? expiry - now
					: 60_000,
			),
		);
		return {
			...trialOfferFields(
				commercialPolicy,
				paidHostingActive && offerAuthorityCurrent,
			),
			...(pendingTrialActivation ? { pendingTrialActivation } : {}),
			hostingModel: offerAuthorityCurrent
				? publicHostingModel(commercialPolicy, paidHostingActive)
				: undefined,
			validForMs: !manage && !offerAuthorityCurrent ? 0 : validForMs,
			trialAvailable,
			ownerUserId: userId,
			prices: { plus, pro },
			yearlyPrices,
			paidHostingActive:
				access.hosting.hostingActivationAt !== null &&
				Date.parse(access.hosting.hostingActivationAt) <=
					Date.parse(access.history.serverTime),
			action: manage ? "manage" : trialAvailable ? "trial" : "subscribe",
		};
	}
	const data = await deps.policy();
	if (
		data.activation_at !== null &&
		!Number.isFinite(Date.parse(data.activation_at))
	)
		throw new Error("Pricing policy unavailable");
	const now = deps.now();
	const paidHostingActive =
		data.activation_at !== null && Date.parse(data.activation_at) <= now;
	return {
		...trialOfferFields(data, paidHostingActive),
		validForMs:
			data.activation_at && Date.parse(data.activation_at) > now
				? Math.min(60_000, Date.parse(data.activation_at) - now)
				: 60_000,
		hostingModel: publicHostingModel(data, paidHostingActive),
		ownerUserId: null,
		prices: { plus, pro },
		yearlyPrices: await yearly,
		paidHostingActive,
		trialAvailable: (currency !== "brl" || data.cardless_trials_enabled === true) && paidHostingActive && data.trials_enabled === true,
		action: "sign_in",
	};
}

function trialOfferFields(
	policy: {
		trials_enabled: boolean;
		cardless_trials_enabled?: boolean;
		revision?: number;
	},
	active: boolean,
) {
	const cardless =
		active && policy.trials_enabled && policy.cardless_trials_enabled === true;
	if (
		cardless &&
		(!Number.isSafeInteger(policy.revision) || (policy.revision ?? 0) < 1)
	)
		throw new Error("Trial policy revision unavailable");
	return {
		trialMode: cardless ? ("cardless" as const) : ("card_required" as const),
		...(Number.isSafeInteger(policy.revision) && (policy.revision ?? 0) > 0
			? { trialOfferRevision: String(policy.revision) }
			: {}),
	};
}

function publicHostingModel(
	policy: { free20_enabled?: boolean },
	paidHostingActive: boolean,
): PricingOffer["hostingModel"] {
	if (typeof policy.free20_enabled !== "boolean") return undefined;
	return paidHostingActive &&
		policy.free20_enabled === true &&
		process.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true"
		? "daily_free20"
		: paidHostingActive
			? "paid_hosting"
			: "legacy";
}
