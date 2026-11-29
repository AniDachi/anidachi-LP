import { SUPPORTED_PLATFORMS } from "./product-facts";

export const homePlatforms = SUPPORTED_PLATFORMS.map(platform => platform.name);

export function homePlatformList(locale: "en" | "de") {
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(homePlatforms);
}
