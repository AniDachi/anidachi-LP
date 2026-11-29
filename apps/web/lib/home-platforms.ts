import { SUPPORTED_PLATFORMS } from "./product-facts";

// Preview the homepage lineup locally and on staging. Public copy follows the Store release list.
const preview = process.env.NODE_ENV === "development" ||
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") === "https://staging.anidachi.app";

export const homePlatforms = [...new Set([
  ...SUPPORTED_PLATFORMS.map(platform => platform.name),
  ...(preview ? ["Disney+", "Prime Video", "HBO Max", "Hulu"] : []),
])];

export function homePlatformList(locale: "en" | "de") {
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(homePlatforms);
}
