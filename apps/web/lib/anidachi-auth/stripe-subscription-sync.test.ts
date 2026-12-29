import assert from "node:assert/strict";
import test from "node:test";
import type Stripe from "stripe";
import { processSubscriptionWebhookEvent } from "./stripe-webhook-events";
import {
	beginWebhookSubscriptionRefresh,
	invoiceSubscriptionId,
	resolveStripeSubscriptionPlan,
	StripeSubscriptionSyncError,
	syncStripeSubscriptionById,
} from "./stripe-subscription-sync";

function subscriptionFixture(params: {
	priceId?: string;
	planCode?: string;
}): Stripe.Subscription {
	return {
		id: "sub_test",
		customer: "cus_test",
		metadata: params.planCode ? { planCode: params.planCode } : {},
		items: {
			data: params.priceId
				? [
						{
							price: { id: params.priceId },
							current_period_end: 1_800_000_000,
						},
					]
				: [],
		},
		status: "active",
		cancel_at_period_end: false,
	} as Stripe.Subscription;
}

test("subscription plan resolution prefers configured Stripe price ids", () => {
	const oldPlus = process.env.STRIPE_PRICE_ID_PLUS_TEST;
	process.env.STRIPE_PRICE_ID_PLUS_TEST = "price_plus_test";
	try {
		assert.deepEqual(
			resolveStripeSubscriptionPlan(
				subscriptionFixture({ priceId: "price_plus_test", planCode: "pro" }),
			),
			{ planCode: "plus", stripePriceId: "price_plus_test" },
		);
	} finally {
		if (oldPlus === undefined) delete process.env.STRIPE_PRICE_ID_PLUS_TEST;
		else process.env.STRIPE_PRICE_ID_PLUS_TEST = oldPlus;
	}
});

test("subscription plan resolution falls back to paid Stripe metadata", () => {
	assert.deepEqual(
		resolveStripeSubscriptionPlan(
			subscriptionFixture({ priceId: "price_unknown", planCode: "nakama" }),
		),
		{ planCode: "plus", stripePriceId: "price_unknown" },
	);
});

test("subscription plan resolution fails when price and metadata cannot map to a paid plan", () => {
	assert.throws(
		() =>
			resolveStripeSubscriptionPlan(
				subscriptionFixture({ priceId: "price_unknown" }),
			),
		StripeSubscriptionSyncError,
	);
	assert.throws(
		() =>
			resolveStripeSubscriptionPlan(subscriptionFixture({ planCode: "plus" })),
		StripeSubscriptionSyncError,
	);
});

const lease = { fence: 1, token: "11111111-1111-4111-8111-111111111111" };
function fakeStripe(subscription: Stripe.Subscription, observe = () => {}) {
	return {
		subscriptions: {
			retrieve: async () => {
				observe();
				return subscription;
			},
		},
	} as unknown as Stripe;
}
const deps = {
	begin: async () => lease,
	release: async () => {},
	resolveUserId: async () => null as string | null,
	resolveSubscriptionOwner: async () => null as string | null,
	readTrial: async () => null,
};
test("ignores unmappable subscriptions without mirror mutation", async () => {
	assert.equal(
		await syncStripeSubscriptionById(
			fakeStripe(subscriptionFixture({})),
			"sub_test",
			deps,
		),
		null,
	);
});

test("created webhook recovers a pending cardless activation only from verified original objects", async () => {
	const start = 1790000000,
		end = start + 259200;
	const activation = {
		id: "a2000000-0000-4000-8000-000000000001",
		user_id: "owner",
		state: "pending" as const,
		stripe_customer_id: "cus_test",
		stripe_subscription_id: null,
		stripe_schedule_id: null,
		trial_started_at: null,
		trial_ends_at: null,
		plan_code: "plus" as const,
		price_id: "price_plus",
	};
	const sub = subscriptionFixture({ priceId: "price_plus", planCode: "plus" });
	Object.assign(sub, {
		status: "trialing",
		livemode: false,
		trial_start: start,
		trial_end: end,
		schedule: "sched_pending",
		cancel_at: end,
		metadata: {
			userId: "owner",
			planCode: "plus",
			anidachiTrial: "72h_v1",
			anidachiTrialMode: "cardless_v1",
			trialActivationId: activation.id,
		},
	});
	sub.items.data[0].quantity = 1;
	const schedule = {
		id: "sched_pending",
		customer: "cus_test",
		livemode: false,
		subscription: sub.id,
		status: "active",
		end_behavior: "cancel",
		metadata: sub.metadata,
		phases: [
			{
				start_date: start,
				end_date: end,
				trial_end: end,
				items: [{ price: "price_plus", quantity: 1 }],
			},
		],
	};
	const stripe = fakeStripe(sub);
	stripe.subscriptionSchedules = {
		retrieve: async () => structuredClone(schedule),
		list: async () => ({ data: [structuredClone(schedule)], has_more: false }),
	} as never;
	stripe.invoices = {
		list: async () => ({ data: [], has_more: false }),
	} as never;
	let recorded = 0,
		committed = 0;
	const options = {
		...deps,
		resolveUserId: async () => "owner",
		readTrialActivation: async () => activation,
		recordTrialActivation: async (
			user: string,
			activationId: string,
			p: import("./cardless-trial").TrialCreatedProof,
		) => {
			recorded++;
			assert.equal(user, "owner");
			assert.equal(activationId, activation.id);
			return {
				...activation,
				state: "created" as const,
				stripe_schedule_id: p.scheduleId,
				stripe_subscription_id: p.subscriptionId,
				trial_started_at: p.trialStartedAt,
				trial_ends_at: p.trialEndsAt,
			};
		},
		commit: async (p: import("./db").StripeSubscriptionCommit) => {
			committed++;
			assert.equal(p.trial?.trialMode, "cardless");
			return "plus" as const;
		},
	};
	await syncStripeSubscriptionById(stripe, sub.id, options);
	assert.equal(recorded, 1);
	assert.equal(committed, 1);
	sub.schedule = null;
	sub.status = "canceled";
	schedule.status = "completed";
	await syncStripeSubscriptionById(stripe, sub.id, options);
	assert.equal(recorded, 2);
	assert.equal(committed, 2);
	schedule.phases[0].items[0].price = "price_other";
	await assert.rejects(syncStripeSubscriptionById(stripe, sub.id, options));
	assert.equal(recorded, 2);
	assert.equal(committed, 2);
});

test("managed trial snapshot is included in the same fenced subscription commit", async () => {
	const sub = subscriptionFixture({ priceId: "price_plus", planCode: "plus" });
	sub.metadata = {
		userId: "owner",
		planCode: "plus",
		anidachiTrial: "72h_v1",
		checkoutReservationId: "11111111-1111-4111-8111-111111111111",
	};
	sub.trial_start = 1_790_000_000;
	sub.trial_end = sub.trial_start + 72 * 3600;
	sub.status = "trialing";
	const stripe = fakeStripe(sub);
	stripe.invoices = {
		list: async () => ({ data: [], has_more: false }),
	} as unknown as Stripe.InvoicesResource;
	let committed = false;
	await syncStripeSubscriptionById(stripe, sub.id, {
		...deps,
		resolveUserId: async () => "owner",
		commit: async (p) => {
			assert.equal(p.trial?.firstPaymentState, "awaiting");
			assert.equal(
				p.trial?.trialEndsAt,
				new Date(sub.trial_end! * 1000).toISOString(),
			);
			committed = true;
			return "plus";
		},
	});
	assert.equal(committed, true);
});
test("lease precedes fresh retrieval and commit; cancellation at period end remains active", async () => {
	const order: string[] = [];
	const sub = subscriptionFixture({
		priceId: "price_unknown",
		planCode: "plus",
	});
	sub.cancel_at_period_end = true;
	const result = await syncStripeSubscriptionById(
		fakeStripe(sub, () => order.push("retrieve")),
		sub.id,
		{
			...deps,
			resolveUserId: async () => "owner",
			begin: async () => {
				order.push("begin");
				return lease;
			},
			commit: async (params, fence) => {
				order.push("commit");
				assert.equal(params.cancelAtPeriodEnd, true);
				assert.equal(params.status, "active");
				assert.deepEqual(fence, lease);
				return "plus";
			},
			release: async () => {
				order.push("release");
			},
		},
	);
	assert.deepEqual(order, ["begin", "retrieve", "commit", "release"]);
	assert.equal(result?.effectivePlan, "plus");
});
test("busy refresh never retrieves; expired/stale commit is not reported successful", async () => {
	let retrieved = false;
	const stripe = fakeStripe(
		subscriptionFixture({ priceId: "p", planCode: "pro" }),
		() => {
			retrieved = true;
		},
	);
	await assert.rejects(
		syncStripeSubscriptionById(stripe, "sub_test", {
			...deps,
			begin: async () => null,
		}),
	);
	assert.equal(retrieved, false);
	await assert.rejects(
		syncStripeSubscriptionById(stripe, "sub_test", {
			...deps,
			resolveUserId: async () => "owner",
			commit: async () => {
				throw new Error("STRIPE_REFRESH_STALE");
			},
		}),
		/STRIPE_REFRESH_STALE/,
	);
});
test("existing customer/subscription ownership rejects conflicting metadata and checkout owner", async () => {
	const sub = subscriptionFixture({ priceId: "p", planCode: "plus" });
	sub.metadata.userId = "attacker";
	for (const ownership of [
		{ resolveUserId: async () => "owner" },
		{ resolveSubscriptionOwner: async () => "owner" },
		{ expectedUserId: "owner" },
	]) {
		await assert.rejects(
			syncStripeSubscriptionById(fakeStripe(sub), sub.id, {
				...deps,
				...ownership,
			}),
			/owner mismatch/,
		);
	}
});
test("repeated or reversed deliveries refetch present state, not event timestamps", async () => {
	const current = subscriptionFixture({ priceId: "p", planCode: "pro" });
	const stripe = {
		subscriptions: { retrieve: async () => current },
	} as unknown as Stripe;
	const committed: string[] = [];
	const options = {
		...deps,
		resolveUserId: async () => "owner",
		commit: async (p: import("./db").StripeSubscriptionCommit) => {
			committed.push(p.status);
			return "free" as const;
		},
	};
	current.status = "canceled";
	await syncStripeSubscriptionById(stripe, "sub_test", options);
	await syncStripeSubscriptionById(stripe, "sub_test", options);
	assert.deepEqual(committed, ["canceled", "canceled"]);
});
test("invoice subscription uses current SDK parent shape", () => {
	assert.equal(
		invoiceSubscriptionId({
			parent: { subscription_details: { subscription: "sub_current" } },
		} as Stripe.Invoice),
		"sub_current",
	);
	assert.equal(invoiceSubscriptionId({ parent: null } as Stripe.Invoice), null);
});

test("flexible portal cancellation persists pending renewal and never extends paid access", async () => {
	for (const cancelAt of [1_799_000_000, 1_800_000_000, 1_801_000_000]) {
		const sub = subscriptionFixture({ priceId: "p", planCode: "plus" });
		sub.cancel_at_period_end = false;
		sub.cancel_at = cancelAt;
		const expectedEnd = new Date(
			Math.min(cancelAt, 1_800_000_000) * 1000,
		).toISOString();
		const synced = await syncStripeSubscriptionById(fakeStripe(sub), sub.id, {
			...deps,
			resolveUserId: async () => "owner",
			commit: async (params) => {
				assert.equal(params.cancelAtPeriodEnd, true);
				assert.equal(params.currentPeriodEnd, expectedEnd);
				assert.equal(params.status, "active");
				return "plus";
			},
		});
		assert.equal(synced?.cancelAtPeriodEnd, true);
		assert.equal(synced?.currentPeriodEnd, expectedEnd);
		assert.equal(synced?.effectivePlan, "plus");
	}
});

test("annual renewal and cancellation sync use Stripe's actual end date, never a synthetic month", async () => {
	const sub = subscriptionFixture({ priceId: "price_year", planCode: "plus" });
	const end = Date.parse("2032-10-01T00:00:00Z") / 1000;
	sub.items.data[0].current_period_end = end;
	sub.cancel_at_period_end = true;
	const result = await syncStripeSubscriptionById(fakeStripe(sub), sub.id, {
		...deps,
		resolveUserId: async () => "owner",
		commit: async (p) => {
			assert.equal(p.stripePriceId, "price_year");
			assert.equal(p.currentPeriodEnd, "2032-10-01T00:00:00.000Z");
			assert.equal(p.cancelAtPeriodEnd, true);
			return "plus";
		},
	});
	assert.equal(result?.currentPeriodEnd, "2032-10-01T00:00:00.000Z");
});

test("Pix waits for first invoice payment, keeps existing access during renewal, and checks ownership", async () => {
	const sub = subscriptionFixture({ priceId: "price_br", planCode: "plus" });
	sub.metadata.billingCurrency = "brl";
	sub.latest_invoice = "in_br";
	const stripe = fakeStripe(sub);
	const invoice = { id: "in_br", customer: "cus_test", status: "open", billing_reason: "subscription_create",
		parent: {subscription_details: {subscription: sub.id}} };
	Object.assign(stripe, { invoices: { retrieve: async () => invoice } });
	const sync = () => syncStripeSubscriptionById(stripe, sub.id, {
		...deps, resolveUserId: async () => "owner",
		commit: async p => p.status === "active" ? "plus" : "free",
	});
	assert.equal((await sync())?.effectivePlan, "free");
	invoice.status = "paid";
	assert.equal((await sync())?.effectivePlan, "plus");
	invoice.billing_reason = "subscription_cycle";
	invoice.status = "open";
	assert.equal((await sync())?.effectivePlan, "plus");
	invoice.customer = "cus_other";
	await assert.rejects(sync(), /ownership/);
	sub.status = "canceled";
	assert.equal((await sync())?.effectivePlan, "free");
});

test("concurrent checkout, invoice and subscription deliveries wait only for a free lease", async () => {
	const sub = subscriptionFixture({ priceId: "price_test", planCode: "plus" });
	const stripe = fakeStripe(sub, () => {
		assert.ok(held);
		fetches++;
	});
	let held = false;
	let fetches = 0;
	let commits = 0;
	let busy = 0;
	let alerts = 0;
	const begin = async (id: string) => {
		assert.equal(id, sub.id);
		if (held) {
			busy++;
			return null;
		}
		held = true;
		return lease;
	};
	const events = [
		{ type: "customer.subscription.created", data: { object: sub } },
		{
			type: "invoice.paid",
			data: {
				object: {
					parent: { subscription_details: { subscription: sub.id } },
				},
			},
		},
		{
			type: "checkout.session.completed",
			data: {
				object: {
					mode: "subscription",
					payment_status: "paid",
					subscription: sub.id,
				},
			},
		},
	];
	await Promise.all(
		events.map((event) =>
			processSubscriptionWebhookEvent(
				{ ...event, livemode: false } as Stripe.Event,
				{
					expectedLivemode: false,
					sync: async (id) => {
						await syncStripeSubscriptionById(stripe, id, {
							...deps,
							begin: (key) => beginWebhookSubscriptionRefresh(key, begin),
							resolveUserId: async () => "owner",
							commit: async (value) => {
								assert.equal(value.status, "active");
								commits++;
								return "plus";
							},
							release: async () => {
								held = false;
							},
						});
					},
					alert: async () => {
						alerts++;
					},
				},
			),
		),
	);
	assert.ok(busy >= 2);
	assert.equal(fetches, 3);
	assert.equal(commits, 3);
	assert.equal(alerts, 0);
	assert.equal(held, false);
});

test("webhook lease contention is bounded and errors are never retried", async () => {
	const waits: number[] = [];
	let attempts = 0;
	const wait = async (ms: number) => {
		waits.push(ms);
	};
	const busy = async () => {
		attempts++;
		return null;
	};
	assert.equal(
		await beginWebhookSubscriptionRefresh("sub_test", busy, wait),
		null,
	);
	assert.equal(attempts, 4);
	assert.deepEqual(waits, [250, 500, 750]);
	await assert.rejects(
		beginWebhookSubscriptionRefresh(
			"sub_test",
			async () => {
				attempts++;
				throw new Error("database offline");
			},
			wait,
		),
		/database offline/,
	);
	assert.equal(attempts, 5);
	assert.equal(waits.length, 3);
});
