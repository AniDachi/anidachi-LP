import type Stripe from "stripe";
import { verifiedBillingPrice } from "./billing-price";
import { resolveStripeMode } from "./stripe-env";
import {
	regularMonthlyPriceId,
	stripePlanCodeForPriceId,
	stripePriceIdForPlanCode,
} from "./stripe-plans";

const REQUEST = { timeout: 8000, maxNetworkRetries: 0 };
const unavailable = () =>
	new Error("Cancellation retention catalog unavailable");

/**
 * Verify product-scoped coupons cannot discount an annual or alternate price.
 * Read fresh before issuance in the resolved mode; never mutate the catalog.
 */
export async function verifyCancellationCatalog(stripe: Stripe): Promise<{
	productIds: [string, string];
	monthlyPriceIds: string[];
}> {
	const expectedLive = resolveStripeMode() === "live";
	const entries = (["monthly", "yearly"] as const).flatMap((period) =>
		(["plus", "pro"] as const).map((plan) => ({
			plan,
			period,
			priceId: stripePriceIdForPlanCode(plan, period),
		})),
	);
	if (
		entries.some(({ priceId }) => !priceId?.trim()) ||
		new Set(entries.map(({ priceId }) => priceId)).size !== 4
	)
		throw unavailable();

	const prices = await Promise.all(
		entries.map(async ({ plan, period, priceId }) => {
			const price = await stripe.prices.retrieve(priceId!, {}, REQUEST);
			const verified = verifiedBillingPrice(
				price,
				priceId!,
				expectedLive,
				true,
				period,
			);
			const productId =
				typeof price.product === "string" ? price.product : price.product?.id;
			if (
				verified.currency !== "usd" || verified.unitAmount <= 0 ||
				stripePlanCodeForPriceId(price.id) !== plan ||
				!productId?.trim() ||
				(typeof price.product !== "string" && price.product?.deleted)
			)
				throw unavailable();
			return { plan, price, productId };
		}),
	);
	// Both plans and both periods need distinct products. In particular, no
	// annual product may belong to either monthly coupon product.
	if (new Set(prices.map(({ productId }) => productId)).size !== 4)
		throw unavailable();

	const monthlyPrices = await Promise.all(
		prices.slice(0, 2).map(async ({ plan, price, productId }) => {
			const inventory = await stripe.prices.list(
				{ active: true, product: productId, limit: 100 },
				REQUEST,
			);
			if (
				!inventory ||
				inventory.has_more !== false ||
				new Set(inventory.data.map((entry) => entry.id)).size !==
					inventory.data.length ||
				!inventory.data.some((entry) => entry.id === price.id)
			)
				throw unavailable();
			const allowed = new Set([price.id, regularMonthlyPriceId(plan)]);
			return inventory.data.map((entry) => {
				const listedProduct =
					typeof entry.product === "string" ? entry.product : entry.product?.id;
				const verified = verifiedBillingPrice(
					entry,
					entry.id,
					expectedLive,
					true,
					"monthly",
				);
				if (
					!allowed.has(entry.id) ||
					listedProduct !== productId ||
					verified.currency !== "usd" || verified.unitAmount <= 0 ||
					(entry.id === price.id && entry.unit_amount !== price.unit_amount)
				)
					throw unavailable();
				return entry.id;
			});
		}),
	);

	return {
		productIds: [prices[0].productId, prices[1].productId],
		monthlyPriceIds: monthlyPrices.flat(),
	};
}
