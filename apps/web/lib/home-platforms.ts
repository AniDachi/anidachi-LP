import { SUPPORTED_PLATFORMS } from "./product-facts";

export const homePlatforms = SUPPORTED_PLATFORMS.map(platform => platform.name);

export function homePlatformList(locale: import("./locale/site").SiteLanguage) {
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(homePlatforms);
}
