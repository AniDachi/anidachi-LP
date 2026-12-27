import { isBillingCurrency, regionalCurrency } from "@/lib/pricing-region";
import { NextRequest, NextResponse } from "next/server";
import { REFRESH_TOKEN_COOKIE } from "@/lib/anidachi-auth/cookies";
import { resolveWebsiteSession } from "@/lib/anidachi-auth/website-session";
import { getPricingOffer } from "@/lib/anidachi-auth/pricing-offer";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
	const headers = { "Cache-Control": "private, no-store" };
	try {
		const user = await resolveWebsiteSession(
			request.cookies.get(REFRESH_TOKEN_COOKIE)?.value,
		);
		// Only the anonymous, gated staging smoke test can inspect other catalogs.
		// This never affects checkout, preflight, or signed-in offers.
		const preview = request.nextUrl?.searchParams.get("previewCurrency");
		const currency = !user && process.env.ANIDACHI_STAGING_GATE_ENABLED === "true" &&
			process.env.VERCEL_ENV !== "production" && isBillingCurrency(preview)
			? preview : regionalCurrency(request.headers);
		return NextResponse.json(await getPricingOffer(user?.id ?? null, undefined, currency), {
			headers,
		});
	} catch {
		return NextResponse.json(
			{ error: "We could not load current plans. Please try again.", currency: regionalCurrency(request.headers) },
			{ status: 503, headers },
		);
	}
}
