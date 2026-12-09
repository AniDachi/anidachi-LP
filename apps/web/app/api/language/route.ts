import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/anidachi-auth/session";
import { db } from "@/lib/anidachi-auth/db";
import { language, preferenceCookie, visitCookie } from "@/lib/locale/site";

export async function POST(request: NextRequest) {
	if (
		request.headers.get("origin") !==
			request.nextUrl.protocol +
				"//" +
				(request.headers.get("host") ?? request.nextUrl.host) ||
		request.headers.get("content-type")?.split(";")[0] !== "application/json"
	) {
		return new Response(null, { status: 403 });
	}
	const data = await request.json().catch(() => null);
	const value = language(data?.language);
	if (!value) return new Response(null, { status: 400 });
	const session = await getSession();
	if (data.owner !== undefined && data.owner !== session?.userId)
		return new Response(null, { status: 409 });
	if (session) {
		const { error, data: updated } = await db()
			.from("users")
			.update({ site_locale: value })
			.eq("id", session.userId)
			.select("id")
			.maybeSingle();
		if (error || !updated) return new Response(null, { status: 503 });
	}
	const response = new NextResponse(null, {
		status: 204,
		headers: { "Cache-Control": "no-store" },
	});
	const flags = {
		path: "/",
		sameSite: "lax" as const,
		secure: request.nextUrl.protocol === "https:",
	};
	response.cookies.set(preferenceCookie, value, { ...flags, maxAge: 31536000 });
	response.cookies.set(visitCookie, value, flags);
	return response;
}
