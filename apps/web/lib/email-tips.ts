/** Shown next to the box, translated in lib/locale. Change the version whenever the text changes in any language: it is saved as proof of what people saw. */
export const EMAIL_TIPS_TEXT = "We'll email you AniDachi tips and reminders. Tick this box if you don't want them.";
export const EMAIL_TIPS_WORDING = "tips-2";
/** Carries the choice through the Google or Discord trip. */
export const EMAIL_TIPS_COOKIE = "anidachi_email_tips";

export const emailTipsValue = (wanted: boolean) => `${EMAIL_TIPS_WORDING}.${wanted ? "on" : "off"}`;

/** False when the box was ticked. Null when it was never shown, so nothing may be saved. */
export function readEmailTips(cookieHeader: string | null): boolean | null {
  const parts = (cookieHeader ?? "").split(";").map((part) => part.trim());
  if (parts.includes(`${EMAIL_TIPS_COOKIE}=${emailTipsValue(false)}`)) return false;
  return parts.includes(`${EMAIL_TIPS_COOKIE}=${emailTipsValue(true)}`) ? true : null;
}
