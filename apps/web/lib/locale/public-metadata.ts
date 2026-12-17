import type { Metadata } from "next";
import { languageAlternates, localizedPath } from "../hreflang";

export function localizedMetadata(locale: "es" | "fr", en: string, title: string, description: string): Metadata {
  const url = localizedPath(en, locale);
  const images = ["/opengraph-image.png"];
  return {
    title: title.includes("AniDachi") ? { absolute: title } : title,
    description, alternates: languageAlternates({ en }, locale),
    openGraph: { title, description, url, locale: locale === "fr" ? "fr_FR" : "es_ES", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
