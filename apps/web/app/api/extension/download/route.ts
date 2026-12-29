import { NextResponse } from "next/server";
import { CHROME_WEB_STORE_URL } from "@/lib/install-cta";

export const dynamic = "force-dynamic";

// Bookmarks from older versions use the same destination as the install page.
export function GET() {
  return NextResponse.redirect(CHROME_WEB_STORE_URL, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
