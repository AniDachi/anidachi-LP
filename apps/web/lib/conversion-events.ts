import { trackEvent } from "@/lib/gtag";
import { getSeoAttributionFields, redactAttributionPath } from "@/lib/seo-landing-path";

/**
 * Funnel event taxonomy (GA4) — see docs/CONVERSION_METRICS.md
 */
export type ConversionFunnelEvent =
  | "cta_impression"
  | "cta_click"
  | "install_hub_view"
  | "extension_zip_download"
  | "install_step_viewed"
  | "desktop_install_link_copied"
  | "mobile_install_panel_view"
  | "extension_store_clicked"
  /** Random movie tools (ANI-112): roll, veto, share, then the watch-together step. */
  | "movie_rolled"
  | "movie_vetoed"
  | "movie_pick_shared"
  | "movie_shared_pick_opened"
  | "movie_watch_together_opened"
  | "movie_service_chosen"
  /** The same steps in the random anime generator (ANI-114). */
  | "anime_rolled"
  | "anime_vetoed"
  | "anime_pick_shared"
  | "anime_shared_pick_opened"
  | "anime_watch_together_opened"
  | "anime_service_chosen"
  | "checkout_session_started"
  | "checkout_redirect_success"
  | "checkout_error";

export type PageTemplateId =
  | "home"
  | "default"
  | "guide"
  | "compare"
  | "anime"
  | "listicle"
  | "glossary"
  | "pillar"
  | "install"
  /** Random movie tools under /tools, kept apart from the anime tools in reports. */
  | "movie_tool"
  /** German localization pilot pages (/de and /de/*). */
  | "de_pilot"
  /** Brazilian Portuguese pages (/pt-br and /pt-br/*). */
  | "pt_br"
  /** Spanish pages (/es and /es/*). */
  | "es"
  /** French pages (/fr and /fr/*). */
  | "fr"
  /** Italian pages (/it and /it/*). */
  | "it"
  /** Korean pages (/ko and /ko/*). */
  | "ko";

export function getExperimentVariant(): string {
  if (typeof process === "undefined") return "control";
  return process.env.NEXT_PUBLIC_CTA_EXPERIMENT_VARIANT ?? "control";
}

/**
 * Derive a template id from the canonical path (no trailing slash) for analytics.
 */
export function inferPageTemplateFromPath(path: string): PageTemplateId {
  if (path === "/") return "home";
  if (path === "/de" || path.startsWith("/de/")) return "de_pilot";
  if (path === "/pt-br" || path.startsWith("/pt-br/")) return "pt_br";
  if (path === "/es" || path.startsWith("/es/")) return "es";
  if (path === "/fr" || path.startsWith("/fr/")) return "fr";
  if (path === "/it" || path.startsWith("/it/")) return "it";
  if (path === "/ko" || path.startsWith("/ko/")) return "ko";
  if (path.startsWith("/watch/") && path.includes("-with-friends")) {
    return "anime";
  }
  if (path.startsWith("/guides/best-anime-to-watch-")) {
    return "listicle";
  }
  if (path.startsWith("/guides/")) {
    return "guide";
  }
  if (path.startsWith("/compare/")) {
    return "compare";
  }
  if (path.startsWith("/glossary/")) {
    return "glossary";
  }
  if (/^\/tools\/random-([a-z]+-)?movie-generator$/.test(path)) {
    return "movie_tool";
  }
  if (path.startsWith("/tools/")) {
    return "anime";
  }
  if (
    path === "/watch-anime-together" ||
    path === "/watch-crunchyroll-together" ||
    path === "/watch-youtube-together" ||
    path === "/anime-watch-party-toolkit" ||
    path === "/anime-tracker" ||
    path === "/discord-watch-party" ||
    path === "/sub-vs-dub" ||
    path === "/watch-party-app" ||
    path === "/netflix-watch-party" ||
    path === "/disney-plus-watch-party" ||
    path === "/hbo-max-watch-party" ||
    path === "/hulu-watch-party" ||
    path === "/prime-video-watch-party"
  ) {
    return "pillar";
  }
  if (path === "/pricing") {
    return "default";
  }
  if (path === "/extension") {
    return "install";
  }
  return "default";
}

export function ctaCopyVariantForTemplate(
  template: PageTemplateId
): "default" | "guide" | "compare" | "anime" | "listicle" | "glossary" | "pillar" {
  if (template === "anime") return "anime";
  if (template === "listicle") return "listicle";
  if (template === "guide") return "guide";
  if (template === "compare") return "compare";
  if (template === "glossary") return "glossary";
  if (template === "pillar") return "pillar";
  return "default";
}

/**
 * Fire conversion-related GA4 events with consistent page context.
 * Always attaches first-touch `seo_landing_path` when available in the browser.
 */
export function trackConversion(
  name: ConversionFunnelEvent,
  params: {
    page_path: string;
    page_template: PageTemplateId;
    placement: string;
    cta_variant?: string;
  } & Record<string, unknown>
) {
  const attribution =
    typeof window !== "undefined"
      ? getSeoAttributionFields()
      : { seo_landing_path: params.page_path };

  const payload = {
    ...attribution,
    ...params,
    cta_experiment: getExperimentVariant(),
  };
  trackEvent(name, payload);
}

/**
 * A click that leaves for the Chrome Web Store listing. GA4 can report it by landing page
 * without custom dimensions; `placement` says which link was used.
 */
export function trackStoreClick(placement: string) {
  if (typeof window === "undefined") return;
  const path = redactAttributionPath(window.location.pathname || "/");
  trackConversion("extension_store_clicked", {
    page_path: path,
    page_template: inferPageTemplateFromPath(path),
    placement,
    cta_variant: "chrome_web_store",
  });
}
