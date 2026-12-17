import type { Metadata } from "next";
import { languageAlternates, localizedPath } from "../hreflang";

export function spanishMetadata(en: string, title: string, description: string): Metadata {
  const url = localizedPath(en, "es");
  const images = ["/opengraph-image.png"];
  return {
    title: title.includes("AniDachi") ? { absolute: title } : title,
    description, alternates: languageAlternates({ en }, "es"),
    openGraph: { title, description, url, locale: "es_ES", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
