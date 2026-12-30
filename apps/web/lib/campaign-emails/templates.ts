import { PLAN_ENTITLEMENTS } from "../anidachi-auth/plan-entitlements";
import { CHROME_WEB_STORE_URL } from "../install-cta";
import { localizedHref } from "../hreflang";
import { language } from "../locale/site";
import { needsProfileName } from "../profile-name";
import { EMAIL_TRANSLATIONS } from "./translations";

export const EMAIL_KEYS = [
  "payment_failed", "payment_reminder", "install", "install_help", "first_room", "hosted_alone",
  "plan_welcome", "plan_checkin", "plan_cancelled", "second_party", "checkout_unfinished",
  "host_your_own", "plan_ended", "quiet_subscriber", "store_review",
] as const;
export type EmailKey = (typeof EMAIL_KEYS)[number];

export type EmailInput = {
  key: EmailKey;
  displayName: string | null;
  planCode: "plus" | "pro" | null;
  endsAt: string | null;
  origin: string;
  unsubscribeUrl: string | null;
  /** Anything the site does not support is sent in English. */
  language?: string;
};
export type RenderedEmail = { subject: string; text: string; html: string };

// A blank line starts a paragraph; a single line break stays a line break.
type Copy = { subject: string; body: string; action: string; href: string; after?: string; optIn?: true };

const BILLING = "/account/billing";
const GUIDE = "/extension#using";
const REVIEWS = `${CHROME_WEB_STORE_URL.split("?")[0]}/reviews`;
const PLATFORMS = "Netflix, Crunchyroll, YouTube, Disney+, Prime Video or HBO Max";

/** The English copy also decides the link and whether the email can be refused. */
function copyFor(input: EmailInput): Copy {
  const english = englishCopy(input);
  const lang = language(input.language) ?? "en";
  if (lang === "en") return english;
  const translation = EMAIL_TRANSLATIONS[lang];
  const plan = PLAN_ENTITLEMENTS[input.planCode ?? "plus"];
  const text = translation.emails({
    plan: plan.label,
    people: plan.room.maxParticipants,
    date: input.key === "plan_cancelled" ? endDate(input.endsAt, lang) : "",
  })[input.key];
  return { ...english, ...text, href: english.href.startsWith("/") ? localizedHref(english.href, lang) : english.href };
}

function endDate(endsAt: string | null, locale: string): string {
  const date = new Date(endsAt ?? "");
  if (Number.isNaN(date.getTime())) throw new Error("End date missing for campaign email");
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);
}

function englishCopy({ key, planCode, endsAt }: EmailInput): Copy {
  const planned = () => {
    if (!planCode) throw new Error("Plan missing for campaign email");
    return PLAN_ENTITLEMENTS[planCode];
  };
  switch (key) {
    case "payment_failed": return {
      subject: "Your AniDachi payment didn't go through",
      body: `The payment for your AniDachi ${planned().label} plan didn't go through. This often happens when a card expires or the bank blocks the charge.\n\nUntil it's paid, the rooms you host are limited to 30 minutes a day. You can pay or use another card on your subscription page.`,
      action: "Fix my payment", href: BILLING, after: "Want to stop instead? You can cancel on the same page.",
    };
    case "payment_reminder": return {
      subject: "Your AniDachi payment is still open",
      body: `The payment for your ${planned().label} plan still hasn't gone through, so your paid features are off. The rooms you host are limited to 30 minutes a day until you pay.\n\nYour friends and saved history stay in your account.`,
      action: "Pay now", href: BILLING, after: "This is our last email about this payment.",
    };
    case "install": return { optIn: true,
      subject: "Open this one on your computer",
      body: "AniDachi works in Chrome on a computer. Open this email there and add the extension.",
      action: "Add to Chrome", href: CHROME_WEB_STORE_URL,
      after: `Then open a video on ${PLATFORMS} and start a room. Your friend joins from a link.`,
    };
    case "install_help": return { optIn: true,
      subject: "Did the install go wrong?",
      body: "You signed up a few days ago, but the extension isn't connected yet. If you got stuck, reply and tell us what you saw. We'll help.\n\nIf you just haven't had time, here's the link again.",
      action: "Add to Chrome", href: CHROME_WEB_STORE_URL, after: "We won't remind you about this again.",
    };
    case "first_room": return { optIn: true,
      subject: "How to start your first room",
      body: "You're all set up. To watch with a friend:\n\n1. Open the video you want to watch.\n2. Click the AniDachi capsule at the top right of the player, then Create room.\n3. Click the green link button and send the link to your friend.",
      action: "See the steps", href: GUIDE,
      after: "It's free for 30 minutes a day with up to 4 people. Waiting alone doesn't use your minutes.",
    };
    case "hosted_alone": return { optIn: true,
      subject: "Try your room again with a friend",
      body: "You made a room, but no friend connected. A room link only works while the room is open, so make a new one when you're both ready.\n\nTell your friend they'll need:\n• Chrome on a computer\n• the AniDachi extension\n• their own access to the video",
      action: "How to start a room", href: GUIDE, after: "Did something break? Reply and tell us what happened.",
    };
    case "plan_welcome": return {
      subject: `Your ${planned().label} plan is on`,
      body: `Thank you for subscribing. Your rooms no longer have a daily time limit, and you can have up to ${planned().room.maxParticipants} people in them. Your friends don't need to pay.`,
      action: "Manage my plan", href: BILLING, after: "If anything doesn't work, reply to this email.",
    };
    case "plan_checkin": return { optIn: true,
      subject: "Is anything in the way?",
      body: `You've had ${planned().label} for a few days but haven't had a watch party with a friend on it yet. Is something not working, or is it just hard to find a time?\n\nReply with one line and we'll help.`,
      action: "How to start a room", href: GUIDE,
    };
    case "plan_cancelled": return {
      subject: `Your plan ends on ${endDate(endsAt, "en-US")}`,
      body: `You've cancelled ${planned().label} and won't be charged again. You can keep using it until ${endDate(endsAt, "en-US")}.\n\nCould you tell us why you cancelled? One line is enough. Just reply to this email.`,
      action: "See my plan", href: BILLING,
    };
    case "second_party": return { optIn: true,
      subject: "Same time again?",
      body: "You and a friend watched together this week. Message them now and pick a time for the next one.\n\nWhen you're both at your computers, open the video and start a new room.",
      action: "How to start a room", href: GUIDE,
    };
    case "checkout_unfinished": return { optIn: true,
      subject: "Did something stop you at checkout?",
      body: `You opened checkout for ${planned().label} but didn't finish. If something went wrong, reply and tell us. We'll fix it.\n\nIf you changed your mind, that's fine. Free still gives you 30 minutes a day with up to 4 people.`,
      action: "See the plans", href: "/pricing", after: "We won't email you about this again.",
    };
    case "host_your_own": return { optIn: true,
      subject: "Your turn to pick",
      body: "You joined a friend's room. Next time, you can host:\n\n1. Open the video you want to watch.\n2. Click the AniDachi capsule at the top right of the player, then Create room.\n3. Click the green link button and send the link to your friend.",
      action: "See the steps", href: GUIDE, after: "It's free for 30 minutes a day with up to 4 people.",
    };
    case "plan_ended": return {
      subject: `Your ${planned().label} plan has ended`,
      body: `Your ${planned().label} plan is over and you won't be charged again.\n\nYour account, friends and saved history are still here. You can host for free for 30 minutes a day with up to 4 people.`,
      action: "See my plan", href: BILLING, after: "Did something not work for you? Reply and tell us.",
    };
    case "quiet_subscriber": return { optIn: true,
      subject: "Can we help with the next one?",
      body: `You have ${planned().label}, but you haven't watched with a friend here for a couple of weeks. If something isn't working, reply and tell us. We'll help.\n\nIf you're just busy, that's fine. Open a video and start a room when you're both free.`,
      action: "How to start a room", href: GUIDE,
    };
    case "store_review": return { optIn: true,
      subject: "How is AniDachi working for you?",
      body: "You've had a few watch parties now. Would you leave an honest review on the Chrome Web Store? It helps other people decide whether to try AniDachi.",
      action: "Write a review", href: REVIEWS, after: "If something isn't working, you can also reply to this email. We won't ask for a review again.",
    };
  }
}

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Display names are typed by people. Anything that looks like a link or an address is left out. */
function greeting(name: string | null, hello = (safe: string | null) => (safe ? `Hi ${safe},` : "Hi,")): string {
  const clean = (name ?? "").replace(/[\p{C}\s]+/gu, " ").trim();
  return hello(needsProfileName(clean) || clean.length > 40 || /[@/\\<>]|\.\p{L}{2,}/u.test(clean) ? null : clean);
}

export function renderCampaignEmail(input: EmailInput): RenderedEmail {
  const copy = copyFor(input);
  const lang = language(input.language) ?? "en";
  const translation = lang === "en" ? null : EMAIL_TRANSLATIONS[lang];
  if (copy.optIn && !input.unsubscribeUrl) {
    throw new Error("Opt-in email needs an unsubscribe link");
  }
  const link = new URL(copy.href, input.origin);
  link.searchParams.set("utm_source", "anidachi_email");
  link.searchParams.set("utm_medium", "email");
  link.searchParams.set("utm_campaign", input.key);
  const href = link.toString();
  const reason = copy.optIn
    ? translation?.reasonTips ?? "You're getting this because you have an AniDachi account."
    : translation?.reasonPlan ?? "This is about your AniDachi plan.";
  const unsubscribe = translation?.unsubscribe ?? "Unsubscribe";
  const hello = greeting(input.displayName, translation?.hello);
  const paragraphs = (value: string) => value.split("\n\n").map((p) =>
    `<p style="margin:14px 0 0;font-size:16px;line-height:1.55">${escape(p).replace(/\n/g, "<br>")}</p>`).join("\n");
  const text = [hello, copy.body, `${copy.action}: ${href}`, copy.after, "AniDachi", "--",
    copy.optIn ? `${reason}\n${unsubscribe}: ${input.unsubscribeUrl}` : reason].filter(Boolean).join("\n\n");
  const html = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(copy.subject)}</title></head>
<body style="margin:0;padding:0;background:#f6f4f0">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f6f4f0"><tr><td align="center" style="padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#30251e">
<!--[if mso]><table role="presentation" width="520"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#fffdf8" style="max-width:520px;border:1px solid #e4dace;border-radius:18px">
<tr><td align="left" style="padding:26px 28px 28px;color:#30251e">
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td><img src="https://www.anidachi.app/Anidachi_logo.png" alt="" width="28" height="28" style="display:block;border:0"></td><td style="padding-left:7px;font-size:17px;font-weight:bold">AniDachi</td></tr></table>
<p style="margin:22px 0 0;font-size:16px;line-height:1.55">${escape(hello)}</p>
${paragraphs(copy.body)}
<table role="presentation" cellspacing="0" cellpadding="0" style="margin:22px 0 6px"><tr><td>
<a href="${escape(href)}" style="display:inline-block;background:#ff983f;color:#25180e;border:13px solid #ff983f;border-left-width:26px;border-right-width:26px;border-radius:26px;font-size:16px;font-weight:bold;text-decoration:none">${escape(copy.action)}</a>
</td></tr></table>
${copy.after ? paragraphs(copy.after) : ""}
<p style="margin:14px 0 0;font-size:16px;line-height:1.55">AniDachi</p>
</td></tr></table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px"><tr><td align="left" style="padding:16px 28px 0;color:#625953;font-size:12px;line-height:1.6">
${escape(reason)}${copy.optIn ? ` <a href="${escape(input.unsubscribeUrl!)}" style="color:#625953">${unsubscribe}</a>` : ""}
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return { subject: copy.subject, text, html };
}
