import { createTransport } from "nodemailer";
import { db } from "../anidachi-auth/db";
import type { CampaignEmailConfig } from "./config";
import { EMAIL_KEYS, renderCampaignEmail, type EmailKey } from "./templates";

const BATCH = 10;
// The Worker waits 40 seconds for a reply. One slow email must still fit after this.
const START_BUDGET_MS = 18_000;
const DB_TIMEOUT_MS = 8_000;

export type EmailClaim = {
  id: string;
  lease_token: string;
  email: string;
  display_name: string | null;
  email_key: string;
  plan_code: string | null;
  ends_at: string | null;
  unsubscribe_token: string | null;
  /** Language they should get. */
  language: string;
};
type Outcome = "sent" | "retry" | "failed" | "unknown" | "release";
type Mail = { from: string; replyTo: string; to: { name: string; address: string }; subject: string; text: string; html: string; headers: Record<string, string> };
export type Mailer = { verify(): Promise<unknown>; sendMail(mail: Mail): Promise<unknown>; close(): void };
export type CampaignEmailDependencies = {
  claim(limit: number, includeOptIn: boolean, onlyEmails: string[] | null): Promise<EmailClaim[]>;
  finish(claim: EmailClaim, outcome: Outcome, errorCode: string | null): Promise<void>;
  createMailer(config: CampaignEmailConfig): Mailer;
  now(): number;
};
export type CampaignEmailSummary = Record<Outcome | "claimed" | "errors", number>;

/** Sends what is due now. Never logs or returns an address, a name or a server reply. */
export async function drainCampaignEmails(
  config: CampaignEmailConfig,
  deps: CampaignEmailDependencies = campaignEmailDependencies,
): Promise<CampaignEmailSummary> {
  const summary: CampaignEmailSummary = { claimed: 0, sent: 0, retry: 0, failed: 0, unknown: 0, release: 0, errors: 0 };
  // Nobody is approved on this test site, so there is nothing to look for.
  if (config.onlyEmails?.length === 0) return summary;
  const startedAt = deps.now();
  const claims = await deps.claim(BATCH, config.tips, config.onlyEmails);
  summary.claimed = claims.length;
  if (!claims.length) return summary;

  const finish = async (claim: EmailClaim, outcome: Outcome, code: string | null) => {
    summary[outcome]++;
    // If this is lost, the lease runs out and the email is marked unknown, not resent.
    try { await deps.finish(claim, outcome, code); } catch { summary.errors++; }
  };
  let stop: string | null = null;
  let mailer: Mailer | undefined;
  try {
    mailer = deps.createMailer(config);
    await mailer.verify();
  } catch (error) {
    stop = errorCode(error);
    summary.errors++;
  }
  try {
    for (const claim of claims) {
      if (!stop && deps.now() - startedAt > START_BUDGET_MS) stop = "BUDGET";
      if (stop || !mailer) { await finish(claim, "release", stop); continue; }
      let mail: Mail;
      try { mail = buildMail(claim, config); } catch { await finish(claim, "failed", "RENDER"); summary.errors++; continue; }
      try {
        await mailer.sendMail(mail);
        await finish(claim, "sent", null);
      } catch (error) {
        const { outcome, ours } = outcomeFor(error);
        if (ours) { stop = errorCode(error); summary.errors++; }
        await finish(claim, outcome, errorCode(error));
      }
    }
  } finally {
    mailer?.close();
  }
  return summary;
}

function buildMail(claim: EmailClaim, config: CampaignEmailConfig): Mail {
  if (!(EMAIL_KEYS as readonly string[]).includes(claim.email_key)) throw new Error("Unknown campaign email");
  const unsubscribeUrl = claim.unsubscribe_token ? `${config.origin}/email/unsubscribe?token=${claim.unsubscribe_token}&lang=${encodeURIComponent(claim.language)}` : null;
  const rendered = renderCampaignEmail({
    key: claim.email_key as EmailKey,
    displayName: claim.display_name,
    planCode: claim.plan_code === "plus" || claim.plan_code === "pro" ? claim.plan_code : null,
    endsAt: claim.ends_at,
    origin: config.origin,
    language: claim.language,
    unsubscribeUrl,
  });
  return {
    from: config.from,
    replyTo: config.replyTo,
    // An address object is used as is. A string would be parsed as a list.
    to: { name: "", address: claim.email },
    ...rendered,
    // Only emails that show an unsubscribe link offer the one-click button.
    headers: unsubscribeUrl && rendered.text.includes(unsubscribeUrl)
      ? { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
      : {},
  };
}

function errorCode(error: unknown): string {
  const { code, responseCode } = (error ?? {}) as { code?: unknown; responseCode?: unknown };
  if (Number.isInteger(responseCode)) return `SMTP${responseCode}`;
  return typeof code === "string" && /^[A-Z0-9_]{1,40}$/.test(code) ? code : "UNKNOWN";
}

/** ours: the trouble is with our account or connection, so the rest of the batch waits. */
function outcomeFor(error: unknown): { outcome: Outcome; ours: boolean } {
  const { code, responseCode, command } = (error ?? {}) as { code?: string; responseCode?: number; command?: string };
  // Our own login, or Amazon's sending limit: this email is fine, so keep it.
  if (["EAUTH", "ENOAUTH", "EDNS", "ETLS"].includes(code ?? "") || responseCode === 454) return { outcome: "release", ours: true };
  if (responseCode && responseCode >= 500) {
    // Only a refused recipient is final. Amazon also answers 5xx when our account or sender is not allowed.
    return command === "RCPT TO" ? { outcome: "failed", ours: false } : { outcome: "retry", ours: true };
  }
  if (responseCode && responseCode >= 400) return { outcome: "retry", ours: false };
  if (code === "EENVELOPE") return { outcome: "failed", ours: false };
  // The connection broke with no answer, so the email may already be on its way.
  return { outcome: "unknown", ours: true };
}

export const campaignEmailDependencies: CampaignEmailDependencies = {
  now: () => performance.now(),
  async claim(limit, includeOptIn, onlyEmails) {
    const { data, error } = await db()
      .rpc("claim_campaign_emails_v1", { p_limit: limit, p_include_opt_in: includeOptIn, p_only_emails: onlyEmails })
      .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS));
    if (error || !Array.isArray(data)) throw new Error("campaign_email_claim_unavailable");
    return data as EmailClaim[];
  },
  async finish(claim, outcome, code) {
    const { data, error } = await db()
      .rpc("finish_campaign_email_v1", { p_id: claim.id, p_lease_token: claim.lease_token, p_outcome: outcome, p_error_code: code })
      .abortSignal(AbortSignal.timeout(DB_TIMEOUT_MS));
    if (error || typeof data !== "string" || data === "stale") throw new Error("campaign_email_finish_unavailable");
  },
  createMailer({ smtp }) {
    return createTransport({
      pool: true, maxConnections: 1, rateLimit: 1, rateDelta: 1000,
      host: smtp.connectHost, port: smtp.port, secure: true,
      tls: { servername: smtp.host, minVersion: "TLSv1.2" },
      auth: { user: smtp.user, pass: smtp.pass },
      connectionTimeout: 5_000, greetingTimeout: 5_000, socketTimeout: 8_000,
      disableFileAccess: true, disableUrlAccess: true,
    });
  },
};
