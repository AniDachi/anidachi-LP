import type { Metadata } from "next";
import { languageAlternates, localizedPath } from "../hreflang";

const openGraphLocales = { es: "es_ES", fr: "fr_FR", it: "it_IT", ko: "ko_KR" } as const;

export function localizedMetadata(locale: keyof typeof openGraphLocales, en: string, title: string, description: string): Metadata {
  const url = localizedPath(en, locale);
  const images = ["/opengraph-image.png"];
  return {
    title: title.includes("AniDachi") ? { absolute: title } : title,
    description, alternates: languageAlternates({ en }, locale),
    openGraph: { title, description, url, locale: openGraphLocales[locale], images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
