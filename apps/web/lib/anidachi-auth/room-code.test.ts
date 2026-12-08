import assert from "node:assert/strict";
import test from "node:test";
import { issueRoomCode, resolveRoomCode, roomCodeNetwork } from "./room-code";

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
