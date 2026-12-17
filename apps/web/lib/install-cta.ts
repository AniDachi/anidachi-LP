/** Public install hub and the canonical Chrome Web Store destination. */
export const INSTALL_HUB_PATH = "/extension";

export const INSTALL_CTA_LABEL = "Start a Watchroom";

export const INSTALL_ZIP_CTA_LABEL = "Download AniDachi (.zip)";

export const EXTENSION_DOWNLOAD_PATH = "/api/extension/download";

export const CHROME_WEB_STORE_URL =
  "https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn?utm_source=item-share-cb";

/**
 * Store link for the German pilot pages. The UTM tags let the Chrome Web Store dashboard
 * report installs that started on a German page.
 */
export const CHROME_WEB_STORE_URL_DE =
  "https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn?utm_source=anidachi&utm_medium=web&utm_campaign=de_pilot";

/**
 * Store link for the Brazilian pages (/pt-br), tagged like the German one so the Chrome Web
 * Store dashboard reports installs that started on a Brazilian page.
 */
export const CHROME_WEB_STORE_URL_PT =
  "https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn?utm_source=anidachi&utm_medium=web&utm_campaign=pt_br";

/** Store links for the Spanish (/es), French (/fr), Italian (/it) and Korean (/ko) pages, tagged the same way. */
export const CHROME_WEB_STORE_URL_ES =
  "https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn?utm_source=anidachi&utm_medium=web&utm_campaign=es";
export const CHROME_WEB_STORE_URL_FR =
  "https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn?utm_source=anidachi&utm_medium=web&utm_campaign=fr";
export const CHROME_WEB_STORE_URL_IT =
  "https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn?utm_source=anidachi&utm_medium=web&utm_campaign=it";
export const CHROME_WEB_STORE_URL_KO =
  "https://chromewebstore.google.com/detail/gpkolofebdhfpapbbgdkdkmlmjfidgmn?utm_source=anidachi&utm_medium=web&utm_campaign=ko";

const STORE_URL_BY_LOCALE: Record<string, string> = {
  de: CHROME_WEB_STORE_URL_DE,
  "pt-BR": CHROME_WEB_STORE_URL_PT,
  es: CHROME_WEB_STORE_URL_ES,
  fr: CHROME_WEB_STORE_URL_FR,
  it: CHROME_WEB_STORE_URL_IT,
  ko: CHROME_WEB_STORE_URL_KO,
};

/** The store link for a page's language. */
export function chromeWebStoreUrlFor(locale: string | undefined): string {
  return (locale && STORE_URL_BY_LOCALE[locale]) || CHROME_WEB_STORE_URL;
}

/** True for any of our Chrome Web Store listing links, so store clicks are tracked whichever variant a page uses. */
export function isChromeWebStoreUrl(href: unknown): boolean {
  return typeof href === "string" && (href === CHROME_WEB_STORE_URL || Object.values(STORE_URL_BY_LOCALE).includes(href));
}

/** German install page, the /de counterpart of INSTALL_HUB_PATH. */
export const DE_INSTALL_HUB_PATH = "/de/erweiterung";

/** German hero and band button text. */
export const DE_INSTALL_CTA_LABEL = "Watchparty starten";

export const DE_INSTALL_HOWTO_STEP_NAME = "AniDachi installieren";

export const DE_INSTALL_HOWTO_STEP_TEXT =
  "Öffne den offiziellen AniDachi-Eintrag im Chrome Web Store und klicke auf „Hinzufügen“.";

export const CHROME_EXTENSIONS_PAGE = "chrome://extensions";

export type ExtensionInstallMode = "sideload" | "cws";

export const EXTENSION_INSTALL_MODE: ExtensionInstallMode = "cws";

export const INSTALL_HOWTO_STEP_TEXT =
  "Open the official AniDachi Chrome Web Store listing and choose Add to Chrome.";

/** HowTo / FAQ variant that still names the install hub as the on-site CTA. */
export const INSTALL_HOWTO_STEP_TEXT_VIA_HUB =
  "Open /extension, then choose Add to Chrome from the official AniDachi Chrome Web Store listing.";

/** Store-status copy shared by the install hub and its metadata. */
export const CWS_STATUS_LINE =
  "Available now in the Chrome Web Store.";

export const CWS_STATUS_DISCLAIMER =
  "Install AniDachi from the official Chrome Web Store listing.";

/** Paste into Chrome Web Store listing fields (title ≤45 chars). */
export const CWS_LISTING_TITLE = "AniDachi: YouTube & Crunchyroll Watch Party";

/** Paste into Chrome Web Store short description (≤132 chars). */
export const CWS_LISTING_SHORT_DESCRIPTION =
  "Watch YouTube together and host a Crunchyroll watch party. Live sync on each person's own tab — Add to Chrome.";

export const INSTALL_HOWTO_STEP_NAME = "Install the AniDachi Chrome extension";

export function installHubHref(nextPath?: string | null): string {
  const safe = isSafeInstallNextPath(nextPath);
  if (!safe) return INSTALL_HUB_PATH;
  return `${INSTALL_HUB_PATH}?next=${encodeURIComponent(safe)}`;
}

/** Only in-app relative paths (watchroom return). Reject protocol-relative and external URLs. */
export function isSafeInstallNextPath(
  value: string | null | undefined,
): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (trimmed.includes("://")) return null;
  if (trimmed.includes("\\")) return null;
  if (trimmed.length > 200) return null;
  if (!trimmed.startsWith("/room/")) return null;
  return trimmed;
}
