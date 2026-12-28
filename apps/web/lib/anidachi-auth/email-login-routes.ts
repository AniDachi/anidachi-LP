import { requestLanguageFromHeaders } from "../locale/server";
import { NextRequest, NextResponse } from "next/server";
import { emailJson as json, guardEmailRequest, readEmailBody } from "../email-request";
import {
	createEmailChallenge,
	EMAIL_BROWSER_SECRET,
	EMAIL_CHALLENGE_ID,
	EMAIL_CODE_TTL_SECONDS,
	EMAIL_RESEND_SECONDS,
	emailCookieName,
	emailLoginEnabled,
	emailLoginHash,
	emailLoginReturnTo,
	emailRequestIp,
	normalizeLoginEmail,
} from "./email-login";
import {
	reserveEmailChallenge,
	markEmailChallengeSent,
	consumeEmailChallenge,
} from "./email-login-server";
import { sendEmailLoginCode } from "./email-login-mail";
import { issueTokenPair } from "./tokens";
import { setEmailLanguage, setEmailPreference } from "./email-preferences";
import { setAuthCookies } from "./session";
import { getUserIdentityById, recordUserFirstTouch } from "./db";
import { needsProfileName } from "../profile-name";
import { EMAIL_TIPS_COOKIE, readEmailTips } from "../email-tips";
import {
	emitServerEvent,
	readFirstTouch,
	runAfterResponse,
	SIGNUP_FLAG_COOKIE,
} from "../analytics-server-events";

type Dependencies = {
	enabled: () => boolean;
	reserve: typeof reserveEmailChallenge;
	sent: typeof markEmailChallengeSent;
	send: typeof sendEmailLoginCode;
	consume: typeof consumeEmailChallenge;
	issueTokens: typeof issueTokenPair;
	getUser: typeof getUserIdentityById;
	recordFirstTouch: typeof recordUserFirstTouch;
	saveEmailPreference: typeof setEmailPreference;
	saveEmailLanguage: typeof setEmailLanguage;
};
const defaults: Dependencies = {
	enabled: emailLoginEnabled,
	reserve: reserveEmailChallenge,
	sent: markEmailChallengeSent,
	send: sendEmailLoginCode,
	consume: consumeEmailChallenge,
	issueTokens: issueTokenPair,
	getUser: getUserIdentityById,
	recordFirstTouch: recordUserFirstTouch,
	saveEmailPreference: setEmailPreference,
	saveEmailLanguage: setEmailLanguage,
};
const cookieOptions = () => ({
	path: "/",
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	sameSite: "strict" as const,
});

export function createEmailLoginRoutes(overrides: Partial<Dependencies> = {}) {
	const deps = { ...defaults, ...overrides };
	return {
		async send(request: NextRequest): Promise<NextResponse> {
			if (!deps.enabled()) return json({ error: "unavailable" }, 503);
			const blocked = guardEmailRequest(request);
			if (blocked) return blocked;
			const input = await readEmailBody(request);
			const email = normalizeLoginEmail(input?.email);
			if (!input || !email) return json({ error: "invalid_email" }, 400);
			try {
				const challenge = createEmailChallenge(email, input.returnTo);
				const retryAfter = await deps.reserve(
					challenge,
					emailLoginHash("ip", emailRequestIp(request.headers)),
				);
				if (retryAfter) {
					const response = json({ error: "rate_limited", retryAfter }, 429);
					response.headers.set("Retry-After", String(retryAfter));
					return response;
				}
				const lang=requestLanguageFromHeaders(request.headers);
                await deps.send(email,challenge.code,challenge.id,...(lang==="en"?[]:[lang] as const));
				await deps.sent(challenge.id);
				const response = json({
					challengeId: challenge.id,
					expiresAt: Date.now() + EMAIL_CODE_TTL_SECONDS * 1000,
					retryAfter: EMAIL_RESEND_SECONDS,
				});
				response.cookies.set(
					emailCookieName(challenge.id),
					challenge.browserSecret,
					{ ...cookieOptions(), maxAge: EMAIL_CODE_TTL_SECONDS },
				);
				return response;
			} catch {
				// No emails, codes, provider bodies or auth secrets in logs/errors.
				return json({ error: "unavailable" }, 503);
			}
		},
		async verify(request: NextRequest): Promise<NextResponse> {
			if (!deps.enabled()) return json({ error: "unavailable" }, 503);
			const blocked = guardEmailRequest(request);
			if (blocked) return blocked;
			const input = await readEmailBody(request);
			const id = input?.challengeId;
			const code = input?.code;
			if (
				typeof id !== "string" ||
				!EMAIL_CHALLENGE_ID.test(id) ||
				typeof code !== "string" ||
				!/^\d{6}$/.test(code)
			)
				return json({ error: "invalid_code" }, 400);
			const browser = request.cookies.get(emailCookieName(id))?.value;
			if (!browser || !EMAIL_BROWSER_SECRET.test(browser))
				return json({ error: "invalid_code" }, 400);
			try {
				const result = await deps.consume(
					id,
					emailLoginHash("browser", browser),
					emailLoginHash("code", `${id}:${code}`),
				);
				if (result.outcome === "invalid")
					return json({ error: "invalid_code" }, 400);
				if (result.outcome === "provider_required") {
					const response = json({ error: "provider_required" }, 409);
					response.cookies.set(emailCookieName(id), "", {
						...cookieOptions(),
						maxAge: 0,
					});
					return response;
				}
				const user = await deps.getUser(result.user_id!);
				if (!user) throw new Error("Email login unavailable");
				const tokens = await deps.issueTokens(result.user_id!);
				const returnTo = emailLoginReturnTo(result.return_to) || "/account";
				const redirectTo = needsProfileName(user.display_name)
					? `/login/name?next=${encodeURIComponent(returnTo)}`
					: returnTo;
				const response = json({ redirectTo });
				setAuthCookies(response, tokens.accessToken, tokens.refreshToken);
				response.cookies.set(emailCookieName(id), "", {
					...cookieOptions(),
					maxAge: 0,
				});
				const userId = result.user_id!;
				// Same rule as the sign-in page, so this is the language they saw.
				const pageLanguage = requestLanguageFromHeaders(request.headers);
				runAfterResponse(() => deps.saveEmailLanguage(userId, pageLanguage));
				const wantsTips = readEmailTips(request.headers.get("cookie"));
				if (wantsTips !== null) {
					runAfterResponse(() => deps.saveEmailPreference(userId, wantsTips, "sign_in"));
					response.cookies.set(EMAIL_TIPS_COOKIE, "", { path: "/", maxAge: 0 });
				}
				const flow = returnTo.startsWith("/extension/connect")
					? "extension"
					: "website";
				if (result.is_new) {
					// Attribution only: saved after the response is sent, so it can
					// never delay or block a sign-in.
					const row = {
						userId: result.user_id!,
						provider: "email" as const,
						flow,
						firstTouch: readFirstTouch(request.headers.get("cookie")),
					};
					runAfterResponse(() => deps.recordFirstTouch(row));
				}
				emitServerEvent({
					eventType: result.is_new ? "sign_up" : "login",
					userId: result.user_id,
					request,
					properties: {
						provider: "email",
						flow,
						...(result.is_new
							? readFirstTouch(request.headers.get("cookie"))
							: {}),
					},
				});
				if (result.is_new)
					response.cookies.set(SIGNUP_FLAG_COOKIE, `email.${flow}`, {
						path: "/",
						maxAge: 600,
						sameSite: "lax",
						secure: process.env.NODE_ENV === "production",
					});
				return response;
			} catch {
				return json({ error: "unavailable" }, 503);
			}
		},
	};
}
