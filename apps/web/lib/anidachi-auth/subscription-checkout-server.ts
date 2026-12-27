import type { BillingCurrency } from "../pricing-region";
import type Stripe from "stripe";
import { resolveAccountEntitlements } from "./account-entitlements";
import { readBillingPrice } from "./billing-price";
import { db, getBillingCustomerByUserId } from "./db";
import { getPricingOffer } from "./pricing-offer";
import { provisionProductHuntPromotion } from "./product-hunt-promo-server";
import { syncStripeSubscriptionById } from "./stripe-subscription-sync";
import {
	createSubscriptionCheckoutService,
	parseCheckoutReservation,
	SubscriptionCheckoutError,
} from "./subscription-trial";
import { readUninstallCatalog } from "./uninstall-config";
import { ensureUninstallPromotion } from "./uninstall-promotion";
import { claimUninstallFirst, readUninstallAccount } from "./uninstall-store";
import { UNINSTALL_CHECKOUT_POLICY } from "./uninstall-stripe";
import { readVerifiedAccountEmail } from "./verified-email";

/** Server adapter; neither Stripe IDs nor trial eligibility come from a browser. */
export function subscriptionCheckoutService(
	stripe: Stripe,
	{
		withoutTrial = false,
		uninstallOffer = false,
		currency = "usd",
	}: { withoutTrial?: boolean; uninstallOffer?: boolean; currency?: BillingCurrency } = {},
) {
	return createSubscriptionCheckoutService({
		stripe,
		readVerifiedEmail: readVerifiedAccountEmail,
		...(uninstallOffer ? { checkoutPolicy: UNINSTALL_CHECKOUT_POLICY } : {}),
		async frozenPromotion(reservation, customerId) {
			if (
				reservation.attribution.checkoutPromotionPolicy !==
					UNINSTALL_CHECKOUT_POLICY ||
				!reservation.attribution.uninstallCouponId
			)
				throw new SubscriptionCheckoutError("Frozen promotion unavailable.");
			return ensureUninstallPromotion(
				{
					userId: reservation.user_id,
					customerId,
					couponId: reservation.attribution.uninstallCouponId,
				},
				{
					stripe,
					catalog: await readUninstallCatalog(stripe),
					accountHistory: readUninstallAccount,
					claim: claimUninstallFirst,
				},
			);
		},
		ensurePromotion: (userId, customerId) =>
			provisionProductHuntPromotion(stripe, userId, customerId),
		async readReservation(userId) {
			const { data, error } = await db()
				.from("subscription_checkout_reservations")
				.select("*")
				.eq("user_id", userId)
				.abortSignal(AbortSignal.timeout(10000))
				.maybeSingle();
			if (error)
				throw new SubscriptionCheckoutError(
					"Checkout reconciliation unavailable.",
				);
			return data ? parseCheckoutReservation(data) : null;
		},
		async offer(userId, priceId, billingPeriod) {
			const [offer, price] = await Promise.all([
				getPricingOffer(userId, undefined, currency),
				// Checkout always validates the selected price directly with Stripe.
				// Cached public catalog values only accelerate display.
				readBillingPrice(priceId, true, billingPeriod),
			]);
			return {
				action:
					withoutTrial && offer.action === "trial" ? "subscribe" : offer.action,
				price,
				trialMode: offer.trialMode,
			};
		},
		getCustomer: getBillingCustomerByUserId,
		async saveCustomer(userId, customerId) {
			const { error } = await db()
				.from("billing_customers")
				.upsert(
					{ user_id: userId, stripe_customer_id: customerId },
					{ onConflict: "user_id", ignoreDuplicates: true },
				)
				.abortSignal(AbortSignal.timeout(10_000));
			if (error)
				throw new SubscriptionCheckoutError("Customer mapping unavailable.");
			const saved = await getBillingCustomerByUserId(userId);
			if (saved?.stripe_customer_id !== customerId)
				throw new SubscriptionCheckoutError(
					"Customer mapping changed; reconciliation required.",
				);
		},
		async reserve(input) {
			const { data, error } = await db()
				.rpc(
					withoutTrial
						? "reserve_subscription_purchase_v1"
						: "reserve_subscription_checkout_v1",
					{
						p_user_id: input.userId,
						p_plan_code: input.planCode,
						p_price_id: input.priceId,
						p_origin: input.origin,
						p_request_id: input.requestId,
						p_attribution: input.attribution,
					},
				)
				.abortSignal(AbortSignal.timeout(20_000));
			if (error)
				throw new SubscriptionCheckoutError(
					"Checkout reservation unavailable.",
					error.message.includes("CARDLESS_TRIAL_OFFER_CHANGED") ? 409 : 503,
				);
			return parseCheckoutReservation(data);
		},
		async finish(reservation, sessionId, state, subscriptionId) {
			const { error } = await db()
				.rpc("complete_subscription_checkout_reservation_v1", {
					p_user_id: reservation.user_id,
					p_reservation_id: reservation.id,
					p_session_id: sessionId,
					p_state: state,
					p_subscription_id: subscriptionId ?? null,
				})
				.abortSignal(AbortSignal.timeout(20_000));
			if (error)
				throw new SubscriptionCheckoutError(
					"Checkout reconciliation required.",
				);
		},
		async access(userId) {
			const access = await resolveAccountEntitlements(userId, new Date());
			if (!access.hosting)
				throw new SubscriptionCheckoutError("Checkout authority unavailable.");
			return withoutTrial && access.hosting.trialEligibility === "eligible"
				? { ...access.hosting, trialEligibility: "used" }
				: access.hosting;
		},
		async sync(subscriptionId, userId) {
			const result = await syncStripeSubscriptionById(stripe, subscriptionId, {
				expectedUserId: userId,
			});
			if (!result)
				throw new SubscriptionCheckoutError(
					"Subscription reconciliation required.",
				);
			return { status: result.status };
		},
	});
}
