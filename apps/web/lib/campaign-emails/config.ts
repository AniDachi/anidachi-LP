import { getResolvedSiteOrigin } from "../site-url";

const PRODUCTION_ORIGIN = "https://www.anidachi.app";
const EMAIL = /^[^\s@,<>"]+@[^\s@,<>"]+\.[^\s@,<>"]+$/;

export type CampaignEmailConfig = {
  origin: string;
  from: string;
  replyTo: string;
  /** Tips and reminders have their own switch, so billing emails can run without them. */
  tips: boolean;
  /** Lowercase inboxes this site may write to; null means everyone. */
  onlyEmails: string[] | null;
  smtp: { host: string; connectHost: string; port: number; user: string; pass: string };
};

/** Null while campaign emails are switched off here. Throws on a half-finished setup. */
export function campaignEmailConfig(
  env: Record<string, string | undefined> = process.env,
  origin = getResolvedSiteOrigin(),
): CampaignEmailConfig | null {
  if (env.CAMPAIGN_EMAILS_ENABLED !== "true") return null;
  const host = env.CAMPAIGN_SMTP_HOST ?? "";
  const user = env.CAMPAIGN_SMTP_USER ?? "";
  const pass = env.CAMPAIGN_SMTP_PASS ?? "";
  // Our server reaches Amazon through a local pass-through. The certificate is
  // still checked against the Amazon name, never against the local address.
  const connect = /^(127\.0\.0\.1):([1-9]\d{1,4})$/.exec(env.CAMPAIGN_SMTP_CONNECT ?? "");
  if (!/^email-smtp\.[a-z0-9-]+\.amazonaws\.com$/.test(host) || !user || !pass ||
      (env.CAMPAIGN_SMTP_CONNECT && (!connect || Number(connect[2]) > 65535))) {
    throw new Error("Campaign email settings are incomplete");
  }
  const listed = (env.CAMPAIGN_EMAIL_TEST_RECIPIENTS ?? "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (listed.some((x) => !EMAIL.test(x))) throw new Error("Campaign email test list is invalid");
  return {
    origin,
    from: "AniDachi <hello@mail.anidachi.app>",
    replyTo: "anidachi.app@gmail.com",
    tips: env.CAMPAIGN_TIPS_ENABLED === "true",
    onlyEmails: listed.length || origin !== PRODUCTION_ORIGIN ? listed : null,
    smtp: { host, connectHost: connect?.[1] ?? host, port: connect ? Number(connect[2]) : 465, user, pass },
  };
}
