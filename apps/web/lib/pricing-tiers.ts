import { isBillingCurrency, type BillingCurrency } from "./pricing-region";
import { getPlanPolicy } from "@anidachi/protocol";
import type { CompareTableRow } from "@/components/responsive-compare-table";
import type { PricingPrices } from "./pricing-offer";
import { formatMonthlyPrice, type BillingPeriod, type MonthlyPrice } from "./billing-view";

export type CheckoutTier = "plus" | "pro";

// Published site content, independent of Stripe/account availability. Checkout
// must verify these displayed amounts against its server-owned Stripe prices.
const regularMonthlyCents = {
  usd: { plus: 799, pro: 1499 },
  eur: { plus: 799, pro: 1499 },
  brl: { plus: 4900, pro: 8900 },
} as const;

function promotionalPrices(
  currency: BillingCurrency,
  monthlyCents: Record<CheckoutTier, number>,
): Record<BillingPeriod, PricingPrices> {
  // A full year costs ten promotional months. Keep all totals in minor units.
  const pricesForMonths = (months: number): PricingPrices => ({
    plus: { currency, unitAmount: monthlyCents.plus * months },
    pro: { currency, unitAmount: monthlyCents.pro * months },
  });
  return { monthly: pricesForMonths(1), yearly: pricesForMonths(10) };
}

export const PUBLISHED_PRICING = promotionalPrices("usd", { plus: 499, pro: 799 });
const brazilPrices = promotionalPrices("brl", { plus: 2900, pro: 4900 });

// The comparison is what the same period would cost at the regular monthly rate.
export function comparisonPrice(period: BillingPeriod, tier: CheckoutTier, price: MonthlyPrice) {
  const { currency } = price;
  if (!isBillingCurrency(currency)) return null;
  const unitAmount = regularMonthlyCents[currency][tier] * (period === "yearly" ? 12 : 1);
  return unitAmount > price.unitAmount ? { currency, unitAmount } : null;
}

export const regionalPrices = {
  usd: PUBLISHED_PRICING,
  eur: promotionalPrices("eur", { plus: 499, pro: 799 }),
  brl: brazilPrices,
} as const;

/**
 * Monthly amounts for every region, formatted for one language. Shared HTML can't know the
 * visitor's country, so copy that states a price must name all three regions.
 */
export function regionalMonthlyLabels(locale: string) {
  const labels = (currency: BillingCurrency) => ({
    plus: formatMonthlyPrice(regionalPrices[currency].monthly.plus, locale),
    pro: formatMonthlyPrice(regionalPrices[currency].monthly.pro, locale),
  });
  return { usd: labels("usd"), eur: labels("eur"), brl: labels("brl") };
}

// A response selects a published catalog. It cannot invent a purchase amount.
export function pricingForCurrency(currency: unknown) {
  return isBillingCurrency(currency) ? regionalPrices[currency] : null;
}

export const PRICING_PLUS_MONTHLY = PUBLISHED_PRICING.monthly.plus.unitAmount / 100;
export const PRICING_PRO_MONTHLY = PUBLISHED_PRICING.monthly.pro.unitAmount / 100;

export const PRICING_PLUS_LABEL = `$${PRICING_PLUS_MONTHLY.toFixed(2)}`;
export const PRICING_PRO_LABEL = `$${PRICING_PRO_MONTHLY.toFixed(2)}`;
export const PRICING_STARTING_AT = `$${PRICING_PLUS_MONTHLY.toFixed(2)}/month`;

export function pricingCheckoutCtaLabel(tier: CheckoutTier): string {
  return tier === "pro" ? "Start Pro" : "Start Plus";
}

export const PRICING_PLUS_SHORT = `${PRICING_PLUS_LABEL}/mo`;
export const PRICING_PRO_SHORT = `${PRICING_PRO_LABEL}/mo`;

export type PricingTierId = "free" | CheckoutTier;

export type PricingTierMarketing = {
  id: PricingTierId;
  label: string;
  priceDisplay: string;
  priceSuffix?: string;
  audience: string;
  summary: string;
  features: string[];
};

const freePolicy = getPlanPolicy("free");
const plusPolicy = getPlanPolicy("plus");
const proPolicy = getPlanPolicy("pro");

const freeHostMins = freePolicy.dailyHostSeconds! / 60;

/**
 * Canonical Free / Plus / Pro marketing matrix (matches product policy).
 * Use this for cards, the pricing comparison table, and sitewide pricing cells.
 */
export const PRICING_PLAN_MATRIX_COLUMNS = [
  { id: "free", label: "Free" },
  { id: "plus", label: "Plus", highlight: true },
  { id: "pro", label: "Pro" },
] as const;

export const PRICING_PLAN_MATRIX_ROWS: CompareTableRow[] = [
  {
    feature: "Price",
    values: {
      free: "Free",
      plus: `${PRICING_PLUS_LABEL}/month`,
      pro: `${PRICING_PRO_LABEL}/month`,
    },
  },
  {
    feature: "Platforms",
    values: {
      free: "All supported platforms",
      plus: "All supported platforms",
      pro: "All supported platforms",
    },
  },
  {
    feature: "Host your own room",
    values: {
      free: `${freeHostMins} min/day`,
      plus: "No daily limit",
      pro: "No daily limit",
    },
  },
  {
    feature: "People in room (incl. host)",
    values: {
      free: `Up to ${freePolicy.maxParticipants}`,
      plus: `Up to ${plusPolicy.maxParticipants}`,
      pro: `Up to ${proPolicy.maxParticipants}`,
    },
  },
  {
    feature: "Cameras at once",
    values: {
      free: `Up to ${freePolicy.maxCameras}`,
      plus: `Up to ${plusPolicy.maxCameras}`,
      pro: `Up to ${proPolicy.maxCameras}`,
    },
  },
  {
    feature: "Mics at once",
    values: {
      free: `Up to ${freePolicy.maxMicrophones}`,
      plus: `Up to ${plusPolicy.maxMicrophones}`,
      pro: `Up to ${proPolicy.maxMicrophones}`,
    },
  },
  {
    feature: "Record & edit progress",
    values: {
      free: "no",
      plus: "Yes",
      pro: "Yes",
    },
  },
  {
    feature: "View saved history & resume",
    values: {
      free: "yes",
      plus: "yes",
      pro: "yes",
    },
  },
  {
    feature: "Join friends' rooms",
    values: {
      free: "yes",
      plus: "yes",
      pro: "yes",
    },
  },
  {
    feature: "Sync, chat & reactions",
    values: {
      free: "yes",
      plus: "yes",
      pro: "yes",
    },
  },
  {
    feature: "Friends, groups & invites",
    values: {
      free: "yes",
      plus: "yes",
      pro: "yes",
    },
  },
  {
    feature: "Priority support",
    values: {
      free: "no",
      plus: "no",
      pro: "yes",
    },
  },
];

export const PRICING_TIERS: PricingTierMarketing[] = [
  {
    id: "free",
    label: "Free",
    priceDisplay: "$0",
    priceSuffix: "/month",
    audience: "Try AniDachi and join friends in their rooms",
    summary: "All supported platforms — join free, host with a daily limit",
    features: [
      "All supported platforms",
      `Host your own room: ${freeHostMins} min/day`,
      `Up to ${freePolicy.maxParticipants} people (incl. host)`,
      `Up to ${freePolicy.maxCameras} cameras & ${freePolicy.maxMicrophones} mics`,
      "Join friends' rooms",
      "Sync, chat & reactions",
      "Friends, groups & invites",
      "View saved history & resume",
      "Recording & editing require Plus or Pro",
    ],
  },
  {
    id: "plus",
    label: "Plus",
    priceDisplay: PRICING_PLUS_LABEL,
    priceSuffix: "/month",
    audience: "Your room. Your favorite people.",
    summary: "No daily host limit — save your watch progress",
    features: [
      "All supported platforms",
      "Host your own room: no daily limit",
      `Up to ${plusPolicy.maxParticipants} people (incl. host)`,
      `Up to ${plusPolicy.maxCameras} cameras & ${plusPolicy.maxMicrophones} mics`,
      "Record & edit your watch progress",
      "Resume from saved spot",
      "Join friends' rooms",
      "Sync, chat & reactions",
      "Friends, groups & invites",
    ],
  },
  {
    id: "pro",
    label: "Pro",
    priceDisplay: PRICING_PRO_LABEL,
    priceSuffix: "/month",
    audience: "More room for everyone.",
    summary: `Same as Plus — up to ${proPolicy.maxParticipants} people and ${proPolicy.maxMicrophones} mics, plus priority support`,
    features: [
      "Everything in Plus",
      `Up to ${proPolicy.maxParticipants} people (incl. host)`,
      `Up to ${proPolicy.maxCameras} cameras & ${proPolicy.maxMicrophones} mics`,
      "Priority support",
    ],
  },
];

export function pricingTierById(id: PricingTierId): PricingTierMarketing {
	const tier = PRICING_TIERS.find((entry) => entry.id === id);
	if (!tier) throw new Error(`Unknown pricing tier: ${id}`);
	return tier;
}

/** Public policy presentation; never an account allowance or creation grant. */
export function pricingFreeTier(
	mode: import("./pricing-offer").PricingOffer["hostingModel"],
): PricingTierMarketing {
	const base = PRICING_TIERS[0]!;
	if (mode === "legacy") return base;
	const common = [
		"All supported platforms",
		"Join friends’ rooms for free",
		"Synced video, chat & reactions",
		"View, resume & delete saved history",
	];
	if (mode === "daily_free20")
		return {
			...base,
			audience: "A little time together, every day.",
			summary: "30 free minutes every day",
			features: [
				"30 free minutes every day",
				"Up to 4 people, including you",
				"Up to 4 cameras & 4 mics",
				...common,
			],
		};
	return {
		...base,
		audience: "Join friends for free",
		summary:
			mode === "paid_hosting"
				? "Join a friend’s room for free"
				: "Check current hosting availability",
		features: common,
	};
}
export function pricingMatrixRows(
	mode: import("./pricing-offer").PricingOffer["hostingModel"],
): CompareTableRow[] {
	if (mode === "legacy") return PRICING_PLAN_MATRIX_ROWS;
	return PRICING_PLAN_MATRIX_ROWS.map((row) => ({
		...row,
		values: {
			...row.values,
			free:
				row.feature === "Host your own room"
					? mode === "daily_free20"
						? "30 min/day"
						: mode === "paid_hosting"
							? "Join only"
							: "Check availability"
					: [
								"People in room (incl. host)",
								"Cameras at once",
								"Mics at once",
							].includes(row.feature)
						? mode === "daily_free20"
							? row.values.free
							: "Host’s plan"
						: row.values.free,
		},
	}));
}
