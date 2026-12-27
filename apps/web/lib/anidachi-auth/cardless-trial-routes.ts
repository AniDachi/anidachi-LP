import { regionalCurrency } from "../pricing-region";
import { jwtKeys } from "./service-keys";
import { CardlessTrialError } from "./cardless-trial";
import type { TrialAbuseMarkers } from "./trial-abuse";
import {
	createTrialAbuseTokens,
	trialBrowserCookieName,
	trialDenialCookieName,
	TRIAL_DENIAL_MAX_AGE,
} from "./trial-abuse";
import { after, type NextRequest, NextResponse } from "next/server";
import { syncCardlessTrialCustomerContact } from "./cardless-trial-customer";
import { BILLING_OWNER_HEADER } from "../billing-view";
import {
	type TrialStartInput,
	type TrialStartResult,
	validTrialStartInput,
} from "./cardless-trial";
import {
	allowTrialAction,
	cardlessTrialService,
} from "./cardless-trial-server";
import { REFRESH_TOKEN_COOKIE } from "./cookies";
import { resolveWebsiteSession } from "./website-session";

const PRIVATE_HEADERS = {
	"Cache-Control": "private, no-store",
	Vary: "Cookie",
};
type StartDeps = {
	defer?: (work: () => Promise<void>) => void;
	syncCustomerContact?: (userId: string) => Promise<unknown>;
	getUser?: (request: NextRequest) => Promise<{ id: string } | null>;
	allowRequest?: (userId: string) => Promise<boolean>;
	start?: (
		userId: string,
		input: TrialStartInput,
		resolveMarkers?: () => Promise<TrialAbuseMarkers>,
	) => Promise<TrialStartResult>;
	recover?: (userId: string, operationId?: string) => Promise<TrialStartResult>;
};
export function createCardlessTrialStartHandler(deps: StartDeps = {}) {
	return createCardlessTrialHandler("start", deps);
}
export function createCardlessTrialRecoveryHandler(deps: StartDeps = {}) {
	return createCardlessTrialHandler("recover", deps);
}
function validRecoveryInput(value: unknown): value is { operationId?: string } {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	const id = (value as Record<string, unknown>).operationId;
	return (
		id === undefined ||
		(typeof id === "string" &&
			/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
				id,
			))
	);
}
function createCardlessTrialHandler(
	action: "start" | "recover",
	deps: StartDeps,
) {
	return async (request: NextRequest) => {
		let service: ReturnType<typeof cardlessTrialService> | undefined;
		const start =
			deps.start ??
			((
				userId: string,
				input: TrialStartInput,
				resolveMarkers?: () => Promise<TrialAbuseMarkers>,
			) => {
				if (!service) service = cardlessTrialService(undefined, regionalCurrency(request.headers));
				return service.startCardlessTrial(userId, input, resolveMarkers);
			});
		const recover =
			deps.recover ??
			((userId: string, operationId?: string) => {
				if (!service) service = cardlessTrialService();
				return service.recoverCardlessTrial(userId, operationId);
			});
		const json = (
			body: unknown,
			status: number,
			extra: Record<string, string> = {},
		) =>
			NextResponse.json(body, {
				status,
				headers: { ...PRIVATE_HEADERS, ...extra },
			});
		try {
			if (
				request.headers.get("origin") !== request.nextUrl.origin ||
				request.headers.get("sec-fetch-site") === "cross-site" ||
				request.headers.get("content-type")?.split(";")[0]?.trim() !==
					"application/json"
			)
				return json({ error: "Open AniDachi to continue." }, 403);
			const user = await (
				deps.getUser ??
				((r: NextRequest) =>
					resolveWebsiteSession(r.cookies.get(REFRESH_TOKEN_COOKIE)?.value))
			)(request);
			if (!user) return json({ error: "Sign in to continue." }, 401);
			if (request.headers.get(BILLING_OWNER_HEADER) !== user.id)
				return json(
					{ error: "Your signed-in account changed. Reload this page." },
					409,
				);
			const text = await request.text();
			if (text.length > 4096)
				return json({ error: "Invalid access request." }, 400);
			let body: unknown;
			try {
				body = JSON.parse(text);
			} catch {
				return json({ error: "Invalid access request." }, 400);
			}
			if (
				!(action === "start"
					? validTrialStartInput(body)
					: validRecoveryInput(body))
			)
				return json({ error: "Review your offer first." }, 400);
			if (
				!(await (
					deps.allowRequest ?? ((id: string) => allowTrialAction(id, "start"))
				)(user.id))
			)
				return json({ error: "Please wait a moment and try again." }, 429, {
					"Retry-After": "60",
				});
			let verifiedMarkers: TrialAbuseMarkers | undefined;
			const result =
				action === "start"
					? await start(user.id, body as TrialStartInput, async () => {
							const tokens = createTrialAbuseTokens(
								jwtKeys(),
								request.nextUrl.origin,
							);
							try {
								verifiedMarkers = await tokens.markers(
									request.cookies.get(
										trialBrowserCookieName(request.nextUrl.origin),
									)?.value,
									user.id,
									(body as TrialStartInput).requestId,
									(body as Record<string, unknown>).extensionProof,
								);
								return verifiedMarkers;
							} catch {
								throw new CardlessTrialError("context_required");
							}
						})
					: await recover(
							user.id,
							(body as { operationId?: string }).operationId,
						);
			const response = json(
				{ ...result, ownerUserId: user.id },
				result.state === "active"
					? 200
					: result.state === "pending"
						? 202
						: result.state === "unavailable"
							? 503
							: 409,
			);
			if (result.state === "trial_used" && verifiedMarkers) {
				const origin = request.nextUrl.origin;
				const tokens = createTrialAbuseTokens(
					jwtKeys(),
					origin,
				);
				response.cookies.set(
					trialDenialCookieName(origin),
					tokens.issueDenial(verifiedMarkers.browser, user.id),
					{
						httpOnly: true,
						secure: request.nextUrl.protocol === "https:",
						sameSite: "lax",
						path: "/",
						maxAge: TRIAL_DENIAL_MAX_AGE,
					},
				);
			}
			if (result.state === "active") {
				try {
					(deps.defer ?? after)(async () => {
						try {
							await (
								deps.syncCustomerContact ?? syncCardlessTrialCustomerContact
							)(user.id);
						} catch {
							// Do not log contact details or turn an active trial into an error.
							console.warn("Trial customer contact sync failed");
						}
					});
				} catch {
					console.warn("Trial customer contact sync could not be scheduled");
				}
			}
			return response;
		} catch {
			return json(
				{
					state: "unavailable",
					error: "Your access is temporarily unavailable. Please try again.",
				},
				503,
			);
		}
	};
}
