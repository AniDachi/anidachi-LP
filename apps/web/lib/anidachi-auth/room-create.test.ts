import assert from "node:assert/strict";
import test from "node:test";
import { handleRoomCreateRequestBody, isReportableRoomCreateFailure, roomCreateAttemptProvider } from "./room-create";
import { RoomSourcePersistenceError } from "./room-source";
import { hostingDeniedResponse } from "./hosting-denial";

test("hosting policy denial gives old clients readable text and new clients pricing metadata", async () => {
	const result = await handleRoomCreateRequestBody({
		readBody: async () => JSON.stringify({ participantSessionId: "free-host" }),
		create: async () => {
			throw new Error("HOST_SUBSCRIPTION_REQUIRED");
		},
	});
	assert.equal(result.ok, false);
	if (result.ok) throw new Error("unexpected room");
	assert.equal(result.status, 403);
	assert.equal(result.body.code, "HOST_SUBSCRIPTION_REQUIRED");
	assert.match(result.body.error, /join.*free/i);
	assert.match(result.body.error, /Plus|Pro/);
	assert.equal(
		(result.body as { pricingUrl?: string }).pricingUrl,
		"https://www.anidachi.app/pricing",
	);
});

test("authority outage remains retryable and does not offer an upgrade", async () => {
	const result = await handleRoomCreateRequestBody({
		readBody: async () => JSON.stringify({ participantSessionId: "paid-host" }),
		create: async () => {
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		},
	});
	assert.equal(result.ok, false);
	if (result.ok) throw new Error("unexpected room");
	assert.equal(result.status, 503);
	assert.equal(result.body.code, "ROOM_AUTHORITY_UNAVAILABLE");
	assert.equal(result.body.pricingUrl, undefined);
});

test("closing room explains host eligibility without telling a Free guest to purchase", () => {
	const response = hostingDeniedResponse(
		"https://staging.anidachi.app/pricing",
		false,
	);
	assert.match(response.message, /host.*room is closing/i);
	assert.doesNotMatch(response.message, /choose|buy|upgrade/i);
	assert.equal(response.pricingUrl, "https://staging.anidachi.app/pricing");
});

test("an empty room-create body is rejected without creating", async () => {
	const inputs: unknown[] = [];
	const result = await handleRoomCreateRequestBody({
		readBody: async () => "",
		create: async (input) => {
			inputs.push(input);
			return { roomId: "must-not-exist" };
		},
	});

	assert.deepEqual(result, {
		ok: false,
		status: 400,
		body: { error: "Invalid request", code: "INVALID_REQUEST" },
	});
	assert.deepEqual(inputs, []);
});

test("malformed and non-object room-create JSON returns stable 400 without creating", async () => {
	for (const rawBody of [
		'{"sourceUrl":',
		" ",
		"null",
		"[]",
		'"room"',
		"42",
		"true",
	]) {
		let creates = 0;
		const result = await handleRoomCreateRequestBody({
			readBody: async () => rawBody,
			create: async () => {
				creates += 1;
				return { roomId: "must-not-exist" };
			},
		});

		assert.deepEqual(result, {
			ok: false,
			status: 400,
			body: { error: "Invalid request", code: "INVALID_REQUEST" },
		});
		assert.equal(creates, 0);
	}
});

test("a room-create body read failure returns stable 400 without creating", async () => {
	let reads = 0;
	let creates = 0;
	const result = await handleRoomCreateRequestBody({
		readBody: async () => {
			reads += 1;
			throw new Error("private stream failure");
		},
		create: async () => {
			creates += 1;
			return { roomId: "must-not-exist" };
		},
	});

	assert.deepEqual(result, {
		ok: false,
		status: 400,
		body: { error: "Invalid request", code: "INVALID_REQUEST" },
	});
	assert.equal(reads, 1);
	assert.equal(creates, 0);
});

test("room create requires one bounded participant tab session", async () => {
	for (const participantSessionId of [
		undefined,
		null,
		42,
		"",
		"x".repeat(129),
	]) {
		let creates = 0;
		const result = await handleRoomCreateRequestBody({
			readBody: async () => JSON.stringify({ participantSessionId }),
			create: async () => {
				creates += 1;
				return { roomId: "must-not-exist" };
			},
		});

		assert.deepEqual(result, {
			ok: false,
			status: 400,
			body: { error: "Invalid request", code: "INVALID_REQUEST" },
		});
		assert.equal(creates, 0);
	}
});

test("valid object JSON forwards cleaned metadata and unmodified source assertions", async () => {
	const inputs: unknown[] = [];
	const result = await handleRoomCreateRequestBody({
		readBody: async () =>
			JSON.stringify({
				participantSessionId: "participant-session-1",
				showId: "  show-1  ",
				episodeId: "episode-1",
				sourceProvider: "youtube",
				sourceUrl: "https://youtu.be/dQw4w9WgXcQ",
				videoFingerprint: "youtube|/dQw4w9WgXcQ",
				title: "  Watch together  ",
				clientRequestId: "request-1",
				extra: "ignored",
			}),
		create: async (input) => {
			inputs.push(input);
			return { roomId: "room-1" };
		},
	});

	assert.equal(result.ok, true);
	assert.deepEqual(inputs, [
		{
			participantSessionId: "participant-session-1",
			showId: "show-1",
			episodeId: "episode-1",
			sourceProvider: "youtube",
			sourceUrl: "https://youtu.be/dQw4w9WgXcQ",
			videoFingerprint: "youtube|/dQw4w9WgXcQ",
			title: "Watch together",
			clientRequestId: "request-1",
		},
	]);
});

test("room source validation failure keeps the existing stable response", async () => {
	const result = await handleRoomCreateRequestBody({
		readBody: async () =>
			JSON.stringify({
				participantSessionId: "participant-session-1",
				sourceUrl: "https://example.com/watch/one",
			}),
		create: async () => {
			throw new RoomSourcePersistenceError("invalid", "private detail");
		},
	});

	assert.deepEqual(result, {
		ok: false,
		status: 400,
		body: { error: "Invalid room source", code: "INVALID_ROOM_SOURCE" },
	});
});

test("catalog creation requires a supported platform, an idempotency key and an empty playback source", async () => {
  const base = { participantSessionId: "catalog-host", lobbyProvider: "disneyplus", clientRequestId: "fresh-room" };
  const request = (body: Record<string, unknown>) => handleRoomCreateRequestBody({
    readBody: async () => JSON.stringify(body), create: async input => input,
  });
  for (const lobbyProvider of ["netflix", "disneyplus", "primevideo", "youtube"]) {
    const input = { ...base, lobbyProvider };
    assert.deepEqual(await request(input), { ok: true, value: input });
  }
  for (const invalid of [{lobbyProvider: "primevideo", lobbyMarketplace: "amazon.example"}, {lobbyMarketplace: "amazon.com"}, {lobbyProvider: "other"}, {sourceUrl: "https://example.com"}, {clientRequestId: ""}]) {
    assert.equal((await request({...base, ...invalid})).ok, false);
  }
});

test("failed-create analytics names the attempted platform without trusting the body", () => {
	assert.equal(roomCreateAttemptProvider(JSON.stringify({ lobbyProvider: "primevideo" })), "primevideo");
	assert.equal(roomCreateAttemptProvider(JSON.stringify({ sourceProvider: "disneyplus" })), "disneyplus");
	assert.equal(
		roomCreateAttemptProvider(JSON.stringify({ sourceUrl: "https://www.netflix.com/watch/81234567" })),
		"netflix",
	);
	assert.equal(roomCreateAttemptProvider(JSON.stringify({ sourceProvider: "vimeo" })), null);
	assert.equal(roomCreateAttemptProvider(JSON.stringify({ sourceUrl: "http://www.netflix.com/watch/1" })), null);
	assert.equal(roomCreateAttemptProvider("not json"), null);
	assert.equal(roomCreateAttemptProvider("[]"), null);
	assert.equal(roomCreateAttemptProvider(""), null);
	assert.equal(roomCreateAttemptProvider(null), null);
});

test("the Free20 handshake step is not reported as a failed create", () => {
	assert.equal(isReportableRoomCreateFailure("FREE20_CONTEXT_REQUIRED"), false);
	for (const code of ["FREE20_CONTEXT_BUSY", "QUOTA_EXHAUSTED", "ACTIVE_ROOM_CONFLICT", "ROOM_UPDATE_REQUIRED", undefined])
		assert.equal(isReportableRoomCreateFailure(code), true);
});
