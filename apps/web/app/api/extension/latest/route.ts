import { NextResponse } from "next/server";
import { CHROME_WEB_STORE_URL } from "@/lib/install-cta";

export const dynamic = "force-dynamic";

export function GET() {
  // Preserve the availability flag for older clients without advertising files.
  return NextResponse.json(
    { available: false, storeUrl: CHROME_WEB_STORE_URL },
    { headers: { "Cache-Control": "no-store" } },
  );
}
