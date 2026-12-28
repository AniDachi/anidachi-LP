import { NextResponse, type NextRequest } from "next/server";
import { setEmailPreference } from "@/lib/anidachi-auth/email-preferences";
import { getSession } from "@/lib/anidachi-auth/session";
import { PROFILE_OWNER_HEADER } from "@/lib/profile-owner";

export async function PUT(request: NextRequest) {
  const origin = `${request.nextUrl.protocol}//${request.headers.get("host") ?? request.nextUrl.host}`;
  if (request.headers.get("origin") !== origin || request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (request.headers.get(PROFILE_OWNER_HEADER) !== session.userId) {
    return NextResponse.json({ error: "Account changed. Refresh and try again." }, { status: 409 });
  }
  const optedIn = (await request.json().catch(() => null))?.optedIn;
  if (typeof optedIn !== "boolean") return NextResponse.json({ error: "Invalid optedIn" }, { status: 400 });
  try {
    await setEmailPreference(session.userId, optedIn, "account");
    return NextResponse.json({ optedIn }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Email preference unavailable" }, { status: 503 });
  }
}
