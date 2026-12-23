import { internalKeys } from "./service-keys";
import { poolEnabled, poolQuery } from "./web-pool";
import {
	ACCOUNT_HOSTING_OWNER_HEADER,
	type AccountHostingStatus,
	AccountHostingStatusSchema,
	type Free20AccountAuthority as Authority,
	Free20AccountAuthoritySchema,
	type Free20LiveStatusRequest,
	Free20LiveStatusSchema,
} from "@anidachi/protocol";
import { type NextRequest, NextResponse } from "next/server";
import { internalServiceAuthorization } from "../internal-service-auth";
import { db } from "./db";
import { type Free20AbuseContext, Free20ContextError } from "./free20-abuse";
import {
	free20AbuseEnabled,
	resolveFree20RequestContext,
	resolveFree20SsrContext,
} from "./free20-abuse-context";
import { getAccountAccessSession } from "./watch-history-access";

// Only fixed labels and HTTP status codes may reach the diagnostic log.
class StatusFailure extends Error {
	constructor(
		readonly reason:
			| "authority_read"
			| "authority_invalid"
			| "assignment_unsettled"
			| "worker_http"
			| "worker_read"
			| "worker_invalid"
			| "binding_changed"
			| "authority_changed"
			| "expired",
		readonly workerStatus?: number,
	) {
		super(reason);
	}
}

function authorityFor(owner: string, raw: unknown): Authority | null {
	if (
		raw &&
		typeof raw === "object" &&
		!Array.isArray(raw) &&
		Object.keys(raw).length === 1 &&
		(raw as { enabled?: unknown }).enabled === false
	)
		return null;
	const value = Free20AccountAuthoritySchema.parse(raw);
	const midnight = (Math.floor(value.serverTime / 86_400_000) + 1) * 86_400_000;
	if (
		value.ownerUserId !== owner ||
		value.resetAt !== midnight ||
		value.refreshBy <= value.serverTime ||
		value.refreshBy > Math.min(midnight, value.serverTime + 300_000) ||
		(value.planCode === "free") !== (value.grant === null) ||
		(value.grant?.validUntil === null && value.grant.source !== "manual") ||
		(value.grant?.validUntil != null &&
			value.refreshBy > value.grant.validUntil) ||
		(value.assignment?.role === "host" && value.assignment.hostUserId !== owner)
	)
		throw new Error("Inconsistent account authority");
	return value;
}

export { authorityFor as validateFree20StatusAuthority };

export async function readFree20StatusAuthority(
	userId: string,
): Promise<unknown> {
	const { data, error } = await db()
		.rpc("read_free20_account_status_v1", { p_user_id: userId })
		.abortSignal(AbortSignal.timeout(2000));
	if (error) throw new Error("Account hosting authority unavailable");
	return data;
}
/** Public/SSR authority only. Owned live rooms use their already-bound DO budget;
 * idle free displays require full verified context. Internal warning/provenance
 * callers intentionally retain readFree20StatusAuthority without proof. */
export async function readFree20PublicStatusAuthority(
	userId: string,
	context: Free20AbuseContext | null = null,
): Promise<unknown> {
	if (!free20AbuseEnabled()) return readFree20StatusAuthority(userId);
	const { data, error } = poolEnabled()
		? await poolQuery("context", [userId, context?.browser ?? null, context?.installation ?? null])
		: await db()
		.rpc("read_free20_context_status_v1", {
			p_user_id: userId,
			p_browser_hash: context?.browser ?? null,
			p_installation_hash: context?.installation ?? null,
		})
		.abortSignal(AbortSignal.timeout(2000));
	if (
		error?.message.includes("FREE20_CONTEXT_REQUIRED") ||
		error?.message.includes("FREE20_CONTEXT_INVALID")
	)
		throw new Free20ContextError();
	if (error?.message.includes("FREE20_CONTEXT_BUSY"))
		throw new Free20ContextError("FREE20_CONTEXT_BUSY");
	if (
		error ||
		!data ||
		typeof data !== "object" ||
		Array.isArray(data) ||
		typeof data.abuseEnabled !== "boolean"
	)
		throw new Error("Account hosting authority unavailable");
	const { abuseEnabled: _, ...authority } = data;
	return authority;
}
export async function readLiveFree20Status(
	request: Free20LiveStatusRequest,
): Promise<unknown> {
	const base = process.env.ANIDACHI_API_INTERNAL_BASE_URL;
	const secret = internalKeys().active;
	if (!base || !secret) throw new Error("Live status is not configured");
	const response = await fetch(
		new URL(
			`/internal/rooms/${encodeURIComponent(request.roomId)}/free20-status`,
			base,
		),
		{
			method: "POST",
			headers: {
				Authorization: internalServiceAuthorization(secret),
				"Content-Type": "application/json",
			},
			body: JSON.stringify(request),
			cache: "no-store",
			redirect: "error",
			signal: AbortSignal.timeout(2000),
		},
	);
	if (response.status !== 200)
		throw new StatusFailure("worker_http", response.status);
	return response.json();
}

type Dependencies = {
	getSession: typeof getAccountAccessSession;
	enabled: () => boolean;
	readAuthority: typeof readFree20StatusAuthority;
	readLive: typeof readLiveFree20Status;
	/** Monotonic elapsed request time, never the user's clock. */
	clock: () => number;
};
function sameAuthority(a: Authority, b: Authority) {
	return (
		a.ownerUserId === b.ownerUserId &&
		a.planCode === b.planCode &&
		a.budgetSeconds === b.budgetSeconds &&
		a.resetAt === b.resetAt &&
		a.accountGeneration === b.accountGeneration &&
		a.accessEpoch === b.accessEpoch &&
		JSON.stringify(a.grant) === JSON.stringify(b.grant) &&
		JSON.stringify(a.assignment) === JSON.stringify(b.assignment)
	);
}

function statusContext(first: Authority) {
	const activeRoom = first.assignment
		? { roomId: first.assignment.roomId, role: first.assignment.role }
		: null;
	return {
		accountHostingVersion: 1 as const,
		ownerUserId: first.ownerUserId,
		planCode: first.planCode,
		serverTime: first.serverTime,
		validUntil: first.refreshBy,
		period: {
			utcDay: new Date(first.serverTime).toISOString().slice(0, 10),
			resetAt: first.resetAt,
		},
		activeRoom,
	};
}

function nonHostingFreeStatus(current: Authority) {
	const used = Math.min(current.budgetSeconds, current.committedSeconds);
	return AccountHostingStatusSchema.parse({
		...statusContext(current),
		access: {
			kind: "daily_free",
			budgetSeconds: current.budgetSeconds,
			usedSeconds: used,
			remainingSeconds: current.budgetSeconds - used,
			metering: false,
		},
		canCreateRoom: !current.assignment && used < current.budgetSeconds,
	});
}

async function resolveStatus(
	owner: string,
	deps: Omit<Dependencies, "getSession">,
): Promise<AccountHostingStatus | null> {
	const readCurrent = async () => {
		let raw: unknown;
		try {
			raw = await deps.readAuthority(owner);
		} catch (error) {
			if (error instanceof Free20ContextError) throw error;
			throw new StatusFailure("authority_read");
		}
		try {
			return authorityFor(owner, raw);
		} catch {
			throw new StatusFailure("authority_invalid");
		}
	};
	const first = await readCurrent();
	if (!first) return null;
	if (first.grant)
		return AccountHostingStatusSchema.parse({
			...statusContext(first),
			access: { kind: "confirmed_unlimited", ...first.grant },
			canCreateRoom: first.assignment === null,
		});
	if (first.assignment?.role === "host") {
		const assignment = first.assignment;
		if (
			assignment.hostingTimeMode !== "daily_free20" ||
			assignment.status === "ended"
		)
			throw new StatusFailure("assignment_unsettled");
		const context = statusContext(first);
		let live;
		try {
			const raw = await deps.readLive({
				ownerUserId: owner,
				roomId: assignment.roomId,
				roomGeneration: assignment.roomGeneration,
			});
			const parsed = Free20LiveStatusSchema.safeParse(raw);
			if (!parsed.success) throw new StatusFailure("worker_invalid");
			live = parsed.data;
		} catch (error) {
			if (!(error instanceof StatusFailure))
				throw new StatusFailure("worker_read");
			if (error.workerStatus !== 503) throw error;
			// A closing Worker can stop serving live time just before SQL settles.
			// Give that transaction one short window, without polling the Worker.
			await new Promise((resolve) => setTimeout(resolve, 300));
		}
		if (
			live &&
			(live.ownerUserId !== owner ||
				live.roomId !== assignment.roomId ||
				live.roomGeneration !== assignment.roomGeneration ||
				live.utcDay !== context.period.utcDay)
		)
			throw new StatusFailure("binding_changed");
		const current = await readCurrent();
		// Finalization releases the assignment and commits usage atomically.
		// Discard all live values and use only the fresh, context-verified idle read.
		if (
			current &&
			!current.assignment &&
			!current.grant &&
			current.accountGeneration === first.accountGeneration &&
			current.accessEpoch === first.accessEpoch &&
			current.resetAt === first.resetAt &&
			current.serverTime >= first.serverTime
		)
			return nonHostingFreeStatus(current);
		if (!current || !sameAuthority(first, current))
			throw new StatusFailure("authority_changed");
		if (!live) throw new StatusFailure("worker_http", 503);
		// The live view already includes the account checkpoint plus unsettled room
		// time. Never add the SQL total again or subtract a newer independent ACK.
		return AccountHostingStatusSchema.parse({
			...context,
			serverTime: live.serverTime,
			validUntil: Math.min(first.refreshBy, current.refreshBy, live.validUntil),
			access: live.access,
			canCreateRoom: false,
		});
	}
	return nonHostingFreeStatus(first);
}

export type AccountHostingRead =
	| { mode: "legacy" }
	| { mode: "free20"; status: AccountHostingStatus };

/** Caller supplies an already authenticated owner. Includes the enabled gate and
 * the entire read lifetime; SSR callers may include earlier identity work. */
export async function readAccountHostingStatus(
	owner: string,
	overrides: Partial<Omit<Dependencies, "getSession">> = {},
	startedAt?: number,
): Promise<AccountHostingRead> {
	const deps = {
		enabled: () => process.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true",
		readAuthority: async (userId: string) =>
			readFree20PublicStatusAuthority(
				userId,
				await resolveFree20SsrContext(userId),
			),
		readLive: readLiveFree20Status,
		clock: () => performance.now(),
		...overrides,
	};
	const started = startedAt ?? deps.clock();
	if (!deps.enabled()) return { mode: "legacy" };
	const status = await resolveStatus(owner, deps);
	if (!status) return { mode: "legacy" };
	const elapsed = deps.clock() - started;
	if (
		!Number.isFinite(elapsed) ||
		elapsed < 0 ||
		status.validUntil - status.serverTime <= elapsed
	)
		throw new StatusFailure("expired");
	return { mode: "free20", status };
}

/** Explicit on-demand display read; existing clients/requests do not call it.
 * Unknown data denies a successful snapshot. All room actions recheck authority.
 */
export function createAccountHostingStatusHandler(
	overrides: Partial<Dependencies> = {},
) {
	const deps: Dependencies = {
		getSession: getAccountAccessSession,
		enabled: () => process.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true",
		readAuthority: readFree20StatusAuthority,
		readLive: readLiveFree20Status,
		clock: () => performance.now(),
		...overrides,
	};
	return async (request: NextRequest) => {
		const headers = {
			"Cache-Control": "private, no-store",
			Vary: "Cookie, Authorization, x-anidachi-hosting-owner",
		};
		const failure = (code: string, status: number) =>
			NextResponse.json({ code }, { status, headers });
		const started = deps.clock();
		try {
			const session = await deps.getSession(request);
			if (!session) return failure("UNAUTHORIZED", 401);
			if (request.headers.get(ACCOUNT_HOSTING_OWNER_HEADER) !== session.userId)
				return failure("HOSTING_OWNER_CHANGED", 409);
			const result = await readAccountHostingStatus(
				session.userId,
				{
					...deps,
					readAuthority:
						overrides.readAuthority ??
						((owner) =>
							readFree20PublicStatusAuthority(
								owner,
								resolveFree20RequestContext(request, owner),
							)),
				},
				started,
			);
			if (result.mode === "legacy") return failure("FREE20_DISABLED", 404);
			return NextResponse.json(result.status, { headers });
		} catch (error) {
			if (error instanceof Free20ContextError)
				return failure(
					error.code,
					error.code === "FREE20_CONTEXT_BUSY" ? 409 : 428,
				);
			console.warn("[anidachi/hosting-status]", {
				reason: error instanceof StatusFailure ? error.reason : "unexpected",
				workerStatus:
					error instanceof StatusFailure ? error.workerStatus : undefined,
			});
			return failure("HOSTING_STATUS_UNAVAILABLE", 503);
		}
	};
}
