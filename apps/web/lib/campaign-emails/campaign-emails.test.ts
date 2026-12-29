import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { NextRequest } from "next/server";
import { GET as drainGet, POST as drainPost } from "../../app/api/internal/emails/drain/route";
import { GET as unsubscribeGet, POST as unsubscribePost } from "../../app/email/unsubscribe/route";
import { emailCookieName } from "../anidachi-auth/email-login";
import { createEmailLoginRoutes } from "../anidachi-auth/email-login-routes";
import { handleOAuthCallback } from "../anidachi-auth/handle-oauth-callback";
import { oauthCorrelationCookieName } from "../anidachi-auth/oauth-transaction";
import { EMAIL_TIPS_TEXT, readEmailTips } from "../email-tips";
import { translator } from "../locale/messages";
import { supportedLanguages } from "../locale/site";
import { UNSUBSCRIBE_TEXT } from "./translations";
import { campaignEmailConfig, type CampaignEmailConfig } from "./config";
import { drainCampaignEmails, type CampaignEmailDependencies, type EmailClaim } from "./drain";
import { EMAIL_KEYS, renderCampaignEmail, type EmailInput } from "./templates";

const TOKEN = "11111111-1111-4111-8111-111111111111";
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
afterEach(() => { globalThis.fetch = originalFetch; process.env = { ...originalEnv }; });

const settings = {
  CAMPAIGN_EMAILS_ENABLED: "true", CAMPAIGN_SMTP_HOST: "email-smtp.eu-central-1.amazonaws.com",
  CAMPAIGN_SMTP_USER: "user", CAMPAIGN_SMTP_PASS: "pass", CAMPAIGN_TIPS_ENABLED: "true",
};
const live = "https://www.anidachi.app";
const config = campaignEmailConfig(settings, live) as CampaignEmailConfig;
const input = (over: Partial<EmailInput> = {}): EmailInput => ({
  key: "install", displayName: "Mia", planCode: "plus", endsAt: "2027-01-16T10:00:00Z", origin: live,
  unsubscribeUrl: `${live}/email/unsubscribe?token=${TOKEN}`, ...over,
});

test("settings: off by default, strict about the server, and a test site needs an approved list", () => {
  assert.equal(campaignEmailConfig({}, live), null);
  assert.equal(campaignEmailConfig({ ...settings, CAMPAIGN_EMAILS_ENABLED: "TRUE" }, live), null);
  assert.deepEqual(config.smtp, { host: settings.CAMPAIGN_SMTP_HOST, connectHost: settings.CAMPAIGN_SMTP_HOST, port: 465, user: "user", pass: "pass" });
  assert.equal(config.onlyEmails, null);
  assert.equal(config.tips, true);
  for (const off of [undefined, "", "1", "TRUE"]) {
    assert.equal(campaignEmailConfig({ ...settings, CAMPAIGN_TIPS_ENABLED: off }, live)!.tips, false);
  }
  const routed = campaignEmailConfig({ ...settings, CAMPAIGN_SMTP_CONNECT: "127.0.0.1:18790" }, live)!;
  assert.deepEqual([routed.smtp.host, routed.smtp.connectHost, routed.smtp.port], [settings.CAMPAIGN_SMTP_HOST, "127.0.0.1", 18790]);
  for (const bad of [{ CAMPAIGN_SMTP_HOST: "smtp.evil.test" }, { CAMPAIGN_SMTP_PASS: "" }, { CAMPAIGN_SMTP_CONNECT: "10.0.0.1:465" },
    { CAMPAIGN_SMTP_CONNECT: "127.0.0.1:99999" }, { CAMPAIGN_EMAIL_TEST_RECIPIENTS: "not an address" }]) {
    assert.throws(() => campaignEmailConfig({ ...settings, ...bad }, live));
  }
  assert.deepEqual(campaignEmailConfig(settings, "https://staging.anidachi.app")!.onlyEmails, []);
  assert.deepEqual(campaignEmailConfig({ ...settings, CAMPAIGN_EMAIL_TEST_RECIPIENTS: " A@Example.test, " }, live)!.onlyEmails, ["a@example.test"]);
});

test("every email renders, and only opt-in emails offer an unsubscribe link", () => {
  const optIn: string[] = [];
  for (const key of EMAIL_KEYS) {
    const mail = renderCampaignEmail(input({ key }));
    assert.ok(mail.subject && mail.text.startsWith("Hi Mia,"), key);
    assert.doesNotMatch(mail.subject + mail.text + mail.html, /undefined|\bnull\b|\{|NaN/, key);
    assert.match(mail.text, new RegExp(`utm_campaign=${key}`));
    if (mail.html.includes("/email/unsubscribe")) optIn.push(key);
  }
  assert.deepEqual(optIn.sort(), ["checkout_unfinished", "first_room", "host_your_own", "hosted_alone", "install", "install_help",
    "plan_checkin", "quiet_subscriber", "second_party", "store_review"]);
  assert.throws(() => renderCampaignEmail(input({ unsubscribeUrl: null })));
  assert.throws(() => renderCampaignEmail(input({ key: "plan_cancelled", endsAt: null })));
  assert.throws(() => renderCampaignEmail(input({ key: "plan_welcome", planCode: null })));
  assert.match(renderCampaignEmail(input({ key: "plan_welcome", planCode: "pro" })).text, /up to 15 people/);
  assert.equal(renderCampaignEmail(input({ key: "plan_cancelled" })).subject, "Your plan ends on January 16, 2027");
  assert.ok(renderCampaignEmail(input({ key: "payment_failed", unsubscribeUrl: null })).text);
  assert.equal(renderCampaignEmail(input({ key: "plan_ended", planCode: "pro", unsubscribeUrl: null })).subject, "Your Pro plan has ended");
  assert.match(renderCampaignEmail(input({ key: "store_review" })).text, /webstore\.google\.com\/detail\/[a-z]{32}\/reviews\?utm_source=anidachi_email/);
  for (const key of ["plan_ended", "quiet_subscriber"] as const) assert.throws(() => renderCampaignEmail(input({ key, planCode: null })));
});

test("every email exists in every site language, with the same links and plan facts", () => {
  const seen = new Set<string>();
  for (const language of supportedLanguages) {
    for (const key of EMAIL_KEYS) {
      const english = renderCampaignEmail(input({ key }));
      const mail = renderCampaignEmail(input({ key, language }));
      assert.ok(!seen.has(`${key} ${mail.text}`), `${language} ${key} repeats another language`);
      seen.add(`${key} ${mail.text}`);
      assert.doesNotMatch(mail.subject + mail.text + mail.html, /undefined|\bnull\b|\{|NaN/, `${language} ${key}`);
      assert.ok(mail.html.includes(`<html lang="${language}">`));
      assert.equal(mail.html.includes("/email/unsubscribe"), english.html.includes("/email/unsubscribe"));
      // Same minutes, people and steps. Word order differs, and the end date is written differently.
      const numbers = (text: string) => text.split("https://")[0].match(/\d+/g)?.sort() ?? [];
      if (key !== "plan_cancelled") assert.deepEqual(numbers(mail.text), numbers(english.text), `${language} ${key}`);
      if (language === "en") continue;
      assert.notEqual(mail.subject, english.subject);
      assert.doesNotMatch(mail.text, /Unsubscribe|You're getting|This is about/);
    }
    assert.match(renderCampaignEmail(input({ key: "plan_welcome", planCode: "pro", language })).text, /15/);
    assert.doesNotMatch(renderCampaignEmail(input({ displayName: "evil.com", language })).text, /evil/);
    assert.throws(() => renderCampaignEmail(input({ key: "plan_welcome", planCode: null, language })));
    assert.throws(() => renderCampaignEmail(input({ key: "plan_cancelled", endsAt: null, language })));
  }
  assert.deepEqual(renderCampaignEmail(input({ language: "xx" })), renderCampaignEmail(input({})));
  assert.match(renderCampaignEmail(input({ key: "checkout_unfinished", language: "pt-BR" })).text, /\/pt-br\/planos\?utm_source/);
  assert.match(renderCampaignEmail(input({ key: "first_room", language: "es" })).text, /\/es\/[^ ]*utm_campaign=first_room#using/);
});

test("end dates read naturally in every language", () => {
  const subject = (language: string, day = "16") =>
    renderCampaignEmail(input({ key: "plan_cancelled", language, endsAt: `2027-01-${day}T00:00:00Z` })).subject;
  assert.deepEqual(supportedLanguages.map((language) => subject(language)), [
    "Your plan ends on January 16, 2027", "Dein Abo endet am 16. Januar 2027", "Tu suscripción termina el 16 de enero de 2027",
    "Il tuo abbonamento termina il 16 gennaio 2027", "요금제가 2027년 1월 16일에 종료돼요",
    "Ton abonnement prend fin le 16 janvier 2027", "Sua assinatura termina em 16 de janeiro de 2027",
  ]);
  assert.equal(subject("it", "08"), "Il tuo abbonamento termina l’8 gennaio 2027");
  assert.equal(subject("fr", "01"), "Ton abonnement prend fin le 1er janvier 2027");
});

test("the sign-in box and the unsubscribe page speak every site language", async () => {
  const ask = async (lang: string) => (await unsubscribeGet(new NextRequest(`${live}/email/unsubscribe?token=${TOKEN}&lang=${lang}`))).text();
  for (const lang of supportedLanguages) {
    if (lang !== "en") assert.notEqual(translator(lang)(EMAIL_TIPS_TEXT), EMAIL_TIPS_TEXT);
    const page = await ask(lang);
    assert.ok(page.includes(`<html lang="${lang}">`));
    assert.ok(page.includes(`>${UNSUBSCRIBE_TEXT[lang].button}</button>`));
    const bad = await (await unsubscribePost(new NextRequest(`${live}/email/unsubscribe?token=x&lang=${lang}`, { method: "POST" }))).text();
    assert.match(bad, /<a href="\/account\/profile">[^<{|]+<\/a>/);
  }
  assert.match(await ask("%3Cscript%3E"), /<html lang="en">[^]*>Unsubscribe</);
});

test("a display name cannot carry a link or markup into an email", () => {
  for (const name of [null, "", "AniDachi user", "win at evil.com", "a@b.co", "<b>x</b>", "http://x", "x".repeat(41)]) {
    assert.match(renderCampaignEmail(input({ displayName: name })).text, /^Hi,\n/);
  }
  assert.match(renderCampaignEmail(input({ displayName: "Mia & \"J\"" })).html, /Hi Mia &#38; &#34;J&#34;,/);
  assert.match(renderCampaignEmail(input({ displayName: "Dr. 민수" })).text, /^Hi Dr\. 민수,/);
});

const claim = (n: number, over: Partial<EmailClaim> = {}): EmailClaim => ({
  id: `id-${n}`, lease_token: `lease-${n}`, email: `p${n}@example.test`, display_name: "Mia", email_key: "install", language: "en",
  plan_code: null, ends_at: null, unsubscribe_token: TOKEN, ...over,
});
function harness(claims: EmailClaim[], send: (address: string) => void = () => {}, verify: () => void = () => {}) {
  const outcomes: string[] = [];
  const mails: Array<{ to: { address: string }; headers: Record<string, string> }> = [];
  let time = 0;
  const deps: CampaignEmailDependencies = {
    now: () => time,
    claim: async (limit, optIn, only) => { outcomes.push(`claim:${limit}:${optIn}:${only}`); return claims; },
    finish: async (c, outcome, code) => { outcomes.push(`${c.id}:${outcome}:${code}`); },
    createMailer: () => ({
      verify: async () => verify(),
      sendMail: async (mail) => { mails.push(mail); send(mail.to.address); },
      close: () => outcomes.push("closed"),
    }),
  };
  return { deps, outcomes, mails, tick: (ms: number) => { time += ms; } };
}
const smtpError = (code: string, responseCode?: number, command?: string) => Object.assign(new Error("private server text"), { code, responseCode, command });

test("sent emails carry one-click unsubscribe; billing emails do not", async () => {
  const h = harness([claim(1), claim(2, { email_key: "plan_welcome", plan_code: "plus" })]);
  const summary = await drainCampaignEmails(config, h.deps);
  assert.deepEqual(h.outcomes, ["claim:10:true:null", "id-1:sent:null", "id-2:sent:null", "closed"]);
  assert.deepEqual(h.mails[0].headers, {
    "List-Unsubscribe": `<${live}/email/unsubscribe?token=${TOKEN}&lang=en>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  });
  assert.deepEqual(h.mails[1].headers, {});
  assert.equal(summary.errors, 0);
});

test("each kind of failure is recorded so that no email can go out twice", async () => {
  const failures: Record<string, Error> = {
    "p1@example.test": smtpError("EENVELOPE", 550, "RCPT TO"), "p2@example.test": smtpError("EMESSAGE", 451),
    "p5@example.test": smtpError("EMESSAGE", 454),
  };
  const h = harness([claim(1), claim(2), claim(3), claim(4), claim(5), claim(6)], (to) => { if (failures[to]) throw failures[to]; });
  const summary = await drainCampaignEmails(config, h.deps);
  assert.deepEqual(h.outcomes.slice(1, -1), ["id-1:failed:SMTP550", "id-2:retry:SMTP451", "id-3:sent:null",
    "id-4:sent:null", "id-5:release:SMTP454", "id-6:release:SMTP454"]);
  assert.equal(summary.errors, 1);
});

test("trouble with our own account or connection stops the batch and costs one email at most", async () => {
  const cases: [Error, string, string][] = [
    [smtpError("EENVELOPE", 554, "MAIL FROM"), "retry", "SMTP554"],
    [smtpError("EMESSAGE", 554, "DATA"), "retry", "SMTP554"],
    [smtpError("ETIMEDOUT"), "unknown", "ETIMEDOUT"],
  ];
  for (const [error, outcome, code] of cases) {
    const h = harness([claim(1), claim(2), claim(3)], () => { throw error; });
    assert.equal((await drainCampaignEmails(config, h.deps)).errors, 1);
    assert.deepEqual(h.outcomes.slice(1, -1), [`id-1:${outcome}:${code}`, `id-2:release:${code}`, `id-3:release:${code}`]);
    assert.equal(h.mails.length, 1);
  }
});

test("an outage or a used-up time budget releases emails unsent", async () => {
  const down = harness([claim(1), claim(2)], undefined, () => { throw smtpError("ECONNECTION"); });
  assert.equal((await drainCampaignEmails(config, down.deps)).errors, 1);
  assert.deepEqual(down.outcomes.slice(1), ["id-1:release:ECONNECTION", "id-2:release:ECONNECTION", "closed"]);
  assert.equal(down.mails.length, 0);
  const slow = harness([claim(1), claim(2)], () => slow.tick(20_000));
  assert.equal((await drainCampaignEmails(config, slow.deps)).errors, 0);
  assert.deepEqual(slow.outcomes.slice(1), ["id-1:sent:null", "id-2:release:BUDGET", "closed"]);
});

test("no approved inbox means no claim, and an unknown email type is never sent", async () => {
  const none = harness([claim(1)]);
  await drainCampaignEmails({ ...config, onlyEmails: [] }, none.deps);
  assert.deepEqual(none.outcomes, []);
  const odd = harness([claim(1, { email_key: "nope" })]);
  await drainCampaignEmails({ ...config, tips: false }, odd.deps);
  assert.deepEqual(odd.outcomes, ["claim:10:false:null", "id-1:failed:RENDER", "closed"]);
});

test("the private job route needs the internal key and does nothing while switched off", async () => {
  process.env.ANIDACHI_INTERNAL_API_SECRET = "internal-test-secret";
  delete process.env.CAMPAIGN_EMAILS_ENABLED;
  globalThis.fetch = async () => { throw new Error("unexpected request"); };
  const post = (authorization?: string) => drainPost(new NextRequest(`${live}/api/internal/emails/drain`, {
    method: "POST", headers: authorization ? { authorization } : {} }));
  assert.equal((await drainGet()).status, 405);
  assert.equal((await post()).status, 401);
  assert.equal((await post("Bearer wrong")).status, 401);
  const off = await post("Bearer internal-test-secret");
  assert.deepEqual([off.status, await off.json()], [200, { ok: true }]);
  process.env.CAMPAIGN_EMAILS_ENABLED = "true";
  assert.equal((await post("Bearer internal-test-secret")).status, 503);
});

test("opening the unsubscribe page changes nothing; the button and one-click do", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://database.example";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role";
  delete process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT;
  const calls: unknown[] = [];
  let known = true;
  globalThis.fetch = async (_url, init) => { calls.push(JSON.parse(String(init?.body))); return Response.json(known); };
  const request = (method: string, token = TOKEN) => new NextRequest(`${live}/email/unsubscribe?token=${token}`, { method });
  const page = await unsubscribeGet(request("GET"));
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<form method="post">/);
  assert.equal(page.headers.get("referrer-policy"), "no-referrer");
  assert.equal((await unsubscribeGet(request("GET", "\"><script>"))).status, 400);
  assert.equal((await unsubscribePost(request("POST", "nope"))).status, 400);
  assert.deepEqual(calls, []);
  assert.match(await (await unsubscribePost(request("POST"))).text(), /You're unsubscribed/);
  assert.deepEqual(calls, [{ p_token: TOKEN }]);
  known = false;
  assert.equal((await unsubscribePost(request("POST"))).status, 400);
  globalThis.fetch = async () => Response.json({ message: "private" }, { status: 500 });
  const failed = await unsubscribePost(request("POST"));
  assert.equal(failed.status, 503);
  assert.doesNotMatch(await failed.text(), /private/);
});

test("tips stay on unless the box was ticked, and nothing is saved if it was never shown", () => {
  assert.equal(readEmailTips("a=1; anidachi_email_tips=tips-2.on"), true);
  assert.equal(readEmailTips("anidachi_email_tips=tips-2.off"), false);
  assert.equal(readEmailTips("anidachi_email_tips=tips-2.on; anidachi_email_tips=tips-2.off"), false);
  for (const cookie of [null, "", "anidachi_email_tips=", "anidachi_email_tips=on", "anidachi_email_tips=tips-1.on", "x_anidachi_email_tips=tips-2.on"]) {
    assert.equal(readEmailTips(cookie), null);
  }
});

const CHOICES = [["tips-2.on", true], ["tips-2.off", false], [null, null]] as const;

test("email sign-in saves the choice after the code is accepted", async () => {
  process.env.ANIDACHI_EMAIL_OTP_SECRET = "local-test-secret-".repeat(3);
  const cookie = `${emailCookieName(TOKEN)}=${"b".repeat(43)}`;
  for (const [value, wanted] of CHOICES) {
    const saved: unknown[] = [];
    const languages: unknown[] = [];
    const response = await createEmailLoginRoutes({
      enabled: () => true,
      consume: async () => ({ outcome: "verified", user_id: "user-a", return_to: "/account", is_new: false }),
      getUser: async () => ({ id: "user-a", email: "a@example.test", display_name: "Alex", avatar_url: null, plan: "free" }),
      issueTokens: async () => ({ accessToken: "access", refreshToken: "refresh" }),
      saveEmailPreference: async (...args) => { saved.push(args); },
      saveEmailLanguage: async (...args) => { languages.push(args); },
    }).verify(new NextRequest(`${live}/api/auth/email/verify`, {
      method: "POST",
      headers: { origin: live, "content-type": "application/json", cookie: value ? `${cookie}; anidachi_email_tips=${value}` : cookie, "accept-language": "de-AT,en;q=0.5" },
      body: JSON.stringify({ challengeId: TOKEN, code: "123456" }),
    }));
    assert.equal(response.status, 200);
    assert.deepEqual(saved, value ? [["user-a", wanted, "sign_in"]] : []);
    assert.deepEqual(languages, [["user-a", "de"]]);
  }
});

test("Google sign-in saves the choice once and clears it, even if saving fails", async () => {
  for (const [value, wanted] of CHOICES) {
    const saved: unknown[] = [];
    const languages: unknown[] = [];
    const state = "A".repeat(43);
    const response = await handleOAuthCallback({
      provider: "google",
      request: new NextRequest(`https://staging.anidachi.app/api/auth/callback/google?code=code&state=${state}`, {
        headers: { cookie: `${oauthCorrelationCookieName(state)}=${"B".repeat(43)}; ani_visit_language=pt-BR${value ? `; anidachi_email_tips=${value}` : ""}` },
      }),
      exchangeFn: async () => ({ providerId: "google-user", email: "a@example.test", displayName: "Alex", avatarUrl: null }),
      dependencies: {
        consumeTransaction: async () => ({ returnTo: "/account", codeVerifier: "V".repeat(43) }),
        upsertUser: async () => ({ id: "old-user", created_at: "2026-01-01T00:00:00.000Z" }) as never,
        saveEmailPreference: async (...args) => { saved.push(args); throw new Error("unavailable"); },
        saveEmailLanguage: async (...args) => { languages.push(args); throw new Error("unavailable"); },
        issueTokenPair: async () => ({ accessToken: "access", refreshToken: "refresh" }),
        setAuthCookies: () => {},
      },
    });
    assert.equal(response.headers.get("location"), "https://staging.anidachi.app/account");
    assert.deepEqual(saved, value ? [["old-user", wanted, "sign_in"]] : []);
    assert.deepEqual(languages, [["old-user", "pt-BR"]]);
    assert.equal(response.cookies.get("anidachi_email_tips")?.value, value ? "" : undefined);
  }
});
