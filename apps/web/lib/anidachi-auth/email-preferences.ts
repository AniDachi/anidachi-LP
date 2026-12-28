import { EMAIL_TIPS_WORDING } from "../email-tips";
import type { SiteLanguage } from "../locale/site";
import { db } from "./db";

/** Null when the choice cannot be read, so the page can hide the switch. */
export async function getEmailPreference(userId: string): Promise<boolean | null> {
  try {
    const { data, error } = await db().from("email_preferences").select("opted_in").eq("user_id", userId)
      .abortSignal(AbortSignal.timeout(2000)).maybeSingle();
    return error ? null : data?.opted_in === true;
  } catch {
    return null;
  }
}

/** Leaving the sign-in box empty never overrides a choice the person already made. */
export async function setEmailPreference(userId: string, optedIn: boolean, source: "sign_in" | "account"): Promise<void> {
  const { data, error } = await db().rpc("set_email_preference_v1", {
    p_user_id: userId, p_opted_in: optedIn, p_source: source, p_wording: EMAIL_TIPS_WORDING,
  }).abortSignal(AbortSignal.timeout(3000));
  if (error || typeof data !== "boolean" || (source === "account" && data !== optedIn)) throw new Error("Email preference unavailable");
}

/** Only picks the language of emails. It never changes the site or the extension. */
export async function setEmailLanguage(userId: string, language: SiteLanguage): Promise<void> {
  const { error } = await db().rpc("set_email_language_v1", { p_user_id: userId, p_language: language })
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw new Error("Email language unavailable");
}

/** False for a link we never issued. Clicking a used link again still succeeds. */
export async function unsubscribeEmail(token: string): Promise<boolean> {
  const { data, error } = await db().rpc("unsubscribe_email_v1", { p_token: token })
    .abortSignal(AbortSignal.timeout(5000));
  if (error || typeof data !== "boolean") throw new Error("Unsubscribe unavailable");
  return data;
}
