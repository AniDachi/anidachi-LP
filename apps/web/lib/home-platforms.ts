import { SUPPORTED_PLATFORMS } from "./product-facts";

export const homePlatforms = SUPPORTED_PLATFORMS.map(platform => platform.name);

/** Names as Koreans write them. Platforms left out aren't sold in South Korea. */
const KOREAN_NAMES: Record<string, string> = {
  Netflix: "넷플릭스", Crunchyroll: "크런치롤", YouTube: "유튜브", "Disney+": "디즈니+", "Prime Video": "Prime Video",
};

/** Platforms to show in a language. Returns the product names that logos and links are keyed by. */
export function homePlatformsFor(locale: import("./locale/site").SiteLanguage) {
  return locale === "ko" ? homePlatforms.filter((name) => name in KOREAN_NAMES) : homePlatforms;
}

/** Hulu titles play inside Disney+, and Hulu isn't sold on its own in these markets. */
const HULU_LABELS: Partial<Record<import("./locale/site").SiteLanguage, string>> = {
  de: "Hulu über Disney+", es: "Hulu en Disney+", fr: "Hulu via Disney+", it: "Hulu su Disney+", "pt-BR": "Hulu no Disney+",
};

export function platformLabel(name: string, locale: import("./locale/site").SiteLanguage) {
  if (name === "Hulu") return HULU_LABELS[locale] ?? name;
  return locale === "ko" ? (KOREAN_NAMES[name] ?? name) : name;
}

export function homePlatformList(locale: import("./locale/site").SiteLanguage) {
  if (locale === "ko") return homePlatformsFor("ko").map((name) => platformLabel(name, "ko")).join(", ");
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(homePlatforms.map((name) => platformLabel(name, locale)));
}
