import { language } from "../locale/site";
import type Stripe from "stripe";
import type { BillingPeriod, MonthlyPrice } from "../billing-view";
import type { PaidPlanCode } from "./plan-entitlements";
import { CHECKOUT_PROMOTION_POLICY } from "./product-hunt-promo";
import { stripeObjectId, UNINSTALL_CHECKOUT_POLICY } from "./uninstall-stripe";
import { resolveStripeMode } from "./stripe-env";

export type CheckoutReservation = {
	user_id: string;
	id: string;
	request_id: string;
	plan_code: PaidPlanCode;
	price_id: string;
	origin: string;
	attribution: Record<string, string>;
	policy_revision: number;
	trial_offered: boolean;
	created_at: string;
	stripe_session_id: string | null;
	stripe_subscription_id: string | null;
	state: "pending" | "open" | "complete" | "expired";
};
export type CheckoutInput = {
	billingPeriod?: BillingPeriod;
	displayedOffer?: { trial: unknown; price: unknown };
	userId: string;
	email: string;
	planCode: PaidPlanCode;
	priceId: string;
	origin: string;
	requestId: string;
	attribution: Record<string, string>;
};
// Persist the authorized amount and cadence on the reservation. Recovery must
// send exactly the same parameters, even after a later price change.
function checkoutPaymentOptions(
	attribution: Record<string, string>,
): Partial<Stripe.Checkout.SessionCreateParams> {
	// Keep historical reservations byte-for-byte compatible on retry.
	if (attribution.billingCurrency === "eur" || attribution.billingCurrency === "usd")
		return { currency: attribution.billingCurrency, adaptive_pricing: { enabled: false }, payment_method_types: ["card"] };
	if (attribution.billingCurrency !== "brl")
		return { payment_method_types: ["card"] };
	const amount = Number(attribution.billingAmount);
	const period = attribution.billingPeriod;
	if (!Number.isSafeInteger(amount) || amount <= 0 || !["monthly", "yearly"].includes(period))
		throw new SubscriptionCheckoutError("Invalid Pix authorization.");
	// Dynamic methods omitted Pix in subscription Checkout on the pinned API.
	// The SDK predates mandate_options but passes the nested fields through.
	const pix = {
		mandate_options: {
			amount,
			payment_schedule: period,
			amount_includes_iof: "always",
		},
	};

	return {
		currency: "brl",
		adaptive_pricing: { enabled: false },
		payment_method_types: ["card", "pix"],
		payment_method_options: { pix } as Stripe.Checkout.SessionCreateParams.PaymentMethodOptions,
	};
}

export type CheckoutResult = {
	/** Returned only for the concrete Checkout, never for Billing Portal. */
	sessionId?: string;
	kind: "checkout" | "manage_subscription";
	url: string;
	planCode: PaidPlanCode;
	trialOffered: boolean;
};
export type CheckoutDeps = {
	readVerifiedEmail?: (userId: string) => Promise<string | null>;
	checkoutPolicy?: string;
	frozenPromotion?: (
		reservation: CheckoutReservation,
		customerId: string,
	) => Promise<string>;
	ensurePromotion?: (userId: string, customerId: string) => Promise<void>;
	readReservation?: (userId: string) => Promise<CheckoutReservation | null>;
	stripe: Stripe;
	offer?: (
		userId: string,
		priceId: string,
		billingPeriod: BillingPeriod,
	) => Promise<{ action: string; price: MonthlyPrice; trialMode?: string }>;
	now?: () => number;
	reserve: (input: CheckoutInput) => Promise<CheckoutReservation>;
	finish: (
		reservation: CheckoutReservation,
		sessionId: string,
		state: "open" | "complete" | "expired",
		subscriptionId?: string,
	) => Promise<void>;
	getCustomer: (
		userId: string,
	) => Promise<{ user_id: string; stripe_customer_id: string } | null>;
	saveCustomer: (userId: string, customerId: string) => Promise<void>;
	access: (
		userId: string,
	) => Promise<{ hostingPolicyVersion: number; trialEligibility: string }>;
	sync: (subscriptionId: string, userId: string) => Promise<{ status: string }>;
};
export class SubscriptionCheckoutError extends Error {
	constructor(
		message: string,
		public readonly status = 503,
	) {
		super(message);
		this.name = "SubscriptionCheckoutError";
	}
}
export function parseCheckoutReservation(value: unknown): CheckoutReservation {
	const invalid = () =>
		new SubscriptionCheckoutError("Invalid checkout reservation.");
	if (!value || typeof value !== "object" || Array.isArray(value))
		throw invalid();
	const r = value as Record<string, unknown>;
	for (const key of [
		"user_id",
		"id",
		"request_id",
		"price_id",
		"origin",
		"created_at",
	])
		if (typeof r[key] !== "string" || !(r[key] as string).length)
			throw invalid();
	for (const key of ["user_id", "id", "request_id"])
		if (
			!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
				r[key] as string,
			)
		)
			throw invalid();
	if (
		!Number.isFinite(Date.parse(r.created_at as string)) ||
		!Number.isSafeInteger(r.policy_revision) ||
		(r.policy_revision as number) < 1 ||
		typeof r.trial_offered !== "boolean" ||
		!["plus", "pro"].includes(r.plan_code as string) ||
		!["pending", "open", "complete", "expired"].includes(r.state as string)
	)
		throw invalid();
	for (const key of ["stripe_session_id", "stripe_subscription_id"])
		if (
			r[key] !== null &&
			(typeof r[key] !== "string" || !(r[key] as string).length)
		)
			throw invalid();
	if (
		(r.state === "pending") !== (r.stripe_session_id === null) ||
		(r.state === "complete" && r.stripe_subscription_id === null)
	)
		throw invalid();
	if (
		!r.attribution ||
		typeof r.attribution !== "object" ||
		Array.isArray(r.attribution) ||
		Object.values(r.attribution).some((v) => typeof v !== "string")
	)
		throw invalid();
	try {
		const url = new URL(r.origin as string);
		if (!["http:", "https:"].includes(url.protocol) || url.origin !== r.origin)
			throw invalid();
	} catch {
		throw invalid();
	}
	return value as CheckoutReservation;
}
const REQUEST = { timeout: 15_000, maxNetworkRetries: 0 } as const;
const REPLAY_WINDOW_MS = 23 * 60 * 60 * 1000;
const id = (value: string | { id: string } | null) =>
	typeof value === "string" ? value : (value?.id ?? null);
function safeStripeUrl(value: string | null, host: string): string {
	if (!value)
		throw new SubscriptionCheckoutError(
			"Stripe did not return a checkout URL.",
		);
	const url = new URL(value);
	if (
		url.protocol !== "https:" ||
		url.hostname !== host ||
		url.username ||
		url.password
	)
		throw new SubscriptionCheckoutError("Stripe URL identity mismatch.");
	return value;
}
export function createSubscriptionCheckoutService(deps: CheckoutDeps) {
	const stripe = deps.stripe;
	async function portal(
		customerId: string,
		input: CheckoutInput,
	): Promise<CheckoutResult> {
		const active = await existingSubscription(customerId, input.userId);
		if (
			active?.metadata.anidachiTrialMode === "cardless_v1" &&
			(active.status === "trialing" ||
				!active.trial_end ||
				active.trial_end * 1000 > (deps.now ?? Date.now)())
		)
			throw new SubscriptionCheckoutError(
				"Use the renewal controls to confirm or cancel your next payment.",
				409,
			);
		if (deps.ensurePromotion) {
			const configs = await stripe.billingPortal.configurations.list(
				{ is_default: true, active: true, limit: 2 },
				REQUEST,
			);
			if (
				configs.has_more ||
				configs.data.length !== 1 ||
				configs.data[0].features.subscription_update.enabled
			)
				throw new SubscriptionCheckoutError(
					"Billing management configuration unavailable.",
				);
		}
		const session = await stripe.billingPortal.sessions.create(
			{ customer: customerId, locale:language(input.attribution.siteLocale), return_url: input.origin + "/account/billing" },
			REQUEST,
		);
		return {
			kind: "manage_subscription",
			url: safeStripeUrl(session.url, "billing.stripe.com"),
			planCode: input.planCode,
			trialOffered: false,
		};
	}
	function verifySession(
		session: Stripe.Checkout.Session,
		r: CheckoutReservation,
		customerId: string,
	) {
		if (
			session.mode !== "subscription" ||
			id(session.customer) !== customerId ||
			session.client_reference_id !== r.user_id ||
			session.metadata?.userId !== r.user_id ||
			session.metadata?.checkoutReservationId !== r.id ||
			(r.stripe_session_id !== null && session.id !== r.stripe_session_id)
		)
			throw new SubscriptionCheckoutError(
				"Checkout owner or reservation identity mismatch.",
			);
		if (r.attribution.billingCurrency && session.currency !== r.attribution.billingCurrency)
			throw new SubscriptionCheckoutError("Checkout currency changed.");
		if ((r.attribution.billingCurrency === "brl" || r.attribution.billingCurrency === "eur") &&
			session.amount_total !== (r.trial_offered ? 0 : Number(r.attribution.billingAmount)))
			throw new SubscriptionCheckoutError("Regional checkout amount mismatch.");
		if (
			r.attribution.checkoutPromotionPolicy === UNINSTALL_CHECKOUT_POLICY &&
			(session.metadata?.checkoutPromotionPolicy !==
				UNINSTALL_CHECKOUT_POLICY ||
				session.metadata?.uninstallCouponId !==
					r.attribution.uninstallCouponId ||
				session.allow_promotion_codes ||
				session.discounts?.length !== 1 ||
				!session.metadata?.uninstallPromotionId ||
				stripeObjectId(session.discounts[0].promotion_code) !==
					session.metadata.uninstallPromotionId ||
				(session.discounts[0].coupon &&
					stripeObjectId(session.discounts[0].coupon) !==
						r.attribution.uninstallCouponId))
		)
			throw new SubscriptionCheckoutError("Frozen checkout discount mismatch.");
	}
	async function existingSubscription(customerId: string, userId: string) {
		const list = await stripe.subscriptions.list(
			{ customer: customerId, status: "all", limit: 100 },
			REQUEST,
		);
		if (list.has_more)
			throw new SubscriptionCheckoutError(
				"Subscription reconciliation required.",
			);
		for (const sub of list.data) {
			if (
				id(sub.customer) !== customerId ||
				(sub.metadata.userId && sub.metadata.userId !== userId)
			)
				throw new SubscriptionCheckoutError("Subscription owner mismatch.");
			if (!["canceled", "incomplete_expired"].includes(sub.status)) return sub;
		}
		return null;
	}
	async function expireAndRead(
		session: Stripe.Checkout.Session,
		customerId: string,
		userId: string,
	) {
		if (
			id(session.customer) !== customerId ||
			session.client_reference_id !== userId ||
			session.metadata?.userId !== userId
		)
			throw new SubscriptionCheckoutError("Previous checkout owner mismatch.");
		try {
			await stripe.checkout.sessions.expire(session.id, {}, REQUEST);
		} catch {
			/* Only the subsequent read determines whether completion or expiration won. */
		}
		const outcome = await stripe.checkout.sessions.retrieve(
			session.id,
			{},
			REQUEST,
		);
		if (
			outcome.id !== session.id ||
			outcome.mode !== "subscription" ||
			id(outcome.customer) !== customerId ||
			outcome.client_reference_id !== userId ||
			outcome.metadata?.userId !== userId
		)
			throw new SubscriptionCheckoutError("Previous checkout owner mismatch.");
		return outcome;
	}
	async function retireLegacyCheckouts(
		customerId: string,
		input: Pick<CheckoutInput, "userId">,
	) {
		// Older deployments issued unreserved sessions. Retire their URLs before
		// preparing a new offer; a concurrently completed one must be synchronized.
		const open = await stripe.checkout.sessions.list(
			{ customer: customerId, status: "open", limit: 100 },
			REQUEST,
		);
		if (open.has_more)
			throw new SubscriptionCheckoutError("Checkout reconciliation required.");
		for (const previous of open.data) {
			if (
				previous.mode !== "subscription" ||
				(previous.metadata?.checkoutReservationId &&
					(!deps.ensurePromotion ||
						[CHECKOUT_PROMOTION_POLICY, UNINSTALL_CHECKOUT_POLICY].includes(
							previous.metadata.checkoutPromotionPolicy,
						)))
			)
				continue;
			const outcome = await expireAndRead(previous, customerId, input.userId);
			if (outcome.status === "complete") {
				const subId = id(outcome.subscription);
				if (!subId)
					throw new SubscriptionCheckoutError(
						"Checkout reconciliation required.",
					);
				await deps.sync(subId, input.userId);
				return subId;
			}
			if (outcome.status !== "expired")
				throw new SubscriptionCheckoutError(
					"Previous checkout is still open. Please retry.",
				);
		}
		return null;
	}

	function reservationAge(r: CheckoutReservation) {
		const age = (deps.now ?? Date.now)() - Date.parse(r.created_at);
		if (!Number.isFinite(age) || age < -300000)
			throw new SubscriptionCheckoutError("Checkout clock unavailable.");
		return age;
	}
	async function customerForReservation(
		r: CheckoutReservation,
		customer: Awaited<ReturnType<CheckoutDeps["getCustomer"]>>,
	) {
		if (customer) {
			if (customer.user_id !== r.user_id)
				throw new SubscriptionCheckoutError("Customer owner mismatch.");
			return customer;
		}
		if (reservationAge(r) >= REPLAY_WINDOW_MS)
			throw new SubscriptionCheckoutError(
				"Customer reconciliation required before retry.",
			);
		const created = await stripe.customers.create(
			{ metadata: { userId: r.user_id, checkoutReservationId: r.id } },
			{ ...REQUEST, idempotencyKey: "checkout-customer:" + r.id },
		);
		await deps.saveCustomer(r.user_id, created.id);
		return { user_id: r.user_id, stripe_customer_id: created.id };
	}
	// Stripe locks a saved billing email in Checkout. Preserve it even when the
	// sign-in email differs. Keep mutable contact data out of idempotent creates.
	async function prefillEmail(userId: string, customerId: string) {
		if (!deps.readVerifiedEmail) return;
		const customer = await stripe.customers.retrieve(customerId, {}, REQUEST);
		if (
			customer.deleted ||
			customer.id !== customerId ||
			customer.livemode !== (resolveStripeMode() === "live") ||
			(customer.metadata.userId && customer.metadata.userId !== userId)
		)
			throw new SubscriptionCheckoutError("Customer owner mismatch.");
		if (customer.email?.trim() || customer.metadata.userId !== userId) return;
		try {
			const email = (await deps.readVerifiedEmail(userId))?.trim();
			if (email && email.length <= 512)
				await stripe.customers.update(customerId, { email }, { ...REQUEST, timeout: 4000 });
		} catch {
			// Checkout can still collect the email. Never log contact or Stripe data.
			console.warn("[checkout] Email prefill unavailable");
		}
	}
	async function recoverReservationSession(
		r: CheckoutReservation,
		customerId: string,
	) {
		const age = reservationAge(r);
		let session: Stripe.Checkout.Session | null = null;
		if (r.stripe_session_id)
			session = await stripe.checkout.sessions.retrieve(
				r.stripe_session_id,
				{},
				REQUEST,
			);
		else {
			const sessions = await stripe.checkout.sessions.list(
				{
					customer: customerId,
					limit: 100,
					created: { gte: Math.floor(Date.parse(r.created_at) / 1000) - 1 },
				},
				REQUEST,
			);
			if (sessions.has_more)
				throw new SubscriptionCheckoutError(
					"Checkout reconciliation required.",
				);
			const matching = sessions.data.filter(
				(s) => s.metadata?.checkoutReservationId === r.id,
			);
			if (matching.length > 1)
				throw new SubscriptionCheckoutError(
					"Checkout reconciliation required.",
				);
			session = matching[0] ?? null;
			if (!session) {
				if (age >= REPLAY_WINDOW_MS)
					throw new SubscriptionCheckoutError(
						"Checkout reconciliation required before retry.",
					);
				const uninstall =
					r.attribution.checkoutPromotionPolicy === UNINSTALL_CHECKOUT_POLICY;
				if (
					uninstall &&
					(r.trial_offered ||
						r.attribution.billingPeriod !== "monthly" ||
						!deps.frozenPromotion)
				)
					throw new SubscriptionCheckoutError(
						"Frozen offer recovery unavailable.",
					);
				const promotionId = uninstall
					? await deps.frozenPromotion!(r, customerId)
					: null;
				const metadata = {
					...r.attribution,
					...(promotionId ? { uninstallPromotionId: promotionId } : {}),
					userId: r.user_id,
					planCode: r.plan_code,
					checkoutReservationId: r.id,
					...(r.trial_offered ? { anidachiTrial: "72h_v1" } : {}),
				};
				// A retry of a pre-upgrade reservation must replay the original
				// parameters under its existing Stripe idempotency key.
				const minimal = r.attribution.checkoutForm === "minimal_v1";
				if (minimal) await prefillEmail(r.user_id, customerId);
				session = await stripe.checkout.sessions.create(
					{
						mode: "subscription",
                        ...(language(r.attribution.siteLocale) ? {locale:language(r.attribution.siteLocale)} : {}),
						customer: customerId,
						client_reference_id: r.user_id,
						...checkoutPaymentOptions(r.attribution),
						payment_method_collection: "always",
						line_items: [{ price: r.price_id, quantity: 1 }],
						success_url: r.origin + "/success?session_id={CHECKOUT_SESSION_ID}",
						cancel_url: uninstall
							? r.origin + "/uninstall?plan=" + r.plan_code
							: r.origin +
								(r.attribution.pricingReturn === "pt-BR_v1" ||
									(!r.attribution.pricingReturn && r.attribution.billingCurrency === "brl") ? "/pt-br/planos"
									: r.attribution.pricingReturn === "de_v1" ? "/de/preise"
									: r.attribution.pricingReturn === "it_v1" ? "/it/prezzi"
									: r.attribution.pricingReturn === "ko_v1" ? "/ko/pricing"
									: r.attribution.pricingReturn === "fr_v1" ? "/fr/tarifs"
									: r.attribution.pricingReturn === "es_v1" ? "/es/precios" : "/pricing") +
								(["monthly", "yearly"].includes(r.attribution.billingPeriod)
									? `?billing=${r.attribution.billingPeriod}`
									: ""),
						...(promotionId
							? { discounts: [{ promotion_code: promotionId }] }
							: {
									allow_promotion_codes:
										(r.attribution.billingCurrency ?? "usd") === "usd" &&
										(r.attribution.checkoutPromotionPolicy !== CHECKOUT_PROMOTION_POLICY ||
											(!r.trial_offered && r.attribution.billingPeriod === "monthly")),
								}),
						billing_address_collection: minimal ? "auto" : "required",
						metadata,
						subscription_data: {
							metadata,
							...(r.trial_offered
								? {
										trial_period_days: 3,
										trial_settings: {
											end_behavior: {
												missing_payment_method: "cancel" as const,
											},
										},
									}
								: {}),
						},
					},
					{ ...REQUEST, idempotencyKey: "checkout:" + r.id },
				);
			}
		}
		return session;
	}
	return {
		async retireForCardless(
			userId: string,
		): Promise<"clear" | "ineligible" | "pending"> {
			try {
				if (!deps.readReservation)
					throw new SubscriptionCheckoutError(
						"Checkout reconciliation unavailable.",
					);
				const r = await deps.readReservation(userId);
				let customer = await deps.getCustomer(userId);
				if (customer && customer.user_id !== userId)
					throw new SubscriptionCheckoutError("Customer owner mismatch.");
				if (r) {
					if (r.user_id !== userId)
						throw new SubscriptionCheckoutError("Checkout owner mismatch.");
					if (r.state === "pending" || r.state === "open") {
						customer = await customerForReservation(r, customer);
						let session = await recoverReservationSession(
							r,
							customer.stripe_customer_id,
						);
						verifySession(session, r, customer.stripe_customer_id);
						if (session.status === "open")
							session = await expireAndRead(
								session,
								customer.stripe_customer_id,
								userId,
							);
						verifySession(session, r, customer.stripe_customer_id);
						if (session.status === "expired")
							await deps.finish(r, session.id, "expired");
						else if (session.status === "complete") {
							const subId = id(session.subscription);
							if (!subId)
								throw new SubscriptionCheckoutError(
									"Subscription reconciliation required.",
								);
							await deps.sync(subId, userId);
							await deps.finish(r, session.id, "complete", subId);
							return "ineligible";
						} else return "pending";
					} else if (r.state === "complete" && r.stripe_subscription_id) {
						const fresh = await deps.sync(r.stripe_subscription_id, userId);
						if (!["canceled", "incomplete_expired"].includes(fresh.status))
							return "ineligible";
					}
				}
				if (customer) {
					if (
						await retireLegacyCheckouts(customer.stripe_customer_id, { userId })
					)
						return "ineligible";
					const active = await existingSubscription(
						customer.stripe_customer_id,
						userId,
					);
					if (active) {
						await deps.sync(active.id, userId);
						return "ineligible";
					}
				}
				return "clear";
			} catch {
				return "pending";
			}
		},
		async prepareSubscriptionCheckout(
			input: CheckoutInput,
		): Promise<CheckoutResult> {
			if (deps.ensurePromotion)
				input = {
					...input,
					attribution: {
						...input.attribution,
						checkoutPromotionPolicy:
							deps.checkoutPolicy ?? CHECKOUT_PROMOTION_POLICY,
						billingPeriod: input.billingPeriod ?? "monthly",
					},
				};
			let cardlessPolicy = false;
			if (deps.offer) {
				const current = await deps.offer(
					input.userId,
					input.priceId,
					input.billingPeriod ?? "monthly",
				);
				cardlessPolicy = current.trialMode === "cardless";
				if (cardlessPolicy && current.action === "trial") {
					const previous = await deps.readReservation?.(input.userId);
					if (!previous || !["pending", "open"].includes(previous.state))
						throw new SubscriptionCheckoutError(
							"Displayed checkout offer changed.",
							409,
						);
				}
			}
			// The browser sends only what was displayed. Recheck the account action
			// and the configured Stripe price here, before any checkout side effect.
			if (input.displayedOffer !== undefined) {
				const { trial, price } = input.displayedOffer;
				const shown = price as Partial<MonthlyPrice> | null;
				if (
					typeof trial !== "boolean" ||
					!shown ||
					typeof shown !== "object" ||
					!Number.isSafeInteger(shown.unitAmount) ||
					shown.unitAmount! < 0 ||
					shown.currency !== (input.attribution.billingCurrency ?? "usd")
				) {
					throw new SubscriptionCheckoutError(
						"Invalid displayed checkout offer.",
						400,
					);
				}
				if (!deps.offer)
					throw new SubscriptionCheckoutError("Checkout offer unavailable.");
				const current = await deps.offer(
					input.userId,
					input.priceId,
					input.billingPeriod ?? "monthly",
				);
				if (
					current.action !== (trial ? "trial" : "subscribe") ||
					current.price.unitAmount !== shown.unitAmount ||
					current.price.currency !== shown.currency ||
					(shown.currency === "brl" && trial)
				) {
					throw new SubscriptionCheckoutError(
						"Displayed checkout offer changed.",
						409,
					);
				}
				if (current.price.currency === "brl" || current.price.currency === "eur") {
					input = {
						...input,
						attribution: { ...input.attribution, billingAmount: String(current.price.unitAmount) },
					};
				}
			}
			// All values in input are supplied by the authenticated route, never arbitrary Stripe IDs from a client.
			for (let attempt = 0; attempt < 3; attempt++) {
				let customer = await deps.getCustomer(input.userId);
				if (customer && customer.user_id !== input.userId)
					throw new SubscriptionCheckoutError("Customer owner mismatch.");
				// Management and unreserved legacy completion must not create a
				// pending row that has no Stripe creation to reconcile later.
				if (customer) {
					const customerId = customer.stripe_customer_id;
					if (await retireLegacyCheckouts(customerId, input))
						return portal(customerId, input);
					const active = await existingSubscription(customerId, input.userId);
					if (active) {
						await deps.sync(active.id, input.userId);
						return portal(customerId, input);
					}
				}
				const r = await deps.reserve({
					...input,
					attribution: { ...input.attribution, checkoutForm: "minimal_v1" },
				});
				if (r.user_id !== input.userId)
					throw new SubscriptionCheckoutError("Reservation owner mismatch.");
				customer = await customerForReservation(r, customer);
				const customerId = customer.stripe_customer_id;
				const access = await deps.access(input.userId);
				const matches =
					(!deps.ensurePromotion ||
						r.attribution.checkoutPromotionPolicy ===
							(deps.checkoutPolicy ?? CHECKOUT_PROMOTION_POLICY)) &&
					r.plan_code === input.planCode &&
					r.price_id === input.priceId &&
					r.origin === input.origin &&
					(r.policy_revision === access.hostingPolicyVersion ||
						(cardlessPolicy && r.trial_offered)) &&
					r.trial_offered === (access.trialEligibility === "eligible");
				const session = await recoverReservationSession(r, customerId);
				verifySession(session, r, customerId);
				if (session.status === "complete") {
					const subscriptionId = id(session.subscription);
					if (!subscriptionId)
						throw new SubscriptionCheckoutError(
							"Completed checkout awaits subscription reconciliation.",
						);
					const synced = await deps.sync(subscriptionId, input.userId);
					await deps.finish(r, session.id, "complete", subscriptionId);
					// A finished checkout can belong to a subscription that has since
					// ended. Only fresh terminal status permits a new reservation.
					if (["canceled", "incomplete_expired"].includes(synced.status))
						continue;
					return portal(customerId, input);
				}
				if (session.status === "expired") {
					await deps.finish(r, session.id, "expired");
					continue;
				}
				if (session.status !== "open")
					throw new SubscriptionCheckoutError("Unknown checkout state.");
				await deps.finish(r, session.id, "open");
				// If a subscription appeared after the pre-reservation check, settle
				// this real session before management. Never strand or release an
				// ambiguous creation, and never expose a second checkout URL.
				const active = await existingSubscription(customerId, input.userId);
				if (active) await deps.sync(active.id, input.userId);
				if (!matches || active) {
					// Expire first. A concurrent completion wins; refetch its actual result before any release.
					const outcome = await expireAndRead(
						session,
						customerId,
						input.userId,
					);
					verifySession(outcome, r, customerId);
					if (outcome.status === "expired") {
						await deps.finish(r, outcome.id, "expired");
						if (active) return portal(customerId, input);
						continue;
					}
					if (outcome.status === "complete") {
						const subscriptionId = id(outcome.subscription);
						if (!subscriptionId)
							throw new SubscriptionCheckoutError(
								"Checkout reconciliation required.",
							);
						const synced = await deps.sync(subscriptionId, input.userId);
						await deps.finish(r, outcome.id, "complete", subscriptionId);
						if (["canceled", "incomplete_expired"].includes(synced.status))
							continue;
						return portal(customerId, input);
					}
					throw new SubscriptionCheckoutError(
						"Previous checkout is still open. Please retry.",
					);
				}
				if (
					(r.attribution.billingCurrency ?? "usd") === "usd" &&
					deps.ensurePromotion &&
					r.attribution.checkoutPromotionPolicy !== UNINSTALL_CHECKOUT_POLICY &&
					!r.trial_offered &&
					r.attribution.billingPeriod === "monthly"
				)
					await deps.ensurePromotion(input.userId, customerId);
				if (
					r.attribution.checkoutPromotionPolicy === UNINSTALL_CHECKOUT_POLICY
				) {
					const promotionId = await deps.frozenPromotion?.(r, customerId);
					if (
						!promotionId ||
						session.metadata?.uninstallPromotionId !== promotionId
					)
						throw new SubscriptionCheckoutError(
							"Checkout discount is no longer available.",
						);
				}
				return {
					kind: "checkout",
					sessionId: session.id,
					url: safeStripeUrl(session.url, "checkout.stripe.com"),
					planCode: r.plan_code,
					trialOffered: r.trial_offered,
				};
			}
			throw new SubscriptionCheckoutError(
				"Checkout changed during preparation. Please retry.",
			);
		},
	};
}
