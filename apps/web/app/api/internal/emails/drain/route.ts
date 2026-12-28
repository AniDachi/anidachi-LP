import { type NextRequest, NextResponse } from "next/server";
import { campaignEmailConfig } from "@/lib/campaign-emails/config";
import { drainCampaignEmails } from "@/lib/campaign-emails/drain";
import { hasValidInternalServiceAuthorization } from "@/lib/internal-service-auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}

export async function POST(request: NextRequest) {
  if (!hasValidInternalServiceAuthorization(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const config = campaignEmailConfig();
    if (!config) return NextResponse.json({ ok: true });
    const summary = await drainCampaignEmails(config);
    if (summary.claimed) console.info("[anidachi/campaign-emails] drain", summary);
    if (!summary.errors) return NextResponse.json({ ok: true });
  } catch {
    console.error("[anidachi/campaign-emails] drain", { outcome: "unavailable" });
  }
  return NextResponse.json({ error: "Email drain unavailable" }, { status: 503 });
}
