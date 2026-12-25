import { NextRequest, NextResponse } from "next/server";
import { accountReadBudget, AccountReadUnavailable } from "@/lib/anidachi-auth/account-read";
import {
  getExtensionSessionFromAuthorization,
  getExtensionUserProfile,
} from "@/lib/anidachi-auth/extension-session";
import { DatabaseTokenExpired } from "@/lib/anidachi-auth/db";
import { getSession } from "@/lib/anidachi-auth/session";
import { ensureProfileForUser, publicProfileFromRows } from "@/lib/anidachi-auth/social";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const extensionSession = await getExtensionSessionFromAuthorization(
    request.headers.get("authorization"),
  );
  const cookieSession = extensionSession ? null : await getSession();
  const userId = extensionSession?.sub ?? cookieSession?.userId;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    return await loadAccount(userId);
  } catch (error) {
    if (!(error instanceof AccountReadUnavailable || error instanceof DatabaseTokenExpired)) throw error;
    return NextResponse.json({ error: "Account temporarily unavailable" }, {
      status: 503,
      headers: { "Cache-Control": "private, no-store", "Retry-After": "1" },
    });
  }
}

async function loadAccount(userId: string) {
  const budget = accountReadBudget();
  const user = await getExtensionUserProfile(userId, budget);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const profile = await ensureProfileForUser(userId, {
    id: user.id,
    display_name: user.displayName,
    avatar_url: user.avatarUrl,
  }, budget);

  return NextResponse.json({
    user,
    profile: publicProfileFromRows(
      user.id,
      profile,
      { display_name: user.displayName, avatar_url: user.avatarUrl },
    ),
  });
}
