import { Free20ContextError } from "./free20-abuse";
import { canonicalizeRoomSourceUrl, PrimeMarketplaceSchema, type PrimeMarketplace, type RoomLobbyProvider, RoomLobbyProviderSchema, RoomSessionAdmissionInputSchema, type RoomSourceProvider, RoomSourceProviderSchema } from "@anidachi/protocol";
import {
	RoomUpdateRequiredError,
	roomUpdateRequiredBody,
} from "./room-update-required";
import { RoomSourcePersistenceError } from "./room-source";
import { hostingDeniedResponse } from "./hosting-denial";

export type RoomCreateRequestInput = {
	lobbyProvider?: RoomLobbyProvider;
	lobbyMarketplace?: PrimeMarketplace;
	participantSessionId: string;
	showId?: string;
	episodeId?: string;
	sourceProvider?: unknown;
	sourceUrl?: unknown;
 primeNavigation?:unknown;
	videoFingerprint?: unknown;
	title?: string;
	clientRequestId?: string;
};

type RoomCreateFailure = {
	ok: false;
	status: 400 | 403 | 409 | 426 | 428 | 503;
	body: {
		error: string;
		code:
			| "FREE20_CONTEXT_REQUIRED"
			| "FREE20_CONTEXT_BUSY"
			| "INVALID_REQUEST"
			| "INVALID_ROOM_SOURCE"
			| "ROOM_UPDATE_REQUIRED"
			| "HOST_SUBSCRIPTION_REQUIRED"
			| "QUOTA_EXHAUSTED"
			| "ROOM_AUTHORITY_UNAVAILABLE";
		message?: string;
		pricingUrl?: string;
	};
};

export async function handleRoomCreateRequestBody<T>(params: {
	readBody: () => Promise<string>;
	create: (input: RoomCreateRequestInput) => Promise<T>;
	pricingUrl?: string;
}): Promise<{ ok: true; value: T } | RoomCreateFailure> {
	let rawBody: string;
	try {
		rawBody = await params.readBody();
	} catch {
		return invalidRequest();
	}
	const parsed = parseRoomCreateRequestBody(rawBody);
	if (!parsed.ok) return parsed;

	try {
		return { ok: true, value: await params.create(parsed.input) };
	} catch (error) {
		if (error instanceof Free20ContextError)
			return {
				ok: false,
				status: error.code === "FREE20_CONTEXT_BUSY" ? 409 : 428,
				body: {
					code:
						error.code === "FREE20_CONTEXT_BUSY"
							? "FREE20_CONTEXT_BUSY"
							: "FREE20_CONTEXT_REQUIRED",
					error:
						"Free hosting context is temporarily unavailable. Please try again.",
				},
			};
		if (error instanceof Error && error.message === "QUOTA_EXHAUSTED")
			return {
				ok: false,
				status: 403,
				body: {
					code: "QUOTA_EXHAUSTED",
					error: "Daily free watch-party time is used up",
				},
			};
		if (
			error instanceof Error &&
			error.message === "HOST_SUBSCRIPTION_REQUIRED"
		)
			return {
				ok: false,
				status: 403,
				body: hostingDeniedResponse(params.pricingUrl),
			};
		if (
			error instanceof Error &&
			error.message === "ROOM_AUTHORITY_UNAVAILABLE"
		)
			return {
				ok: false,
				status: 503,
				body: {
					code: "ROOM_AUTHORITY_UNAVAILABLE",
					error: "Room access is temporarily unavailable. Please try again.",
				},
			};
		if (error instanceof Error && error.message === "ROOM_UPDATE_REQUIRED")
			return {
				ok: false,
				status: 426,
				body: roomUpdateRequiredBody(
					error instanceof RoomUpdateRequiredError && error.free20,
				),
			};
		if (
			error instanceof RoomSourcePersistenceError &&
			error.kind === "invalid"
		) {
			return {
				ok: false,
				status: 400,
				body: {
					error: "Invalid room source",
					code: "INVALID_ROOM_SOURCE",
				},
			};
		}
		throw error;
	}
}

/**
 * Whether a rejected create counts as `room_create_failed`. FREE20_CONTEXT_REQUIRED
 * is the first step of the Free20 handshake: the extension enrolls and retries once
 * (free20-abuse-client.ts), and a failed enrollment never reaches this route again,
 * so counting it would report every new free host's first room as a failure.
 */
export function isReportableRoomCreateFailure(code: string | undefined): boolean {
	return code !== "FREE20_CONTEXT_REQUIRED";
}

/**
 * Best-effort platform of a create request, for analytics only. It never
 * decides whether a room is admitted; the parser above does that.
 */
export function roomCreateAttemptProvider(
	rawBody: string | null,
): RoomSourceProvider | null {
	if (!rawBody) return null;
	let value: unknown;
	try {
		value = JSON.parse(rawBody);
	} catch {
		return null;
	}
	if (typeof value !== "object" || value === null || Array.isArray(value))
		return null;
	const record = value as Record<string, unknown>;
	for (const candidate of [record.lobbyProvider, record.sourceProvider]) {
		const provider = RoomSourceProviderSchema.safeParse(candidate);
		if (provider.success) return provider.data;
	}
	if (typeof record.sourceUrl === "string") {
		const source = canonicalizeRoomSourceUrl(record.sourceUrl);
		if (source.ok) return source.source.provider;
	}
	return null;
}

function parseRoomCreateRequestBody(
	rawBody: string,
): { ok: true; input: RoomCreateRequestInput } | RoomCreateFailure {
	let value: unknown;
	if (rawBody === "") {
		value = {};
	} else {
		try {
			value = JSON.parse(rawBody);
		} catch {
			return invalidRequest();
		}
	}
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return invalidRequest();
	}

	const record = value as Record<string, unknown>;
	const admission = RoomSessionAdmissionInputSchema.safeParse({
		participantSessionId: record.participantSessionId,
	});
	if (!admission.success) return invalidRequest();
	const input: RoomCreateRequestInput = {
		participantSessionId: admission.data.participantSessionId,
	};
	if (record.lobbyMarketplace !== undefined) {
		const market = PrimeMarketplaceSchema.safeParse(record.lobbyMarketplace);
		if (record.lobbyProvider !== "primevideo" || !market.success) return invalidRequest();
		input.lobbyMarketplace = market.data;
	}
	if (record.lobbyProvider !== undefined) {
		const provider = RoomLobbyProviderSchema.safeParse(record.lobbyProvider);
		if (!provider.success ||
			typeof record.clientRequestId !== "string" || !record.clientRequestId.trim() ||
			["sourceProvider", "sourceUrl", "videoFingerprint", "primeNavigation", "showId", "episodeId"].some(key => record[key] != null)) {
			return invalidRequest();
		}
		input.lobbyProvider = provider.data;
	}
	assignCleanString(input, "showId", record.showId, 200);
	assignCleanString(input, "episodeId", record.episodeId, 200);
	assignCleanString(input, "title", record.title, 300);
	assignCleanString(input, "clientRequestId", record.clientRequestId, 100);
	for (const key of [
		"sourceProvider",
  "primeNavigation",
		"sourceUrl",
		"videoFingerprint",
	] as const) {
		if (Object.hasOwn(record, key)) input[key] = record[key];
	}
	return { ok: true, input };
}

function assignCleanString(
	target: RoomCreateRequestInput,
	key: "showId" | "episodeId" | "title" | "clientRequestId",
	value: unknown,
	maxLength: number,
): void {
	if (typeof value !== "string") return;
	const cleaned = value.trim();
	if (cleaned) target[key] = cleaned.slice(0, maxLength);
}

function invalidRequest(): RoomCreateFailure {
	return {
		ok: false,
		status: 400,
		body: { error: "Invalid request", code: "INVALID_REQUEST" },
	};
}
