import type { BillingCurrency } from "../pricing-region";
import { jwtKeys } from "./service-keys";
import { getPricingOffer } from "./pricing-offer";
import { createStripeClient } from "./stripe-env";
import { subscriptionCheckoutService } from "./subscription-checkout-server";
import {
	readUninstallCatalog,
	uninstallCampaignConfig,
} from "./uninstall-config";
import { createUninstallService } from "./uninstall-service";
import {
	readRetentionClaim,
	readUninstallAccount,
	reserveRetention,
} from "./uninstall-store";

export function uninstallService(currency: BillingCurrency = "usd") {
	const stripe = createStripeClient();
	const keys = jwtKeys();
	const encoder = new TextEncoder();
	return createUninstallService({
		stripe,
		secret: encoder.encode(keys.active),
		alternateSecret: keys.alternate ? encoder.encode(keys.alternate) : undefined,
		config: () => {
			const config = uninstallCampaignConfig();
			return currency === "usd" ? config : { ...config, firstCoupon: null };
		},
		catalog: (priceId) => readUninstallCatalog(stripe, priceId),
		purchaseOffer: getPricingOffer,
		account: readUninstallAccount,
		readClaim: readRetentionClaim,
		reserve: reserveRetention,
		checkout: (input) =>
			subscriptionCheckoutService(stripe, {
				withoutTrial: true,
				uninstallOffer: true,
			}).prepareSubscriptionCheckout(input),
	});
}
