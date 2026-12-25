import type { ServiceKeys } from "@anidachi/protocol";
import { contextMac } from "./context-mac";
import {
	createHash,
	createHmac,
	timingSafeEqual,
	randomBytes,
	webcrypto,
} from "node:crypto";
import {
	TrialInstallationProofSchema,
	TRIAL_INSTALLATION_SIGNING_PREFIX,
} from "@anidachi/protocol";

export type TrialAbuseMarkers = { browser: string; installation?: string };
export const TRIAL_BROWSER_MAX_AGE = 365 * 24 * 60 * 60;
export const TRIAL_DENIAL_MAX_AGE = 10 * 60;
export const TRIAL_CHALLENGE_MAX_AGE = 5 * 60;
const digest = (value: string | Uint8Array) =>
	createHash("sha256").update(value).digest("hex");
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function trialBrowserCookieName(origin: string) {
	return new URL(origin).protocol === "https:"
		? "__Host-anidachi-trial-browser"
		: "anidachi-trial-browser-local";
}
export function trialDenialCookieName(origin: string) {
	return new URL(origin).protocol === "https:"
		? "__Host-anidachi-trial-denial"
		: "anidachi-trial-denial-local";
}
// Optional per-origin trial subkey, never the retired JWT key. It is symmetric
// secret material. Only the browser path below may use it, after issuer retirement.
function previousBrowserKey(origin: string, at: number) {
	const raw = process.env.ANIDACHI_PREVIOUS_BROWSER_MARKER;
	if (raw === undefined) return null;
	try {
		const config = JSON.parse(raw);
		if (
			typeof config?.origin !== "string" ||
			new URL(config.origin).origin !== config.origin ||
			!config.origin.startsWith("https://") ||
			!Number.isSafeInteger(config.before) || config.before <= 0 || config.before > at ||
			typeof config.key !== "string" || !/^[a-f0-9]{64}$/.test(config.key) ||
			config.key === process.env.ANIDACHI_JWT_SECRET ||
			config.key === process.env.ANIDACHI_JWT_SECRET_NEXT ||
			config.key === process.env.ANIDACHI_LIMIT_SECRET
		) throw new Error();
		if (config.origin !== origin || at >= config.before + TRIAL_BROWSER_MAX_AGE)
			return null;
		return { key: Buffer.from(config.key, "hex"), before: config.before as number };
	} catch {
		// Do not propagate JSON parse errors containing secret material.
		throw new Error("Invalid previous browser marker configuration");
	}
}

/** No I/O. Cookies and challenges use an origin/purpose-separated key, not auth tokens. */
export function createTrialAbuseTokens(
	secret: string | ServiceKeys,
	origin: string,
	now = Date.now,
) {
	if (!secret) throw new Error("Trial context unavailable");
	if (new URL(origin).origin !== origin)
		throw new Error("Invalid trial origin");
	const previous = previousBrowserKey(origin, Math.floor(now() / 1000));
	const { mac, verifies } = contextMac(secret, "anidachi-trial-abuse-v1\0" + origin);
	const sign = (kind: string, data: Record<string, unknown>, ttl: number) => {
		const iat = Math.floor(now() / 1000);
		const body = Buffer.from(
			JSON.stringify({ ...data, version: 1, kind, iat, exp: iat + ttl }),
		).toString("base64url");
		return body + "." + mac(body);
	};
	const read = (
		value: string | undefined,
		kind: string,
		ttl: number,
	): Record<string, unknown> | null => {
		if (
			!value ||
			value.length > 2048 ||
			!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{43}$/.test(value)
		)
			return null;
		const [body, signature] = value.split(".");
		const current = verifies(body, signature);
		if (!current) {
			if (kind !== "browser" || !previous) return null;
			const mac = createHmac("sha256", previous.key).update(body).digest("base64url");
			if (!timingSafeEqual(Buffer.from(mac), Buffer.from(signature))) return null;
		}
		try {
			const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
			const at = Math.floor(now() / 1000);
			if (
				p.version !== 1 ||
				p.kind !== kind ||
				!Number.isSafeInteger(p.iat) ||
				!Number.isSafeInteger(p.exp) ||
				p.exp - p.iat !== ttl ||
				(!current && previous && p.iat >= previous.before) ||
				p.iat > at ||
				p.exp <= at
			)
				return null;
			return p;
		} catch {
			return null;
		}
	};
	const browserClaims = (cookie: string | undefined) => {
		const p = read(cookie, "browser", TRIAL_BROWSER_MAX_AGE);
		return p && typeof p.id === "string" && /^[A-Za-z0-9_-]{43}$/.test(p.id)
			? { id: p.id, exp: Number(p.exp) }
			: null;
	};
	const readCookie = (cookie: string | undefined) => {
		const p = browserClaims(cookie);
		return p ? digest("browser:" + origin + ":" + p.id) : null;
	};
	const issueCookie = () =>
		sign("browser", { id: randomBytes(32).toString("base64url") }, TRIAL_BROWSER_MAX_AGE);
	return {
		issueCookie,
		readCookie,
		// Only a validated browser marker can be re-signed. Preserve its ID, iat and expiry.
		browserCookie(previous: string | undefined) {
			const claims = browserClaims(previous);
			if (!claims || !previous)
				return { cookie: issueCookie(), maxAge: TRIAL_BROWSER_MAX_AGE };
			const body = previous.split(".")[0];
			const cookie = body + "." + mac(body);
			return {
				cookie,
				maxAge: cookie === previous ? undefined : claims.exp - Math.floor(now() / 1000),
			};
		},
		issueDenial(browser: string, owner: string) {
			return sign("denial", { browser, owner }, TRIAL_DENIAL_MAX_AGE);
		},
		isDenied(
			cookie: string | undefined,
			denial: string | undefined,
			owner: string,
		) {
			const browser = readCookie(cookie),
				p = read(denial, "denial", TRIAL_DENIAL_MAX_AGE);
			return !!browser && p?.browser === browser && p?.owner === owner;
		},
		issueChallenge(browser: string, owner: string, requestId: string) {
			if (
				!/^[a-f0-9]{64}$/.test(browser) ||
				!uuid.test(owner) ||
				!uuid.test(requestId)
			)
				throw new Error("Invalid trial context");
			return sign(
				"challenge",
				{
					browser,
					owner,
					requestId,
					nonce: randomBytes(16).toString("base64url"),
				},
				TRIAL_CHALLENGE_MAX_AGE,
			);
		},
		async markers(
			cookie: string | undefined,
			owner: string,
			requestId: string,
			suppliedProof: unknown,
		): Promise<TrialAbuseMarkers> {
			const browser = readCookie(cookie);
			if (!browser || !uuid.test(owner) || !uuid.test(requestId))
				throw new Error("Trial context required");
			if (suppliedProof === undefined) return { browser };
			const proof = TrialInstallationProofSchema.parse(suppliedProof);
			const p = read(proof.challenge, "challenge", TRIAL_CHALLENGE_MAX_AGE);
			if (
				!p ||
				p.browser !== browser ||
				p.owner !== owner ||
				p.requestId !== requestId
			)
				throw new Error("Trial confirmation expired");
			const key = await webcrypto.subtle.importKey(
				"spki",
				Buffer.from(proof.publicKey, "base64url"),
				{ name: "ECDSA", namedCurve: "P-256" },
				true,
				["verify"],
			);
			const canonical = Buffer.from(
				await webcrypto.subtle.exportKey("spki", key),
			);
			if (
				canonical.toString("base64url") !== proof.publicKey ||
				!(await webcrypto.subtle.verify(
					{ name: "ECDSA", hash: "SHA-256" },
					key,
					Buffer.from(proof.signature, "base64url"),
					new TextEncoder().encode(
						TRIAL_INSTALLATION_SIGNING_PREFIX + proof.challenge,
					),
				))
			)
				throw new Error("Invalid installation proof");
			return {
				browser,
				installation: digest("installation:" + origin + ":" + proof.publicKey),
			};
		},
	};
}
