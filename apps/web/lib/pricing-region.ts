export type BillingCurrency = "usd" | "eur" | "brl";

// Euro area members, including Bulgaria from 2026. Locale only formats money.
export const euroArea = new Set([
  "AT", "BE", "BG", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES",
]);

export function isBillingCurrency(value: unknown): value is BillingCurrency {
  return value === "usd" || value === "eur" || value === "brl";
}

// The OVH origin is reachable only through the Cloudflare tunnel.
// Never use a query parameter, locale or a submitted amount to select a price.
export function regionalCurrency(headers: Pick<Headers, "get">): BillingCurrency {
  const country = headers.get("cf-ipcountry")?.toUpperCase();
  if (country === "BR") return "brl";
  return country && euroArea.has(country) ? "eur" : "usd";
}
