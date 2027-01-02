import assert from "node:assert/strict";
import { test } from "node:test";
import { getPlanPolicy } from "@anidachi/protocol";
import {
  PRICING_PLAN_MATRIX_ROWS,
  PRICING_TIERS,
  type PricingTierId,
} from "./pricing-tiers";

function valuesFor(feature: RegExp) {
	const rows = PRICING_PLAN_MATRIX_ROWS.filter((row) =>
		feature.test(row.feature),
	);
	assert.equal(rows.length, 1, `Expected one pricing row for ${feature}`);
	return rows[0]!.values;
}

test("saved history and resume stay available on Free after a paid plan ends", () => {
  assert.deepEqual(valuesFor(/resume/i), {
    free: "yes",
    plus: "yes",
    pro: "yes",
  });
});

test("recording and editing progress require the viewer's own paid plan", () => {
  const values = valuesFor(/record.*progress/i);
  assert.equal(values.free, "no");
  for (const tier of ["plus", "pro"] as const) {
    assert.match(values[tier]!, /^yes\b/i);
  }
});

test("published room limits and platform access match the active plan policies", () => {
  const people = valuesFor(/people in room/i);
  const cameras = valuesFor(/cameras at once/i);
  const microphones = valuesFor(/mics at once/i);
  const hosting = valuesFor(/host your own room/i);
  const platforms = valuesFor(/^platforms$/i);

	for (const tier of ["free", "plus", "pro"] satisfies PricingTierId[]) {
		const policy = getPlanPolicy(tier);
		assert.equal(people[tier], `Up to ${policy.maxParticipants}`);
		assert.equal(cameras[tier], `Up to ${policy.maxCameras}`);
		assert.equal(microphones[tier], `Up to ${policy.maxMicrophones}`);
		assert.equal(
			hosting[tier],
			policy.dailyHostSeconds === null
				? "No daily limit"
				: `${policy.dailyHostSeconds / 60} min/day`,
		);
		assert.equal(platforms[tier], "All supported platforms");
	}

	assert.deepEqual(
		PRICING_TIERS.map(({ id, priceDisplay }) => ({ id, priceDisplay })),
		[
			{ id: "free", priceDisplay: "$0" },
			{ id: "plus", priceDisplay: "$4.99" },
			{ id: "pro", priceDisplay: "$7.99" },
		],
	);
});

test("explicit Free20 matrix is separate from legacy and unknown offers stay neutral", async () => {
	const { pricingFreeTier, pricingMatrixRows } = await import(
		"./pricing-tiers"
	);
	assert.match(
		pricingFreeTier("daily_free20").features.join(" "),
		/30 free minutes every day/,
	);
	assert.match(
		pricingFreeTier("daily_free20").features.join(" "),
		/4 cameras & 4 mics/,
	);
	assert.match(
		pricingFreeTier("daily_free20").features.join(" "),
		/delete saved history/,
	);
	assert.equal(
		pricingMatrixRows("daily_free20").find(
			(row) => row.feature === "Host your own room",
		)!.values.free,
		"30 min/day",
	);
	assert.equal(
		pricingMatrixRows("legacy").find(
			(row) => row.feature === "Host your own room",
		)!.values.free,
		"30 min/day",
	);
	assert.doesNotMatch(
		pricingFreeTier(undefined).features.join(" "),
		/20|30|create.*Plus or Pro|Join only/,
	);
	assert.equal(getPlanPolicy("free").dailyHostSeconds, 1800);
});

test("yearly offers charge ten promotional months and compare with twelve regular months", async () => {
	const { regionalPrices, comparisonPrice } = await import("./pricing-tiers");
	for (const [currency, tier, monthly, annual, regular, comparison] of [
		["usd", "plus", 499, 4990, 799, 9588],
		["usd", "pro", 799, 7990, 1499, 17988],
		["eur", "plus", 499, 4990, 799, 9588],
		["eur", "pro", 799, 7990, 1499, 17988],
		["brl", "plus", 2900, 29000, 4900, 58800],
		["brl", "pro", 4900, 49000, 8900, 106800],
	] as const) {
		const prices = regionalPrices[currency];
		assert.deepEqual(prices.monthly[tier], { currency, unitAmount: monthly });
		assert.deepEqual(prices.yearly[tier], { currency, unitAmount: annual });
		assert.deepEqual(comparisonPrice("monthly", tier, prices.monthly[tier]), { currency, unitAmount: regular });
		assert.deepEqual(comparisonPrice("yearly", tier, prices.yearly[tier]), { currency, unitAmount: comparison });
		assert.equal(annual, monthly * 10);
		assert.equal(comparison, regular * 12);
	}
});

test("localized pricing FAQs state the monthly price of every region", async () => {
	const { regionalMonthlyLabels } = await import("./pricing-tiers");
	const faqs = {
		es: (await import("./locale/es-home")).esPricingFAQ,
		fr: (await import("./locale/fr-home")).frPricingFAQ,
		it: (await import("./locale/it-home")).itPricingFAQ,
		ko: (await import("./locale/ko-home")).koPricingFAQ,
		"pt-BR": (await import("./locale/pt")).ptPricingFAQ,
	};
	for (const [locale, faq] of Object.entries(faqs)) {
		const amounts = Object.values(regionalMonthlyLabels(locale)).flatMap(({ plus, pro }) => [plus, pro]);
		assert.equal(new Set(amounts).size, 6, locale);
		assert.ok(faq.some(({ answer }) => amounts.every((amount) => answer.includes(amount))), locale);
	}
});
