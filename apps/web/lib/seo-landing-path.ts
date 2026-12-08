/**
 * First-touch SEO / acquisition landing path for conversion attribution.
 * Captured once per browser session; ignored for auth/product-only routes.
 */

const STORAGE_KEY = "anidachi_first_landing_path";
const REFERRER_KEY = "anidachi_first_referrer";
const UTM_KEY = "anidachi_first_utm";

const NON_MARKETING_PREFIXES = [
  "/account",
  "/login",
  "/join",
  "/friends",
  "/friend/",
  "/room/",
  "/api/",
  "/blou",
  "/kreatli-email-crm",
  "/success",
  "/extension/connect",
  "/uninstall",
] as const;

/** Routes whose last segment is a secret or private id (invite tokens, room ids). */
const TOKEN_PATH_PREFIXES = ["/friend/invite/", "/room/"] as const;

/** Drop invite tokens and room ids before a path leaves the browser in analytics or Stripe metadata. */
export function redactAttributionPath(pathname: string): string {
  const prefix = TOKEN_PATH_PREFIXES.find((p) => pathname.startsWith(p));
  return prefix ? prefix.slice(0, -1) : pathname;
}

export function isNonMarketingPath(pathname: string): boolean {
  if (!pathname || pathname === "/") return false;
  return NON_MARKETING_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix)
  );
}

function safeSessionGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // private mode / quota — attribution is best-effort
  }
}

function readUtmFromSearch(search: string): string {
  try {
    const params = new URLSearchParams(search);
    const parts: string[] = [];
    for (const key of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
    ]) {
      const v = params.get(key);
      if (v) parts.push(`${key}=${v}`);
    }
    return parts.join("&").slice(0, 400);
  } catch {
    return "";
  }
}

const FIRST_TOUCH_COOKIE = "anidachi_first_touch";

/**
 * Pages that never count as a first touch, not even as an entry page: internal
 * tools, API routes and the post-checkout page (only existing users reach it).
 */
const NO_TOUCH_PREFIXES = ["/api/", "/blou", "/kreatli-email-crm", "/success"] as const;

const LOGIN_ENTRY_TARGETS = ["/extension/connect", "/room/", "/friend/invite/"] as const;

/**
 * Signed-out visitors to the extension's connect page or an invite are sent to
 * `/login?next=<page>` before anything renders, so /login is the first page the
 * browser sees. Report the page they were headed to instead (redacted), so the
 * entry says "extension" or "invite" rather than "login".
 */
export function entryPathFor(pathname: string, search: string): string {
  if (pathname !== "/login") return pathname;
  let next = "";
  try {
    next = new URLSearchParams(search).get("next") ?? "";
  } catch {
    return pathname;
  }
  if (!LOGIN_ENTRY_TARGETS.some((target) => next.startsWith(target))) return pathname;
  return redactAttributionPath(next.split("?")[0] ?? pathname);
}

/** Cookie body: p = path, r = referrer host, u = UTM string, e = 1 for an entry page. */
export type FirstTouchCookie = { p: string; r: string; u: string; e?: 1 };

/**
 * Decides what the first-touch cookie should hold after a page view, or null to
 * leave it alone. A marketing page is kept for good. A non-marketing entry page
 * (the extension's connect page, an invite, /login) is kept only until the
 * visitor reaches a marketing page, so sign-ups that never see a marketing page
 * still get a landing path instead of a blank.
 */
export function nextFirstTouchCookie(
  existing: string | null,
  touch: { path: string; referrerHost: string; utm: string; entry?: boolean },
): FirstTouchCookie | null {
  if (NO_TOUCH_PREFIXES.some((prefix) => touch.path.startsWith(prefix))) return null;
  const entry = touch.entry ?? isNonMarketingPath(touch.path);
  let kept: FirstTouchCookie | null = null;
  if (existing) {
    try {
      const raw = JSON.parse(existing) as Partial<FirstTouchCookie>;
      if (typeof raw.p === "string")
        kept = {
          p: raw.p,
          r: typeof raw.r === "string" ? raw.r : "",
          u: typeof raw.u === "string" ? raw.u : "",
          ...(raw.e === 1 ? { e: 1 as const } : {}),
        };
    } catch {
      kept = null;
    }
  }
  if (kept && (!kept.e || entry)) return null;
  const next: FirstTouchCookie = {
    p: redactAttributionPath(touch.path),
    r: touch.referrerHost || kept?.r || "",
    u: touch.utm || kept?.u || "",
  };
  if (entry) next.e = 1;
  return next;
}

/**
 * Mirrors the first touch into a first-party cookie so the server can attach it
 * to sign-up and purchase events. Kept for 90 days; see nextFirstTouchCookie.
 */
function writeFirstTouchCookie(
  path: string,
  referrer: string,
  utm: string,
  entry: boolean,
): void {
  try {
    const prefix = `${FIRST_TOUCH_COOKIE}=`;
    const current = document.cookie.split("; ").find((c) => c.startsWith(prefix));
    let existing: string | null = null;
    if (current) {
      try {
        existing = decodeURIComponent(current.slice(prefix.length));
      } catch {
        existing = null;
      }
    }
    let referrerHost = "";
    try {
      referrerHost = referrer ? new URL(referrer).hostname : "";
    } catch {
      referrerHost = "";
    }
    // Our own pages are not a source: keep the referrer the entry page saw.
    if (referrerHost === window.location.hostname) referrerHost = "";
    const next = nextFirstTouchCookie(existing, { path, referrerHost, utm, entry });
    if (!next) return;
    const value = encodeURIComponent(JSON.stringify(next));
    if (value.length > 900) return;
    document.cookie = `${FIRST_TOUCH_COOKIE}=${value}; Path=/; Max-Age=7776000; SameSite=Lax`;
  } catch {
    // Cookies blocked: attribution stays best-effort.
  }
}

/** Call on every page view. Idempotent within the session. */
export function captureFirstLandingPath(): void {
  if (typeof window === "undefined") return;
  if (safeSessionGet(STORAGE_KEY)) return;

  const path = window.location.pathname || "/";
  if (isNonMarketingPath(path)) {
    // Not an SEO landing for GA4 or Stripe, but a sign-up that starts here
    // (extension connect, an invite) still needs an entry page on its account.
    writeFirstTouchCookie(
      entryPathFor(path, window.location.search),
      document.referrer || "",
      readUtmFromSearch(window.location.search),
      true,
    );
    return;
  }

  safeSessionSet(STORAGE_KEY, path);

  const ref = document.referrer || "";
  if (ref) safeSessionSet(REFERRER_KEY, ref.slice(0, 500));

  const utm = readUtmFromSearch(window.location.search);
  if (utm) safeSessionSet(UTM_KEY, utm);
  writeFirstTouchCookie(path, ref, utm, false);
}

export function getFirstLandingPath(): string | null {
  return safeSessionGet(STORAGE_KEY);
}

export function getFirstLandingReferrer(): string | null {
  return safeSessionGet(REFERRER_KEY);
}

export function getFirstLandingUtm(): string | null {
  return safeSessionGet(UTM_KEY);
}

/** Fields to attach to GA4 conversion events and Stripe checkout metadata. */
export function getSeoAttributionFields(): {
  seo_landing_path: string;
  seo_referrer?: string;
  seo_utm?: string;
} {
  const landing = redactAttributionPath(
    getFirstLandingPath() ??
      (typeof window !== "undefined" ? window.location.pathname || "/" : "/"),
  );
  const referrer = getFirstLandingReferrer();
  const utm = getFirstLandingUtm();
  return {
    seo_landing_path: landing,
    ...(referrer ? { seo_referrer: referrer } : {}),
    ...(utm ? { seo_utm: utm } : {}),
  };
}
