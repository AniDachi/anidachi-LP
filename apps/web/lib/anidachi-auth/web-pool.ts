import { attachDatabasePool } from "@vercel/functions/db-connections";
import { DatabaseError, Pool, type PoolClient } from "pg";
import ca from "./supabase-ca.json";

const staging = {
	project: "cyppqpprkygjloyfvvvj",
	host: "aws-1-ap-southeast-1.pooler.supabase.com",
};
const production = {
	project: "bynsjjxzatxndzjkogim",
	host: "aws-1-us-west-1.pooler.supabase.com",
};

// Bind the deployment, branch and HTTP database to the same fixed pooler.
// Returning null selects HTTP only when the operator has not opted in.
export function poolTarget(env: NodeJS.ProcessEnv = process.env) {
	if (env.ANIDACHI_WEB_POOL_ENABLED !== "1") return null;
	const target =
		env.VERCEL_ENV === "preview" && env.VERCEL_GIT_COMMIT_REF === "staging"
			? staging
			: env.VERCEL_ENV === "production" && env.VERCEL_GIT_COMMIT_REF === "main"
				? production
				: null;
	if (
		!target ||
		env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") !==
			`https://${target.project}.supabase.co` ||
		!env.ANIDACHI_WEB_POOL_PASSWORD
	) {
		throw new Error("Invalid web pool configuration");
	}
	return target;
}

export function poolEnabled(env: NodeJS.ProcessEnv = process.env) {
	return poolTarget(env) !== null;
}

const queries = {
	identity: "select web_pool.identity_by_id($1::uuid) as value",
	profile: "select web_pool.profile_by_id($1::uuid) as value",
	settings: "select web_pool.settings_by_id($1::uuid) as value",
	access: "select public.resolve_watch_history_access_v1($1::uuid) as value",
	history:
		"select public.check_personal_history_operation_v1($1::uuid,$2::text) as value",
	context:
		"select web_pool.context_status($1::uuid,$2::text,$3::text) as value",
	historyPage:
		"select web_pool.history_page($1::uuid,$2::bigint,$3::int,$4::int,$5::timestamptz,$6::text) as value",
	browse:
		"select web_pool.browse_history($1::uuid,$2::jsonb,$3::text) as value",
	sessions:
		"select web_pool.session_page($1::uuid,$2::uuid[],$3::int,$4::int) as value",
	participants:
		"select web_pool.participant_page($1::uuid,$2::uuid[],$3::int,$4::int) as value",
	inbox:
		"select web_pool.inbox_page($1::uuid,$2::timestamptz,$3::timestamptz,$4::text,$5::int,$6::boolean) as value",
	limit:
		"select public.consume_trial_action_rate_limit_v1($1::uuid,$2::text) as value",
};
type Operation = keyof typeof queries;
type Args = {
	identity: [string];
	profile: [string];
	settings: [string];
	access: [string];
	history: [string, string];
	context: [string, string | null, string | null];
	historyPage: [
		string,
		number,
		number,
		number | null,
		string | null,
		string | null,
	];
	browse: [string, object, string];
	sessions: [string, string[], number, number];
	participants: [string, string[], number, number];
	inbox: [string, string, string | null, string | null, number, boolean];
	limit: [string, string];
};
type Result = { data: unknown; error: Error | null };

// Next.js can bundle this module into multiple route chunks in one warm process.
const runtime = globalThis as typeof globalThis & { anidachiWebPool?: Pool };
function getPool() {
	const target = poolTarget();
	if (!target) throw new Error("Web pool disabled");
	const { host, project } = target;
	if (runtime.anidachiWebPool) return runtime.anidachiWebPool;
	const pool = new Pool({
		host,
		port: 6543,
		database: "postgres",
		user: `anidachi_web_pool.${project}`,
		password: process.env.ANIDACHI_WEB_POOL_PASSWORD,
		ssl: { ca, rejectUnauthorized: true, servername: host },
		max: 3,
		connectionTimeoutMillis: 3000,
		idleTimeoutMillis: 5000,
		maxLifetimeSeconds: 600,
		allowExitOnIdle: true,
	});
	pool.on("error", () => console.warn("Web pool idle connection lost"));
	attachDatabasePool(pool);
	runtime.anidachiWebPool = pool;
	return pool;
}

const expected = new Set([
	"FREE20_CONTEXT_REQUIRED",
	"FREE20_CONTEXT_INVALID",
	"FREE20_CONTEXT_BUSY",
	"HISTORY_PLAN_REQUIRED",
	"HISTORY_ACCESS_CHANGED",
	"HISTORY_CLIENT_UPDATE_REQUIRED",
	"HISTORY_ACCESS_UNAVAILABLE",
	"watch_history_browse_cursor_invalid",
	"watch_history_browse_invalid",
	"watch_history_generation_mismatch",
]);

export class TransientPoolError extends Error {}
class PoolDeadline extends Error {}

const transientCodes = new Set([
	"ECONNRESET",
	"ECONNREFUSED",
	"ETIMEDOUT",
	"EPIPE",
	"EAI_AGAIN",
	"ENETUNREACH",
	"EHOSTUNREACH",
	"08000",
	"08001",
	"08003",
	"08006",
	"57P01",
	"57P02",
	"57P03",
	"53300",
]);

function transientReason(error: unknown) {
	if (error instanceof PoolDeadline) return "deadline";
	if (!(error instanceof Error)) return null;
	const code = "code" in error ? error.code : null;
	if (typeof code === "string" && transientCodes.has(code)) return code;
	if (error instanceof DatabaseError || code) return null;
	switch (error.message) {
		case "Connection terminated due to connection timeout":
		case "timeout exceeded when trying to connect":
		case "timeout expired":
			return "connect_timeout";
		case "Connection terminated unexpectedly":
		case "Connection terminated":
			return "disconnected";
		default:
			return null;
	}
}

// pg cannot cancel a queued checkout. Return a late client without running SQL.
function acquire(pool: Pick<Pool, "connect">, waitMs: number) {
	return new Promise<PoolClient>((resolve, reject) => {
		let expired = false;
		const pending = pool.connect();
		const timer = setTimeout(() => {
			expired = true;
			reject(new PoolDeadline());
		}, waitMs);
		pending.then(
			(client) => {
				clearTimeout(timer);
				if (expired) client.release();
				else resolve(client);
			},
			(error) => {
				clearTimeout(timer);
				reject(error);
			},
		);
	});
}

// A single unnamed, parameterized statement keeps the original RPC transaction.
// A timeout can race a committed write. Never replay it via HTTP.
export async function poolQuery<K extends Operation>(
	operation: K,
	args: Args[K],
	pool: Pick<Pool, "connect"> = getPool(),
	readAttempt?: { deadline: number; attempt: number },
): Promise<Result> {
	const started = Date.now();
	const deadline =
		readAttempt?.deadline ??
		started +
			(operation === "context" ? 2000 : operation === "limit" ? 8000 : 10000);
	let client: PoolClient | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let discard = false;
	const broken = () => {
		discard = true;
	};
	try {
		const wait = Math.min(readAttempt ? 3000 : 1500, deadline - Date.now());
		if (wait <= 0) throw new PoolDeadline();
		client = await acquire(pool, wait);
		client.on("error", broken);
		const remaining = deadline - Date.now();
		if (remaining <= 0) throw new PoolDeadline();
		const timeout = new Promise<never>((_, reject) => {
			timer = setTimeout(() => reject(new PoolDeadline()), remaining);
		});
		const result = await Promise.race([
			client.query<{ value: unknown }>(queries[operation], args),
			timeout,
		]);
		if (result.rows.length !== 1 || result.rows[0].value === undefined)
			throw new Error("Invalid pool response");
		const value = result.rows[0].value;
		if (
			operation === "context" &&
			value !== null &&
			typeof value === "object" &&
			"challenge" in value &&
			value.challenge === "FREE20_CONTEXT_REQUIRED"
		)
			return { data: null, error: new Error("FREE20_CONTEXT_REQUIRED") };
		return { data: value, error: null };
	} catch (error) {
		if (
			error instanceof DatabaseError &&
			error.severity === "ERROR" &&
			expected.has(error.message)
		)
			return { data: null, error: new Error(error.message) };
		discard = true;
		const transient = transientReason(error);
		const sqlState =
			error instanceof DatabaseError && /^[0-9A-Z]{5}$/.test(error.code ?? "")
				? error.code
				: null;
		console.warn("Web pool operation failed", {
			operation,
			phase: client ? "query" : "connect",
			elapsedMs: Date.now() - started,
			attempt: readAttempt?.attempt ?? 1,
			reason: transient ?? sqlState ?? "unexpected",
		});
		if (transient)
			return {
				data: null,
				error: new TransientPoolError("Database unavailable"),
			};
		// Keep the inbox's existing 503 when its database function is unavailable.
		if (
			operation === "inbox" &&
			error instanceof DatabaseError &&
			error.code === "42883"
		)
			return {
				data: null,
				error: Object.assign(new Error("Database unavailable"), {
					code: "42883",
				}),
			};
		return { data: null, error: new Error("Database unavailable") };
	} finally {
		clearTimeout(timer);
		client?.removeListener("error", broken);
		client?.release(discard);
	}
}

export async function poolSettings(userId: string) {
	const { data, error } = await poolQuery("settings", [userId]);
	if (error) throw error;
	return data as {
		history_generation: number;
		write_schema_version: number;
		youtube_history_enabled: boolean;
	} | null;
}
