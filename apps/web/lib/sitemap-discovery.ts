import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { INTERNAL_TOOL_APP_SEGMENTS } from "@/lib/internal-tool-routes";
import { englishPath, isUnreleasedPath, localizedPaths } from "@/lib/hreflang";
import { getStaticPageContentDate } from "@/lib/sitemap-lastmod";

const APP_DIR = path.join(process.cwd(), "app");

/** Top-level `app/` segments to omit entirely (internal / non-marketing). */
const EXCLUDED_TOP_LEVEL = new Set<string>(INTERNAL_TOOL_APP_SEGMENTS);

/** URL paths that must not appear in the sitemap (e.g. `noindex` pages). */
const EXCLUDED_URL_PATHS = new Set([
  "/success",
  "/checkout",
  "/login",
  "/uninstall",
  "/room-code",
  "/join",
  "/join/complete",
  "/friends",
  "/extension/connect",
]);

/** Private trees: everything under these is noindex, gated, or dev-only (404 in production). */
const EXCLUDED_URL_PREFIXES = ["/account", "/dev", "/login"];

export function isExcludedFromSitemap(urlPath: string): boolean {
  return (
    EXCLUDED_URL_PATHS.has(urlPath) ||
    isUnreleasedPath(urlPath) ||
    EXCLUDED_URL_PREFIXES.some((prefix) => urlPath === prefix || urlPath.startsWith(`${prefix}/`))
  );
}

function isDynamicSegment(segment: string): boolean {
  return segment.startsWith("[") && segment.endsWith("]");
}

function stripRouteGroups(segments: string[]): string[] {
  return segments.filter((s) => !(s.startsWith("(") && s.endsWith(")")));
}

function relPathToUrlPath(relFromApp: string): string | null {
  const norm = relFromApp.replace(/\\/g, "/");
  const dir = path.posix.dirname(norm);
  if (dir === ".") return "/";
  const segments = dir.split("/").filter(Boolean);
  const urlSegments = stripRouteGroups(segments);
  if (urlSegments.some(isDynamicSegment)) return null;
  return `/${urlSegments.join("/")}`;
}

function isExcludedTreeRel(relFromApp: string): boolean {
  const first = relFromApp.split(/[/\\]/)[0];
  return first !== undefined && EXCLUDED_TOP_LEVEL.has(first);
}

function walkPageFiles(dir: string, relFromApp = ""): string[] {
  const out: string[] = [];
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const ent of entries) {
    const childRel = relFromApp ? `${relFromApp}/${ent.name}` : ent.name;
    if (isExcludedTreeRel(childRel)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkPageFiles(full, childRel));
    } else if (
      ent.name === "page.tsx" ||
      ent.name === "page.ts" ||
      ent.name === "page.mdx"
    ) {
      out.push(childRel.split(path.sep).join("/"));
    }
  }
  return out;
}

function inferSitemapMeta(urlPath: string): {
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
} {
  // `priority` / `changeFrequency` are optional hints; Google largely ignores them for ranking.
  if (urlPath === "/") {
    return { changeFrequency: "weekly", priority: 1 };
  }
  // German localization pilot (docs/superpowers/plans/2026-11-12-german-localization-pilot.md).
  if (urlPath === "/de") {
    return { changeFrequency: "weekly", priority: 0.9 };
  }
  if (urlPath === "/de/tools/crunchyroll-kalender") {
    return { changeFrequency: "weekly", priority: 0.85 };
  }
  if (urlPath.startsWith("/de/")) {
    return { changeFrequency: "monthly", priority: 0.85 };
  }
  if (
    urlPath === "/watch-anime-together" ||
    urlPath === "/watch-crunchyroll-together" ||
    urlPath === "/watch-youtube-together" ||
    urlPath === "/anime-watch-party-toolkit" ||
    urlPath === "/anime-tracker" ||
    urlPath === "/discord-watch-party" ||
    urlPath === "/sub-vs-dub" ||
    urlPath === "/watch-party-app" ||
    urlPath === "/netflix-watch-party" ||
    urlPath === "/disney-plus-watch-party" ||
    urlPath === "/hbo-max-watch-party" ||
    urlPath === "/hulu-watch-party" ||
    urlPath === "/prime-video-watch-party" ||
    urlPath === "/pricing"
  ) {
    return { changeFrequency: "weekly", priority: 0.9 };
  }
  if (
    urlPath === "/watch-mystery-anime-with-friends" ||
    urlPath === "/watch-mecha-anime-with-friends" ||
    urlPath === "/watch-shoujo-anime-with-friends" ||
    urlPath === "/watch-supernatural-anime-with-friends" ||
    urlPath === "/watch-crunchyroll-together-long-distance" ||
    urlPath === "/best-apps-watch-anime-together-long-distance" ||
    urlPath === "/watch-anime-long-distance-boyfriend-girlfriend" ||
    urlPath === "/timezone-friendly-anime-watch-parties"
  ) {
    return { changeFrequency: "monthly", priority: 0.85 };
  }
  if (
    urlPath === "/long-distance-anime-date-night-ideas" ||
    urlPath === "/watch-kdrama-together-long-distance" ||
    urlPath === "/watch-youtube-together-long-distance" ||
    urlPath === "/watch-movies-together-long-distance" ||
    urlPath === "/best-anime-for-long-distance-relationships" ||
    urlPath === "/watch-netflix-together-long-distance"
  ) {
    return { changeFrequency: "monthly", priority: 0.75 };
  }
  if (urlPath.startsWith("/compare/")) {
    if (
      urlPath.includes("teleparty") ||
      urlPath.includes("crunchyroll-party") ||
      urlPath.includes("discord-screen-share") ||
      urlPath.includes("metastream") ||
      urlPath.includes("hyperbeam") ||
      urlPath.includes("twoseven") ||
      urlPath.includes("watch2gether") ||
      urlPath.includes("kast")
    ) {
      return { changeFrequency: "monthly", priority: 0.84 };
    }
    return { changeFrequency: "monthly", priority: 0.7 };
  }
  if (urlPath.startsWith("/guides/")) {
    if (
      urlPath.includes("teleparty") ||
      urlPath.includes("watch2gether-alternatives") ||
      urlPath.includes("kast-alternatives") ||
      urlPath.includes("crunchyroll-party-with-discord") ||
      urlPath.includes("is-crunchyroll-party-worth-it") ||
      urlPath.includes("without-account-sharing") ||
      urlPath.includes("premium-for-watch-party") ||
      urlPath.includes("not-working")
    ) {
      return { changeFrequency: "monthly", priority: 0.83 };
    }
    if (
      urlPath.includes("best-anime-to-watch") ||
      urlPath.includes("best-isekai-anime-to-watch") ||
      urlPath.includes("first-anime-watch-party-checklist")
    ) {
      return { changeFrequency: "monthly", priority: 0.71 };
    }
    return { changeFrequency: "monthly", priority: 0.8 };
  }
  if (urlPath.startsWith("/glossary/")) {
    if (urlPath === "/glossary/crunchyroll-mega-fan") {
      return { changeFrequency: "monthly", priority: 0.52 };
    }
    return { changeFrequency: "monthly", priority: 0.5 };
  }
  if (urlPath.startsWith("/resources/")) {
    return { changeFrequency: "monthly", priority: 0.72 };
  }
  if (urlPath === "/privacy" || urlPath === "/terms") {
    return { changeFrequency: "yearly", priority: 0.3 };
  }
  return { changeFrequency: "monthly", priority: 0.5 };
}

/**
 * Discover static marketing routes by scanning `app` for `page.tsx`, `page.ts`, or `page.mdx`.
 * Skips folders with dynamic route segments; programmatic watch URLs come from data.
 */
export function discoverStaticSitemapUrlPaths(): string[] {
  const rels = walkPageFiles(APP_DIR);
  const urls = new Set<string>();
  for (const rel of rels) {
    const urlPath = relPathToUrlPath(rel);
    if (urlPath == null) continue;
    if (isExcludedFromSitemap(urlPath)) continue;
    urls.add(urlPath);
  }
  return [...urls].sort((a, b) => a.localeCompare(b));
}

export function staticPathsToSitemapEntries(
  siteUrl: string,
  urlPaths: string[],
  getContentDate: (urlPath: string) => string | null = getStaticPageContentDate
): MetadataRoute.Sitemap {
  // lastModified comes only from the content date the page declares (see lib/sitemap-lastmod.ts).
  // Never file mtimes or build time: those reset on every Vercel clone, claim every page changed at
  // each deploy and teach Google to ignore lastmod. Pages without a declared date get none.
  return urlPaths.map((urlPath) => {
    const meta = inferSitemapMeta(urlPath);
    const lastModified = getContentDate(urlPath);
    const paths = localizedPaths(englishPath(urlPath));
    return {
      url: `${siteUrl}${urlPath}`,
      ...(lastModified ? { lastModified } : {}),
      // Only publish reciprocal links for real translations.
      ...(Object.keys(paths).length > 1
        ? {
            alternates: {
              languages: {
                ...Object.fromEntries(Object.entries(paths).map(([lang, path]) => [lang, siteUrl + path])),
                "x-default": siteUrl + paths.en,
              },
            },
          }
        : {}),
      changeFrequency: meta.changeFrequency,
      priority: meta.priority,
    };
  });
}
