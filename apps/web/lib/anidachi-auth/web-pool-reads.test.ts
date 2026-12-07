import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import test, { type TestContext } from "node:test";
import { DatabaseError, type Pool } from "pg";
import { listAccountInbox } from "./account-inbox";
import { supabaseWatchHistoryBrowseStore } from "./watch-history-browse";
import {
	loadCanonicalSessions,
	supabaseWatchHistoryV3Store as history,
} from "./watch-history-v3";
import { poolQuery } from "./web-pool";

const owner = "11111111-1111-4111-8111-111111111111";
const id = "22222222-2222-4222-8222-222222222222";
const now = new Date("2026-12-07T00:00:00Z");
const settings = {
	history_generation: 7,
	youtube_history_enabled: true,
	write_schema_version: 3,
};

function setup(
	t: TestContext,
	answer: (sql: string, args: unknown[]) => unknown,
) {
	const env = {
		VERCEL_ENV: "preview",
		VERCEL_GIT_COMMIT_REF: "staging",
		NEXT_PUBLIC_SUPABASE_URL: "https://cyppqpprkygjloyfvvvj.supabase.co",
		SUPABASE_SERVICE_ROLE_KEY: "test-only",
		ANIDACHI_WEB_POOL_PASSWORD: "test-only",
		ANIDACHI_WEB_POOL_ENABLED: "1",
	};
	const old = { ...process.env };
	const runtime = globalThis as typeof globalThis & { anidachiWebPool?: Pool };
	const prior = runtime.anidachiWebPool;
	const calls: [string, unknown[]][] = [];
	const http: Request[] = [];
	t.after(() => {
		runtime.anidachiWebPool = prior;
		for (const key of Object.keys(env)) {
			if (old[key] === undefined) delete process.env[key];
			else process.env[key] = old[key];
		}
	});
	Object.assign(process.env, env);
	t.mock.method(
		globalThis,
		"fetch",
		async (input: RequestInfo | URL, init?: RequestInit) => {
			http.push(new Request(input, init));
			return new Response(null, { status: 201 });
		},
	);
	runtime.anidachiWebPool = {
		connect: async () =>
			Object.assign(new EventEmitter(), {
				query: async (sql: string, args: unknown[]) => {
					calls.push([sql, args]);
					return { rows: [{ value: answer(sql, args) }] };
				},
				release() {},
			}),
	} as unknown as Pool;
	return { calls, http };
}

test("existing preferences use a fresh read each time and no HTTP write", async (t) => {
	let generation = 1;
	const { http } = setup(t, () => ({
		...settings,
		history_generation: generation++,
	}));
	assert.equal((await history.getPreferences(owner)).accountGeneration, 1);
	assert.equal((await history.getPreferences(owner)).accountGeneration, 2);
	assert.equal(http.length, 0);
});
test("first read inserts only on absence and returns the concurrent winner", async (t) => {
	let reads = 0;
	const { http } = setup(t, () => (reads++ === 0 ? null : settings));
	assert.deepEqual(await history.getPreferences(owner), {
		accountGeneration: 7,
		youtubeHistoryEnabled: true,
	});
	assert.equal(http.length, 1);
	assert.equal(http[0].method, "POST");
	assert.match(http[0].url, /user_watch_settings\?on_conflict=user_id/);
	assert.match(
		http[0].headers.get("prefer") ?? "",
		/resolution=ignore-duplicates/,
	);
	assert.deepEqual(await http[0].json(), {
		user_id: owner,
		write_schema_version: 3,
	});
});
test("a failed or malformed settings read cannot initialize an account", async (t) => {
	let fail = true;
	const { http } = setup(t, () => {
		if (fail) throw Error("unavailable");
		return {};
	});
	await assert.rejects(history.getPreferences(owner));
	fail = false;
	await assert.rejects(history.getPreferences(owner));
	assert.equal(http.length, 0);
});
test("context challenge keeps the existing server contract", async (t) => {
	const { http } = setup(t, () => ({ challenge: "FREE20_CONTEXT_REQUIRED" }));
	const result = await poolQuery("context", [owner, null, null]);
	assert.equal(result.error?.message, "FREE20_CONTEXT_REQUIRED");
	assert.equal(result.data, null);
	assert.equal(http.length, 0);
});
test("history binds version, filters and owner, with no gateway session lists", async (t) => {
	const { calls, http } = setup(t, (sql) => {
		if (sql.includes("settings_by_id")) return settings;
		if (sql.includes("history_page"))
			return {
				accountGeneration: 7,
				totalTitleCount: 0,
				hasMore: false,
				titleSummaries: [],
				progressRows: [],
				sessionIds: [id],
			};
		if (sql.includes("browse_history")) return { options: [] };
		return { rows: [], total: 0 };
	});
	for (const providerVersion of [1, 5] as const)
		await history.loadHistory(owner, {
			providerVersion,
			limit: 8,
			cursor: null,
		});
	const query = { mode: "shared", providerVersion: 5 };
	await supabaseWatchHistoryBrowseStore.browse(owner, query, "options");
	assert.deepEqual(
		calls
			.filter(([sql]) => sql.includes("history_page"))
			.map(([, args]) => args),
		[
			[owner, 7, 8, null, null, null],
			[owner, 7, 8, 5, null, null],
		],
	);
	for (const name of ["session_page", "participant_page"]) {
		const call = calls.find(([sql]) => sql.includes(name));
		assert.deepEqual(call?.[1], [owner, [id], 0, 1000]);
		assert.ok(!call?.[0].includes(id));
	}
	assert.deepEqual(calls.at(-1)?.[1], [owner, query, "options"]);
	assert.equal(http.length, 0);
});
test("incomplete session results and invalid browse cursors fail closed", async (t) => {
	const { http } = setup(t, (sql) => {
		if (sql.includes("browse_history"))
			throw Object.assign(
				new DatabaseError("watch_history_browse_cursor_invalid", 0, "error"),
				{ severity: "ERROR" },
			);
		return { rows: [], total: 1 };
	});
	await assert.rejects(loadCanonicalSessions(owner, [id]));
	await assert.rejects(
		supabaseWatchHistoryBrowseStore.browse(owner, {}, "titles"),
		/watch_history_browse_cursor_invalid/,
	);
	assert.equal(http.length, 0);
});
test("missing inbox function retains the temporary outage response", async (t) => {
	const { http } = setup(t, () => {
		throw Object.assign(
			new DatabaseError("private function detail", 0, "error"),
			{ code: "42883" },
		);
	});
	await assert.rejects(listAccountInbox({ ownerUserId: owner, now }), {
		status: 503,
		message: "Account inbox is temporarily unavailable",
	});
	assert.equal(http.length, 0);
});

test("inbox selects one version and never replays a failed reconciliation", async (t) => {
	let fail = false;
	const { calls, http } = setup(t, () => {
		if (fail) throw Error("connection lost");
		return {
			entries: [],
			counts: {
				unseen_count: 0,
				actionable_count: 0,
				active_room_invite_count: 0,
				pending_friend_request_count: 0,
			},
		};
	});
	for (const includeReturnable of [false, true])
		await listAccountInbox({
			ownerUserId: owner,
			includeReturnable,
			limit: 4,
			now,
		});
	fail = true;
	await assert.rejects(listAccountInbox({ ownerUserId: owner, now }));
	assert.equal(calls.length, 3);
	assert.deepEqual(calls[0][1], [
		owner,
		now.toISOString(),
		null,
		null,
		5,
		false,
	]);
	assert.deepEqual(calls[1][1], [
		owner,
		now.toISOString(),
		null,
		null,
		5,
		true,
	]);
	assert.equal(http.length, 0);
});
