import type Stripe from "stripe";
import { emitServerEvent } from "../analytics-server-events";
import type { SubscriptionAlertPayload } from "../send-subscription-alert-email";
import {
	invoiceSubscriptionId,
	stripeSubscriptionIdFromUnknown,
} from "./stripe-subscription-sync";

// A retry may arrive while the first delivery is waiting for a subscription.
// Share its outcome in this Web process. The database handles later replays.
const inFlight = new Map<string, Promise<Response>>();

export async function withStripeDelivery(
	eventId: string,
	process: () => Promise<Response>,
): Promise<Response> {
	const pending = inFlight.get(eventId);
	if (pending) {
		const result = await pending;
		return result.ok
			? Response.json({ received: true, duplicate: true })
			: new Response(null, { status: result.status });
	}
	const delivery = process();
	inFlight.set(eventId, delivery);
	try {
		return await delivery;
	} finally {
		inFlight.delete(eventId);
	}
}

export async function processSubscriptionWebhookEvent(
	event: Stripe.Event,
	deps: {
		expectedLivemode?: boolean;
		sync: (subscriptionId: string) => Promise<void>;
		alert: (payload: SubscriptionAlertPayload) => Promise<void>;
		completeSetup?: (sessionId: string) => Promise<void>;
		retentionInvoice?: (invoice: Stripe.Invoice) => Promise<void>;
		reconcileCancellation?: (subscriptionId: string) => Promise<void>;
	},
): Promise<void> {
	if (
		deps.expectedLivemode !== undefined &&
		event.livemode !== deps.expectedLivemode
	)
		throw new Error("Stripe webhook mode mismatch.");
	const reconcile = async (subscriptionId: string) => {
		await deps.reconcileCancellation?.(subscriptionId);
	};
	const sync = async (subscriptionId: string) => {
		await deps.sync(subscriptionId);
		await reconcile(subscriptionId);
	};
	if (event.type === "invoice.created") {
		if (!deps.retentionInvoice)
			throw new Error("Retention invoice handler unavailable; retry delivery.");
		const subscriptionId = invoiceSubscriptionId(event.data.object);
		if (subscriptionId) await reconcile(subscriptionId);
		await deps.retentionInvoice(event.data.object);
	} else if (event.type === "checkout.session.async_payment_failed") {
		const session = event.data.object;
		const id = stripeSubscriptionIdFromUnknown(session.subscription);
		if (session.mode === "subscription" && id) await sync(id);
	} else if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
		const session = event.data.object;
		if (session.mode === "setup" && session.metadata?.trialRenewalId) {
			if (!deps.completeSetup)
				throw new Error("Trial setup finalizer unavailable; retry delivery.");
			await deps.completeSetup(session.id);
			return;
		}
		if (
			session.mode !== "subscription" ||
			!["paid", "no_payment_required"].includes(session.payment_status)
		)
			return;
		const subscriptionId = stripeSubscriptionIdFromUnknown(
			session.subscription,
		);
		if (!subscriptionId)
			throw new Error(
				"Completed subscription checkout is missing subscription.",
			);
		await sync(subscriptionId);
		// Test fixtures and a zero-dollar trial start must never announce a purchase.
		if (
			!event.livemode ||
			session.payment_status !== "paid" ||
			!session.amount_total ||
			session.amount_total <= 0
		)
			return;
		try {
			const meta = session.metadata ?? {};
			emitServerEvent({
				eventType: "purchase_completed",
				userId: meta.userId || session.client_reference_id || null,
				insertSeed: `purchase:${session.id}`,
				properties: {
					plan: meta.planCode ?? null,
					billing_period: meta.billingPeriod ?? null,
					value: session.amount_total / 100,
					currency: session.currency,
					landing_path: meta.seoLandingPath ?? null,
					referrer: meta.seoReferrer ?? null,
					utm: meta.seoUtm ?? null,
					checkout_page: meta.checkoutPagePath ?? null,
					uninstall_offer: Boolean(meta.checkoutPromotionPolicy),
				},
			});
		} catch {
			// Analytics only.
		}
		try {
			await deps.alert({
				sessionId: session.id,
				subscriptionId,
				customerId:
					typeof session.customer === "string"
						? session.customer
						: (session.customer?.id ?? null),
				customerEmail:
					session.customer_email ?? session.customer_details?.email ?? null,
				amountTotalCents: session.amount_total,
				currency: session.currency,
			});
		} catch (error) {
			console.error("[stripe/webhook] Subscription alert email failed:", error);
		}
	} else if (
		[
			"customer.subscription.created",
			"customer.subscription.updated",
			"customer.subscription.deleted",
		].includes(event.type)
	) {
		await sync((event.data.object as Stripe.Subscription).id);
	} else if (
		[
			"invoice.paid",
			"invoice.payment_failed",
			"invoice.payment_action_required",
		].includes(event.type)
	) {
		const subscriptionId = invoiceSubscriptionId(
			event.data.object as Stripe.Invoice,
		);
		if (subscriptionId) await sync(subscriptionId);
	}
}
