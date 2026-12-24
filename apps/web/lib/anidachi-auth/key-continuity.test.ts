import assert from "node:assert/strict";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { test, type TestContext } from "node:test";
import { NextRequest } from "next/server";
import {
	signExtensionAccessToken,
	verifyExtensionAccessToken,
} from "./extension-session";
import { createFree20AbuseTokens } from "./free20-abuse";
import { limitIdentity } from "./limit-identity";
import { resolveRoomCode } from "./room-code";
import { createTrialAbuseTokens, TRIAL_BROWSER_MAX_AGE } from "./trial-abuse";
import { createUninstallHandlers } from "./uninstall-routes";

const origin = "https://site.example.invalid";
const key = () => randomBytes(32).toString("hex");
const first = key(),
	second = key(),
	stable = key();
const owner = randomUUID();

function fixture(t: TestContext) {
	const old = process.env;
	process.env = {
		...old,
		ANIDACHI_JWT_SECRET: first,
		NEXT_PUBLIC_SUPABASE_URL: origin,
		SUPABASE_SERVICE_ROLE_KEY: "test-only",
	};
	t.after(() => {
		process.env = old;
	});
	for (const name of [
		"ANIDACHI_JWT_ROTATION",
		"ANIDACHI_JWT_SECRET_NEXT",
		"ANIDACHI_PREVIOUS_BROWSER_MARKER",
		"ANIDACHI_LIMIT_SECRET",
		"ANIDACHI_LIMIT_IMPORT",
		"VERCEL",
	])
		delete process.env[name];
}

function marker(before: number) {
	return {
		origin,
		before,
		key: createHmac("sha256", first)
			.update(`anidachi-trial-abuse-v1\0${origin}`)
			.digest("hex"),
	};
}

test("a returning browser keeps one Free/trial identity and the original expiry only", async (t) => {
	fixture(t);
	const start = 1_800_000_000;
	let now = start;
	const clock = () => now * 1000;
	const old = createTrialAbuseTokens(first, origin, clock);
	const cookie = old.issueCookie(),
		identity = old.readCookie(cookie);
	assert.ok(identity);
	const oldAccess = await signExtensionAccessToken({
		sub: owner,
		plan: "free",
		email: "test@example.invalid",
	});
	const denial = old.issueDenial(identity, owner);
	const id = randomUUID(),
		challenge = old.issueChallenge(identity, owner, id);
	now += 10;
	process.env.ANIDACHI_JWT_SECRET = second;
	assert.equal(
		createTrialAbuseTokens(second, origin, clock).readCookie(cookie),
		null,
	);
	process.env.ANIDACHI_PREVIOUS_BROWSER_MARKER = JSON.stringify(marker(now));
	const active = createTrialAbuseTokens(second, origin, clock);
	assert.equal(active.readCookie(cookie), identity);
	assert.equal(await verifyExtensionAccessToken(oldAccess), null);
	assert.equal(active.isDenied(cookie, denial, owner), false);
	await assert.rejects(
		active.markers(cookie, owner, id, {
			version: 1,
			challenge,
			publicKey: "a".repeat(120),
			signature: "b".repeat(86),
		}),
		/confirmation expired/,
	);
	assert.equal(active.readCookie(old.issueCookie()), null);
	assert.equal(
		createTrialAbuseTokens(
			second,
			"https://other.example.invalid",
			clock,
		).readCookie(cookie),
		null,
	);
	assert.equal(
		active.readCookie(cookie.slice(0, -1) + (cookie.endsWith("A") ? "B" : "A")),
		null,
	);
	now = start + TRIAL_BROWSER_MAX_AGE - 1;
	const free = createFree20AbuseTokens(second, origin, clock);
	assert.ok(free.issueChallenge(cookie, owner, id));
	const migrated = active.browserCookie(cookie);
	assert.equal(migrated.maxAge, 1);
	assert.notEqual(cookie, migrated.cookie);
	assert.equal(cookie.split(".")[0], migrated.cookie.split(".")[0]);
	assert.equal(old.readCookie(migrated.cookie), null);
	delete process.env.ANIDACHI_PREVIOUS_BROWSER_MARKER;
	const onlyNew = createTrialAbuseTokens(second, origin, clock);
	assert.equal(onlyNew.readCookie(migrated.cookie), identity);
	assert.equal(onlyNew.browserCookie(migrated.cookie).maxAge, undefined);
	now++;
	assert.equal(active.readCookie(cookie), null);
	assert.equal(onlyNew.readCookie(migrated.cookie), null);
	assert.throws(() => free.issueChallenge(cookie, owner, id));
});

test("malformed or future browser configuration stops before issuing a replacement", (t) => {
	fixture(t);
	const m = marker(100);
	for (const raw of [
		"{",
		JSON.stringify(null),
		...[
			{ ...m, key: "short" },
			{ ...m, key: first },
			{ ...m, before: 111 },
			{ ...m, before: 0 },
			{ ...m, origin: `${origin}/extra` },
		].map((value) => JSON.stringify(value)),
	]) {
		process.env.ANIDACHI_PREVIOUS_BROWSER_MARKER = raw;
		assert.throws(() => createTrialAbuseTokens(second, origin, () => 110000), {
			message: "Invalid previous browser marker configuration",
		});
	}
});

test("legacy inputs stay byte-compatible, then limits survive issuer change and rollback", (t) => {
	fixture(t);
	const input = "room-code-v1:192.0.2.7";
	const before = createHmac("sha256", first).update(input).digest("hex");
	assert.deepEqual(limitIdentity(input), {
		current: before,
		previous: undefined,
	});
	process.env.ANIDACHI_LIMIT_IMPORT = "1";
	for (const value of [undefined, "", "wrong", first]) {
		if (value === undefined) delete process.env.ANIDACHI_LIMIT_SECRET;
		else process.env.ANIDACHI_LIMIT_SECRET = value;
		assert.throws(() => limitIdentity(input));
	}
	process.env.ANIDACHI_LIMIT_SECRET = stable;
	process.env.ANIDACHI_JWT_SECRET_NEXT = second;
	process.env.ANIDACHI_JWT_ROTATION = "prepare";
	const imported = limitIdentity(input);
	assert.equal(imported.previous, before);
	assert.notEqual(imported.current, before);
	process.env.ANIDACHI_JWT_ROTATION = "switch";
	assert.throws(() => limitIdentity(input));
	delete process.env.ANIDACHI_LIMIT_IMPORT;
	for (const phase of ["switch", "prepare", "switch", "next"]) {
		process.env.ANIDACHI_JWT_ROTATION = phase;
		assert.deepEqual(limitIdentity(input), {
			current: imported.current,
			previous: null,
		});
	}
});

test("server-only RPC arguments migrate active buckets and suppress replay analytics", async (t) => {
	fixture(t);
	const calls: { url: string; args: Record<string, string | null> }[] = [];
	let reply = () => Response.json("saved");
	t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
		calls.push({
			url: new URL(url).pathname,
			args: JSON.parse(String(init.body)),
		});
		return reply();
	});
	const request = (body: unknown) =>
		new NextRequest(`${origin}/api/test`, {
			method: "POST",
			headers: {
				origin,
				"content-type": "application/json",
				"x-forwarded-for": "192.0.2.7",
			},
			body: JSON.stringify(body),
		});
	let events = 0;
	const handler = (id: string | null) =>
		createUninstallHandlers({
			getUser: async () => (id ? { id } : null),
			emitFeedback: () => {
				events++;
			},
		});
	const input = { submissionId: randomUUID(), reason: "other" };
	const send = (id: string | null = null) =>
		handler(id).feedback(request(input));
	const resolve = () => resolveRoomCode(request({ code: "000001" }));
	assert.equal((await send()).status, 200);
	reply = () => Response.json(null);
	assert.equal((await resolve()).status, 404);
	assert.match(calls[0].url, /submit_uninstall_feedback_v1$/);
	assert.match(calls[1].url, /resolve_room_code_v1$/);
	process.env.ANIDACHI_LIMIT_SECRET = stable;
	process.env.ANIDACHI_LIMIT_IMPORT = "1";
	await resolve();
	assert.match(calls[2].url, /resolve_room_code_v2$/);
	assert.equal(calls[2].args.p_previous_network, calls[1].args.p_network);
	assert.notEqual(calls[2].args.p_network, calls[1].args.p_network);
	reply = () => Response.json("already_saved");
	assert.deepEqual(await (await send()).json(), { saved: true });
	assert.match(calls[3].url, /submit_uninstall_feedback_v2$/);
	assert.equal(calls[3].args.p_previous_actor_hash, calls[0].args.p_actor_hash);
	assert.notEqual(calls[3].args.p_actor_hash, calls[2].args.p_network);
	delete process.env.ANIDACHI_LIMIT_IMPORT;
	process.env.ANIDACHI_JWT_SECRET = second;
	assert.equal((await send()).status, 200);
	assert.equal(calls[4].args.p_previous_actor_hash, null);
	assert.equal(calls[4].args.p_actor_hash, calls[3].args.p_actor_hash);
	reply = () =>
		Response.json(
			{ code: "P0001", message: "FEEDBACK_IDENTITY_MISMATCH" },
			{ status: 400 },
		);
	const conflict = await send();
	assert.equal(conflict.status, 409);
	assert.equal((await conflict.json()).error, "feedback_unconfirmed");
	assert.equal((await send(owner)).status, 503);
	reply = () =>
		Response.json({ code: "P0001", message: "OTHER" }, { status: 400 });
	assert.equal((await send()).status, 503);
	assert.equal(events, 1);
});
