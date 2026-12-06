import assert from "node:assert/strict";
import test from "node:test";
import type { RoomSourcePersistenceCallback } from "@anidachi/protocol";
import {
	buildRoomSourceLaunchUrl,
	deriveDurableRoomSource,
	handleInternalRoomSourcePost,
	parseRoomSourcePersistenceRpcResult,
	RoomSourcePersistenceError,
	roomSourceCreationColumns,
	roomSourcePersistenceErrorFromDatabase,
	roomSourcePersistenceRpcArguments,
} from "./room-source";

const youtubeSource = {
	provider: "youtube",
	sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
	canonicalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
	videoFingerprint: "youtube|dQw4w9WgXcQ",
} as const;

const overlongYoutuBeAliasUrl = `https://youtu.be/dQw4w9WgXcQ${"/".repeat(381)}`;
const overlongYoutuBeAliasFingerprint = "youtube|hash:2dk5r5bxqvoxi";

const callback: RoomSourcePersistenceCallback = {
	roomId: "room-1",
	sourceGeneration: 2,
	source: youtubeSource,
};

test("creation canonicalizes a supported URL into one complete generation-one tuple", () => {
	assert.deepEqual(
		roomSourceCreationColumns({
			sourceUrl:
				"https://m.youtube.com/watch/?utm_source=chat&v=dQw4w9WgXcQ#old=hash",
			sourceProvider: "youtube",
			videoFingerprint: "youtube|dQw4w9WgXcQ",
		}),
		{
			source_provider: "youtube",
			source_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
			video_fingerprint: "youtube|dQw4w9WgXcQ",
			source_generation: 1,
		},
	);
});

test("creation derives the complete descriptor for existing URL-only Watch History callers", () => {
	assert.deepEqual(
		roomSourceCreationColumns({
			sourceUrl:
				"https://www.crunchyroll.com/watch/GOLD22222/renamed-episode?ref=history",
		}),
		{
			source_provider: "crunchyroll",
			source_url: "https://www.crunchyroll.com/watch/GOLD22222",
			video_fingerprint: "crunchyroll|watch/GOLD22222",
			source_generation: 1,
		},
	);
});

test("creation accepts only the current youtu.be slash-prefixed fingerprint alias", () => {
	assert.deepEqual(
		roomSourceCreationColumns({
			sourceUrl: "https://youtu.be/dQw4w9WgXcQ?si=current-runtime",
			videoFingerprint: "youtube|/dQw4w9WgXcQ",
		}),
		{
			source_provider: "youtube",
			source_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
			video_fingerprint: "youtube|dQw4w9WgXcQ",
			source_generation: 1,
		},
	);
	assert.deepEqual(
		roomSourceCreationColumns({
			sourceUrl: "https://youtu.be/dQw4w9WgXcQ/",
			videoFingerprint: "youtube|/dQw4w9WgXcQ/",
		}),
		{
			source_provider: "youtube",
			source_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
			video_fingerprint: "youtube|dQw4w9WgXcQ",
			source_generation: 1,
		},
	);
	assert.deepEqual(
		roomSourceCreationColumns({
			sourceUrl: "https://youtu.be//dQw4w9WgXcQ",
			videoFingerprint: "youtube|//dQw4w9WgXcQ",
		}),
		{
			source_provider: "youtube",
			source_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
			video_fingerprint: "youtube|dQw4w9WgXcQ",
			source_generation: 1,
		},
	);
	assert.deepEqual(
		roomSourceCreationColumns({
			sourceUrl: overlongYoutuBeAliasUrl,
			videoFingerprint: overlongYoutuBeAliasFingerprint,
		}),
		{
			source_provider: "youtube",
			source_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
			video_fingerprint: "youtube|dQw4w9WgXcQ",
			source_generation: 1,
		},
	);
});

test("creation preserves an explicitly empty source as a null tuple", () => {
	assert.deepEqual(roomSourceCreationColumns({}), {
		source_provider: null,
		source_url: null,
		video_fingerprint: null,
		source_generation: null,
	});
});

test("creation rejects partial, unsupported, over-bound, and mismatched source input", () => {
	const invalidInputs = [
		{ videoFingerprint: "youtube|dQw4w9WgXcQ" },
		{ sourceProvider: "youtube" },
		{ sourceUrl: "https://example.com/watch/one" },
		{
			sourceUrl: `https://www.youtube.com/watch?v=dQw4w9WgXcQ&x=${"a".repeat(2_048)}`,
		},
		{
			sourceUrl: youtubeSource.sourceUrl,
			sourceProvider: "crunchyroll",
		},
		{
			sourceUrl: youtubeSource.sourceUrl,
			videoFingerprint: "youtube|different",
		},
		{
			sourceUrl: youtubeSource.sourceUrl,
			videoFingerprint: "youtube|/dQw4w9WgXcQ",
		},
		{
			sourceUrl: "https://youtu.be/dQw4w9WgXcQ",
			videoFingerprint: "youtube|/different",
		},
		{
			sourceUrl: "https://youtu.be/dQw4w9WgXcQ?v=another-video",
			videoFingerprint: "youtube|/dQw4w9WgXcQ",
		},
		{ sourceUrl: null },
	];

	for (const input of invalidInputs) {
		assert.throws(
			() => roomSourceCreationColumns(input),
			(error: unknown) =>
				error instanceof RoomSourcePersistenceError && error.kind === "invalid",
		);
	}
});

test("durable rows expose only an internally exact populated descriptor", () => {
	assert.deepEqual(
		deriveDurableRoomSource({
			source_provider: "youtube",
			source_url: youtubeSource.sourceUrl,
			video_fingerprint: youtubeSource.videoFingerprint,
			source_generation: 4,
		}),
		{ source: youtubeSource, sourceGeneration: 4, legacy: false },
	);
});

test("legacy supported rows canonicalize read-only without inventing a generation", () => {
	assert.deepEqual(
		deriveDurableRoomSource({
			source_provider: null,
			source_url: "https://youtu.be/dQw4w9WgXcQ?si=legacy",
			video_fingerprint: null,
			source_generation: null,
		}),
		{ source: youtubeSource, sourceGeneration: null, legacy: true },
	);
});

test("legacy youtu.be rows accept the matching current-runtime fingerprint alias read-only", () => {
	assert.deepEqual(
		deriveDurableRoomSource({
			source_provider: null,
			source_url: "https://youtu.be/dQw4w9WgXcQ",
			video_fingerprint: "youtube|/dQw4w9WgXcQ",
			source_generation: null,
		}),
		{ source: youtubeSource, sourceGeneration: null, legacy: true },
	);
	assert.deepEqual(
		deriveDurableRoomSource({
			source_provider: null,
			source_url: "https://youtu.be/dQw4w9WgXcQ/",
			video_fingerprint: "youtube|/dQw4w9WgXcQ/",
			source_generation: null,
		}),
		{ source: youtubeSource, sourceGeneration: null, legacy: true },
	);
	assert.deepEqual(
		deriveDurableRoomSource({
			source_provider: null,
			source_url: "https://youtu.be/dQw4w9WgXcQ//",
			video_fingerprint: "youtube|/dQw4w9WgXcQ//",
			source_generation: null,
		}),
		{ source: youtubeSource, sourceGeneration: null, legacy: true },
	);
	assert.deepEqual(
		deriveDurableRoomSource({
			source_provider: null,
			source_url: overlongYoutuBeAliasUrl,
			video_fingerprint: overlongYoutuBeAliasFingerprint,
			source_generation: null,
		}),
		{ source: youtubeSource, sourceGeneration: null, legacy: true },
	);
});

test("empty, partial, unsupported, mismatched, and malicious durable rows fail closed", () => {
	assert.equal(
		deriveDurableRoomSource({
			source_provider: null,
			source_url: null,
			video_fingerprint: null,
			source_generation: null,
		}),
		null,
	);

	const invalidRows = [
		{
			source_provider: "youtube",
			source_url: youtubeSource.sourceUrl,
			video_fingerprint: youtubeSource.videoFingerprint,
			source_generation: null,
		},
		{
			source_provider: null,
			source_url: null,
			video_fingerprint: youtubeSource.videoFingerprint,
			source_generation: null,
		},
		{
			source_provider: null,
			source_url: "https://example.com/watch/one",
			video_fingerprint: null,
			source_generation: null,
		},
		{
			source_provider: null,
			source_url: "javascript:alert(1)",
			video_fingerprint: null,
			source_generation: null,
		},
		{
			source_provider: null,
			source_url: youtubeSource.sourceUrl,
			video_fingerprint: "youtube|different",
			source_generation: null,
		},
		{
			source_provider: "crunchyroll",
			source_url: youtubeSource.sourceUrl,
			video_fingerprint: youtubeSource.videoFingerprint,
			source_generation: 2,
		},
	];

	for (const row of invalidRows) {
		assert.equal(deriveDurableRoomSource(row), null);
	}
});

test("launch handoff adds the room hash only after exact canonical validation", () => {
	assert.equal(
		buildRoomSourceLaunchUrl(youtubeSource, "room-1"),
		"https://www.youtube.com/watch?v=dQw4w9WgXcQ#anidachiRoom=room-1",
	);
	assert.equal(
		buildRoomSourceLaunchUrl(
			{ ...youtubeSource, sourceUrl: "https://evil.example/watch/one" },
			"room-1",
		),
		null,
	);
	assert.equal(buildRoomSourceLaunchUrl(youtubeSource, ""), null);
});

test("Prime room launch opens the exact player without decorating persisted identity", () => {
	for (const id of ["0FX1R3RCDS4LZSFJ9KPUBXJFAA", "B".repeat(26)]) {
		const sourceUrl = `https://www.primevideo.com/detail/${id}`;
		const source = {
			provider: "primevideo",
			sourceUrl,
			canonicalUrl: sourceUrl,
			videoFingerprint: `primevideo|detail/${id}`,
		};
		assert.equal(
			buildRoomSourceLaunchUrl(source, "room-1"),
			`${sourceUrl}?autoplay=1#anidachiRoom=room-1`,
		);
		assert.equal(source.sourceUrl, sourceUrl);
		assert.equal(source.videoFingerprint, `primevideo|detail/${id}`);
		for (const invalid of [
			{ ...source, sourceUrl: `${sourceUrl}?autoplay=1` },
			{ ...source, sourceUrl: sourceUrl.replace("https:", "http:") },
			{
				...source,
				sourceUrl: sourceUrl.replace("www.primevideo.com", "evil.test"),
			},
			{ ...source, provider: "netflix" },
			{ ...source, videoFingerprint: "primevideo|detail/WRONG" },
		])
			assert.equal(buildRoomSourceLaunchUrl(invalid, "room-1"), null);
	}
});

test("the RPC wrapper arguments are exactly the five deployed Task 5A arguments", () => {
	assert.deepEqual(roomSourcePersistenceRpcArguments(callback), {
		p_room_id: "room-1",
		p_source_provider: "youtube",
		p_source_url: youtubeSource.sourceUrl,
		p_video_fingerprint: youtubeSource.videoFingerprint,
		p_source_generation: 2,
	});
});

test("RPC results become exact shared persisted and stale acknowledgements", () => {
	assert.deepEqual(
		parseRoomSourcePersistenceRpcResult(
			[{ outcome: "persisted", source_generation: 2 }],
			2,
		),
		{ ok: true, outcome: "persisted", sourceGeneration: 2 },
	);
	assert.deepEqual(
		parseRoomSourcePersistenceRpcResult(
			[{ outcome: "stale", source_generation: 2 }],
			2,
		),
		{ ok: true, outcome: "stale", sourceGeneration: 2 },
	);
});

test("RPC result parsing rejects extra rows, extra fields, and wrong generations", () => {
	const malformed = [
		[],
		[
			{ outcome: "persisted", source_generation: 2 },
			{ outcome: "persisted", source_generation: 2 },
		],
		[{ outcome: "persisted", source_generation: 2, secret: "leak" }],
		[{ outcome: "persisted", source_generation: 3 }],
	];
	for (const value of malformed) {
		assert.throws(
			() => parseRoomSourcePersistenceRpcResult(value, 2),
			(error: unknown) =>
				error instanceof RoomSourcePersistenceError &&
				error.kind === "unexpected",
		);
	}
});

test("database SQLSTATEs map to the stable room-source failure kinds", () => {
	const scenarios = [
		["22023", "invalid"],
		["P0002", "not-found"],
		["55000", "ended"],
		["23514", "conflict"],
		["XX000", "unexpected"],
	] as const;

	for (const [code, kind] of scenarios) {
		const error = roomSourcePersistenceErrorFromDatabase({
			code,
			message: "private database detail",
		});
		assert.equal(error.kind, kind);
		assert.equal(error.message.includes("private database detail"), false);
	}
});

test("internal callback authenticates before parsing the request body", async () => {
	let bodyReads = 0;
	let persists = 0;
	const response = await handleInternalRoomSourcePost({
		authorization: "Bearer wrong",
		secret: "correct",
		roomId: "room-1",
		readJson: async () => {
			bodyReads += 1;
			return callback;
		},
		persist: async () => {
			persists += 1;
			return { ok: true, outcome: "persisted", sourceGeneration: 2 };
		},
	});

	assert.deepEqual(response, {
		status: 401,
		body: { error: "Unauthorized", code: "UNAUTHORIZED" },
	});
	assert.equal(bodyReads, 0);
	assert.equal(persists, 0);
});

test("internal callback rejects malformed, extra, and path-mismatched bodies", async () => {
	for (const body of [
		null,
		{ ...callback, extra: true },
		{ ...callback, roomId: "room-2" },
	]) {
		let persists = 0;
		const response = await handleInternalRoomSourcePost({
			authorization: "Bearer correct",
			secret: "correct",
			roomId: "room-1",
			readJson: async () => body,
			persist: async () => {
				persists += 1;
				return { ok: true, outcome: "persisted", sourceGeneration: 2 };
			},
		});
		assert.deepEqual(response, {
			status: 400,
			body: { error: "Invalid room source callback", code: "INVALID_REQUEST" },
		});
		assert.equal(persists, 0);
	}
});

test("internal callback returns the exact persisted or stale acknowledgement", async () => {
	for (const outcome of ["persisted", "stale"] as const) {
		const acknowledgement = { ok: true, outcome, sourceGeneration: 2 } as const;
		const response = await handleInternalRoomSourcePost({
			authorization: "Bearer correct",
			secret: "correct",
			roomId: "room-1",
			readJson: async () => callback,
			persist: async (received) => {
				assert.deepEqual(received, callback);
				return acknowledgement;
			},
		});
		assert.deepEqual(response, { status: 200, body: acknowledgement });
	}
});

test("internal callback maps every database failure to a stable privacy-safe response", async () => {
	const scenarios = [
		["invalid", 400, "INVALID_ROOM_SOURCE", "Invalid room source"],
		["not-found", 404, "ROOM_NOT_FOUND", "Room not found"],
		["ended", 409, "ROOM_ENDED", "Room has ended"],
		["conflict", 409, "ROOM_SOURCE_CONFLICT", "Room source conflict"],
		[
			"unexpected",
			500,
			"ROOM_SOURCE_PERSISTENCE_FAILED",
			"Unable to persist room source",
		],
	] as const;

	for (const [kind, status, code, error] of scenarios) {
		const response = await handleInternalRoomSourcePost({
			authorization: "Bearer correct",
			secret: "correct",
			roomId: "room-1",
			readJson: async () => callback,
			persist: async () => {
				throw new RoomSourcePersistenceError(kind, "database secret detail");
			},
		});
		assert.deepEqual(response, { status, body: { error, code } });
		assert.equal(
			JSON.stringify(response).includes("database secret detail"),
			false,
		);
	}
});

const persistedEndedSource = {
	room_id: "room-1",
	status: "ended",
	ended_at: null,
	source_provider: "youtube",
	source_url: youtubeSource.sourceUrl,
	video_fingerprint: youtubeSource.videoFingerprint,
	source_generation: 2,
};

test("lost source acknowledgement is recovered only from matching ended-room durable data", async () => {
	for (const [row, outcome] of [
		[persistedEndedSource, "persisted"],
		[{ ...persistedEndedSource, source_generation: 3 }, "stale"],
	] as const) {
		const response = await handleInternalRoomSourcePost({
			authorization: "Bearer correct", secret: "correct", roomId: "room-1",
			readJson: async () => callback,
			persist: async () => { throw new RoomSourcePersistenceError("ended"); },
			readPersistedSource: async (roomId: string) => {
				assert.equal(roomId, "room-1");
				return row;
			},
		});
		assert.deepEqual(response, {
			status: 200, body: { ok: true, outcome, sourceGeneration: 2 },
		});
	}
});

test("a confirmed close retires late video delivery without claiming the video was saved", async () => {
	const ended_at = "2026-12-06T05:29:09.326731+00:00";
	for (const row of [
		{ ...persistedEndedSource, ended_at, source_generation: 1 },
		{ ...persistedEndedSource, ended_at, source_generation: null, source_provider: null },
		{ ...persistedEndedSource, ended_at, video_fingerprint: "youtube|different" },
	]) {
		const response = await handleInternalRoomSourcePost({
			authorization: "Bearer correct", secret: "correct", roomId: "room-1",
			readJson: async () => callback,
			persist: async () => { throw new RoomSourcePersistenceError("ended"); },
			readPersistedSource: async () => row,
		});
		assert.deepEqual(response, { status: 200, body: {
			ok: true, outcome: "room_ended", roomId: "room-1", sourceGeneration: 2, endedAt: ended_at,
		} });
	}
});

test("without exact closure or persistence proof the delivery stays retryable", async () => {
	const rows = [
		null,
		{ ...persistedEndedSource, room_id: "another-room", ended_at: "2026-12-06T00:00:00Z" },
		{ ...persistedEndedSource, status: "live", ended_at: "2026-12-06T00:00:00Z" },
		{ ...persistedEndedSource, source_generation: 1, ended_at: "invalid" },
		{ ...persistedEndedSource, source_generation: 1 },
		{ ...persistedEndedSource, source_generation: null, source_provider: null },
		{ ...persistedEndedSource, source_generation: "2" },
		{ ...persistedEndedSource, source_generation: Number.MAX_SAFE_INTEGER + 1 },
		{ ...persistedEndedSource, source_url: "https://www.youtube.com/watch?v=M7lc1UVf-VE", video_fingerprint: "youtube|M7lc1UVf-VE" },
		{ ...persistedEndedSource, source_generation: 3, source_provider: "crunchyroll", source_url: "https://www.crunchyroll.com/watch/G8WUNM123", video_fingerprint: "crunchyroll|watch/G8WUNM123" },
		{ ...persistedEndedSource, video_fingerprint: "youtube|wrong" },
	];
	for (const row of rows) {
		const response = await handleInternalRoomSourcePost({
			authorization: "Bearer correct", secret: "correct", roomId: "room-1",
			readJson: async () => callback,
			persist: async () => { throw new RoomSourcePersistenceError("ended"); },
			readPersistedSource: async () => row,
		});
		assert.deepEqual(response, { status: 409, body: { error: "Room has ended", code: "ROOM_ENDED" } });
	}
});

test("reconciliation does not reinterpret other errors or leak read failures", async () => {
	let reads = 0;
	for (const kind of ["conflict", "unexpected", "ended"] as const) {
		const response = await handleInternalRoomSourcePost({
			authorization: "Bearer correct", secret: "correct", roomId: "room-1",
			readJson: async () => callback,
			persist: async () => { throw new RoomSourcePersistenceError(kind); },
			readPersistedSource: async () => { reads++; throw new Error("private database detail"); },
		});
		assert.notEqual(response.status, 200);
		assert.equal(JSON.stringify(response).includes("private database detail"), false);
	}
	assert.equal(reads, 1);
});

test('Prime creation, durable read and callback arguments retain the exact observed route',()=>{
 const id='0IUGS56V361WRU60PCC5XH5D8Z',sourceUrl=`https://www.primevideo.com/detail/${id}`;
 const primeNavigation={contentId:id,routes:[{url:'https://www.amazon.com/gp/video/detail/B0FX2ZCPFK',observedAt:'2026-11-16T00:00:00Z'}]};
 const columns=roomSourceCreationColumns({sourceUrl,sourceProvider:'primevideo',videoFingerprint:`primevideo|detail/${id}`,primeNavigation});
 assert.deepEqual(columns.prime_navigation,primeNavigation);
 const durable=deriveDurableRoomSource(columns)!;
 assert.deepEqual(durable.source.primeNavigation,primeNavigation);
 assert.deepEqual(roomSourcePersistenceRpcArguments({roomId:'room',sourceGeneration:1,source:durable.source}).p_prime_navigation,primeNavigation);
 assert.equal(deriveDurableRoomSource({...columns,prime_navigation:{...primeNavigation,contentId:'B'.repeat(26)}}),null);
});

test("Disney+ invite redirects use current canonical playback and the exact room hash", () => {
  const id = "c6a0a3b3-587e-4bc2-964b-d01700582d91";
  const columns = roomSourceCreationColumns({
    sourceUrl: `https://www.disneyplus.com/pt-br/play/${id.toUpperCase()}?tracking=1`,
  });
  assert.equal(columns.source_provider, "disneyplus");
  const source = deriveDurableRoomSource(columns)?.source;
  assert.equal(buildRoomSourceLaunchUrl(source, "room-123"), `https://www.disneyplus.com/play/${id}#anidachiRoom=room-123`);
  assert.throws(() => roomSourceCreationColumns({ sourceUrl: `https://www.disneyplus.com/browse/entity-${id}` }));
});

test("HBO Max invite redirects use current canonical playback and the exact room hash", () => {
  const id = "c6a0a3b3-587e-4bc2-964b-d01700582d91";
  const columns = roomSourceCreationColumns({
    sourceUrl: `https://www.hbomax.com/video/watch/${id.toUpperCase()}?tracking=1`,
  });
  assert.equal(columns.source_provider, "hbomax");
  const source = deriveDurableRoomSource(columns)?.source;
  assert.equal(buildRoomSourceLaunchUrl(source, "room-123"), `https://www.hbomax.com/video/watch/${id}#anidachiRoom=room-123`);
  assert.throws(() => roomSourceCreationColumns({ sourceUrl: `https://www.hbomax.com/show/${id}` }));
});
