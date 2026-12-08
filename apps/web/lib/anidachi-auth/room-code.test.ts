import assert from "node:assert/strict";
import test from "node:test";
import { issueRoomCode, reserveHostRoomCode, resolveRoomCode, roomCodeNetwork } from "./room-code";

test("creation reserves for the exact session and tolerates unavailable or invalid codes", async (t) => {
	const env = { ...process.env };
	process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.invalid";
	process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only";
	t.after(() => {
		for (const key of ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) {
			if (env[key] === undefined) delete process.env[key];
			else process.env[key] = env[key];
		}
	});
	let reply = Response.json("000123");
	const request = t.mock.method(globalThis, "fetch", async () => reply);
	const reserve = () => reserveHostRoomCode("room", "owner", "session");
	assert.equal(await reserve(), "000123");
	const [url, options] = request.mock.calls[0].arguments as unknown as [string, RequestInit];
	assert.equal(new URL(url).pathname, "/rest/v1/rpc/reserve_host_room_code_v1");
	assert.deepEqual(JSON.parse(String(options.body)), {
		p_room_id: "room", p_user_id: "owner", p_participant_session_id: "session",
	});
	assert.ok(options.signal);
	for (const value of [null, 123456, "12345"]) {
		reply = Response.json(value);
		assert.equal(await reserve(), undefined);
	}
	reply = Response.json({ message: "unavailable" }, { status: 403 });
	assert.equal(await reserve(), undefined);
});

test("IPv6 privacy addresses share a limit and mapped IPv4 cannot switch budgets", () => {
	assert.equal(
		roomCodeNetwork("2001:db8::42"),
		roomCodeNetwork("2001:0db8:0:0:ffff::1"),
	);
	assert.equal(
		roomCodeNetwork("::ffff:192.0.2.1"),
		roomCodeNetwork("192.0.2.1"),
	);
	assert.notEqual(
		roomCodeNetwork("2001:db8:1::"),
		roomCodeNetwork("2001:db8:2::"),
	);
});
test("issuance requires an extension session, not a supplied user id", async () => {
	const result = await issueRoomCode(
		new Request("https://example.org/?user_id=owner"),
		"a",
	);
	assert.equal(result.status, 401);
	assert.match(result.headers.get("cache-control")!, /no-store/);
});
test("rejects malformed bodies before touching room storage", async () => {
	for (const body of [
		"not json",
		'{"code":123456}',
		'{"code":"12345"}',
		'{"code":"123456","roomId":"a"}',
	]) {
		const result = await resolveRoomCode(
			new Request("https://example.org/", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body,
			}),
		);
		assert.equal(result.status, 400);
		assert.match(result.headers.get("cache-control")!, /no-store/);
	}
});
