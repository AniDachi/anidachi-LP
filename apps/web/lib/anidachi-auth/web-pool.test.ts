import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { readFileSync } from "node:fs";
import test from "node:test";
import { DatabaseError, type Pool } from "pg";
import ca from "./supabase-ca.json";
import { poolEnabled, poolQuery, poolTarget } from "./web-pool";

const stage = {
	...process.env,
	VERCEL_ENV: "preview",
	VERCEL_GIT_COMMIT_REF: "staging",
	NEXT_PUBLIC_SUPABASE_URL: "https://cyppqpprkygjloyfvvvj.supabase.co/",
	ANIDACHI_WEB_POOL_PASSWORD: "fixture",
	ANIDACHI_WEB_POOL_ENABLED: "1",
};
const prod = {
	...stage,
	VERCEL_ENV: "production",
	VERCEL_GIT_COMMIT_REF: "main",
	NEXT_PUBLIC_SUPABASE_URL: "https://bynsjjxzatxndzjkogim.supabase.co",
};
test("only the matching deployment, branch and database select a pool", () => {
	assert.deepEqual(poolTarget(stage), {
		project: "cyppqpprkygjloyfvvvj",
		host: "aws-1-ap-southeast-1.pooler.supabase.com",
	});
	assert.deepEqual(poolTarget(prod), {
		project: "bynsjjxzatxndzjkogim",
		host: "aws-1-us-west-1.pooler.supabase.com",
	});
	for (const env of [stage, prod]) {
		const other = env === stage ? prod : stage;
		for (const key of [
			"VERCEL_ENV",
			"VERCEL_GIT_COMMIT_REF",
			"NEXT_PUBLIC_SUPABASE_URL",
		] as const) {
			assert.throws(
				() => poolTarget({ ...env, [key]: other[key] }),
				/Invalid web pool/,
			);
			assert.throws(
				() => poolTarget({ ...env, [key]: undefined }),
				/Invalid web pool/,
			);
		}
		assert.throws(
			() => poolTarget({ ...env, ANIDACHI_WEB_POOL_PASSWORD: "" }),
			/Invalid web pool/,
		);
		assert.equal(
			poolTarget({
				...env,
				ANIDACHI_WEB_POOL_ENABLED: "0",
				ANIDACHI_WEB_POOL_PASSWORD: undefined,
			}),
			null,
		);
	}
});
test("HTTP is the default and rollback, unrelated previews cannot opt in", () => {
	assert.equal(
		poolEnabled({ ...stage, ANIDACHI_WEB_POOL_ENABLED: undefined }),
		false,
	);
	assert.equal(
		poolEnabled({ ...stage, ANIDACHI_WEB_POOL_ENABLED: "0" }),
		false,
	);
	assert.equal(poolEnabled(stage), true);
	for (const change of [
		{ VERCEL_ENV: "production" },
		{ VERCEL_GIT_COMMIT_REF: "feature" },
		{ NEXT_PUBLIC_SUPABASE_URL: "https://other.supabase.co" },
		{ ANIDACHI_WEB_POOL_PASSWORD: "" },
	])
		assert.throws(
			() => poolEnabled({ ...stage, ...change }),
			/Invalid web pool/,
		);
});
test("the packaged trust roots match the migration runner", () => {
	assert.equal(
		ca,
		readFileSync(
			new URL("../../../../.github/supabase-db-ca.crt", import.meta.url),
			"utf8",
		),
	);
});
function fixture(run: () => unknown) {
	const calls: unknown[][] = [],
		releases: boolean[] = [];
	const client = Object.assign(new EventEmitter(), {
		async query(...args: unknown[]) {
			calls.push(args);
			return run();
		},
		release(discard: boolean) {
			releases.push(discard);
		},
	});
	const pool = { connect: async () => client } as unknown as Pool;
	return { pool, calls, releases, client };
}
test("binds values outside SQL and never caches authorization or changes null/false", async () => {
	const values = [null, false, { active: true }];
	const f = fixture(() => ({ rows: [{ value: values.shift() }] }));
	const input = "'; select 1 --";
	for (const value of [null, false, { active: true }])
		assert.deepEqual(await poolQuery("history", [input, "read"], f.pool), {
			data: value,
			error: null,
		});
	assert.equal(f.calls.length, 3);
	assert.deepEqual(f.calls[0], [
		"select public.check_personal_history_operation_v1($1::uuid,$2::text) as value",
		[input, "read"],
	]);
	assert.deepEqual(f.releases, [false, false, false]);
	assert.equal(f.client.listenerCount("error"), 0);
});
test("preserves expected database denials, including the missing context challenge", async () => {
	for (const message of [
		"FREE20_CONTEXT_REQUIRED",
		"FREE20_CONTEXT_INVALID",
		"FREE20_CONTEXT_BUSY",
		"HISTORY_PLAN_REQUIRED",
		"HISTORY_CLIENT_UPDATE_REQUIRED",
		"HISTORY_ACCESS_UNAVAILABLE",
	]) {
		const f = fixture(() => {
			throw Object.assign(new DatabaseError(message, 0, "error"), {
				severity: "ERROR",
			});
		});
		const r = await poolQuery("context", ["owner", null, null], f.pool);
		assert.equal(r.error?.message, message);
		assert.deepEqual(f.releases, [false]);
	}
});
test("unexpected failures are sanitized, never replayed or mistaken for a missing user", async () => {
	for (const run of [
		() => {
			throw Error("sensitive SQL detail");
		},
		() => ({ rows: [] }),
		() => ({ rows: [{}, {}] }),
	]) {
		const f = fixture(run);
		const r = await poolQuery("limit", ["id", "context"], f.pool);
		assert.equal(r.error?.message, "Database unavailable");
		assert.equal(f.calls.length, 1);
		assert.deepEqual(f.releases, [true]);
	}
	const busy = {
		connect: async () => {
			throw Error("private connection string");
		},
	} as unknown as Pool;
	assert.equal(
		(await poolQuery("identity", ["id"], busy)).error?.message,
		"Database unavailable",
	);
});
test("a timed-out operation discards its connection exactly once", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const f = fixture(() => new Promise(() => {}));
	const pending = poolQuery("context", ["id", null, null], f.pool);
	await new Promise<void>((resolve) => setImmediate(resolve));
	t.mock.timers.tick(2001);
	assert.equal((await pending).error?.message, "Database unavailable");
	assert.deepEqual(f.releases, [true]);
	assert.equal(f.calls.length, 1);
});

test("a late checkout returns its client once without executing a write", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	const f = fixture(() => ({ rows: [{ value: true }] }));
	let finish!: () => void;
	const pool = {
		connect: () =>
			new Promise((resolve) => {
				finish = () => resolve(f.client);
			}),
	} as unknown as Pool;
	const pending = poolQuery("limit", ["owner", "action"], pool);
	t.mock.timers.tick(1501);
	assert.equal((await pending).error?.message, "Database unavailable");
	finish();
	await Promise.resolve();
	assert.deepEqual(f.calls, []);
	assert.deepEqual(f.releases, [undefined]);
});
