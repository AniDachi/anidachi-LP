import { after } from "next/server";
import type Stripe from "stripe";
import { verifyCardlessTrialCreated } from "./cardless-trial";
import {
	deferFree20PurchaseDelivery,
	type drainFree20PurchaseDelivery,
} from "./free20-purchase-delivery";

import {
	beginStripeSubscriptionRefresh,
	commitStripeSubscriptionRefresh,
	getCardlessTrialActivation,
	getSubscriptionOwner,
	getSubscriptionTrial,
	getUserIdByStripeCustomerId,
	recordCardlessTrialCreated,
	releaseStripeSubscriptionRefresh,
	type StripeRefreshLease,
	type StripeSubscriptionCommit,
} from "./db";
import type { PaidPlanCode, PlanCode } from "./plan-entitlements";
import {
	currentPeriodEndIso,
	paidPlanCodeFromStripeSubscription,
	stripeSubscriptionCancellationScheduled,
} from "./stripe-plans";
import {
	type CardlessTrialActivationRecord,
	resolveStripeTrialSnapshot,
	type SubscriptionTrialRecord,
} from "./stripe-trial-state";

export class StripeSubscriptionSyncError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "StripeSubscriptionSyncError";
	}
}

export type StripeSubscriptionPlanResolution = {
	planCode: PaidPlanCode;
	stripePriceId: string;
};

export type StripeSubscriptionSyncResult = StripeSubscriptionPlanResolution & {
	userId: string;
	stripeCustomerId: string;
	stripeSubscriptionId: string;
	status: string;
	effectivePlan: PlanCode;
	currentPeriodEnd: string | null;
	cancelAtPeriodEnd: boolean;
};

function stripeCustomerIdFrom(
	value: string | Stripe.Customer | Stripe.DeletedCustomer | null,
): string | null {
	if (!value) return null;
	return typeof value === "string" ? value : value.id;
}

export function stripeSubscriptionIdFromUnknown(value: unknown): string | null {
	if (!value) return null;
	if (typeof value === "string") return value;
	if (typeof value === "object" && "id" in value) {
		const id = (value as { id?: unknown }).id;
		return typeof id === "string" ? id : null;
	}
	return null;
}

export function resolveStripeSubscriptionPlan(
	subscription: Stripe.Subscription,
): StripeSubscriptionPlanResolution {
	const stripePriceId = subscription.items.data[0]?.price.id;
	const planCode = paidPlanCodeFromStripeSubscription(subscription);
	if (!planCode || !stripePriceId) {
		throw new StripeSubscriptionSyncError(
			`Could not resolve subscription plan for ${subscription.id}`,
		);
	}

	return { planCode, stripePriceId };
}

export type SyncStripeSubscriptionDeps = {
	recordTrialActivation?: typeof recordCardlessTrialCreated;
	readTrialActivation?: (
		activationId: string,
	) => Promise<CardlessTrialActivationRecord | null>;
	readTrial?: (
		subscriptionId: string,
	) => Promise<SubscriptionTrialRecord | null>;
	resolveUserId?: (stripeCustomerId: string) => Promise<string | null>;
	resolveSubscriptionOwner?: (subscriptionId: string) => Promise<string | null>;
	begin?: (subscriptionId: string) => Promise<StripeRefreshLease | null>;
	commit?: (
		params: StripeSubscriptionCommit,
		lease: StripeRefreshLease,
	) => Promise<PlanCode>;
	release?: (
		subscriptionId: string,
		lease: StripeRefreshLease,
	) => Promise<void>;
	expectedUserId?: string;
	defer?: (task: () => Promise<void>) => void;
	drainFree20?: typeof drainFree20PurchaseDelivery;
};

// A single checkout can deliver several distinct events at the same time.
// Wait only for a busy lease, before any Stripe read, commit or notification.
export async function beginWebhookSubscriptionRefresh(
	subscriptionId: string,
	begin = beginStripeSubscriptionRefresh,
	wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
) {
	let lease = await begin(subscriptionId);
	for (const delay of [250, 500, 750]) {
		if (lease !== null) break;
		await wait(delay);
		lease = await begin(subscriptionId);
	}
	return lease;
}

/** All entry points refetch AFTER acquiring durable authority; never trust event snapshots. */
export async function syncStripeSubscriptionById(
	stripe: Stripe,
	subscriptionId: string | null,
	deps: SyncStripeSubscriptionDeps = {},
): Promise<StripeSubscriptionSyncResult | null> {
	if (!subscriptionId) return null;
	const lease = await (deps.begin ?? beginStripeSubscriptionRefresh)(
		subscriptionId,
	);
	if (!lease)
		throw new StripeSubscriptionSyncError(
			"Stripe refresh busy; retry delivery",
		);
	const snapshotDeadline = Date.now() + 22_000;
	const requestOptions = () => {
		const remaining = snapshotDeadline - Date.now();
		if (remaining <= 0)
			throw new StripeSubscriptionSyncError(
				"Stripe snapshot deadline exceeded; retry delivery",
			);
		return { timeout: Math.min(8000, remaining), maxNetworkRetries: 0 };
	};
	try {
		// Finite request deadline stays below the 30s DB lease. No SDK retry can
		// retain an expired snapshot; retries must reacquire and retrieve anew.
		const subscription = await stripe.subscriptions.retrieve(
			subscriptionId,
			{},
			{ timeout: 15_000, maxNetworkRetries: 0 },
		);
		if (subscription.id !== subscriptionId)
			throw new StripeSubscriptionSyncError("Subscription identity mismatch");
		const stripeCustomerId = stripeCustomerIdFrom(subscription.customer);
		if (!stripeCustomerId)
			throw new StripeSubscriptionSyncError("Subscription missing customer");
		const [customerOwner, subscriptionOwner, priorTrial] = await Promise.all([
			(deps.resolveUserId ?? getUserIdByStripeCustomerId)(stripeCustomerId),
			(deps.resolveSubscriptionOwner ?? getSubscriptionOwner)(subscriptionId),
			(deps.readTrial ?? getSubscriptionTrial)(subscriptionId),
		]);
		const metadataOwner = subscription.metadata.userId;
		const owners = [
			customerOwner,
			subscriptionOwner,
			metadataOwner,
			deps.expectedUserId,
			priorTrial?.user_id,
		].filter(Boolean);
		if (new Set(owners).size > 1)
			throw new StripeSubscriptionSyncError("Subscription owner mismatch");
		const userId = subscriptionOwner || customerOwner || metadataOwner;
		if (!userId) return null; // Untracked Stripe customer; no mirror to mutate.
		const { planCode, stripePriceId } =
			resolveStripeSubscriptionPlan(subscription);
		// Stripe can mark an asynchronous subscription active before its first
		// payment clears. Keep it pending until invoice.paid. A renewal in
		// processing keeps its normal Stripe status and current period.
		let status = subscription.status;
		if (subscription.metadata.billingCurrency === "brl" && status === "active") {
			const invoiceId = stripeSubscriptionIdFromUnknown(subscription.latest_invoice);
			if (!invoiceId) throw new StripeSubscriptionSyncError("Missing subscription invoice");
			const invoice = await stripe.invoices.retrieve(invoiceId, {}, requestOptions());
			if (invoiceSubscriptionId(invoice) !== subscription.id || stripeCustomerIdFrom(invoice.customer) !== stripeCustomerId)
				throw new StripeSubscriptionSyncError("Subscription invoice ownership mismatch");
			if (invoice.billing_reason === "subscription_create" && invoice.status !== "paid")
				status = "incomplete";
		}
		const activationId =
			priorTrial?.trial_activation_id ??
			subscription.metadata.trialActivationId;
		let activation = activationId
			? await (deps.readTrialActivation ?? getCardlessTrialActivation)(
					activationId,
				)
			: null;
		if (activation?.state === "pending") {
			let scheduleId = stripeSubscriptionIdFromUnknown(subscription.schedule);
			if (
				activation.user_id !== userId ||
				activation.stripe_customer_id !== stripeCustomerId
			)
				throw new StripeSubscriptionSyncError(
					"Pending activation owner unavailable",
				);
			if (!scheduleId) {
				// A completed Schedule may have detached before a delayed webhook.
				// Recover only a unique positive match, never create from delivery.
				const schedules = await stripe.subscriptionSchedules.list(
					{ customer: stripeCustomerId, limit: 100 },
					requestOptions(),
				);
				const matches = schedules.data.filter(
					(s) => s.metadata?.trialActivationId === activationId,
				);
				if (schedules.has_more || matches.length !== 1)
					throw new StripeSubscriptionSyncError(
						"Pending activation Schedule unavailable",
					);
				scheduleId = matches[0].id;
			}
			const schedule = await stripe.subscriptionSchedules.retrieve(
				scheduleId,
				{},
				requestOptions(),
			);
			const proof = verifyCardlessTrialCreated(
				activation,
				schedule,
				subscription,
				subscription.livemode,
			);
			activation = await (
				deps.recordTrialActivation ?? recordCardlessTrialCreated
			)(userId, activation.id, proof);
		}
		const trial = await resolveStripeTrialSnapshot(
			stripe,
			subscription,
			priorTrial,
			requestOptions,
			activation,
		);
		const effectivePlan = await (
			deps.commit ?? commitStripeSubscriptionRefresh
		)(
			{
				userId,
				stripeCustomerId,
				stripeSubscriptionId: subscription.id,
				stripePriceId,
				planCode,
				status,
				currentPeriodEnd: currentPeriodEndIso(subscription),
				// The existing mirror flag represents scheduled renewal cancellation in both billing modes.
				cancelAtPeriodEnd:
					stripeSubscriptionCancellationScheduled(subscription),
				trial,
			},
			lease,
		);
		// SQL v4 has already committed its durable target. This only offers an
		// owner-scoped latency improvement; scheduler/lease recovery owns retries.
		if (process.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true") {
			deferFree20PurchaseDelivery(userId, deps.defer ?? after, {
				drain: deps.drainFree20,
			});
		}
		return {
			userId,
			stripeCustomerId,
			stripeSubscriptionId: subscription.id,
			stripePriceId,
			planCode,
			status,
			effectivePlan,
			currentPeriodEnd: currentPeriodEndIso(subscription),
			cancelAtPeriodEnd: stripeSubscriptionCancellationScheduled(subscription),
		};
	} finally {
		// Fenced release cannot release a newer holder. Failure leaves only a bounded lease.
		await (deps.release ?? releaseStripeSubscriptionRefresh)(
			subscriptionId,
			lease,
		);
	}
}

export function invoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
	return stripeSubscriptionIdFromUnknown(
		invoice.parent?.subscription_details?.subscription,
	);
}
