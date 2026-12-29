import { type NextRequest, NextResponse } from "next/server";
import { CHROME_WEB_STORE_URL, EXTENSION_INSTALL_MODE } from "@/lib/install-cta";
import { downloadSideloadZip } from "./sideload";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  // Old bookmarks follow the same install channel as the website.
  if (EXTENSION_INSTALL_MODE === "cws") {
    return NextResponse.redirect(CHROME_WEB_STORE_URL, {
      status: 302,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return downloadSideloadZip(request);
}
