import type { NextRequest } from "next/server";
import { unsubscribeEmail } from "@/lib/anidachi-auth/email-preferences";
import { UNSUBSCRIBE_TEXT } from "@/lib/campaign-emails/translations";
import { language } from "@/lib/locale/site";

export const dynamic = "force-dynamic";
const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function textFor(request: NextRequest) {
  const lang = language(request.nextUrl.searchParams.get("lang")) ?? "en";
  return { lang, ...UNSUBSCRIBE_TEXT[lang] };
}

function page(status: number, lang: string, content: { title: string; text: string }, form = "") {
  const title = content.title;
  const text = content.text.replace(/\{profile\|([^}]+)\}/, '<a href="/account/profile">$1</a>');
  return new Response(`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${title}</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f4f0;color:#30251e;font-family:Arial,Helvetica,sans-serif}
main{box-sizing:border-box;width:min(100% - 32px,440px);margin:24px 0;padding:28px;background:#fffdf8;border:1px solid #e4dace;border-radius:18px}
h1{margin:0;font-size:26px;line-height:1.2}p{margin:12px 0 0;line-height:1.55;color:#625953}
button{margin-top:22px;padding:13px 26px;border:0;border-radius:26px;background:#ff983f;color:#25180e;font:bold 16px Arial,sans-serif;cursor:pointer}
button:focus-visible{outline:3px solid #30251e;outline-offset:2px}a{color:#30251e}
</style></head><body><main><h1>${title}</h1><p>${text}</p>${form}</main></body></html>`, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

/** Only asks. Mail scanners open links, so opening the page must change nothing. */
export async function GET(request: NextRequest) {
  const { lang, ...text } = textFor(request);
  if (!TOKEN.test(request.nextUrl.searchParams.get("token") ?? "")) return page(400, lang, text.bad);
  return page(200, lang, text.ask, `<form method="post"><button type="submit">${text.button}</button></form>`);
}

/** Used by the button above and by the one-click button in Gmail and other mail apps. */
export async function POST(request: NextRequest) {
  const { lang, ...text } = textFor(request);
  const token = request.nextUrl.searchParams.get("token") ?? "";
  if (!TOKEN.test(token)) return page(400, lang, text.bad);
  try {
    return (await unsubscribeEmail(token)) ? page(200, lang, text.done) : page(400, lang, text.bad);
  } catch {
    return page(503, lang, text.failed);
  }
}
