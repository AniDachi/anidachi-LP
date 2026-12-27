import assert from "node:assert/strict";
import test from "node:test";
import {
	effectivePlanForSubscription,
	effectivePlanFromSubscriptions,
	paidPlanCodeFromStripeSubscription,
	planCodeFromStripeMetadata,
	stripePlanCodeForPriceId,
	stripePriceIdForPlanCode,
	subscriptionStatusGrantsPaidAccess,
} from "./stripe-plans";

test("Stripe price ids resolve from new env names first", () => {
	const oldPlus = process.env.STRIPE_PRICE_ID_PLUS_TEST;
	const oldPro = process.env.STRIPE_PRICE_ID_PRO_TEST;
	process.env.STRIPE_PRICE_ID_PLUS_TEST = "price_plus_test";
	process.env.STRIPE_PRICE_ID_PRO_TEST = "price_pro_test";
	try {
		assert.equal(stripePriceIdForPlanCode("plus"), "price_plus_test");
		assert.equal(stripePriceIdForPlanCode("pro"), "price_pro_test");
		assert.equal(stripePlanCodeForPriceId("price_plus_test"), "plus");
		assert.equal(stripePlanCodeForPriceId("price_pro_test"), "pro");
	} finally {
		if (oldPlus === undefined) delete process.env.STRIPE_PRICE_ID_PLUS_TEST;
		else process.env.STRIPE_PRICE_ID_PLUS_TEST = oldPlus;
		if (oldPro === undefined) delete process.env.STRIPE_PRICE_ID_PRO_TEST;
		else process.env.STRIPE_PRICE_ID_PRO_TEST = oldPro;
	}
});

test("Stripe price ids require explicit env configuration", () => {
	const keys = [
		"STRIPE_PRICE_ID_PLUS_TEST",
		"STRIPE_PRICE_ID_PLUS_LIVE",
		"STRIPE_PRICE_ID_PLUS",
		"NEXT_PUBLIC_STRIPE_PRICE_ID_PLUS",
		"STRIPE_PRICE_ID_CRUNCHYROLL_SUBSCRIBER",
		"NEXT_PUBLIC_STRIPE_PRICE_ID_CRUNCHYROLL_SUBSCRIBER",
		"STRIPE_PRICE_ID_PRO_TEST",
		"STRIPE_PRICE_ID_PRO_LIVE",
		"STRIPE_PRICE_ID_PRO",
		"NEXT_PUBLIC_STRIPE_PRICE_ID_PRO",
		"STRIPE_PRICE_ID_ANIME_JUNKIE",
		"NEXT_PUBLIC_STRIPE_PRICE_ID_ANIME_JUNKIE",
	];
	const oldValues = new Map(keys.map((key) => [key, process.env[key]]));
	for (const key of keys) delete process.env[key];
	try {
		assert.equal(stripePriceIdForPlanCode("plus"), null);
		assert.equal(stripePriceIdForPlanCode("pro"), null);
	} finally {
		for (const [key, value] of oldValues) {
			if (value === undefined) delete process.env[key];
			else process.env[key] = value;
		}
	}
});

test("active and trialing subscription statuses grant paid access", () => {
	assert.equal(subscriptionStatusGrantsPaidAccess("active"), true);
	assert.equal(subscriptionStatusGrantsPaidAccess("trialing"), true);
	assert.equal(subscriptionStatusGrantsPaidAccess("past_due"), false);
	assert.equal(subscriptionStatusGrantsPaidAccess("unpaid"), false);
	assert.equal(subscriptionStatusGrantsPaidAccess("canceled"), false);
});

test("subscription status maps paid plans to Free when not active", () => {
	assert.equal(
		effectivePlanForSubscription({
			planCode: "plus",
			status: "active",
			currentPeriodEnd: "2099-01-01T00:00:00Z",
		}),
		"plus",
	);
	assert.equal(
		effectivePlanForSubscription({
			planCode: "pro",
			status: "trialing",
			currentPeriodEnd: "2099-01-01T00:00:00Z",
		}),
		"pro",
	);
	assert.equal(
		effectivePlanForSubscription({
			planCode: "pro",
			status: "unpaid",
			currentPeriodEnd: "2099-01-01T00:00:00Z",
		}),
		"free",
	);
});

test("effective plan chooses the highest paid active subscription", () => {
	assert.equal(
		effectivePlanFromSubscriptions([
			{
				planCode: "plus",
				status: "active",
				currentPeriodEnd: "2099-01-01T00:00:00Z",
			},
			{
				planCode: "pro",
				status: "canceled",
				currentPeriodEnd: "2099-01-01T00:00:00Z",
			},
		]),
		"plus",
	);
	assert.equal(
		effectivePlanFromSubscriptions([
			{
				planCode: "plus",
				status: "active",
				currentPeriodEnd: "2099-01-01T00:00:00Z",
			},
			{
				planCode: "pro",
				status: "trialing",
				currentPeriodEnd: "2099-01-01T00:00:00Z",
			},
		]),
		"pro",
	);
	assert.equal(
		effectivePlanFromSubscriptions([
			{
				planCode: "pro",
				status: "past_due",
				currentPeriodEnd: "2099-01-01T00:00:00Z",
			},
		]),
		"free",
	);
});

test("Stripe metadata plan codes normalize legacy values", () => {
	assert.equal(planCodeFromStripeMetadata({ planCode: "plus" }), "plus");
	assert.equal(planCodeFromStripeMetadata({ planCode: "pro" }), "pro");
	assert.equal(planCodeFromStripeMetadata({ planCode: "nakama" }), "plus");
	assert.equal(planCodeFromStripeMetadata({ planCode: "junkie" }), "pro");
	assert.equal(planCodeFromStripeMetadata({ planCode: "watcher" }), "free");
});

test("active subscriptions require an unexpired known period; cancellation flag is not early expiry", () => {
	const now = new Date("2026-09-08T12:00:00Z");
	for (const currentPeriodEnd of [null, "invalid"])
		assert.throws(
			() =>
				effectivePlanForSubscription(
					{ planCode: "pro", status: "active", currentPeriodEnd },
					now,
				),
			/unavailable/,
		);
	for (const currentPeriodEnd of [
		"2026-09-08T12:00:00Z",
		"2026-09-08T11:59:59Z",
	]) {
		assert.equal(
			effectivePlanForSubscription(
				{ planCode: "pro", status: "active", currentPeriodEnd },
				now,
			),
			"free",
		);
	}
	assert.equal(
		effectivePlanForSubscription(
			{
				planCode: "plus",
				status: "active",
				currentPeriodEnd: "2026-09-08T12:00:01Z",
			},
			now,
		),
		"plus",
	);
});

test("annual price configuration is mode-aware and never falls back to monthly", () => {
	const names = [
		"VERCEL_ENV",
		"STRIPE_PRICE_ID_PLUS_YEARLY_TEST",
		"STRIPE_PRICE_ID_PLUS_YEARLY_LIVE",
		"STRIPE_PRICE_ID_PLUS_YEARLY",
	];
	const original = names.map((key) => [key, process.env[key]] as const);
	try {
		process.env.VERCEL_ENV = "preview";
		delete process.env.STRIPE_PRICE_ID_PLUS_YEARLY_TEST;
		delete process.env.STRIPE_PRICE_ID_PLUS_YEARLY;
		assert.equal(stripePriceIdForPlanCode("plus", "yearly"), null);
		process.env.STRIPE_PRICE_ID_PLUS_YEARLY_TEST = "price_sandbox_year";
		process.env.STRIPE_PRICE_ID_PLUS_YEARLY_LIVE = "price_live_year";
		assert.equal(
			stripePriceIdForPlanCode("plus", "yearly"),
			"price_sandbox_year",
		);
		assert.equal(stripePlanCodeForPriceId("price_sandbox_year"), "plus");
		process.env.VERCEL_ENV = "production";
		assert.equal(stripePriceIdForPlanCode("plus", "yearly"), "price_live_year");
	} finally {
		for (const [key, value] of original) {
			if (value === undefined) delete process.env[key];
			else process.env[key] = value;
		}
	}
});

test("archived annual aliases from both modes preserve entitlements but never become purchase targets", () => {
	const settings = {
		VERCEL_ENV: "preview",
		STRIPE_PRICE_ID_PLUS_YEARLY_TEST: "price_plus_new_year",
		STRIPE_PRICE_ID_PRO_YEARLY_TEST: "price_pro_new_year",
		STRIPE_PRICE_IDS_PLUS_YEARLY_LEGACY_TEST:
			" ,price_plus_old1, price_plus_old2, ,",
		STRIPE_PRICE_IDS_PLUS_YEARLY_LEGACY_LIVE: "price_plus_old_live",
		STRIPE_PRICE_IDS_PRO_YEARLY_LEGACY_TEST: "price_pro_old1, price_pro_old2",
		STRIPE_PRICE_IDS_PRO_YEARLY_LEGACY_LIVE: " ,price_pro_old_live, ",
	};
	const old = new Map(
		[...Object.keys(settings), "STRIPE_PRICE_ID_PLUS_YEARLY"].map((key) => [
			key,
			process.env[key],
		]),
	);
	Object.assign(process.env, settings);
	try {
		for (const [priceId, plan] of [
			["price_plus_old1", "plus"],
			["price_plus_old2", "plus"],
			["price_plus_old_live", "plus"],
			["price_pro_old1", "pro"],
			["price_pro_old2", "pro"],
			["price_pro_old_live", "pro"],
		] as const) {
			assert.equal(stripePlanCodeForPriceId(priceId), plan);
			assert.equal(
				paidPlanCodeFromStripeSubscription({
					items: { data: [{ price: { id: priceId } }] },
					metadata: {},
				} as never),
				plan,
			);
		}
		assert.equal(stripePlanCodeForPriceId(" "), null);
		assert.equal(stripePlanCodeForPriceId(""), null);
		assert.equal(
			stripePriceIdForPlanCode("plus", "yearly"),
			"price_plus_new_year",
		);
		assert.equal(
			stripePriceIdForPlanCode("pro", "yearly"),
			"price_pro_new_year",
		);
		delete process.env.STRIPE_PRICE_ID_PLUS_YEARLY_TEST;
		delete process.env.STRIPE_PRICE_ID_PLUS_YEARLY;
		assert.equal(stripePriceIdForPlanCode("plus", "yearly"), null);
	} finally {
		for (const [key, value] of old) {
			if (value === undefined) delete process.env[key];
			else process.env[key] = value;
		}
	}
});

test("all four EUR prices map back to their plan and never fall back to a USD price", () => {
	for (const plan of ["plus", "pro"] as const) {
		for (const period of ["monthly", "yearly"] as const) {
			const key = ("STRIPE_PRICE_ID_" + plan + "_EUR_" + period + "_TEST").toUpperCase();
			const previous = process.env[key];
			const id = "price_euro_" + plan + "_" + period;
			try {
				delete process.env[key];
				assert.equal(stripePriceIdForPlanCode(plan, period, "eur"), null);
				process.env[key] = id;
				assert.equal(stripePriceIdForPlanCode(plan, period, "eur"), id);
				assert.equal(stripePlanCodeForPriceId(id), plan);
			} finally {
				if (previous === undefined) delete process.env[key];
				else process.env[key] = previous;
			}
		}
	}
});
