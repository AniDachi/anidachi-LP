import {
	evictDurableObject,
	reset,
	runDurableObjectAlarm,
	runInDurableObject,
} from "cloudflare:test";
import { env } from "cloudflare:workers";
import {
	EMPTY_ROOM_TIMEOUT_MS,
	ROOM_HISTORY_OFFLINE_GRACE_SECONDS,
	type Participant,
	type ServerEvent,
	ServerEventSchema,
 RoomMediaCapabilityLeaseSchema,
	canonicalizeRoomSourceUrl,
	createEmptyRoomEndEventId,
} from "@anidachi/protocol";
import { jwtVerify } from "jose";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { signRoomTokenForTest } from "../../src/auth";
import { observeRoomStorage } from "../helpers/room-storage-profile";
import { readStoredRoomMeter } from "../../src/room-persistence";
import { roomUsageSummary, type RoomMeterState } from "../../src/room-metering";
import type { Free20AccountingState } from "../../src/free20-room-accounting";
import type { RoomPolicyState } from "../../src/room-capability";
import type { RoomTerminalIntent } from "../../src/room-terminal";
import type { EndedRoomTombstone } from "../../src/room-lifecycle";
import type { Env } from "../../src/index";

// White-box recovery/storage probes; normal activity still goes through real WS handlers.
function free20Room(instance: unknown) {
 return instance as {
  env: Env; roomMeter: RoomMeterState; roomPolicy: RoomPolicyState;
  free20Accounting: Free20AccountingState; terminalIntent: RoomTerminalIntent;
  endedTombstone: EndedRoomTombstone | null;
  serviceRoomPolicy(now: number): Promise<void>; runAlarmExclusive(): Promise<void>;
  currentRoomSnapshot(): Extract<ServerEvent, { type: "ROOM_SNAPSHOT" }>;
 };
}

const TEST_SECRET_ENV = { ANIDACHI_JWT_SECRET: "anidachi-runtime-test-secret" };
const INTERNAL_SECRET = "anidachi-runtime-internal-secret";
const ROOM_LIFECYCLE_META_KEY = "room_lifecycle";
const ROOM_SOURCE_ACKNOWLEDGED_GENERATION_KEY =
	"room_source_acknowledged_generation_v1";
const ROOM_SOURCE_PENDING_KEY = "room_source_pending_v1";
const PARTICIPANT_DISCONNECT_KEY = "participant_disconnects_v1";
const runtimeFetch = fetch;
beforeEach(() => stubWebFetch(runtimeFetch));

// These tests isolate existing lifecycle callbacks. Admission has dedicated
// denial, timeout and cutover-race coverage in paid-hosting-transition-runtime.
function stubWebFetch(callback: typeof fetch, dailyRoomId?: string) {
 vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(String(input));
  const match = url.pathname.match(/^\/api\/internal\/rooms\/([^/]+)\/admission$/);
  if (url.origin === "https://web.internal" && match) return Response.json({ roomId: decodeURIComponent(match[1]!), roomGeneration: 1, allowed: true, ...(decodeURIComponent(match[1]!) === dailyRoomId ? { hostingTimeMode: "daily_free20" } : {}) });
  return callback(input, init);
 });
}

function stubSuccessfulWebFinalization() {
	const callbackFetch = vi.fn(
		async (input: RequestInfo | URL, init?: RequestInit) => {
		if (String(input).endsWith("/source")) {
				const body = JSON.parse(String(init?.body)) as {
					sourceGeneration: number;
				};
			return Response.json({
				ok: true,
				outcome: "persisted",
				sourceGeneration: body.sourceGeneration,
			});
		}
		return Response.json({ ok: true, usageFinalized: true });
		},
	);
	stubWebFetch(callbackFetch);
	return callbackFetch;
}

afterEach(async () => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	await reset();
});

const recoveryGuest = "22222222-2222-4222-8222-222222222222";
const recoveryOwner = "11111111-1111-4111-8111-111111111111";
async function probe(stub: DurableObjectStub, roomId: string, session = "v2-session-0", secret = INTERNAL_SECRET, member?: string) {
  if (roomId === "cold-host" || roomId === "lost-receipt") await runInDurableObject(stub, async instance => {
    const runtime = instance as unknown as { env: Env };
    runtime.env = { ...runtime.env, ANIDACHI_ENV: "local", ANIDACHI_WEB_INTERNAL_BASE_URL: "http://127.0.0.1:3003" };
  });
  return stub.fetch("https://room.internal/internal/reconcile-participant", {
    method: "POST", headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
    body: JSON.stringify({ roomId, role: member ? "member" : "host", userId: member ?? recoveryOwner, participantSessionId: session,
      claimedAt: "2026-12-01T12:00:00.123456+00:00", probeAt: new Date().toISOString() }),
  });
}
async function ageAbsence(stub: DurableObjectStub) {
  await runInDurableObject(stub, async (_, state) => {
    const old = await state.storage.get<{identity: string}>("host_absent_v1");
    expect(old).toBeDefined();
    await state.storage.put("host_absent_v1", { ...old, since: Date.now() - 61000 });
  });
}

describe("missing host recovery", () => {
  it("requires internal authorization, exact room and two spaced observations of the same claim", async () => {
    const roomId = "cold-host";
    const ns = (env as unknown as Env).ROOMS;
    const stub = ns.get(ns.idFromName(roomId));
    const finish = vi.fn(async () => Response.json({ outcome: "ended" }));
    vi.stubGlobal("fetch", finish);
    expect((await probe(stub, roomId, "s", "wrong")).status).toBe(401);
    expect((await probe(stub, "different")).status).toBe(400);
    expect((await probe(stub, roomId)).status).toBe(204);
    await probe(stub, roomId);
    await ageAbsence(stub);
    await probe(stub, roomId, "replacement");
    expect(finish).not.toHaveBeenCalled();
    await ageAbsence(stub);
    await evictDurableObject(stub);
    expect((await probe(stub, roomId, "replacement")).status).toBe(204);
    expect(finish).toHaveBeenCalledTimes(1);
  });

  it("keeps the exact pending SQL receipt across failure and eviction", async () => {
    const roomId = "lost-receipt";
    const ns = (env as unknown as Env).ROOMS;
    const stub = ns.get(ns.idFromName(roomId));
    const sent: string[] = [];
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      sent.push(String(init.body));
      return sent.length === 1 ? new Response(null, {status:503}) : Response.json({outcome:"ended"});
    });
    await probe(stub, roomId);
    await ageAbsence(stub);
    expect((await probe(stub, roomId)).status).toBe(503);
    await evictDurableObject(stub);
    expect((await probe(stub, roomId)).status).toBe(204);
    expect(sent).toHaveLength(2);
    expect(sent[1]).toBe(sent[0]);
  }, 15000);
});

describe("first host admission", () => {
  const owner = "b0897822-7da2-41ec-9126-8b61272826ed";
  for (const outcome of ["confirmed", "stale", "unavailable"] as const) {
    it(`confirms a real host JOIN before sending its first snapshot: ${outcome}`, async () => {
      const roomId = `host-admission-${outcome}`;
      const ns = (env as unknown as { ROOMS: DurableObjectNamespace }).ROOMS;
      const stub = ns.get(ns.idFromName(roomId));
      const confirmations: unknown[] = [];
      vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
        const path = new URL(String(input)).pathname;
        if (path.endsWith("/admission")) return Response.json({ roomId, roomGeneration: 1, allowed: true, confirmHostJoin: true });
        if (path.endsWith("/host-joined")) {
          confirmations.push(JSON.parse(String(init?.body)));
          if (outcome === "unavailable") return new Response(null, { status: 503 });
          return Response.json({ confirmed: outcome === "confirmed" });
        }
        return runtimeFetch(input, init);
      });
      const session = { roomId, role: "host" as const, userId: owner, sessionId: "first-host" };
      const opened = await openRoomSocket(stub, session);
      opened.close();
      expect(confirmations).toEqual([]);
      const client = await connectRoomClient(stub, session);
      if (outcome === "confirmed") {
        await client.waitFor(e => e.type === "ROOM_SNAPSHOT", "confirmed host");
      } else {
        await client.waitForClose(outcome === "stale" ? 4002 : 1011, "host admission failed");
        expect(client.hasEvent(e => e.type === "ROOM_SNAPSHOT")).toBe(false);
      }
      expect(confirmations).toEqual([{ userId: owner, participantSessionId: "first-host" }]);
    });
  }
});

describe("RoomDurableObject independent presence", () => {
	const ids = [
		"a4444444-4444-4444-8444-444444444441",
		"a4444444-4444-4444-8444-444444444442",
		"a4444444-4444-4444-8444-444444444443",
	];
	const pendingKey = "room_presence_pending_v1";
	const makeStub = (roomId: string) => {
		const ns = (env as unknown as { ROOMS: DurableObjectNamespace }).ROOMS;
		return ns.get(ns.idFromName(roomId));
	};
	const joined = async (
		stub: DurableObjectStub,
		roomId: string,
		index: number,
		sessionId = `presence-${index}`,
	) => {
		const client = await connectRoomClient(stub, {
			roomId,
			userId: ids[index]!,
			role: index === 0 ? "host" : "member",
			sessionId,
		});
		await client.waitFor(
			(e) => e.type === "ROOM_SNAPSHOT",
			"confirmed presence join",
		);
		return client;
	};
	const pending = (stub: DurableObjectStub) =>
		runInDurableObject(
			stub,
			async (_instance, state) =>
				await state.storage.get<{
					pending: Array<{
						evidence: { participants: Array<{ userId: string }> };
						nextAttemptAt: number;
						attempts: number;
					}>;
				}>(pendingKey),
		);
	it("unresolved presence delivery does not block another committed JOIN or terminal END", async () => {
		const roomId = `presence-unresolved-${crypto.randomUUID()}`;
		const stub = makeStub(roomId);
		let release!: () => void;
		const gate = new Promise<void>((resolve) => {
			release = resolve;
		});
		let presenceCalls = 0;
		stubWebFetch(vi.fn(async (input: RequestInfo | URL) => {
				if (String(input).endsWith("/presence-evidence")) {
					presenceCalls++;
					await gate;
					return Response.json({ accepted: true });
				}
				return Response.json({ ok: true, usageFinalized: true });
			}),
		);
		try {
			await joined(stub, roomId, 0);
			await joined(stub, roomId, 1);
			await vi.waitFor(() => expect(presenceCalls).toBe(1));
			await joined(stub, roomId, 2);
			const ended = await Promise.race([
				endRoom(stub, { endedAt: Date.now(), reason: "host_ended" }),
				sleep(1000).then(() => {
					throw new Error("presence blocked END");
				}),
			]);
			expect(ended.status).toBe(200);
			await ended.json();
			expect((await pending(stub))?.pending.length).toBeGreaterThan(0);
		} finally {
			release();
		}
	});
	it("failed evidence survives forced wake and late terminal retry, then clears its alarm", async () => {
		const roomId = `presence-wake-${crypto.randomUUID()}`;
		const stub = makeStub(roomId);
		let fail = true;
		let calls = 0;
		stubWebFetch(vi.fn(async (input: RequestInfo | URL) => {
				if (String(input).endsWith("/presence-evidence")) {
					calls++;
					if (fail) throw new Error("offline");
					return Response.json({ accepted: true });
				}
				return Response.json({ ok: true, usageFinalized: true });
			}),
		);
		const host = await joined(stub, roomId, 0);
		const guest = await joined(stub, roomId, 1);
		await vi.waitFor(() => expect(calls).toBe(1));
		expect((await pending(stub))?.pending[0]?.attempts).toBe(1);
		await (
			await endRoom(stub, { endedAt: Date.now(), reason: "host_ended" })
		).json();
		host.close();
		guest.close();
		await sleep(40);
		await evictDurableObject(stub, { webSockets: "hibernate" });
		fail = false;
		await runInDurableObject(stub, async (_instance, state) => {
			const value = await state.storage.get<{
				pending: Array<{ nextAttemptAt: number }>;
			}>(pendingKey);
			for (const item of value!.pending) item.nextAttemptAt = Date.now() - 1;
			await state.storage.put(pendingKey, value);
			await state.storage.setAlarm(Date.now());
		});
		await runDurableObjectAlarm(stub);
		await vi.waitFor(async () =>
			expect((await pending(stub))?.pending).toHaveLength(0),
		);
		expect(calls).toBe(2);
		expect(
			await runInDurableObject(stub, (_instance, state) =>
				state.storage.getAlarm(),
			),
		).toBeNull();
	});
	it("pre-JOIN admissions and disconnected grace participants never form a pair; replacement close stays stale", async () => {
		const roomId = `presence-live-${crypto.randomUUID()}`;
		const stub = makeStub(roomId);
		const bodies: unknown[] = [];
		stubWebFetch(vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
				if (String(input).endsWith("/presence-evidence")) {
					bodies.push(JSON.parse(String(init?.body)));
					return Response.json({ accepted: true });
				}
				return Response.json({
					ok: true,
					usageFinalized: true,
					outcome: "departed",
				});
			}),
		);
		const host = await joined(stub, roomId, 0);
		const prejoin = await openRoomSocket(stub, {
			roomId,
			userId: ids[1]!,
			role: "member",
			sessionId: "pending",
		});
		await sleep(40);
		expect(bodies).toHaveLength(0);
		prejoin.close();
		const guest = await joined(stub, roomId, 1);
		await vi.waitFor(() => expect(bodies).toHaveLength(1));
		guest.close();
		await sleep(80);
		await evictDurableObject(stub, { webSockets: "hibernate" });
		await joined(stub, roomId, 2);
		await vi.waitFor(() => expect(bodies).toHaveLength(2));
		expect(
			(
				bodies[1] as { participants: Array<{ userId: string }> }
			).participants.map((p) => p.userId),
		).toEqual([ids[0], ids[2]]);
		const replacement = await joined(stub, roomId, 0, "replacement");
		host.close();
		await sleep(50);
		replacement.send({ type: "PING", roomId, sentAt: 42 });
		await replacement.waitFor(
			(e) => e.type === "PONG",
			"replacement survives stale close",
		);
		replacement.close();
	});
});

describe("RoomDurableObject WebSocket hibernation", () => {
	it("rejects subject admission capacity before retaining a third pre-JOIN socket", async () => {
		const roomId = `runtime-admission-capacity-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const first = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});
		const second = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});
		const token = await roomToken(roomId, "member", "member-1");

		const rejected = await stub.fetch(
			`https://room.test/?roomToken=${encodeURIComponent(token)}`,
			{ headers: { Upgrade: "websocket" } },
		);
		expect(rejected.status).toBe(429);
		expect(
			await runInDurableObject(
				stub,
				(_instance, state) => state.getWebSockets().length,
			),
		).toBe(2);

		first.close();
		second.close();
	});

	it("releases pending admission after a socket error", async () => {
		const roomId = `runtime-admission-rehydrate-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const first = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});
		const second = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});

		await runInDurableObject(stub, async (instance, state) => {
			const socket = state.getWebSockets()[0];
			if (!socket) throw new Error("expected pending socket");
			await (
				instance as {
					webSocketError(socket: WebSocket, error: unknown): Promise<void>;
				}
			).webSocketError(socket, new Error("test socket error"));
		});
		const replacement = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});

		first.close();
		second.close();
		replacement.close();
	});

	it("releases pending admission after a socket close", async () => {
		const roomId = `runtime-admission-close-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const first = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});
		const second = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});

		first.close();
		await sleep(50);
		const replacement = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});

		second.close();
		replacement.close();
	});

	it("keeps a subject control budget across a close-gap replacement", async () => {
		const roomId = `runtime-admission-rate-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const original = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "member-1",
		});
		for (let index = 0; index < 39; index += 1) {
			original.send({ type: "PING", roomId, sentAt: index });
		}
		await sleep(50);
		original.close();
		await sleep(900);
		const replacement = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "replacement-session",
			userId: "member-1",
		});
		replacement.send({ type: "PING", roomId, sentAt: 99 });
		await replacement.waitFor(
			(event) => event.type === "ERROR" && event.code === "RATE_LIMITED",
			"replacement shares subject control budget",
		);
		replacement.close();
	});

	it("issues private history authority after durable join and refreshes it after hibernation", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-history-authority-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-history-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-history-session",
			userId: "guest-user",
		});

		const hostInitial = await host.waitFor(
			(event) =>
				event.type === "ROOM_HISTORY_AUTHORITY" &&
				event.participantSessionId === "host-history-session",
			"host initial history authority",
		);
		const guestInitial = await guest.waitFor(
			(event) =>
				event.type === "ROOM_HISTORY_AUTHORITY" &&
				event.participantSessionId === "guest-history-session",
			"guest initial history authority",
		);
		expect(hostInitial).toMatchObject({
			type: "ROOM_HISTORY_AUTHORITY",
			roomId,
			participantSessionId: "host-history-session",
			roomGeneration: 1,
			sourceGeneration: 1,
		});
		expect(guestInitial).toMatchObject({
			type: "ROOM_HISTORY_AUTHORITY",
			roomId,
			participantSessionId: "guest-history-session",
			roomGeneration: 1,
			sourceGeneration: 1,
		});
		if (hostInitial.type !== "ROOM_HISTORY_AUTHORITY") {
			throw new Error("Expected host history authority");
		}
		const { payload, protectedHeader } = await jwtVerify(
			hostInitial.attestation,
			new TextEncoder().encode(TEST_SECRET_ENV.ANIDACHI_JWT_SECRET),
			{
				algorithms: ["HS256"],
				issuer: "anidachi-worker",
				audience: "anidachi-web-history",
				requiredClaims: ["exp", "iat", "jti"],
			},
		);
		expect(protectedHeader).toEqual({ alg: "HS256" });
		expect(payload.exp).toBe(payload.iat! + ROOM_HISTORY_OFFLINE_GRACE_SECONDS);
		expect(payload.jti).toMatch(
			/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
		);
		expect(
			host.hasEvent(
			(event) =>
				event.type === "ROOM_HISTORY_AUTHORITY" &&
				event.participantSessionId === "guest-history-session",
			),
		).toBe(false);

		await evictDurableObject(stub, { webSockets: "hibernate" });
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState(
				"crunchyroll|watch/history-authority",
				"https://www.crunchyroll.com/watch/history-authority",
			),
			source: sourceDescriptor(
				"crunchyroll|watch/history-authority",
				"History Authority Episode",
				"https://www.crunchyroll.com/watch/history-authority",
			),
		});

		await guest.waitFor(
			(event) =>
				event.type === "SOURCE_CHANGED" && event.sourceGeneration === 2,
			"restored source change",
		);
		const hostNext = await host.waitFor(
			(event) =>
				event.type === "ROOM_HISTORY_AUTHORITY" &&
				event.participantSessionId === "host-history-session" &&
				event.sourceGeneration === 2,
			"host refreshed history authority",
		);
		const guestNext = await guest.waitFor(
			(event) =>
				event.type === "ROOM_HISTORY_AUTHORITY" &&
				event.participantSessionId === "guest-history-session" &&
				event.sourceGeneration === 2,
			"guest refreshed history authority",
		);
		expect(hostNext).toMatchObject({ roomGeneration: 1, sourceGeneration: 2 });
		expect(guestNext).toMatchObject({ roomGeneration: 1, sourceGeneration: 2 });

		const hostReconnect = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-history-session",
			userId: "host-user",
		});
		await expect(
			hostReconnect.waitFor(
				(event) =>
					event.type === "ROOM_HISTORY_AUTHORITY" &&
					event.participantSessionId === "host-history-session" &&
					event.sourceGeneration === 2,
				"same-session reconnect history authority",
			),
		).resolves.toMatchObject({ roomGeneration: 1, sourceGeneration: 2 });

		host.close();
		hostReconnect.close();
		guest.close();
	});

	it.each([
		"https://www.netflix.com/watch/81234567",
		"https://www.crunchyroll.com/de/watch/G8WUNM123/pilot",
		"https://www.disneyplus.com/pt-br/play/120ae1e6-2240-4924-a4ce-f8de6e28b0b1",
		"https://play.max.com/br/pt-br/video/watch/4d269596-6871-4419-892a-ca2b801d447d",
		"https://www.primevideo.com/detail/0AAAAAAAAAAAAAAAAAAAAAAAAA",
		"https://www.youtube.com/watch?v=dQw4w9WgXcQ",
	])("sends an explicit gather only to current guests for %s", async url => {
		const parsed = canonicalizeRoomSourceUrl(url);
		if (!parsed.ok) throw new Error(parsed.code);
		const source = { ...parsed.source, title: "Episode" };
		const roomId = crypto.randomUUID();
		const rooms = (env as unknown as { ROOMS: DurableObjectNamespace }).ROOMS;
		const stub = rooms.get(rooms.idFromName(roomId));
		stubWebFetch(async () => Response.json({ ok: true, outcome: "persisted", sourceGeneration: 2 }));
		const connect = (role: "host" | "member", id: string) => connectRoomClient(stub, { roomId, role, userId: id, sessionId: id + "-session" });
		const host = await connect("host", "host");
		const guest = await connect("member", "guest");
		const state = { ...playbackState(source.videoFingerprint, source.sourceUrl), hostSurface: "player" as const, playing: false };
		host.send({ type: "HOST_STATE", roomId, source, state });
		const ordinary = await guest.waitFor(e => e.type === "HOST_STATE" && e.state.hostTime === 42, "ordinary playback");
		expect(ordinary).not.toHaveProperty("syncGuests");
		host.send({ type: "HOST_STATE", roomId, source, state: { ...state, hostTime: 47 }, syncGuests: true });
		const gather = await guest.waitFor(e => e.type === "HOST_STATE" && e.state.hostTime === 47, "live gather");
		expect(gather).toMatchObject({ syncGuests: true, state: { playing: false, videoFingerprint: source.videoFingerprint } });
		const lateGuest = await connect("member", "late");
		const snapshot = await lateGuest.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.hostState?.hostTime === 47, "ordinary late join");
		expect(snapshot).not.toHaveProperty("syncGuests");
		expect(snapshot).not.toHaveProperty("hostState.syncGuests");
		lateGuest.close();
		guest.close();
		host.close();
	});

	it("broadcasts canonical source state without waiting for serialized Web delivery", async () => {
		const roomId = `runtime-source-queue-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		let releaseFirstSource: () => void = () => {};
		const firstSourceGate = new Promise<void>((resolve) => {
			releaseFirstSource = resolve;
		});
		const sourceBodies: Array<{ sourceGeneration: number }> = [];
		const callbackFetch = vi.fn(
			async (input: RequestInfo | URL, init?: RequestInit) => {
			if (!String(input).endsWith("/source")) {
				return Response.json({ ok: true, usageFinalized: true });
			}
				const body = JSON.parse(String(init?.body)) as {
					sourceGeneration: number;
				};
			sourceBodies.push(body);
			if (sourceBodies.length === 1) await firstSourceGate;
			return Response.json({
				ok: true,
				outcome: "persisted",
				sourceGeneration: body.sourceGeneration,
			});
			},
		);
		stubWebFetch(callbackFetch);
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-source-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-source-session",
			userId: "guest-user",
		});

		const firstUrl = "https://youtu.be/dQw4w9WgXcQ?feature=share";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("youtube|/dQw4w9WgXcQ", firstUrl),
			source: youtubeSourceDescriptor(
				"youtube|/dQw4w9WgXcQ",
				"First video",
				firstUrl,
			),
		});
		const changed = await guest.waitFor(
			(event) =>
				event.type === "SOURCE_CHANGED" && event.sourceGeneration === 2,
			"canonical source broadcast before callback",
		);
		expect(changed).toMatchObject({
			type: "SOURCE_CHANGED",
			hostState: {
				sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
				videoFingerprint: "youtube|dQw4w9WgXcQ",
			},
			source: {
				sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
				videoFingerprint: "youtube|dQw4w9WgXcQ",
				title: "First video",
			},
		});

		host.send({
			type: "HOST_STATE",
			roomId,
			syncGuests: true,
			state: {
				...playbackState("youtube|/dQw4w9WgXcQ", firstUrl),
				hostTime: 84,
			},
			source: youtubeSourceDescriptor(
				"youtube|/dQw4w9WgXcQ",
				"First video",
				firstUrl,
			),
		});
		expect(await guest.waitFor(
      event => event.type === "HOST_STATE" && event.state.hostTime === 84,
      "live host sync during slow callback",
    )).toMatchObject({ syncGuests: true });
		expect(sourceBodies).toHaveLength(1);

		const nextUrl = "https://youtu.be/M7lc1UVf-VE";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("youtube|/M7lc1UVf-VE", nextUrl),
			source: youtubeSourceDescriptor(
				"youtube|/M7lc1UVf-VE",
				"Next video",
				nextUrl,
			),
		});
		await guest.waitFor(
			(event) =>
				event.type === "SOURCE_CHANGED" && event.sourceGeneration === 3,
			"coalesced newer source broadcast",
		);
		expect(sourceBodies).toHaveLength(1);

		releaseFirstSource();
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingSource === null && sourceBodies.length === 2,
			"serialized latest source acknowledgement",
			3_000,
		);
		expect(sourceBodies.map((body) => body.sourceGeneration)).toEqual([2, 3]);

		host.close();
		guest.close();
	});

	it("rejects malicious and cross-provider source changes before runtime mutation", async () => {
		const roomId = `runtime-source-reject-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const callbackFetch = stubSuccessfulWebFinalization();
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-reject-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-reject-session",
			userId: "guest-user",
		});
		const maliciousUrl = "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ";

		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("youtube|dQw4w9WgXcQ", maliciousUrl),
			source: youtubeSourceDescriptor(
				"youtube|dQw4w9WgXcQ",
				"Malicious source",
				maliciousUrl,
			),
		});
		await host.waitFor(
			(event) => event.type === "ERROR" && event.code === "INVALID_SOURCE",
			"malicious source rejection",
		);
		expect(await readRoomRuntime(stub)).toMatchObject({ pendingSource: null });
		expect(callbackFetch).not.toHaveBeenCalled();
		expect(guest.hasEvent((event) => event.type === "SOURCE_CHANGED")).toBe(
			false,
		);

		const youtubeUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("youtube|dQw4w9WgXcQ", youtubeUrl),
			source: youtubeSourceDescriptor(
				"youtube|dQw4w9WgXcQ",
				"Valid source",
				youtubeUrl,
			),
		});
		await guest.waitFor(
			(event) =>
				event.type === "SOURCE_CHANGED" && event.sourceGeneration === 2,
			"valid provider initialization",
		);
		await waitForRoomRuntime(
			stub,
			(value) =>
				value.pendingSource === null && callbackFetch.mock.calls.length === 1,
			"valid source delivery",
		);

		const crunchyrollUrl = "https://www.crunchyroll.com/watch/G8WUNM123";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("crunchyroll|watch/G8WUNM123", crunchyrollUrl),
			source: sourceDescriptor(
				"crunchyroll|watch/G8WUNM123",
				"Cross-provider source",
				crunchyrollUrl,
			),
		});
		await host.waitFor(
			(event) =>
				event.type === "ERROR" && event.code === "SOURCE_PROVIDER_MISMATCH",
			"cross-provider source rejection",
		);
		expect(callbackFetch).toHaveBeenCalledTimes(1);
		expect(await readRoomRuntime(stub)).toMatchObject({ pendingSource: null });

		host.close();
		guest.close();
	});

	it("retries a transient source failure after hibernation and restores it to late joiners", async () => {
		const roomId = `runtime-source-retry-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const callbackOrder: string[] = [];
		let sourceAttempt = 0;
		let releaseAlarmSource: () => void = () => {};
		const alarmSourceGate = new Promise<void>((resolve) => {
			releaseAlarmSource = resolve;
		});
		const callbackFetch = vi.fn(
			async (input: RequestInfo | URL, init?: RequestInit) => {
			if (String(input).endsWith("/source")) {
				sourceAttempt += 1;
				callbackOrder.push(`source:${sourceAttempt}`);
					const body = JSON.parse(String(init?.body)) as {
						sourceGeneration: number;
					};
				if (sourceAttempt === 1) {
					return Response.json({ error: "temporary" }, { status: 503 });
				}
				if (sourceAttempt === 2) await alarmSourceGate;
				return Response.json({
					ok: true,
					outcome: "persisted",
					sourceGeneration: body.sourceGeneration,
				});
			}
			callbackOrder.push("ended");
			return Response.json({ ok: true, usageFinalized: true });
			},
		);
		stubWebFetch(callbackFetch);
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-retry-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-retry-session",
			userId: "guest-user",
		});
		const sourceUrl =
			"https://www.crunchyroll.com/ru/watch/G8WUNM123/episode-one";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("crunchyroll|watch/G8WUNM123", sourceUrl),
			source: sourceDescriptor(
				"crunchyroll|watch/G8WUNM123",
				"Retry episode",
				sourceUrl,
			),
		});
		await host.waitFor(
			(event) =>
				event.type === "SOURCE_CHANGED" && event.sourceGeneration === 2,
			"source initialization",
		);
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingSource?.attempts === 1,
			"first failed source attempt",
		);

		await deferSourceRetry(stub);
		await evictDurableObject(stub, { webSockets: "hibernate" });
		await makeSourceRetryDue(stub);
		const alarm = runDurableObjectAlarm(stub);
		const callbackDeadline = Date.now() + 1_500;
		while (sourceAttempt < 2 && Date.now() < callbackDeadline) await sleep(10);
		expect(sourceAttempt).toBe(2);
		host.send({
			type: "HOST_STATE",
			roomId,
			state: {
				...playbackState("crunchyroll|watch/G8WUNM123", sourceUrl),
				hostTime: 84,
			},
			source: sourceDescriptor(
				"crunchyroll|watch/G8WUNM123",
				"Retry episode",
				sourceUrl,
			),
		});
		await guest.waitFor(
			(event) => event.type === "HOST_STATE" && event.state.hostTime === 84,
			"playback while alarm source callback is pending",
		);
		releaseAlarmSource();
		expect(await alarm).toBe(true);
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingSource === null,
			"successful source alarm retry",
		);
		expect(callbackOrder).toEqual(["source:1", "source:2"]);

		const lateJoiner = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "late-source-session",
			userId: "late-user",
		});
		const snapshot = await lateJoiner.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT" && event.sourceGeneration === 2,
			"late joiner restored source snapshot",
		);
		expect(snapshot).toMatchObject({
			hostState: {
				sourceUrl: "https://www.crunchyroll.com/watch/G8WUNM123",
				videoFingerprint: "crunchyroll|watch/G8WUNM123",
			},
			source: {
				sourceUrl: "https://www.crunchyroll.com/watch/G8WUNM123",
				title: "Retry episode",
			},
		});
		host.close();
		guest.close();
		lateJoiner.close();
	});

	it("force-attempts the latest source before explicit room end", async () => {
		const roomId = `runtime-source-end-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const callbackOrder: string[] = [];
		let allowSourceSuccess = false;
		const callbackFetch = vi.fn(
			async (input: RequestInfo | URL, init?: RequestInit) => {
			if (String(input).endsWith("/source")) {
				callbackOrder.push("source");
				if (!allowSourceSuccess) {
					return Response.json({ error: "temporary" }, { status: 503 });
				}
					const body = JSON.parse(String(init?.body)) as {
						sourceGeneration: number;
					};
				return Response.json({
					ok: true,
					outcome: "persisted",
					sourceGeneration: body.sourceGeneration,
				});
			}
			callbackOrder.push("ended");
			return Response.json({ ok: true, usageFinalized: true });
			},
		);
		stubWebFetch(callbackFetch);
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-end-source-session",
			userId: "host-user",
		});
		const sourceUrl = "https://www.crunchyroll.com/watch/end-source";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("crunchyroll|watch/end-source", sourceUrl),
			source: sourceDescriptor(
				"crunchyroll|watch/end-source",
				"End source episode",
				sourceUrl,
			),
		});
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingSource?.attempts === 1,
			"initial source delivery failure",
		);

		const failed = await endRoom(stub, {
			endedAt: 2_000,
			reason: "host_ended",
		});
		expect(failed.status).toBe(502);
		expect(callbackOrder).toEqual(["source", "source"]);
		expect(await readRoomRuntime(stub)).toMatchObject({
			pendingSource: { attempts: 2 },
			tombstone: null,
		});

		allowSourceSuccess = true;
		const premature = await endRoom(stub, {
			endedAt: 2_000,
			reason: "host_ended",
		});
		expect(premature.status).toBe(502);
		await premature.text();
		expect(callbackOrder).toEqual(["source", "source"]);
		// User retries cannot bypass the persisted source backoff.
		vi.spyOn(Date, "now").mockReturnValue(await runInDurableObject(stub, async(_instance,state)=>(await state.storage.get<any>("room_terminal_intent_v1")).nextAttemptAt));
		const completed = await endRoom(stub, {
			endedAt: 2_000,
			reason: "host_ended",
		});
		expect(completed.status).toBe(200);
		expect(callbackOrder).toEqual(["source", "source", "source", "ended"]);
		expect(await readRoomRuntime(stub)).toMatchObject({ pendingSource: null });
		host.close();
	});

	it.each(["persisted", "room_ended"] as const)("bounds terminal retries across restart until a verified %s receipt", async (outcome) => {
		const roomId = `runtime-terminal-source-backoff-${crypto.randomUUID()}`;
		const ns = (env as unknown as { ROOMS: DurableObjectNamespace }).ROOMS;
		const stub = ns.get(ns.idFromName(roomId));
		let sourceAttempts = 0;
		let finalizations = 0;
		let allowSourceSuccess = false;
		stubWebFetch(async (input, init) => {
			if (String(input).endsWith("/source")) {
				sourceAttempts++;
				const body = JSON.parse(String(init?.body));
				return allowSourceSuccess
					? Response.json({
						ok: true, outcome, sourceGeneration: body.sourceGeneration,
						...(outcome === "room_ended" ? { roomId, endedAt: "2026-12-06T05:29:09Z" } : {}),
					})
					: Response.json({ error: "Room has ended", code: "ROOM_ENDED" }, { status: 409 });
			}
			if (String(input).endsWith("/ended")) {
				finalizations++;
				if (outcome === "room_ended" && finalizations === 1) {
					return Response.json({ error: "temporary" }, { status: 503 });
				}
			}
			return Response.json({ ok: true, usageFinalized: true });
		});
		const host = await connectRoomClient(stub, {
			roomId, role: "host", sessionId: "host-backoff", userId: "host-user",
		});
		const sourceUrl = "https://www.crunchyroll.com/watch/retry-proof";
		host.send({ type: "HOST_STATE", roomId,
			state: playbackState("crunchyroll|watch/retry-proof", sourceUrl),
			source: sourceDescriptor("crunchyroll|watch/retry-proof", "Retry proof", sourceUrl),
		});
		await waitForRoomRuntime(stub, value => value.pendingSource?.attempts === 1, "initial pending source");
		const ended = await endRoom(stub, { endedAt: Date.now(), reason: "host_ended" });
		expect(ended.status).toBe(502);
		await ended.text();
		const initial = await readRoomRuntime(stub);
		const start = Date.now();
		const clock = vi.spyOn(Date, "now");
		for (let step = 1; step <= 120; step++) {
			clock.mockReturnValue(start + step * 30_000);
			if (step === 60) await evictDurableObject(stub, { webSockets: "hibernate" });
			await runInDurableObject(stub, async instance => {
				await (instance as any).runAlarmExclusive();
			});
		}
		const pending = await readRoomRuntime(stub);
		expect(sourceAttempts).toBeLessThanOrEqual(18);
		expect(sourceAttempts).toBeGreaterThan(10);
		expect(finalizations).toBe(0);
		expect(pending.pendingSource?.callback).toEqual(initial.pendingSource?.callback);
		expect(pending.tombstone).toBeNull();
		expect(pending.alarm).toBe(await runInDurableObject(stub, async(_instance,state)=>(await state.storage.get<any>("room_terminal_intent_v1")).nextAttemptAt));
    expect(pending.alarm).toBeGreaterThanOrEqual(pending.pendingSource!.nextAttemptAt as number);
		allowSourceSuccess = true;
		clock.mockReturnValue(start + 3_900_000);
		await runInDurableObject(stub, async instance => { await (instance as any).runAlarmExclusive(); });
		expect(finalizations).toBe(1);
		expect(await readRoomRuntime(stub)).toMatchObject({ pendingSource: null, acknowledgedSourceGeneration: 2 });
		const settledCalls = sourceAttempts;
		if (outcome === "room_ended") {
			expect((await readRoomRuntime(stub)).tombstone).toBeNull();
			clock.mockReturnValue(start + 4_800_000);
		}
		await evictDurableObject(stub, { webSockets: "hibernate" });
		await runInDurableObject(stub, async instance => { await (instance as any).runAlarmExclusive(); });
		expect(sourceAttempts).toBe(settledCalls);
		expect(finalizations).toBe(outcome === "room_ended" ? 2 : 1);
		expect((await readRoomRuntime(stub)).tombstone).not.toBeNull();
		host.close();
	});

	it("repairs a live missing outbox before explicit room finalization", async () => {
		const roomId = `runtime-source-live-repair-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const callbackOrder: string[] = [];
		let sourceAttempt = 0;
		const callbackFetch = vi.fn(
			async (input: RequestInfo | URL, init?: RequestInit) => {
			if (String(input).endsWith("/source")) {
				sourceAttempt += 1;
				callbackOrder.push(`source:${sourceAttempt}`);
				if (sourceAttempt === 1) {
					return Response.json({ error: "temporary" }, { status: 503 });
				}
					const body = JSON.parse(String(init?.body)) as {
						sourceGeneration: number;
					};
				return Response.json({
					ok: true,
					outcome: "persisted",
					sourceGeneration: body.sourceGeneration,
				});
			}
			callbackOrder.push("ended");
			return Response.json({ ok: true, usageFinalized: true });
			},
		);
		stubWebFetch(callbackFetch);
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-live-repair",
			userId: "host-user",
		});
		const sourceUrl = "https://www.crunchyroll.com/watch/live-repair";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("crunchyroll|watch/live-repair", sourceUrl),
			source: sourceDescriptor(
				"crunchyroll|watch/live-repair",
				"Live repair episode",
				sourceUrl,
			),
		});
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingSource?.attempts === 1,
			"failed live source callback",
		);
		await removeSourceDurabilityState(stub);

		const completed = await endRoom(stub, {
			endedAt: 2_000,
			reason: "host_ended",
		});

		expect(completed.status).toBe(200);
		expect(callbackOrder).toEqual(["source:1", "source:2", "ended"]);
		expect(await readRoomRuntime(stub)).toMatchObject({
			acknowledgedSourceGeneration: 2,
			pendingSource: null,
			tombstone: { endedAt: 2_000, reason: "host_ended" },
		});
		host.close();
	});

	it("repairs a missing source outbox on hibernation wake without redelivery after ack", async () => {
		const roomId = `runtime-source-wake-repair-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		let sourceAttempt = 0;
		let releaseRepairCallback: () => void = () => {};
		const repairCallbackGate = new Promise<void>((resolve) => {
			releaseRepairCallback = resolve;
		});
		const callbackFetch = vi.fn(
			async (input: RequestInfo | URL, init?: RequestInit) => {
			if (!String(input).endsWith("/source")) {
				return Response.json({ ok: true, usageFinalized: true });
			}
			sourceAttempt += 1;
			if (sourceAttempt === 1) {
				return Response.json({ error: "temporary" }, { status: 503 });
			}
			await repairCallbackGate;
				const body = JSON.parse(String(init?.body)) as {
					sourceGeneration: number;
				};
			return Response.json({
				ok: true,
				outcome: "persisted",
				sourceGeneration: body.sourceGeneration,
			});
			},
		);
		stubWebFetch(callbackFetch);
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-wake-repair",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-wake-repair",
			userId: "guest-user",
		});
		const sourceUrl = "https://www.crunchyroll.com/watch/wake-repair";
		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState("crunchyroll|watch/wake-repair", sourceUrl),
			source: sourceDescriptor(
				"crunchyroll|watch/wake-repair",
				"Wake repair episode",
				sourceUrl,
			),
		});
		await guest.waitFor(
			(event) =>
				event.type === "SOURCE_CHANGED" && event.sourceGeneration === 2,
			"source before simulated outbox loss",
		);
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingSource?.attempts === 1,
			"failed source before hibernation",
		);
		await removeSourceDurabilityState(stub);
		await evictDurableObject(stub, { webSockets: "hibernate" });

		guest.send({ type: "PING", roomId, sentAt: 91 });
		const callbackDeadline = Date.now() + 1_500;
		while (sourceAttempt < 2 && Date.now() < callbackDeadline) await sleep(10);
		expect(sourceAttempt).toBe(2);
		await guest.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 91,
			"live room while repaired callback is pending",
		);
		releaseRepairCallback();
		await waitForRoomRuntime(
			stub,
			(value) =>
				value.acknowledgedSourceGeneration === 2 &&
				value.pendingSource === null,
			"acknowledged repaired source",
		);

		await evictDurableObject(stub, { webSockets: "hibernate" });
		guest.send({ type: "PING", roomId, sentAt: 92 });
		await guest.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 92,
			"acknowledged wake",
		);
		await sleep(50);
		expect(sourceAttempt).toBe(2);

		host.close();
		guest.close();
	});

	it("rejects JOIN without the required participant session id", async () => {
		const roomId = `runtime-history-no-session-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await openRoomSocket(stub, {
			roomId,
			role: "host",
			userId: "host-user",
		});
		host.send({
			type: "JOIN",
			roomId,
			participant: participant("host-user", "host"),
			videoFingerprint: "runtime-initial",
		});
		await host.waitFor(
			(event) => event.type === "ERROR" && event.code === "INVALID_EVENT",
			"sessionless JOIN rejection",
		);
		expect(
			host.hasEvent((event) => event.type === "ROOM_HISTORY_AUTHORITY"),
		).toBe(false);
		host.close();
	});

	it("does not issue or refresh history authority after room ending begins", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-history-ending-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-ending-session",
			userId: "host-user",
		});
		await host.waitFor(
			(event) =>
				event.type === "ROOM_HISTORY_AUTHORITY" && event.sourceGeneration === 1,
			"initial history authority",
		);

		await runInDurableObject(stub, async (_instance, state) => {
			await state.storage.put(ROOM_LIFECYCLE_META_KEY, {
				schemaVersion: 1,
				status: "ended",
				endedAt: 1_000,
				reason: "host_ended",
			});
		});

		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState(
				"crunchyroll|watch/ending-history",
				"https://www.crunchyroll.com/watch/ending-history",
			),
			source: sourceDescriptor(
				"crunchyroll|watch/ending-history",
				"Ending History Episode",
				"https://www.crunchyroll.com/watch/ending-history",
			),
		});
		await sleep(75);
		expect(
			host.hasEvent(
				(event) =>
					event.type === "ROOM_HISTORY_AUTHORITY" &&
					event.sourceGeneration === 2,
			),
		).toBe(false);
		host.close();
	});

	it("uses the 60-second host deadline before the four-hour empty fallback", async () => {
		const roomId = `runtime-empty-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const preJoin = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "prejoin-user",
		});
		await host.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"host snapshot",
		);

		host.close();
		const empty = await waitForRoomRuntime(
			stub,
			(value) => value.lifecycle?.status === "empty" && value.alarm !== null,
			"empty lifecycle and alarm",
		);
		expect(empty.lifecycle).toMatchObject({
			schemaVersion: 1,
			status: "empty",
		});
		const emptySince = empty.lifecycle?.emptySince;
		expect(typeof emptySince).toBe("number");
		if (typeof emptySince !== "number") throw new Error("Expected emptySince");
		expect(empty.lifecycle?.alarmAt).toBe(emptySince + EMPTY_ROOM_TIMEOUT_MS);
		const pendingDisconnect = empty.pendingDisconnect?.records;
		expect(Array.isArray(pendingDisconnect)).toBe(true);
		expect(pendingDisconnect).toHaveLength(1);
		expect(pendingDisconnect?.[0]).toMatchObject({
			role: "host",
			participantSessionId: "host-session",
			userId: "host-user",
		});
		expect(empty.alarm).toBe(pendingDisconnect?.[0]?.nextAttemptAt);
		expect(empty.alarm).toBeLessThan(emptySince + EMPTY_ROOM_TIMEOUT_MS);

		preJoin.close();
		await sleep(50);
		expect(await readRoomRuntime(stub)).toEqual(empty);
	});

	it("same-session host reconnect cancels its deadline and stale empty alarm", async () => {
		const roomId = `runtime-empty-rejoin-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		await host.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"host snapshot",
		);
		host.close();
		await waitForRoomRuntime(
			stub,
			(value) => value.lifecycle?.status === "empty" && value.alarm !== null,
			"empty lifecycle",
		);

		const hostReconnect = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		await hostReconnect.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"rejoin snapshot",
		);
		const active = await waitForRoomRuntime(
			stub,
			(value) => value.lifecycle?.status === "active" && value.alarm === null,
			"active lifecycle and cancelled alarm",
		);
		expect(active.lifecycle).toMatchObject({
			schemaVersion: 1,
			status: "active",
		});

		const callbackFetch = vi.fn(async () =>
			Response.json({ ok: true, usageFinalized: true }),
		);
		stubWebFetch(callbackFetch);
		await runInDurableObject(stub, async (_instance, state) => {
			await state.storage.setAlarm(Date.now() + 60_000);
		});
		expect(await runDurableObjectAlarm(stub)).toBe(true);
		expect(callbackFetch).not.toHaveBeenCalled();
		expect(await readRoomRuntime(stub)).toMatchObject({
			alarm: null,
			lifecycle: { schemaVersion: 1, status: "active" },
			tombstone: null,
		});
		hostReconnect.close();
	});

	it("restores a host deadline after hibernation and ends the room while guests remain", async () => {
		const roomId = `runtime-host-disconnect-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"guest snapshot",
		);

		host.close();
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingDisconnect?.records?.[0]?.userId === "host-user",
			"stored host disconnect",
		);
		await evictDurableObject(stub, { webSockets: "hibernate" });
		await makeParticipantDisconnectDue(stub, "host-user", "host-session");
		stubSuccessfulWebFinalization();
		expect(await runDurableObjectAlarm(stub)).toBe(true);

		await expect(
			guest.waitFor(
			(event) =>
					event.type === "ROOM_ENDED" && event.reason === "host_disconnected",
			"host disconnect room end",
			),
		).resolves.toMatchObject({ roomId, reason: "host_disconnected" });
		expect(await readRoomRuntime(stub)).toMatchObject({
			pendingDisconnect: null,
			tombstone: { reason: "host_disconnected" },
		});
	});

	it("retries a guest release after hibernation without ending the host room", async () => {
		const roomId = `runtime-guest-disconnect-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"guest snapshot",
		);

		guest.close();
		await waitForRoomRuntime(
			stub,
			(value) => value.pendingDisconnect?.records?.[0]?.userId === "guest-user",
			"stored guest disconnect",
		);
		await evictDurableObject(stub, { webSockets: "hibernate" });

		let departureAttempts = 0;
		const callbackFetch = vi.fn(async (input: RequestInfo | URL) => {
			if (String(input).endsWith("/departed")) {
				departureAttempts += 1;
				return departureAttempts === 1
					? new Response(null, { status: 503 })
					: Response.json({ ok: true, outcome: "departed" });
			}
			return Response.json({ ok: true, usageFinalized: true });
		});
		stubWebFetch(callbackFetch);
		await makeParticipantDisconnectDue(stub, "guest-user", "guest-session");
		expect(await runDurableObjectAlarm(stub)).toBe(true);
		expect(departureAttempts).toBe(1);
		expect((await readRoomRuntime(stub)).pendingDisconnect).not.toBeNull();

		await makeParticipantDisconnectDue(stub, "guest-user", "guest-session");
		expect(await runDurableObjectAlarm(stub)).toBe(true);
		expect(departureAttempts).toBe(2);
		expect(await readRoomRuntime(stub)).toMatchObject({
			lifecycle: { status: "active" },
			pendingDisconnect: null,
			tombstone: null,
		});
		host.send({ type: "PING", roomId, sentAt: 404 });
		await host.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 404,
			"host remains connected",
		);
		host.close();
	});

	it("rejects unauthorized and malformed exact detach commands at the DO boundary", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-detach-boundary-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "guest-user",
				),
			"detach boundary guest joined",
		);
		const command = {
			roomId,
			userId: "guest-user",
			participantSessionId: "guest-session",
			requestedAt: Date.now(),
		};

		const unauthorized = await stub.fetch("https://room.test/internal/detach", {
			method: "POST",
			body: JSON.stringify(command),
		});
		const malformed = await stub.fetch("https://room.test/internal/detach", {
			method: "POST",
			headers: { Authorization: `Bearer ${INTERNAL_SECRET}` },
			body: JSON.stringify({ ...command, participantSessionId: "" }),
		});

		expect(unauthorized.status).toBe(401);
		expect(await unauthorized.json()).toEqual({ error: "UNAUTHORIZED" });
		expect(malformed.status).toBe(400);
		expect(await malformed.json()).toEqual({ error: "INVALID_DETACH_COMMAND" });
		host.send({ type: "PING", roomId, sentAt: 606 });
		await host.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 606,
			"room remains active after rejected detach commands",
		);
		guest.send({ type: "PING", roomId, sentAt: 607 });
		await guest.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 607,
			"guest remains connected after rejected detach commands",
		);
		guest.close();
		host.close();
	});

	it("detaches an exact guest without calling the Web departure callback", async () => {
		const callbackFetch = stubSuccessfulWebFinalization();
		const roomId = `runtime-explicit-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session-1",
			userId: "guest-1",
		});
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some((participant) => participant.id === "guest-1"),
			"exact guest joined",
		);

		const response = await detachParticipant(stub, {
			roomId,
			userId: "guest-1",
			participantSessionId: "guest-session-1",
			requestedAt: 1_000,
		});

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true, outcome: "detached" });
		await host.waitFor(
			(event) =>
				event.type === "PARTICIPANT_LEFT" && event.participant.id === "guest-1",
			"exact guest detached",
		);
		await guest.waitForClose(1000, "exact guest socket closed");
		await sleep(50);
		expect(
			host.countEvents(
			(event) =>
					event.type === "PARTICIPANT_LEFT" &&
					event.participant.id === "guest-1",
			),
		).toBe(1);
		expect((await readRoomRuntime(stub)).pendingDisconnect).toBeNull();
		expect(
			callbackFetch.mock.calls.filter(([input]) =>
				String(input).endsWith("/departed"),
			),
		).toHaveLength(0);
		host.close();
	});

	it("returns stale for a duplicate exact guest detach", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-duplicate-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "guest-user",
				),
			"duplicate detach guest joined",
		);
		const command = {
			roomId,
			userId: "guest-user",
			participantSessionId: "guest-session",
			requestedAt: Date.now(),
		};

		const first = await detachParticipant(stub, command);
		expect(await first.json()).toEqual({ ok: true, outcome: "detached" });
		const duplicate = await detachParticipant(stub, command);
		expect(duplicate.status).toBe(200);
		expect(await duplicate.json()).toEqual({ ok: true, outcome: "stale" });
		host.close();
	});

	it("does not detach a winning guest for a stale participant session", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-stale-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const oldGuest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session-old",
			userId: "guest-user",
		});
		const winningGuest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session-new",
			userId: "guest-user",
		});
		await winningGuest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "guest-user",
				),
			"winning guest joined",
		);

		const stale = await detachParticipant(stub, {
			roomId,
			userId: "guest-user",
			participantSessionId: "guest-session-old",
			requestedAt: Date.now(),
		});

		expect(await stale.json()).toEqual({ ok: true, outcome: "stale" });
		winningGuest.send({ type: "PING", roomId, sentAt: 77 });
		await winningGuest.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 77,
			"winning guest survives stale detach",
		);
		oldGuest.close();
		winningGuest.close();
		host.close();
	});

	it("acknowledges a hibernated pending guest detach without a Web callback", async () => {
		const callbackFetch = stubSuccessfulWebFinalization();
		const roomId = `runtime-pending-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "guest-user",
				),
			"pending detach guest joined",
		);

		guest.close();
		await waitForRoomRuntime(
			stub,
			(value) =>
				value.pendingDisconnect?.records?.some(
					(record) => record.participantSessionId === "guest-session",
				) === true,
			"guest pending disconnect",
		);
		await evictDurableObject(stub, { webSockets: "hibernate" });
		const pendingDetach = await detachParticipant(stub, {
			roomId,
			userId: "guest-user",
			participantSessionId: "guest-session",
			requestedAt: Date.now(),
		});

		expect(await pendingDetach.json()).toEqual({
			ok: true,
			outcome: "detached",
		});
		expect((await readRoomRuntime(stub)).pendingDisconnect).toBeNull();
		expect(
			callbackFetch.mock.calls.filter(([input]) =>
				String(input).endsWith("/departed"),
			),
		).toHaveLength(0);
		host.close();
	});

	it("does not recreate pending state from a detached socket's late close", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-late-close-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "guest-user",
				),
			"late close guest joined",
		);

		let detachedServerSocket: WebSocket | null = null;
		await runInDurableObject(stub, (_instance, state) => {
			detachedServerSocket =
				state.getWebSockets().find((socket) => {
				const attachment = socket.deserializeAttachment() as {
					participantSessionId?: string;
				} | null;
				return attachment?.participantSessionId === "guest-session";
			}) ?? null;
		});
		const response = await detachParticipant(stub, {
			roomId,
			userId: "guest-user",
			participantSessionId: "guest-session",
			requestedAt: Date.now(),
		});
		expect(await response.json()).toEqual({ ok: true, outcome: "detached" });
		if (!detachedServerSocket) throw new Error("Expected exact guest socket");
		await runInDurableObject(stub, async (instance) => {
			await (
				instance as {
				webSocketClose(
					socket: WebSocket,
					code: number,
					reason: string,
					wasClean: boolean,
				): Promise<void>;
				}
			).webSocketClose(detachedServerSocket!, 1000, "late close", true);
		});

		expect((await readRoomRuntime(stub)).pendingDisconnect).toBeNull();
		host.close();
	});

	it("rejects live host detach without ending or disconnecting the room", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-host-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		await host.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "host-user",
				),
			"host detach room snapshot",
		);

		const hostDetach = await detachParticipant(stub, {
			roomId,
			userId: "host-user",
			participantSessionId: "host-session",
			requestedAt: Date.now(),
		});

		expect(hostDetach.status).toBe(409);
		expect(await hostDetach.json()).toEqual({ error: "HOST_DETACH_FORBIDDEN" });
		host.send({ type: "PING", roomId, sentAt: 88 });
		await host.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 88,
			"host survives forbidden detach",
		);
		expect((await readRoomRuntime(stub)).tombstone).toBeNull();
		host.close();
	});

	it("rejects a hibernated pending host detach without mutating room state", async () => {
		const callbackFetch = stubSuccessfulWebFinalization();
		const roomId = `runtime-pending-host-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "host-user",
				),
			"pending host detach guest snapshot",
		);

		host.close();
		await waitForRoomRuntime(
			stub,
			(value) =>
				value.pendingDisconnect?.records?.some(
					(record) => record.participantSessionId === "host-session",
				) === true,
			"host pending disconnect",
		);
		await evictDurableObject(stub, { webSockets: "hibernate" });
		const before = await readRoomRuntime(stub);
		const response = await detachParticipant(stub, {
			roomId,
			userId: "host-user",
			participantSessionId: "host-session",
			requestedAt: Date.now(),
		});
		const after = await readRoomRuntime(stub);

		expect(response.status).toBe(409);
		expect(await response.json()).toEqual({ error: "HOST_DETACH_FORBIDDEN" });
		expect(after.pendingDisconnect).toEqual(before.pendingDisconnect);
		expect(after.alarm).toBe(before.alarm);
		expect(after.lifecycle).toEqual(before.lifecycle);
		expect(after.tombstone).toBeNull();
		expect(callbackFetch).not.toHaveBeenCalled();
		guest.send({ type: "PING", roomId, sentAt: 89 });
		await guest.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 89,
			"guest survives pending host detach",
		);
		guest.close();
	});

	it("returns stale when detach has no exact live or pending guest", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-missing-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		await host.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "host-user",
				),
			"missing detach room snapshot",
		);

		const response = await detachParticipant(stub, {
			roomId,
			userId: "missing-guest",
			participantSessionId: "missing-session",
			requestedAt: Date.now(),
		});

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true, outcome: "stale" });
		expect(await readRoomRuntime(stub)).toMatchObject({
			pendingDisconnect: null,
			tombstone: null,
		});
		host.send({ type: "PING", roomId, sentAt: 90 });
		await host.waitFor(
			(event) => event.type === "PONG" && event.sentAt === 90,
			"host survives missing detach",
		);
		host.close();
	});

	it("returns stale for detach after the room has ended", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-ended-detach-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) => participant.id === "guest-user",
				),
			"ended detach guest snapshot",
		);
		const ended = await endRoom(stub, { endedAt: 1_000, reason: "host_ended" });
		expect(ended.status).toBe(200);
		const before = await readRoomRuntime(stub);

		const response = await detachParticipant(stub, {
			roomId,
			userId: "guest-user",
			participantSessionId: "guest-session",
			requestedAt: 2_000,
		});

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true, outcome: "stale" });
		expect(await readRoomRuntime(stub)).toEqual(before);
	});

	it.each(Array.from({ length: 30 }, (_, i) => i + 1))("handles exact explicit guest departure before or after socket close (case %i)", async () => {
		const roomId = `runtime-explicit-departure-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const departures: unknown[] = [];
		stubWebFetch(async (input, init) => {
			if (String(input).endsWith("/departed")) {
				departures.push(JSON.parse(String(init?.body)));
				return Response.json({ ok: true, outcome: "departed" });
			}
			return Response.json({ ok: true, usageFinalized: true });
		});

		// An HTTP departure can overtake a JOIN sent on the WebSocket.
		const join = async (params: ConnectParams) => {
			const client = await connectRoomClient(stub, params);
			await client.waitFor(
				(event) =>
					event.type === "ROOM_SNAPSHOT" &&
					event.participants.some(
						(p) => p.id === params.userId && p.participantSessionId === params.sessionId && p.connected !== false,
					),
				`joined ${params.userId}`,
			);
			return client;
		};
		await join({
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const firstGuest = await join({
			roomId,
			role: "member",
			sessionId: "guest-one-session",
			userId: "guest-one",
		});
		await expect(
			departParticipant(stub, {
			roomId,
			userId: "guest-one",
			participantSessionId: "guest-one-session",
			requestedAt: Date.now(),
			}),
		).resolves.toMatchObject({ ok: true, outcome: "departed" });
		await expect(
			departParticipant(stub, {
			roomId,
			userId: "guest-one",
			participantSessionId: "guest-one-session",
			requestedAt: Date.now(),
			}),
		).resolves.toMatchObject({ ok: true, outcome: "stale" });

		expect(departures).toHaveLength(1);

		const secondGuest = await join({
			roomId,
			role: "member",
			sessionId: "guest-two-session",
			userId: "guest-two",
		});
		secondGuest.close();
		await waitForRoomRuntime(
			stub,
			(value) => {
				const pending = value.pendingDisconnect?.records?.[0];
				return pending?.userId === "guest-two" && pending.participantSessionId === "guest-two-session";
			},
			"second guest pending close",
		);
		await expect(
			departParticipant(stub, {
			roomId,
			userId: "guest-two",
			participantSessionId: "guest-two-session",
			requestedAt: Date.now(),
			}),
		).resolves.toMatchObject({ ok: true, outcome: "departed" });
		expect((await readRoomRuntime(stub)).pendingDisconnect).toBeNull();
		expect(departures).toMatchObject([
			{ roomId, userId: "guest-one", participantSessionId: "guest-one-session" },
			{ roomId, userId: "guest-two", participantSessionId: "guest-two-session" },
		]);
		await expect(
			departParticipant(stub, {
			roomId,
			userId: "host-user",
			participantSessionId: "host-session",
			requestedAt: Date.now(),
			}),
		).resolves.toMatchObject({ ok: true, outcome: "room_ended" });
		expect(await readRoomRuntime(stub)).toMatchObject({
			pendingDisconnect: null,
			tombstone: { reason: "host_disconnected" },
		});
		firstGuest.close();
	});

	it("cancels a stale empty alarm when a joined participant is still present", async () => {
		const roomId = `runtime-empty-stale-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		await host.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"host snapshot",
		);
		await makeEmptyAlarmDue(stub);

		const callbackFetch = vi.fn(async () =>
			Response.json({ ok: true, usageFinalized: true }),
		);
		stubWebFetch(callbackFetch);
		expect(await runDurableObjectAlarm(stub)).toBe(true);
		expect(callbackFetch).not.toHaveBeenCalled();
		expect(await readRoomRuntime(stub)).toMatchObject({
			alarm: null,
			lifecycle: { schemaVersion: 1, status: "active" },
			tombstone: null,
		});

		host.close();
	});

	it("persists a retry outbox, rejects rejoin while ending, and reuses the callback identity", async () => {
		const roomId = `runtime-empty-retry-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const preJoin = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "prejoin-user",
		});
		await host.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"host snapshot",
		);
		host.close();
		await waitForRoomRuntime(
			stub,
			(value) => value.lifecycle?.status === "empty" && value.alarm !== null,
			"empty lifecycle",
		);
		const dueEmpty = await makeEmptyAlarmDue(stub);
		const emptySince = dueEmpty.lifecycle?.emptySince;
		if (typeof emptySince !== "number") throw new Error("Expected emptySince");
		const expectedEndedAt = emptySince + EMPTY_ROOM_TIMEOUT_MS;
		const expectedEventId = await createEmptyRoomEndEventId(roomId, emptySince);
		expect(expectedEventId).not.toContain(roomId);

		let callbackAttempt = 0;
		const callbackFetch = vi.fn(
			async (_input: RequestInfo | URL, _init?: RequestInit) => {
			callbackAttempt += 1;
			return callbackAttempt === 1
				? Response.json({ error: "temporary" }, { status: 503 })
				: Response.json({
					ok: true,
					eventId: expectedEventId,
					usageFinalized: true,
				});
			},
		);
		stubWebFetch(callbackFetch);

		expect(await runDurableObjectAlarm(stub)).toBe(true);
		const ending = await readRoomRuntime(stub);
		expect(ending.lifecycle).toMatchObject({
			schemaVersion: 1,
			status: "ending",
			emptySince,
			endedAt: expectedEndedAt,
			eventId: expectedEventId,
			attempts: 1,
		});
		expect(ending.alarm).toBe(ending.lifecycle?.nextAttemptAt);
		expect(ending.tombstone).toBeNull();

		const token = await roomToken(roomId, "member", "late-user");
		const rejoin = await stub.fetch(
			`https://room.test/?roomToken=${encodeURIComponent(token)}`,
			{ headers: { Upgrade: "websocket" } },
		);
		expect(rejoin.status).toBe(409);

		await makeRetryAlarmDue(stub);
		expect(await runDurableObjectAlarm(stub)).toBe(true);
		await preJoin.waitFor(
			(event) =>
				event.type === "ROOM_ENDED" && event.reason === "empty_timeout",
			"empty-timeout terminal event",
		);
		await preJoin.waitForClose(4004, "pre-JOIN terminal close");
		const terminal = await readRoomRuntime(stub);
		expect(terminal).toMatchObject({
			alarm: null,
			lifecycle: null,
			tombstone: {
				schemaVersion: 1,
				endedAt: expectedEndedAt,
				reason: "empty_timeout",
			},
		});

		expect(callbackFetch).toHaveBeenCalledTimes(2);
		for (const [input, init] of callbackFetch.mock.calls) {
			expect(String(input)).toBe(
				`https://web.internal/api/internal/rooms/${encodeURIComponent(roomId)}/ended`,
			);
			expect(new Headers(init?.headers).get("Authorization")).toBe(
				`Bearer ${INTERNAL_SECRET}`,
			);
			expect(JSON.parse(String(init?.body))).toEqual({
				endedAt: expectedEndedAt,
				eventId: expectedEventId,
				reason: "empty_timeout",
				usage: {
					day: new Date(expectedEndedAt).toISOString().slice(0, 10),
					seconds: 0,
				},
			});
		}
	});

	it("ends terminally once, closes every socket, and rejects reconnect after hibernation", async () => {
		const roomId = `runtime-ended-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		const preJoin = await openRoomSocket(stub, {
			roomId,
			role: "member",
			userId: "prejoin-user",
		});
		await host.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"host snapshot",
		);
		await guest.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"guest snapshot",
		);
		host.send({
			type: "P2P_SIGNAL",
			roomId,
			clientSignalId: "before-end",
			fromUserId: "host-user",
			senderConnectionId: "host-connection",
			signal: { kind: "renegotiate" },
			toUserId: "guest-user",
		});
		await guest.waitFor(
			(event) =>
				event.type === "P2P_SIGNAL" && event.clientSignalId === "before-end",
			"buffered signal before end",
		);

		const command = { endedAt: 1_000, reason: "host_ended" } as const;
		const unauthorized = await stub.fetch("https://room.test/internal/end", {
			method: "POST",
			body: JSON.stringify(command),
		});
		expect(unauthorized.status).toBe(401);

		let callbackAttempt = 0;
		const callbackFetch = vi.fn(async () => {
			callbackAttempt += 1;
			return callbackAttempt === 1
				? Response.json({ error: "temporary" }, { status: 503 })
				: Response.json({ ok: true, usageFinalized: true });
		});
		stubWebFetch(callbackFetch);

		const first = await endRoom(stub, command);
		expect(first.status).toBe(502);
		expect(await readRoomRuntime(stub)).toMatchObject({ tombstone: null });

    const deadline = await runInDurableObject(stub, async(_instance,state)=>(await state.storage.get<any>("room_terminal_intent_v1")).nextAttemptAt);
    vi.spyOn(Date,"now").mockReturnValue(deadline);
		const completed = await endRoom(stub, command);
		expect(completed.status).toBe(200);
		expect(await completed.json()).toMatchObject({
			ok: true,
			alreadyEnded: false,
			webFinalized: true,
		});
		await host.waitFor(
			(event) => event.type === "ROOM_ENDED" && event.endedAt === 1_000,
			"terminal room event",
		);
		await host.waitForClose(4004, "host terminal close");
		await guest.waitForClose(4004, "guest terminal close");
		await preJoin.waitForClose(4004, "pre-JOIN terminal close");

		const repeated = await endRoom(stub, {
			endedAt: 2_000,
			reason: "quota_exhausted",
		});
		expect(await repeated.json()).toMatchObject({
			ok: true,
			alreadyEnded: true,
			webFinalized: true,
			endedAt: 1_000,
			reason: "host_ended",
		});
		expect(callbackFetch).toHaveBeenCalledTimes(2);
	});

	it("serializes concurrent end commands around the Web callback", async () => {
		const roomId = `runtime-end-race-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		let releaseCallback: () => void = () => {};
		const callbackGate = new Promise<void>((resolve) => {
			releaseCallback = resolve;
		});
		const callbackFetch = vi.fn(async () => {
			await callbackGate;
			return Response.json({ ok: true, usageFinalized: true });
		});
		stubWebFetch(callbackFetch);

		const firstPromise = endRoom(stub, {
			endedAt: 1_000,
			reason: "host_ended",
		});
		await vi.waitFor(() => expect(callbackFetch).toHaveBeenCalledTimes(1));
		const secondPromise = endRoom(stub, {
			endedAt: 2_000,
			reason: "quota_exhausted",
		});
		await sleep(25);
		const callbackCountWhileBlocked = callbackFetch.mock.calls.length;
		releaseCallback();

		const [first, second] = await Promise.all([firstPromise, secondPromise]);
		expect(callbackCountWhileBlocked).toBe(1);
		expect(callbackFetch).toHaveBeenCalledTimes(1);
		expect(await first.json()).toMatchObject({
			alreadyEnded: false,
			endedAt: 1_000,
			reason: "host_ended",
			webFinalized: true,
		});
		expect(await second.json()).toMatchObject({
			alreadyEnded: true,
			endedAt: 1_000,
			reason: "host_ended",
			webFinalized: true,
		});
	});

	it("does not claim that a legacy tombstone proves Web finalization", async () => {
		const roomId = `runtime-legacy-tombstone-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		await runInDurableObject(stub, (_instance, state) => {
			state.storage.sql.exec(
				"INSERT OR REPLACE INTO room_meta (key, value_json, updated_at) VALUES (?, ?, ?)",
				"room_ended",
				JSON.stringify({
					schemaVersion: 1,
					endedAt: 1_000,
					reason: "host_ended",
				}),
				1_000,
			);
		});
		await evictDurableObject(stub, { webSockets: "hibernate" });

		const repeated = await endRoom(stub, {
			endedAt: 2_000,
			reason: "quota_exhausted",
		});
		expect(await repeated.json()).toMatchObject({
			alreadyEnded: true,
			endedAt: 1_000,
			reason: "host_ended",
			webFinalized: false,
		});
	});

	it("keeps authoritative Free-room usage through hibernation and repeated end", async () => {
		const roomId = `runtime-meter-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});
		const guestSnapshot = await guest.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"guest metered snapshot",
		);
		expect(guestSnapshot).toMatchObject({
			type: "ROOM_SNAPSHOT",
			roomUsage: { seconds: 0 },
		});

		const meterNow = Date.now();
		await runInDurableObject(stub, (_instance, state) => {
			state.storage.sql.exec(
				"INSERT OR REPLACE INTO room_meta (key, value_json, updated_at) VALUES (?, ?, ?)",
				"room_meter",
				JSON.stringify({
					schemaVersion: 1,
					accumulatedMs: 125_000,
					activeSince: meterNow - 5_000,
					day: new Date(meterNow).toISOString().slice(0, 10),
				}),
				meterNow,
			);
		});
		await evictDurableObject(stub, { webSockets: "hibernate" });
		stubSuccessfulWebFinalization();

		const first = await endRoom(stub, {
			endedAt: meterNow,
			reason: "host_ended",
		});
		const firstBody = (await first.json()) as {
			usage?: { day: string; seconds: number };
		};
		expect(firstBody).toMatchObject({
			ok: true,
			alreadyEnded: false,
			webFinalized: true,
		});
		expect(firstBody.usage?.day).toBe(
			new Date(meterNow).toISOString().slice(0, 10),
		);
		expect(firstBody.usage?.seconds).toBeGreaterThanOrEqual(130);
		expect(firstBody.usage?.seconds).toBeLessThanOrEqual(131);
		const repeated = await endRoom(stub, {
			endedAt: meterNow + 5_000,
			reason: "quota_exhausted",
		});
		expect(await repeated.json()).toMatchObject({
			ok: true,
			alreadyEnded: true,
			webFinalized: true,
			usage: firstBody.usage,
		});

		host.close();
		guest.close();
	});

	it("rejects valid-token reconnect after the ended tombstone is persisted", async () => {
		const roomId = `runtime-ended-reconnect-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		stubSuccessfulWebFinalization();
		const ended = await endRoom(stub, { endedAt: 1_000, reason: "host_ended" });
		expect(ended.status).toBe(200);

		const token = await roomToken(roomId, "member", "reconnect-user");
		const reconnect = await stub.fetch(
			`https://room.test/?roomToken=${encodeURIComponent(token)}`,
			{ headers: { Upgrade: "websocket" } },
		);
		expect(reconnect.status).toBe(410);
	});

	it("cleans stale runtime storage again on an idempotent end retry", async () => {
		const roomId = `runtime-ended-retry-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));
		stubSuccessfulWebFinalization();
		const first = await endRoom(stub, { endedAt: 1_000, reason: "host_ended" });
		expect(first.status).toBe(200);
		expect(
			await runInDurableObject(stub, (_instance, state) =>
				state.getWebSocketAutoResponse(),
			),
		).toBeNull();

		await runInDurableObject(stub, (_instance, state) => {
			state.storage.sql.exec(
				"INSERT OR REPLACE INTO room_meta (key, value_json, updated_at) VALUES (?, ?, ?)",
				"room_state",
				JSON.stringify({ stale: true }),
				2_000,
			);
			state.storage.sql.exec(
				"INSERT OR REPLACE INTO room_meta (key, value_json, updated_at) VALUES (?, ?, ?)",
				"next_p2p_server_seq",
				"99",
				2_000,
			);
			state.storage.sql.exec(
				`INSERT INTO p2p_replay_meta (
					server_seq, dedupe_hash, room_generation, source_generation,
					server_received_at, signal_kind
				) VALUES (?, ?, ?, ?, ?, ?)`,
				99,
				"a".repeat(64),
				1,
				1,
				2_000,
				"renegotiate",
			);
		});

		const repeated = await endRoom(stub, {
			endedAt: 2_000,
			reason: "quota_exhausted",
		});
		expect(await repeated.json()).toMatchObject({
			ok: true,
			alreadyEnded: true,
			endedAt: 1_000,
			reason: "host_ended",
		});
		const persisted = await runInDurableObject(stub, (_instance, state) => ({
			keys: state.storage.sql
				.exec<{ key: string }>("SELECT key FROM room_meta ORDER BY key")
				.toArray()
				.map((row) => row.key),
			replayCount: state.storage.sql
				.exec<{ count: number }>(
					"SELECT COUNT(*) AS count FROM p2p_replay_meta",
				)
				.toArray()[0]?.count,
		}));
		expect(persisted).toEqual({ keys: ["room_ended"], replayCount: 0 });
	});

	it("wakes with durable room state and requests fresh P2P negotiation instead of persisting media", async () => {
		stubSuccessfulWebFinalization();
		const roomId = `runtime-hibernation-${crypto.randomUUID()}`;
		const roomNamespace = (env as unknown as { ROOMS: DurableObjectNamespace })
			.ROOMS;
		const stub = roomNamespace.get(roomNamespace.idFromName(roomId));

		const host = await connectRoomClient(stub, {
			roomId,
			role: "host",
			sessionId: "host-session",
			userId: "host-user",
		});
		const guest = await connectRoomClient(stub, {
			roomId,
			role: "member",
			sessionId: "guest-session",
			userId: "guest-user",
		});

		await host.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"host snapshot",
		);
		await guest.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"guest snapshot",
		);
		await host.waitFor(
			(event) =>
				event.type === "PARTICIPANT_JOINED" &&
				event.participant.id === "guest-user",
			"host sees guest",
		);

		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState(
				"crunchyroll|watch/runtime-one",
				"https://www.crunchyroll.com/watch/runtime-one",
			),
			source: sourceDescriptor(
				"crunchyroll|watch/runtime-one",
				"Runtime Episode 1",
				"https://www.crunchyroll.com/watch/runtime-one",
			),
		});
		await guest.waitFor(
			(event) =>
				event.type === "HOST_STATE" &&
				event.state.videoFingerprint === "crunchyroll|watch/runtime-one",
			"guest receives pre-eviction host state",
		);

		host.send({
			type: "P2P_SIGNAL",
			roomId,
			clientSignalId: "before-evict",
			fromUserId: "host-user",
			senderConnectionId: "host-connection",
			signal: { kind: "renegotiate" },
			toUserId: "guest-user",
		});
		const beforeEvictSignal = await guest.waitFor(
			(event) =>
				event.type === "P2P_SIGNAL" && event.clientSignalId === "before-evict",
			"guest receives pre-eviction p2p signal",
		);
		expect(beforeEvictSignal.type).toBe("P2P_SIGNAL");
		if (beforeEvictSignal.type !== "P2P_SIGNAL") {
			throw new Error("Expected P2P_SIGNAL");
		}

		await evictDurableObject(stub, { webSockets: "hibernate" });

		guest.sendRaw("ping");
		await guest.waitForRaw(
			(message) => message === "pong",
			"auto-response pong",
		);

		host.send({
			type: "HOST_STATE",
			roomId,
			state: playbackState(
				"crunchyroll|watch/runtime-one",
				"https://www.crunchyroll.com/watch/runtime-one",
			),
			source: sourceDescriptor(
				"crunchyroll|watch/runtime-one",
				"Runtime Episode 1",
				"https://www.crunchyroll.com/watch/runtime-one",
			),
		});
		await guest.waitFor(
			(event) =>
				event.type === "HOST_STATE" &&
				event.state.videoFingerprint === "crunchyroll|watch/runtime-one",
			"guest receives post-wake host state",
		);

		host.send({ type: "CAMERA_ON", roomId, userId: "host-user" });
		const cameraSnapshot = await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) =>
						participant.id === "host-user" && participant.cameraEnabled,
				),
			"guest receives post-wake camera snapshot",
		);
		expect(cameraSnapshot.type).toBe("ROOM_SNAPSHOT");
		if (cameraSnapshot.type !== "ROOM_SNAPSHOT") {
			throw new Error("Expected ROOM_SNAPSHOT");
		}
		expect(cameraSnapshot.hostState?.videoFingerprint).toBe(
			"crunchyroll|watch/runtime-one",
		);
		expect(cameraSnapshot.source?.title).toBe("Runtime Episode 1");

		host.send({ type: "CAMERA_OFF", roomId, userId: "host-user" });
		await guest.waitFor(
			(event) =>
				event.type === "ROOM_SNAPSHOT" &&
				event.participants.some(
					(participant) =>
						participant.id === "host-user" && !participant.cameraEnabled,
				),
			"guest receives post-wake camera-off snapshot",
		);

		host.send({
			type: "P2P_SIGNAL",
			roomId,
			clientSignalId: "after-evict",
			fromUserId: "host-user",
			senderConnectionId: "host-connection",
			signal: { kind: "renegotiate" },
			toUserId: "guest-user",
		});
		const afterEvictSignal = await guest.waitFor(
			(event) =>
				event.type === "P2P_SIGNAL" && event.clientSignalId === "after-evict",
			"guest receives post-wake p2p signal",
		);
		expect(afterEvictSignal.type).toBe("P2P_SIGNAL");
		if (afterEvictSignal.type !== "P2P_SIGNAL") {
			throw new Error("Expected P2P_SIGNAL");
		}
		expect(afterEvictSignal.serverSeq).toBeGreaterThan(
			beforeEvictSignal.serverSeq,
		);
		expect(afterEvictSignal.roomGeneration).toBe(cameraSnapshot.roomGeneration);
		expect(afterEvictSignal.sourceGeneration).toBe(
			cameraSnapshot.sourceGeneration,
		);
		const durableReplay = await runInDurableObject(stub, (_instance, state) => {
			const tables = state.storage.sql
				.exec<{ name: string }>(
					"SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'p2p_replay%' ORDER BY name",
				)
				.toArray()
				.map((row) => row.name);
			const rows = state.storage.sql
				.exec<Record<string, string | number>>(
					"SELECT * FROM p2p_replay_meta ORDER BY server_seq",
				)
				.toArray();
			return { rows, tables };
		});
		expect(durableReplay.tables).toEqual(["p2p_replay_meta"]);
		const durableReplayText = JSON.stringify(durableReplay.rows);
		for (const forbidden of [
			roomId,
			"host-user",
			"guest-user",
			"host-connection",
			"before-evict",
			"after-evict",
			"candidate",
			"sdp",
		]) {
			expect(durableReplayText).not.toContain(forbidden);
		}
		await runInDurableObject(stub, (_instance, state) => {
			// Simulate privacy-safe replay metadata aging out before the next
			// hibernation wake. The durable sequence high-water mark must still
			// force media resync because no raw signal can be replayed.
			state.storage.sql.exec("DELETE FROM p2p_replay_meta");
			state.storage.sql.exec(
				`CREATE TABLE p2p_replay (
					server_seq INTEGER PRIMARY KEY,
					dedupe_key TEXT NOT NULL,
					to_user_id TEXT NOT NULL,
					room_generation INTEGER NOT NULL,
					source_generation INTEGER NOT NULL,
					server_received_at INTEGER NOT NULL,
					event_json TEXT NOT NULL
				)`,
			);
			state.storage.sql.exec(
				`INSERT INTO p2p_replay (
					server_seq, dedupe_key, to_user_id, room_generation,
					source_generation, server_received_at, event_json
				) VALUES (?, ?, ?, ?, ?, ?, ?)`,
				999,
				"raw-room:raw-user-a:raw-user-b:raw-signal",
				"raw-user-b",
				1,
				1,
				Date.now(),
				JSON.stringify({ sdp: "raw-sdp", candidate: "raw-candidate" }),
			);
		});

		await evictDurableObject(stub, { webSockets: "hibernate" });

		const guestReconnect = await connectRoomClient(stub, {
			roomId,
			lastSeenP2PServerSeq: beforeEvictSignal.serverSeq,
			role: "member",
			sessionId: "guest-session-reconnect",
			userId: "guest-user",
		});
		const reconnectSnapshot = await guestReconnect.waitFor(
			(event) => event.type === "ROOM_SNAPSHOT",
			"guest reconnect snapshot",
		);
		expect(reconnectSnapshot).toMatchObject({
			type: "ROOM_SNAPSHOT",
			p2pResyncRequired: true,
		});
		await sleep(100);
		expect(
			guestReconnect.hasEvent(
				(event) =>
					event.type === "P2P_SIGNAL" && event.clientSignalId === "after-evict",
			),
		).toBe(false);
		const replayTablesAfterMigration = await runInDurableObject(
			stub,
			(_instance, state) =>
			state.storage.sql
				.exec<{ name: string }>(
					"SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'p2p_replay%' ORDER BY name",
				)
				.toArray()
				.map((row) => row.name),
		);
		expect(replayTablesAfterMigration).toEqual(["p2p_replay_meta"]);

		host.close();
		guest.close();
		guestReconnect.close();
	});
});

interface RoomRuntimeSnapshot {
	acknowledgedSourceGeneration: number | null;
	alarm: number | null;
	lifecycle: Record<string, unknown> | null;
	pendingSource: Record<string, unknown> | null;
	pendingDisconnect: {
		records?: Array<Record<string, unknown>>;
	} | null;
	tombstone: Record<string, unknown> | null;
}

async function readRoomRuntime(
	stub: DurableObjectStub,
): Promise<RoomRuntimeSnapshot> {
	return runInDurableObject(stub, async (_instance, state) => {
		const readMeta = (key: string): Record<string, unknown> | null => {
			const row = state.storage.sql
				.exec<{ value_json: string }>(
					"SELECT value_json FROM room_meta WHERE key = ?",
					key,
				)
				.toArray()[0];
			return row
				? (JSON.parse(row.value_json) as Record<string, unknown>)
				: null;
		};
		return {
			acknowledgedSourceGeneration:
				(await state.storage.get<number>(
					ROOM_SOURCE_ACKNOWLEDGED_GENERATION_KEY,
				)) ?? null,
			alarm: await state.storage.getAlarm(),
			lifecycle:
				(await state.storage.get<Record<string, unknown>>(
					ROOM_LIFECYCLE_META_KEY,
				)) ?? null,
			pendingSource:
				(await state.storage.get<Record<string, unknown>>(
					ROOM_SOURCE_PENDING_KEY,
				)) ?? null,
			pendingDisconnect:
				(await state.storage.get<{ records?: Array<Record<string, unknown>> }>(
					PARTICIPANT_DISCONNECT_KEY,
				)) ?? null,
			tombstone: readMeta("room_ended"),
		};
	});
}

async function makeEmptyAlarmDue(
	stub: DurableObjectStub,
): Promise<RoomRuntimeSnapshot> {
	await runInDurableObject(stub, async (_instance, state) => {
		const emptySince = Date.now() - EMPTY_ROOM_TIMEOUT_MS - 1_000;
		const alarmAt = emptySince + EMPTY_ROOM_TIMEOUT_MS;
		await state.storage.transaction(async (transaction) => {
			await transaction.put(ROOM_LIFECYCLE_META_KEY, {
				schemaVersion: 1,
				status: "empty",
				emptySince,
				alarmAt,
			});
			await transaction.setAlarm(Date.now() + 60_000);
		});
	});
	return readRoomRuntime(stub);
}

async function makeRetryAlarmDue(stub: DurableObjectStub): Promise<void> {
	await runInDurableObject(stub, async (_instance, state) => {
		await state.storage.transaction(async (transaction) => {
			const lifecycle = await transaction.get<Record<string, unknown>>(
				ROOM_LIFECYCLE_META_KEY,
			);
			if (!lifecycle || lifecycle.status !== "ending") {
				throw new Error("Expected ending lifecycle");
			}
			const nextAttemptAt = Date.now() - 1;
			await transaction.put(ROOM_LIFECYCLE_META_KEY, {
				...lifecycle,
				nextAttemptAt,
			});
			await transaction.setAlarm(Date.now() + 60_000);
		});
	});
}

async function makeParticipantDisconnectDue(
	stub: DurableObjectStub,
	userId: string,
	participantSessionId: string,
): Promise<void> {
	await runInDurableObject(stub, async (_instance, state) => {
		await state.storage.transaction(async (transaction) => {
			const stored = await transaction.get<{
				schemaVersion: 1;
				records: Array<Record<string, unknown>>;
			}>(PARTICIPANT_DISCONNECT_KEY);
			if (!stored) throw new Error("Expected participant disconnect state");
			const dueAt = Date.now() - 1;
			let found = false;
			const records = stored.records.map((record) => {
				if (
					record.userId !== userId ||
					record.participantSessionId !== participantSessionId
				)
					return record;
				found = true;
				const disconnectedAt = dueAt - 60_000;
				return {
					...record,
					disconnectedAt,
					deadlineAt: dueAt,
					departureAt: dueAt,
					nextAttemptAt: dueAt,
				};
			});
			if (!found) throw new Error("Expected exact participant disconnect");
			await transaction.put(PARTICIPANT_DISCONNECT_KEY, {
				schemaVersion: 1,
				records,
			});
			await transaction.setAlarm(Date.now() + 60_000);
		});
	});
}

async function makeSourceRetryDue(stub: DurableObjectStub): Promise<void> {
	await runInDurableObject(stub, async (_instance, state) => {
		await state.storage.transaction(async (transaction) => {
			const pending = await transaction.get<Record<string, unknown>>(
				ROOM_SOURCE_PENDING_KEY,
			);
			if (!pending) throw new Error("Expected pending room source");
			await transaction.put(ROOM_SOURCE_PENDING_KEY, {
				...pending,
				nextAttemptAt: Date.now() - 1,
			});
			await transaction.setAlarm(Date.now() + 60_000);
		});
	});
}

async function deferSourceRetry(stub: DurableObjectStub): Promise<void> {
	await runInDurableObject(stub, async (_instance, state) => {
		await state.storage.transaction(async (transaction) => {
			const pending = await transaction.get<Record<string, unknown>>(
				ROOM_SOURCE_PENDING_KEY,
			);
			if (!pending) throw new Error("Expected pending room source");
			const nextAttemptAt = Date.now() + 60_000;
			await transaction.put(ROOM_SOURCE_PENDING_KEY, {
				...pending,
				nextAttemptAt,
			});
			await transaction.setAlarm(nextAttemptAt);
		});
	});
}

async function removeSourceDurabilityState(
	stub: DurableObjectStub,
): Promise<void> {
	await runInDurableObject(stub, async (_instance, state) => {
		await state.storage.transaction(async (transaction) => {
			await transaction.delete(ROOM_SOURCE_PENDING_KEY);
			await transaction.delete(ROOM_SOURCE_ACKNOWLEDGED_GENERATION_KEY);
			await transaction.deleteAlarm();
		});
	});
}

async function waitForRoomRuntime(
	stub: DurableObjectStub,
	predicate: (value: RoomRuntimeSnapshot) => boolean,
	label: string,
	timeoutMs = 1_500,
): Promise<RoomRuntimeSnapshot> {
	const deadline = Date.now() + timeoutMs;
	let latest = await readRoomRuntime(stub);
	while (Date.now() < deadline) {
		if (predicate(latest)) return latest;
		await sleep(20);
		latest = await readRoomRuntime(stub);
	}
	throw new Error(`Timed out waiting for ${label}: ${JSON.stringify(latest)}`);
}

async function endRoom(
	stub: DurableObjectStub,
	command: { endedAt: number; reason: "host_ended" | "quota_exhausted" },
): Promise<Response> {
	return stub.fetch("https://room.test/internal/end", {
		method: "POST",
		headers: { Authorization: `Bearer ${INTERNAL_SECRET}` },
		body: JSON.stringify(command),
	});
}

async function departParticipant(
	stub: DurableObjectStub,
	command: {
		roomId: string;
		userId: string;
		participantSessionId: string;
		requestedAt: number;
	},
): Promise<Record<string, unknown>> {
	const response = await stub.fetch("https://room.test/internal/depart", {
		method: "POST",
		headers: { Authorization: `Bearer ${INTERNAL_SECRET}` },
		body: JSON.stringify(command),
	});
	expect(response.status).toBe(200);
	return response.json<Record<string, unknown>>();
}

async function detachParticipant(
	stub: DurableObjectStub,
	command: {
		roomId: string;
		userId: string;
		participantSessionId: string;
		requestedAt: number;
	},
): Promise<Response> {
	return stub.fetch("https://room.test/internal/detach", {
		method: "POST",
		headers: { Authorization: `Bearer ${INTERNAL_SECRET}` },
		body: JSON.stringify(command),
	});
}

interface ConnectParams {
	lastSeenP2PServerSeq?: number;
	role: "host" | "member";
	roomId: string;
	sessionId: string;
	userId: string;
}

async function connectRoomClient(
	stub: DurableObjectStub,
	params: ConnectParams,
): Promise<RuntimeRoomClient> {
	const client = await openRoomSocket(stub, params);
	client.send({
		type: "JOIN",
		roomId: params.roomId,
		participant: participant(
			params.userId,
			params.role === "host" ? "host" : "viewer",
		),
		participantSessionId: params.sessionId,
		videoFingerprint: "runtime-initial",
		...(typeof params.lastSeenP2PServerSeq === "number"
			? { lastSeenP2PServerSeq: params.lastSeenP2PServerSeq }
			: {}),
	});
	return client;
}

async function roomToken(
	roomId: string,
	role: "host" | "member",
	userId: string,
	participantSessionId = `${userId}-session`,
): Promise<string> {
	return signRoomTokenForTest(
		{
		avatarUrl: null,
		displayName: userId,
		participantSessionId,
		role,
		roomId,
		sub: userId,
		},
		TEST_SECRET_ENV,
	);
}

async function openRoomSocket(
	stub: DurableObjectStub,
	params: Pick<ConnectParams, "role" | "roomId" | "userId"> &
		Partial<Pick<ConnectParams, "sessionId">>,
): Promise<RuntimeRoomClient> {
	const token = await roomToken(
		params.roomId,
		params.role,
		params.userId,
		params.sessionId,
	);
	const response = await stub.fetch(
		`https://room.test/?roomToken=${encodeURIComponent(token)}`,
		{ headers: { Upgrade: "websocket" } },
	);
	expect(response.status).toBe(101);
	const webSocket = (response as Response & { webSocket?: WebSocket })
		.webSocket;
	expect(webSocket).toBeDefined();
	if (!webSocket) {
		throw new Error("Expected WebSocket upgrade response");
	}

	const client = new RuntimeRoomClient(webSocket);
	client.accept();
	return client;
}

class RuntimeRoomClient {
	private readonly events: ServerEvent[] = [];
	private readonly rawMessages: string[] = [];
	private readonly closeCodes: number[] = [];

	constructor(private readonly webSocket: WebSocket) {}

	accept(): void {
		this.webSocket.accept();
		this.webSocket.addEventListener("message", (event) => {
			if (typeof event.data !== "string") {
				return;
			}
			this.rawMessages.push(event.data);
			try {
				const parsed = ServerEventSchema.safeParse(JSON.parse(event.data));
				if (parsed.success) {
					this.events.push(parsed.data);
				}
			} catch {
				/* raw hibernation keepalive */
			}
		});
		this.webSocket.addEventListener("close", (event) => {
			this.closeCodes.push(event.code);
		});
	}

	close(): void {
		this.webSocket.close();
	}

	send(event: unknown): void {
		this.webSocket.send(JSON.stringify(event));
	}

	sendRaw(message: string): void {
		this.webSocket.send(message);
	}

	hasEvent(predicate: (event: ServerEvent) => boolean): boolean {
		return this.events.some(predicate);
	}

	countEvents(predicate: (event: ServerEvent) => boolean): number {
		return this.events.filter(predicate).length;
	}

	async waitFor(
		predicate: (event: ServerEvent) => boolean,
		label: string,
		timeoutMs = 3_000,
	): Promise<ServerEvent> {
		const deadline = Date.now() + timeoutMs;
		while (Date.now() < deadline) {
			const match = this.events.find(predicate);
			if (match) {
				return match;
			}
			await sleep(20);
		}
		throw new Error(
			`Timed out waiting for ${label}. Events: ${JSON.stringify(this.events)}`,
		);
	}

	async waitForRaw(
		predicate: (message: string) => boolean,
		label: string,
		timeoutMs = 3_000,
	): Promise<string> {
		const deadline = Date.now() + timeoutMs;
		while (Date.now() < deadline) {
			const match = this.rawMessages.find(predicate);
			if (match) {
				return match;
			}
			await sleep(20);
		}
		throw new Error(
			`Timed out waiting for ${label}. Raw: ${JSON.stringify(this.rawMessages)}`,
		);
	}

	async waitForClose(
		code: number,
		label: string,
		timeoutMs = 3_000,
	): Promise<void> {
		const deadline = Date.now() + timeoutMs;
		while (Date.now() < deadline) {
			if (this.closeCodes.includes(code)) return;
			await sleep(20);
		}
		throw new Error(
			`Timed out waiting for ${label}. Close codes: ${JSON.stringify(this.closeCodes)}`,
		);
	}
}

function participant(id: string, role: Participant["role"]): Participant {
	return {
		cameraEnabled: false,
		displayName: id,
		id,
		lastSeenAt: 0,
		mediaSeat: "none",
		role,
		syncStatus: "unknown",
	};
}

function playbackState(videoFingerprint: string, sourceUrl: string) {
	return {
		hostTime: 42,
		playbackRate: 1,
		playing: true,
		sourceUrl,
		updatedAt: 1_000,
		videoFingerprint,
	};
}

function sourceDescriptor(
	videoFingerprint: string,
	title: string,
	sourceUrl: string,
) {
	return {
		canonicalUrl: sourceUrl,
		duration: 1_440,
		episodeNumber: 1,
		episodeTitle: title,
		provider: "crunchyroll" as const,
		seasonNumber: 1,
		seriesTitle: "Runtime Series",
		sourceUrl,
		title,
		videoFingerprint,
	};
}

function youtubeSourceDescriptor(
	videoFingerprint: string,
	title: string,
	sourceUrl: string,
) {
	return {
		canonicalUrl: sourceUrl,
		duration: 213,
		provider: "youtube" as const,
		sourceUrl,
		title,
		videoFingerprint,
	};
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

// Negotiated v2 rooms use real signed capabilities and the actual hibernating DO.
describe("RoomDurableObject media v2", () => {
  for (const missing of ["host", "member"] as const) {
    it("repairs a lost " + missing + " socket with stale presence and an open Free interval", async () => {
      const f = await fixture("free", 3, 1800, true);
      const host = await f.join(0);
      await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "host");
      const guest = await f.join(1, "v2-session-1", false, recoveryGuest);
      await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "guest");
      const id = missing === "host" ? hostId : recoveryGuest;
      const session = missing === "host" ? "v2-session-0" : "v2-session-1";
      // Model the missed event, leaving durable presence and meter as they were.
      const before = await runInDurableObject(f.stub, async instance => {
        const i = instance as unknown as {
          socketsByParticipant: Map<string, WebSocket>; participantsBySocket: Map<WebSocket, string>;
          roomMeter: RoomMeterState;
        };
        const socket = i.socketsByParticipant.get(id)!;
        i.participantsBySocket.delete(socket);
        i.socketsByParticipant.delete(id);
        expect(i.roomMeter.activeSince).not.toBeNull();
        socket.close(1000, "test lost close");
        return i.roomMeter.accumulatedMs;
      });
      await (missing === "host" ? host : guest).waitForClose(1000, "dropped");
      await evictDurableObject(f.stub, { webSockets: "hibernate" });
      expect((await probe(f.stub, f.roomId, session, INTERNAL_SECRET, missing === "member" ? id : undefined)).status).toBe(204);
      await runInDurableObject(f.stub, async instance => {
        const i = free20Room(instance);
        expect(i.roomMeter.activeSince).toBeNull();
        expect(i.roomMeter.accumulatedMs).toBe(before);
        expect(i.currentRoomSnapshot().participants.find(p => p.id === id)?.connected).toBe(false);
      });
      if (missing === "member") {
        const departed = vi.fn(async () => Response.json({ok:true, outcome:"departed"}));
        stubWebFetch(departed, f.roomId);
        await makeParticipantDisconnectDue(f.stub, id, session);
        await runDurableObjectAlarm(f.stub);
        expect(departed.mock.calls.some(call => String((call as unknown[])[0]).endsWith("/departed"))).toBe(true);
        host.send({type:"PING",roomId:f.roomId,sentAt:777});
        await host.waitFor(e => e.type === "PONG", "guest release preserves host");
      }
    });
  }
  it("protects a quiet hibernating host even from an old session probe", async () => {
    const f = await fixture("plus", 3);
    const host = await f.join(0);
    await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "joined");
    await evictDurableObject(f.stub, {webSockets:"hibernate"});
    expect((await probe(f.stub, f.roomId, "stale-session")).status).toBe(204);
    await runInDurableObject(f.stub, async (_, state) => {
      expect(await state.storage.get(PARTICIPANT_DISCONNECT_KEY)).toBeUndefined();
      expect(await state.storage.get("host_absent_v1")).toBeUndefined();
    });
    host.send({type:"PING",roomId:f.roomId,sentAt:123});
    await host.waitFor(e => e.type === "PONG", "still connected");
  });

  for (const reconnect of [true, false]) {
    it("repairs a lost host disconnect and honors reconnect=" + reconnect, async () => {
      const f = await fixture("plus", 3);
      const host = await f.join(0);
      await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "joined");
      host.close();
      await waitForRoomRuntime(f.stub, v => !!v.pendingDisconnect?.records?.length, "host disconnected");
      await runInDurableObject(f.stub, async (_, state) => {
        await state.storage.delete(PARTICIPANT_DISCONNECT_KEY);
        await state.storage.deleteAlarm();
      });
      await evictDurableObject(f.stub);
      expect((await probe(f.stub, f.roomId)).status).toBe(204);
      const read = () => runInDurableObject(f.stub, async (_, state) =>
        state.storage.get<{records: {deadlineAt:number}[]}>(PARTICIPANT_DISCONNECT_KEY));
      const pending = await read();
      expect(pending?.records[0]?.deadlineAt).toBeGreaterThan(Date.now());
      await probe(f.stub, f.roomId);
      expect(await read()).toEqual(pending);
      if (reconnect) {
        const next = await f.join(0, "replacement");
        await next.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "rejoined");
        expect((await read())?.records.length ?? 0).toBe(0);
      } else {
        await makeParticipantDisconnectDue(f.stub, hostId, "v2-session-0");
        await runDurableObjectAlarm(f.stub);
        await waitForRoomRuntime(f.stub, v => v.tombstone?.reason === "host_disconnected", "closed");
      }
    });
  }

	const hostId = "11111111-1111-4111-8111-111111111111";
	async function fixture(plan: "free" | "plus" | "pro" = "pro", version: 2 | 3 = 2, dailyLimit: 1200 | 1800 = 1800, free20 = false, dailyMode = free20) {
		const roomId = `media-v2-${crypto.randomUUID()}`;
		const ns = (env as unknown as { ROOMS: DurableObjectNamespace }).ROOMS;
		const stub = ns.get(ns.idFromName(roomId));
		if (free20) await runInDurableObject(stub, instance => {
			const i = free20Room(instance);
			i.env = { ...i.env, ANIDACHI_FREE20_ACCOUNTING_ENABLED: "true" };
		});
		let revision = 1;
		const lease = () => {
			const now = Date.now();
			return {
				roomId,
				roomGeneration: 1,
				issuedAt: new Date(now).toISOString(),
				paidUntil: null,
				capabilities: {
					mediaProtocolVersion: version,
					hostPlanCode: plan,
					maxParticipants: (plan === "pro" ? 15 : plan === "plus" ? 6 : 4) as
						| 4
						| 6
						| 15,
					maxCameras: 4 as const,
          ...(version === 3 ? {maxMediaSeats: plan === "pro" ? 8 : plan === "plus" ? 6 : 4} : {maxMicrophones: plan === "pro" ? 8 : plan === "plus" ? 6 : 4}),
					capabilityRevision: revision,
					capabilitiesValidUntil: new Date(now + 1800000).toISOString(),
				},
			};
		};
		const token = async (userId: string, sessionId: string) =>
			signRoomTokenForTest(
				{
					sub: userId,
					roomId,
					role: userId === hostId ? "host" : "member",
					participantSessionId: sessionId,
					hostUserId: hostId,
					mediaLease: RoomMediaCapabilityLeaseSchema.parse(lease()),
				},
				TEST_SECRET_ENV,
			);
		let deny = false;
		let fail = false;
		let failSource = false;
    let settlementGate: Promise<void> | null = null;
    let releaseSettlement: (()=>void) | null = null;
		const ledger = new Map<string, number>();
		const calls: Array<{ operation?: string; checkpointSequence?: number; settleOnly?: boolean; usage?: {day:string;seconds:number}[]; reason?: string }> = [];
		let lostBudget = false;
		let priorAccountSeconds = 0;
		let issuedDailyBudget: 1200 | 1800 = 1200;
    let attachFloor = 1140;
    let loseAttach = false;
    let loseSettlement = false;
    let attachGate: Promise<void> | null = null;
    let releaseAttach: (() => void) | null = null;
    const attached = new Set<string>();
		let unlimitedTime = false;
		let beforeBudgetReply: (() => void) | null = null;
		stubWebFetch(vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
				const body = JSON.parse(String(init?.body));
				calls.push(body);
				if (String(input).endsWith("/free20-context")) {
          if (attachGate) await attachGate;
          priorAccountSeconds = Math.max(priorAccountSeconds, attachFloor - (ledger.get(new Date(Date.now()).toISOString().slice(0, 10)) ?? 0));
          attached.add(body.transferId);
          if (loseAttach) { loseAttach = false; throw new Error("SQL attach committed; ACK lost"); }
          const { browserHash, installationHash, ...binding } = body;
          return Response.json({ ...binding, outcome: "applied" });
        }
        if (String(input).endsWith("/free20-budget")) {
					if (fail && !lostBudget) return Response.json({error:"outage"},{status:503});
					for (const usage of body.usage) ledger.set(usage.day, Math.max(ledger.get(usage.day) ?? 0, usage.seconds));
					if (lostBudget) throw new Error("simulated response lost after commit");
					beforeBudgetReply?.(); beforeBudgetReply = null;
					const now = Date.now(); const day = new Date(now).toISOString().slice(0, 10);
					revision++;
					return Response.json({ checkpoint: {
						...(unlimitedTime ? { roomTimeVersion: 1, kind: "confirmed_unlimited", authority: "account_entitlements_v1", planCode: "plus" } : { roomBudgetVersion: 1 }),
						ownerUserId: hostId, roomId, roomGeneration: 1,
						checkpointSequence: body.checkpointSequence, utcDay: day, serverTime: now,
						resetAt: (Math.floor(now / 86400000) + 1) * 86400000,
						refreshBy: Math.min(now + 300000, (Math.floor(now / 86400000) + 1) * 86400000),
						...(!unlimitedTime ? { budgetSeconds: issuedDailyBudget, committedSeconds: priorAccountSeconds + (ledger.get(day) ?? 0) } : {}), acknowledged: body.usage,
					}, ...(unlimitedTime ? { displayTime: {
       access: { kind: "confirmed_unlimited", source: "paid", validUntil: now + 3600000 },
       validUntil: Math.min(now + 300000, (Math.floor(now / 86400000) + 1) * 86400000),
      } } : {}), policy: { denied: false, roomToken: await token(hostId, "internal-capability-renewal") } });
				}
				if (String(input).endsWith("/source")) {
					if (failSource) return Response.json({ code: "ROOM_ENDED" }, { status: 409 });
					return Response.json({ ok: true, outcome: "persisted", sourceGeneration: body.sourceGeneration });
				}
				if (body.operation === "room_policy_v2") {
          if(body.settleOnly && settlementGate) await settlementGate;
					if (fail) return Response.json({ error: "outage" }, { status: 503 });
					revision++;
					for (const usage of body.usage)
						ledger.set(
							usage.day,
							Math.max(ledger.get(usage.day) ?? 0, usage.seconds),
						);
					if (body.settleOnly && loseSettlement) { loseSettlement = false; throw new Error("settlement committed ACK lost"); }
					// Date.now is controlled by the quota tests; new Date() is not.
					const now = Date.now();
					const day = new Date(now).toISOString().slice(0, 10);
					const policy = body.settleOnly
						? null
						: deny
							? {
									denied: true,
									closingAt: new Date(now + 300000).toISOString(),
								}
							: {
									denied: false,
									roomToken: await token(hostId, "internal-capability-renewal"),
									quota:
										plan === "free"
											? {
													day,
													remainingSeconds:
														Math.max(0, dailyLimit - (ledger.get(day) ?? 0)),
													resetAt: new Date(
														(Math.floor(now / 86400000) + 1) * 86400000,
													).toISOString(),
												}
											: null,
								};
					return Response.json({
						ok: true,
						roomId,
						roomGeneration: 1,
						acknowledged: body.usage,
						policy,
					});
				}
				return Response.json({
					ok: true,
					usageFinalized: true,
					accepted: true,
				});
			}), dailyMode ? roomId : undefined,
		);
		async function join(i: number, sessionId = `v2-session-${i}`, hostingTime = false, guestId?: string) {
			const userId = i === 0 ? hostId : guestId ?? `v2-user-${i}`;
			const t = await token(userId, sessionId);
			const response = await stub.fetch(
				`https://room.test/?roomToken=${encodeURIComponent(t)}`,
				{ headers: { Upgrade: "websocket" } },
			);
			expect(response.status).toBe(101);
			const ws = response.webSocket!;
			const client = new RuntimeRoomClient(ws);
			client.accept();
			client.send({
				type: "JOIN",
				roomId,
				participant: participant(userId, i === 0 ? "host" : "viewer"),
				participantSessionId: sessionId,
				videoFingerprint: "runtime-initial",
        ...(hostingTime ? {hostingTimeVersion:1} : {}),
			});
			return client;
		}
		return {
			roomId,
			stub,
			join,
			calls,
			attached,
      setAttachFloor: (seconds: number) => { attachFloor = seconds; },
      loseAttachReply: () => { loseAttach = true; },
      loseSettlementReply: () => { loseSettlement = true; },
      stallAttach: () => { attachGate = new Promise<void>(resolve => { releaseAttach = resolve; }); },
      releaseAttach: () => { releaseAttach?.(); attachGate = null; },
      token,
      setDailyBudget: (value: 1200 | 1800) => { issuedDailyBudget = value; },
      setPriorUsage: (seconds: number) => { priorAccountSeconds = seconds; },
			setUnlimited: (value = true) => { unlimitedTime = value; },
			loseBudgetReply: () => { lostBudget = true; },
			beforeBudgetReply: (callback: () => void) => { beforeBudgetReply = callback; },
			setSourceFailure: () => { failSource = true; },
      stallSettlement: () => { settlementGate=new Promise<void>(resolve=>{releaseSettlement=resolve;}); },
      releaseSettlement: () => {releaseSettlement?.();settlementGate=null;},
      ledger,
			setDeny: () => {
				deny = true;
			},
			setFail: () => {
				fail = true;
			},
		};
	}

 function transferRequest(roomId: string) {
  return { version: 1, transferId: "a".repeat(64), ownerUserId: hostId, roomId, roomGeneration: 1, browserHash: "b".repeat(64), installationHash: "c".repeat(64) };
 }
 async function transferRoom(stub: DurableObjectStub, request: unknown, signal?: AbortSignal) {
  const response = await stub.fetch("https://room.internal/internal/free20-context", {
   method: "POST", headers: { Authorization: `Bearer ${INTERNAL_SECRET}` }, body: JSON.stringify(request), ...(signal ? { signal } : {}),
  });
  return new Response(await response.text(), { status: response.status, headers: response.headers });
 }
 async function spendingTransferFixture() {
  const start = Date.now();
  const clock = vi.spyOn(Date, "now").mockReturnValue(start);
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "guest");
  clock.mockReturnValue(start + 10000);
  return { ...f, host, guest, clock, start, command: transferRequest(f.roomId) };
 }
 it("Free20 transfer stops a spending host, attaches a 60-second marker and persists the effective checkpoint", async () => {
  const f = await spendingTransferFixture();
  const result = await transferRoom(f.stub, f.command);
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual({ version: 1, transferId: f.command.transferId, ownerUserId: hostId, roomId: f.roomId, roomGeneration: 1, outcome: "applied" });
  await runInDurableObject(f.stub, (instance, state) => {
   const i = free20Room(instance);
   expect(i.roomMeter.activeSince).toBeNull();
   expect(i.roomMeter.accumulatedMs).toBe(10000);
   expect(i.free20Accounting.budget?.allowedSeconds).toBe(70);
   expect(readStoredRoomMeter(state.storage)).toEqual(i.roomMeter);
   expect(i.endedTombstone).toBeNull();
  });
  const replacement = await f.join(0, "replacement"); await replacement.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "replacement");
  f.clock.mockReturnValue(f.start + 70000);
  await runInDurableObject(f.stub, async instance => { await free20Room(instance).runAlarmExclusive(); });
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).endedTombstone)).toMatchObject({ reason: "quota_exhausted" });
 });
 it("Free20 transfer applied replay after replacement JOIN cannot detach it and rejects changed payload", async () => {
  const f = await spendingTransferFixture();
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  const replacement = await f.join(0, "replacement"); await replacement.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "replacement");
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  expect((await transferRoom(f.stub, { ...f.command, installationHash: "d".repeat(64) })).status).toBe(409);
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).roomMeter.activeSince).not.toBeNull(); });
 });
 it("Free20 transfer lost SQL ACK retains the fence across eviction and completes the same intent", async () => {
  const f = await spendingTransferFixture(); f.loseAttachReply();
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  expect(f.attached.size).toBe(1);
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  f.clock.mockReturnValue(f.start + 20000);
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).roomMeter.accumulatedMs).toBe(10000); });
 });
 it("Free20 transfer authenticates and rejects a mismatched bound room before mutation", async () => {
  const f = await spendingTransferFixture();
  expect((await f.stub.fetch("https://room.internal/internal/free20-context", { method: "POST", body: JSON.stringify(f.command) })).status).toBe(401);
  expect((await transferRoom(f.stub, { ...f.command, roomId: "wrong" })).status).toBe(400);
  expect((await transferRoom(f.stub, { ...f.command, ownerUserId: "22222222-2222-4222-8222-222222222222" })).status).toBe(409);
 });

 it.each(["intent", "detach", "settled", "attached", "checkpoint", "receipt"] as const)("Free20 transfer recovers eviction at %s persistence boundary", async boundary => {
  const f = await spendingTransferFixture();
  let faulted = false;
  await runInDurableObject(f.stub, (instance, state) => {
   const sync = state.storage.sync.bind(state.storage);
   let stoppedSyncs = 0;
   vi.spyOn(state.storage, "sync").mockImplementation(async () => {
    const pending = state.storage.kv.get<any>("free20_scope_transfer_v1");
    const receipt = state.storage.kv.get("free20_scope_receipt_v1:" + f.command.transferId);
    if (pending?.phase === "stopped") stoppedSyncs++;
    const matches = boundary === "intent" ? stoppedSyncs === 1 : boundary === "detach" ? stoppedSyncs === 3 :
      boundary === "settled" ? pending?.phase === "settled" : boundary === "attached" ? pending?.phase === "attached" :
      boundary === "checkpoint" ? pending?.phase === "attached" && free20Room(instance).free20Accounting.budget?.checkpoint.committedSeconds === 1140 : !!receipt;
    if (!faulted && matches) { faulted = true; throw new Error("interrupted durable boundary"); }
    await sync();
   });
  });
  const first = await transferRoom(f.stub, f.command); expect(first.status).toBe(503); expect(faulted).toBe(true);
  await runInDurableObject(f.stub, (instance, state) => {
   expect(readStoredRoomMeter(state.storage)?.activeSince).toBeNull();
   expect(free20Room(instance).endedTombstone).toBeNull();
  });
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  f.clock.mockReturnValue(f.start + 20000);
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  await runInDurableObject(f.stub, (instance, state) => {
   expect(free20Room(instance).roomMeter.accumulatedMs).toBe(10000);
   expect(free20Room(instance).free20Accounting.budget?.allowedSeconds).toBe(70);
   expect(state.storage.kv.get("free20_scope_transfer_v1")).toBeUndefined();
  });
 });
 it("Free20 transfer aborted HTTP claimant leaves no old budget spending and recovery ignores admission gate", async () => {
  const f = await spendingTransferFixture(); f.stallAttach();
  const controller = new AbortController();
  const pending = transferRoom(f.stub, f.command, controller.signal).catch(() => null);
  await vi.waitFor(() => expect(f.calls.some((x: any) => x.transferId === f.command.transferId)).toBe(true));
  controller.abort(); f.clock.mockReturnValue(f.start + 22000);
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).roomMeter.activeSince).toBeNull(); });
  f.releaseAttach(); await pending;
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  await runInDurableObject(f.stub, instance => { free20Room(instance).env.ANIDACHI_FREE20_ACCOUNTING_ENABLED = "false"; });
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).roomMeter.accumulatedMs).toBe(10000); });
 });
 it("Free20 transfer preserves an already-disconnected host deadline through retries and terminal eviction", async () => {
  const f = await spendingTransferFixture();
  f.host.close();
  await vi.waitFor(async () => expect(await runInDurableObject(f.stub, (_i, state) => state.storage.kv.get<any>(PARTICIPANT_DISCONNECT_KEY)?.records[0]?.deadlineAt)).toBe(f.start + 70000));
  f.clock.mockReturnValue(f.start + 40000); f.loseAttachReply();
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  f.clock.mockReturnValue(f.start + 70000);
  await runInDurableObject(f.stub, async instance => { await free20Room(instance).runAlarmExclusive(); });
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).endedTombstone)).toMatchObject({ reason: "host_disconnected", endedAt: f.start + 70000 });
 });
 it("Free20 transfer pending receipt flush cannot return success while retaining a host fence", async () => {
  const f = await spendingTransferFixture();
  await runInDurableObject(f.stub, (_instance, state) => {
   const sync = state.storage.sync.bind(state.storage); let failed = false;
   vi.spyOn(state.storage, "sync").mockImplementation(async () => {
    if (!failed && state.storage.kv.get("free20_scope_receipt_v1:" + f.command.transferId)) { failed = true; throw new Error("receipt flush unknown"); }
    await sync();
   });
  });
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  const replacement = await f.join(0, "replacement"); await replacement.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "replacement after flush retry");
 });
 it("Free20 transfer across UTC settles old day once and checkpoints the new day without frozen interval charge", async () => {
  // Workerd alarms use real time even while Date.now is mocked.
  const midnight = (Math.floor(Date.now() / 86_400_000) + 2) * 86_400_000;
  const start = midnight - 15_000;
  const previousDay = new Date(start).toISOString().slice(0, 10);
  const day = new Date(midnight).toISOString().slice(0, 10);
  const outerClock = vi.spyOn(Date, "now").mockReturnValue(start);
  const f = await spendingTransferFixture(); f.loseAttachReply();
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  outerClock.mockReturnValue(start + 20000); f.setAttachFloor(0); f.setPriorUsage(0);
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  expect(f.ledger.get(previousDay)).toBe(10);
  expect(f.ledger.get(day) ?? 0).toBe(0);
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).free20Accounting.budget?.checkpoint.utcDay).toBe(day); });
 });

 it("Free20 transfer bootstraps a SQL-created room before first JOIN and recovers after eviction", async () => {
  const f = await fixture("free", 3, 1200, true); const command = transferRequest(f.roomId); f.loseAttachReply();
  expect((await transferRoom(f.stub, command)).status).toBe(503);
  expect(f.attached.size).toBe(1);
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  expect((await transferRoom(f.stub, command)).status).toBe(200);
  const host = await f.join(0, "first-host"); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "first joined host");
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).free20Accounting.budget?.allowedSeconds).toBe(60); expect(free20Room(instance).roomMeter.accumulatedMs).toBe(0); });
 });
 it.each(["denied", "wrong-owner"])("Free20 transfer bootstrap refuses %s trusted authority without attaching", async mode => {
  const f = await fixture("free", 3, 1200, true);
  const previousFetch = fetch;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
   if (mode === "denied" && String(input).endsWith("/admission")) return Response.json({ roomId: f.roomId, roomGeneration: 1, allowed: false, code: "ROOM_ENDED" });
   if (mode === "wrong-owner" && String(input).endsWith("/ended")) return Response.json({ ok: true, roomId: f.roomId, roomGeneration: 1, acknowledged: [], policy: { denied: false, roomToken: await f.token("22222222-2222-4222-8222-222222222222", "wrong") } });
   return previousFetch(input, init);
  });
  expect((await transferRoom(f.stub, transferRequest(f.roomId))).status).toBe(503);
  expect(f.attached.size).toBe(0);
 });
 it("Free20 transfer fences a pre-admitted host JOIN and an upgrade waiting on old authority", async () => {
  const f = await spendingTransferFixture();
  const t = await f.token(hostId, "pre-admitted");
  const pre = await f.stub.fetch(`https://room.test/?roomToken=${encodeURIComponent(t)}`, { headers: { Upgrade: "websocket" } });
  expect(pre.status).toBe(101); const preClient = new RuntimeRoomClient(pre.webSocket!); preClient.accept();
  let admissionStarted = false; let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const previousFetch = fetch;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
   if (String(input).endsWith("/admission")) { admissionStarted = true; await gate; }
   return previousFetch(input, init);
  });
  const upgrading = f.stub.fetch(`https://room.test/?roomToken=${encodeURIComponent(t)}`, { headers: { Upgrade: "websocket" } });
  await vi.waitFor(() => expect(admissionStarted).toBe(true));
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  release(); const rejected = await upgrading; expect(rejected.status).toBe(503); await rejected.text();
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).roomMeter.activeSince).toBeNull(); });
  await preClient.waitFor(e => e.type === "ERROR" && e.code === "SESSION_TAKEN_OVER", "pre-admitted socket retired");
 });
 it("Free20 transfer completed replay after original grace cannot revive an unclaimed room", async () => {
  const f = await spendingTransferFixture(); expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  f.clock.mockReturnValue(f.start + 70000);
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).endedTombstone)).toMatchObject({ reason: "host_disconnected", endedAt: f.start + 70000 });
 });

 it("Free20 transfer resumes lost settlement ACK with the gate off and never attaches before settlement confirmation", async () => {
  const f = await spendingTransferFixture(); f.loseSettlementReply();
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  expect(f.attached.size).toBe(0); expect(f.ledger.get(new Date(f.start).toISOString().slice(0, 10))).toBe(10);
  expect((await transferRoom(f.stub, { ...f.command, installationHash: "d".repeat(64) })).status).toBe(409);
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  await runInDurableObject(f.stub, instance => { free20Room(instance).env.ANIDACHI_FREE20_ACCOUNTING_ENABLED = "false"; });
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  expect(f.ledger.get(new Date(f.start).toISOString().slice(0, 10))).toBe(10);
 });
 it("Free20 transfer bootstrap preserves first admission initialization racing its trusted authority read", async () => {
  const f = await fixture("free", 3, 1200, true); const command = transferRequest(f.roomId);
  let entered = false; let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const previousFetch = fetch;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
   const body = JSON.parse(String(init?.body));
   if (String(input).endsWith("/ended") && body.settleOnly === false) { entered = true; await gate; }
   return previousFetch(input, init);
  });
  const transfer = transferRoom(f.stub, command);
  await vi.waitFor(() => expect(entered).toBe(true));
  const t = await f.token(hostId, "racing-first-host");
  const admission = f.stub.fetch(`https://room.test/?roomToken=${encodeURIComponent(t)}`, { headers: { Upgrade: "websocket" } });
  await vi.waitFor(async () => expect(await runInDurableObject(f.stub, instance => !!free20Room(instance).roomPolicy)).toBe(true));
  release(); expect((await transfer).status).toBe(200);
  const rejected = await admission; expect(rejected.status).toBe(503); await rejected.text();
  await runInDurableObject(f.stub, instance => { expect(free20Room(instance).free20Accounting.budget?.allowedSeconds).toBe(60); expect(free20Room(instance).roomMeter.accumulatedMs).toBe(0); });
 });
 it("Free20 transfer atomically rolls back intent and meter before any external mutation", async () => {
  const f = await spendingTransferFixture();
  await runInDurableObject(f.stub, (_instance, state) => {
   const put = state.storage.kv.put.bind(state.storage.kv);
   vi.spyOn(state.storage.kv, "put").mockImplementation((key, value) => {
    if (key === "free20_scope_transfer_epoch_v1") throw new Error("intent transaction rollback");
    put(key, value);
   });
  });
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  expect(f.attached.size).toBe(0);
  await runInDurableObject(f.stub, (_instance, state) => {
   expect(state.storage.kv.get("free20_scope_transfer_v1")).toBeUndefined();
   expect(readStoredRoomMeter(state.storage)?.activeSince).not.toBeNull();
  });
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
 });

 it("Free20 transfer pending recovery services an earlier source alarm instead of spinning it", async () => {
  const f = await spendingTransferFixture(); f.loseAttachReply();
  expect((await transferRoom(f.stub, f.command)).status).toBe(503);
  await runInDurableObject(f.stub, async (_instance, state) => {
   await state.storage.put(ROOM_SOURCE_PENDING_KEY, { schemaVersion: 1, attempts: 0, nextAttemptAt: f.start + 11000, callback: {
    roomId: f.roomId, sourceGeneration: 1, source: { provider: "youtube", sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", canonicalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", videoFingerprint: "youtube|dQw4w9WgXcQ" },
   } });
  });
  f.clock.mockReturnValue(f.start + 11000);
  await runInDurableObject(f.stub, async (instance, state) => {
   await free20Room(instance).runAlarmExclusive();
   expect(await state.storage.get(ROOM_SOURCE_PENDING_KEY)).toBeUndefined();
   expect(await state.storage.getAlarm()).toBeGreaterThan(f.start + 11000);
  });
 });

 it("Free20 transfer checkpoint flush retry after UTC rollover never rewinds a stopped meter", async () => {
  // Keep the pre-rollover alarms ahead of Workerd's real clock.
  const midnight = (Math.floor(Date.now() / 86_400_000) + 2) * 86_400_000;
  const start = midnight - 15_000;
  const previousDay = new Date(start).toISOString().slice(0, 10);
  const day = new Date(midnight).toISOString().slice(0, 10);
  vi.spyOn(Date, "now").mockReturnValue(start);
  const f = await spendingTransferFixture(); f.setAttachFloor(0);
  f.beforeBudgetReply(() => f.clock.mockReturnValue(start + 20000));
  let faulted = false;
  await runInDurableObject(f.stub, (instance, state) => {
   const sync = state.storage.sync.bind(state.storage);
   vi.spyOn(state.storage, "sync").mockImplementation(async () => {
    if (!faulted && state.storage.kv.get<any>("free20_scope_transfer_v1")?.phase === "attached" && free20Room(instance).free20Accounting.budget?.checkpoint.utcDay === day) {
     faulted = true; throw new Error("new-day checkpoint flush unknown");
    }
    await sync();
   });
  });
  expect((await transferRoom(f.stub, f.command)).status).toBe(503); expect(faulted).toBe(true);
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  expect((await transferRoom(f.stub, f.command)).status).toBe(200);
  await runInDurableObject(f.stub, instance => {
   expect(free20Room(instance).roomMeter.day).toBe(day);
   expect(free20Room(instance).roomMeter.accumulatedMs).toBe(0);
  });
  expect(f.ledger.get(previousDay)).toBe(10); expect(f.ledger.get(day) ?? 0).toBe(0);
 });

 function refreshRequest(roomId: string, revision = 7) {
  return { refreshVersion: 1, ownerUserId: hostId, roomId, roomGeneration: 1, revision };
 }
 function refreshRoom(stub: DurableObjectStub, request: unknown) {
  return stub.fetch("https://room.internal/internal/free20-refresh", {
   method: "POST", headers: { Authorization: `Bearer ${INTERNAL_SECRET}` }, body: JSON.stringify(request),
  });
 }

 it("Free20 refresh authenticates and validates again inside the real DO", async () => {
  const f = await fixture("free", 3, 1200, true);
  const command = refreshRequest(f.roomId);
  for (const [authorization, value, status] of [
   [undefined, command, 401], ["Bearer wrong", command, 401],
   [`Bearer ${INTERNAL_SECRET}`, { ...command, roomId: "wrong" }, 400],
   [`Bearer ${INTERNAL_SECRET}`, { ...command, allowance: 1200 }, 400],
   [`Bearer ${INTERNAL_SECRET}`, { ...command, revision: 0 }, 400],
  ] as const) {
   const response = await f.stub.fetch("https://room.internal/internal/free20-refresh", {
    method: "POST", headers: authorization ? { Authorization: authorization } : {}, body: JSON.stringify(value),
   });
   expect(response.status).toBe(status);
   expect(response.headers.get("Cache-Control")).toBe("private, no-store");
   await response.text();
  }
  for (const flag of [undefined, "false", "TRUE"]) {
   await runInDurableObject(f.stub, instance => { if (flag === undefined) delete free20Room(instance).env.ANIDACHI_FREE20_ACCOUNTING_ENABLED;
    else free20Room(instance).env.ANIDACHI_FREE20_ACCOUNTING_ENABLED = flag; });
   const response = await refreshRoom(f.stub, command); expect(response.status).toBe(404); await response.text();
  }
  expect(f.calls).toHaveLength(0);
 });

 it.each([false, true])("Free20 refresh fences known owner/generation and rejects unknown/unmarked authority: marked=%s", async marked => {
  const unknown = await fixture("free", 3, 1200, true);
  const unavailable = await refreshRoom(unknown.stub, refreshRequest(unknown.roomId));
  expect(unavailable.status).toBe(503); await unavailable.text();
  const f = await fixture("free", 3, 1200, true, marked);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "binding refresh host");
  const calls = f.calls.length;
  for (const request of [
   { ...refreshRequest(f.roomId), ownerUserId: "22222222-2222-4222-8222-222222222222" },
   { ...refreshRequest(f.roomId), roomGeneration: 2 },
  ]) {
   const response = await refreshRoom(f.stub, request);
   expect(await response.json()).toEqual({ request, outcome: "stale" });
  }
  if (!marked) {
   const unmarked = await refreshRoom(f.stub, refreshRequest(f.roomId));
   expect(unmarked.status).toBe(503); await unmarked.text();
  }
  expect(f.calls).toHaveLength(calls); host.close();
 });

 it("Free20 refresh immediately applies paid time, broadcasts negotiated time and keeps pinned participants/caps", async () => {
  let clock = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0, "refresh-host", true);
  await host.waitFor(e => e.type === "HOSTING_TIME", "initial refresh display");
  const guest = await f.join(1);
  await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "refresh guest");
  clock += 30000; f.setUnlimited();
  const before = await runInDurableObject(f.stub, instance => free20Room(instance).roomPolicy.refreshAt);
  expect(before).toBeGreaterThan(clock);
  const calls = f.calls.filter(call => call.checkpointSequence !== undefined).length;
  const request = refreshRequest(f.roomId);
  const response = await refreshRoom(f.stub, request);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ request, outcome: "applied" });
  const display = await host.waitFor(e => e.type === "HOSTING_TIME" && e.snapshot.access.kind === "confirmed_unlimited", "paid refresh display");
  expect(display).toMatchObject({ snapshot: { access: { source: "paid" } } });
  const state = await runInDurableObject(f.stub, instance => {
   const i = free20Room(instance); return { caps: i.roomPolicy.lease.capabilities, meter: i.roomMeter, snapshot: i.currentRoomSnapshot() };
  });
  expect(state.caps).toMatchObject({ hostPlanCode: "free", maxParticipants: 4, maxCameras: 4, maxMediaSeats: 4 });
  expect(state.snapshot.participants).toHaveLength(2); expect(state.snapshot.quota).toBeUndefined();
  expect(state.meter).toMatchObject({ accumulatedMs: 30000, acknowledgedSeconds: 30, activeSince: null });
  expect(f.calls.filter(call => call.checkpointSequence !== undefined)).toHaveLength(calls + 1);
  expect(guest.hasEvent(e => e.type === "HOSTING_TIME")).toBe(false);
  host.close(); guest.close();
 });

 it("Free20 refresh coalesces concurrent deliveries and preserves completion across lost receipt/eviction", async () => {
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "dedupe host");
  const calls = f.calls.filter(call => call.checkpointSequence !== undefined).length;
  const request = refreshRequest(f.roomId);
  const responses = await Promise.all([refreshRoom(f.stub, request), refreshRoom(f.stub, request)]);
  for (const response of responses) expect(await response.json()).toEqual({ request, outcome: "applied" });
  expect(f.calls.filter(call => call.checkpointSequence !== undefined)).toHaveLength(calls + 1);
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  await runInDurableObject(f.stub, instance => {
   const i = free20Room(instance); i.env = { ...i.env, ANIDACHI_FREE20_ACCOUNTING_ENABLED: "true" };
  });
  for (const revision of [7, 6]) {
   const retry = refreshRequest(f.roomId, revision);
   const response = await refreshRoom(f.stub, retry);
   expect(await response.json()).toEqual({ request: retry, outcome: "applied" });
  }
  expect(f.calls.filter(call => call.checkpointSequence !== undefined)).toHaveLength(calls + 1);
  const newer = refreshRequest(f.roomId, 8);
  expect(await (await refreshRoom(f.stub, newer)).json()).toEqual({ request: newer, outcome: "applied" });
  expect(f.calls.filter(call => call.checkpointSequence !== undefined)).toHaveLength(calls + 2);
  host.close();
 });

 it.each(["closing", "ending"])("Free20 refresh acknowledges %s without refreshing or reviving", async boundary => {
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "closing refresh host");
  const calls = f.calls.length;
  await runInDurableObject(f.stub, instance => {
   const policy = free20Room(instance).roomPolicy;
   if (boundary === "closing") policy.closingAt = Date.now() + 300000;
   else policy.endingReason = "host_ended";
  });
  const request = refreshRequest(f.roomId);
  expect(await (await refreshRoom(f.stub, request)).json()).toEqual({ request, outcome: "terminal" });
  expect(f.calls).toHaveLength(calls); host.close();
 });

 it("Free20 refresh safely retries after policy commit but before command completion", async () => {
  let clock = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "gap refresh host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "gap refresh guest");
  clock += 30000; f.setUnlimited();
  await runInDurableObject(f.stub, (_instance, ctx) => {
   const put = ctx.storage.put.bind(ctx.storage);
   vi.spyOn(ctx.storage, "put").mockImplementation((...args: Parameters<typeof put>) => {
    const key: unknown = args[0];
    if (key === "free20_refresh_completed_v1") {
     vi.mocked(ctx.storage.put).mockRestore();
     return Promise.reject(new Error("command completion write failed"));
    }
    return put(...args);
   });
  });
  const request = refreshRequest(f.roomId);
  const first = await refreshRoom(f.stub, request); expect(first.status).toBe(503); await first.text();
  expect(await runInDurableObject(f.stub, async (instance, ctx) => ({
   completed: await ctx.storage.get("free20_refresh_completed_v1"),
   right: free20Room(instance).free20Accounting.unlimited?.kind,
  }))).toEqual({ completed: undefined, right: "confirmed_unlimited" });
  await evictDurableObject(f.stub, { webSockets: "hibernate" });
  await runInDurableObject(f.stub, instance => {
   const i = free20Room(instance); i.env = { ...i.env, ANIDACHI_FREE20_ACCOUNTING_ENABLED: "true" };
  });
  const second = await refreshRoom(f.stub, request);
  expect(await second.json()).toEqual({ request, outcome: "applied" });
  expect(f.ledger.get(new Date(clock).toISOString().slice(0, 10))).toBe(30);
  expect(f.calls.filter(c => c.checkpointSequence !== undefined).slice(-2).map(c => c.usage)).toEqual([
   [{ day: new Date(clock).toISOString().slice(0, 10), seconds: 30 }],
   [], // Already committed cumulative ACK is not charged again after recovery.
  ]);
  host.close(); guest.close();
 });

 it.each(["before", "during", "stopped"])("Free20 refresh cannot revive quota exhaustion: %s", async boundary => {
  const start = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000; let clock = start;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true); f.setPriorUsage(1140);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "quota refresh host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "quota refresh guest");
  f.setUnlimited(); clock += boundary === "during" ? 59000 : 60000;
  if (boundary === "during") f.beforeBudgetReply(() => { clock += 1000; });
  if (boundary === "stopped") {
   guest.close();
   await vi.waitFor(async () => expect(await runInDurableObject(f.stub, instance => free20Room(instance).roomMeter.activeSince)).toBeNull());
  }
  const request = refreshRequest(f.roomId);
  expect(await (await refreshRoom(f.stub, request)).json()).toEqual({ request, outcome: "terminal" });
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).endedTombstone)).toMatchObject({ reason: "quota_exhausted", endedAt: start + 60000, usageFinalized: true });
  expect(f.ledger.get(new Date(start).toISOString().slice(0, 10))).toBe(60);
  const calls = f.calls.length; await evictDurableObject(f.stub, { webSockets: "hibernate" });
  await runInDurableObject(f.stub, instance => {
   const i = free20Room(instance); i.env = { ...i.env, ANIDACHI_FREE20_ACCOUNTING_ENABLED: "true" };
  });
  expect(await (await refreshRoom(f.stub, request)).json()).toEqual({ request, outcome: "terminal" });
  expect(f.calls).toHaveLength(calls);
 });

 it.each(["unavailable", "lost-budget-ACK"])("Free20 refresh preserves durable settlement on %s authority", async failure => {
  let clock = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "failed refresh host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "failed refresh guest");
  clock += 30000;
  if (failure === "unavailable") f.setFail(); else f.loseBudgetReply();
  const request = refreshRequest(f.roomId);
  const response = await refreshRoom(f.stub, request); expect(response.status).toBe(503); await response.text();
  const state = await runInDurableObject(f.stub, async (instance, ctx) => ({
   terminal: free20Room(instance).terminalIntent, completed: await ctx.storage.get("free20_refresh_completed_v1"),
  }));
  expect(state.terminal).toMatchObject({ reason: "accounting_unavailable", usage: { seconds: 30 } });
  expect(state.completed).toBeUndefined();
  const retry = await refreshRoom(f.stub, request);
  expect(await retry.json()).toEqual({ request, outcome: "terminal" });
  if (failure === "lost-budget-ACK") expect(f.ledger.get(new Date(clock).toISOString().slice(0, 10))).toBe(30);
 });

 it("Free20 refresh reconciles UTC rollover during authority I/O before completing", async () => {
  const start = (Math.floor(Date.now() / 86400000) + 2) * 86400000 - 2000; let clock = start;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "UTC refresh host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "UTC refresh guest");
  clock += 1000; f.setUnlimited(); f.beforeBudgetReply(() => { clock += 2000; });
  const request = refreshRequest(f.roomId);
  expect(await (await refreshRoom(f.stub, request)).json()).toEqual({ request, outcome: "applied" });
  const state = await runInDurableObject(f.stub, instance => ({ accounting: free20Room(instance).free20Accounting, ended: free20Room(instance).endedTombstone }));
  expect(state.ended).toBeNull(); expect(state.accounting.unlimited?.utcDay).toBe(new Date(clock).toISOString().slice(0, 10));
  expect(f.ledger.get(new Date(start).toISOString().slice(0, 10))).toBe(2);
  expect(f.ledger.get(new Date(clock).toISOString().slice(0, 10))).toBe(1);
  host.close(); guest.close();
 });

 it("Free20 status reads real live usage without settlement, writes or alarms", async () => {
  let clock = (Math.floor(Date.now() / 86_400_000) + 1) * 86_400_000 + 43_200_000;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true);
  f.setPriorUsage(420);
  const host = await f.join(0);
  await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "status host");
  const guest = await f.join(1);
  await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "status guest");
  let profile!: ReturnType<typeof observeRoomStorage>;
  await runInDurableObject(f.stub, async (_i, ctx) => { await ctx.storage.sync(); profile = observeRoomStorage(ctx.storage); });
  const calls = f.calls.length;
  clock += 180_000;
  const response = await f.stub.fetch("https://room.internal/internal/free20-status", {
   method: "POST", headers: { Authorization: `Bearer ${INTERNAL_SECRET}`, "Content-Type": "application/json" },
   body: JSON.stringify({ ownerUserId: hostId, roomId: f.roomId, roomGeneration: 1 }),
  });
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ ownerUserId: hostId, roomId: f.roomId, serverTime: clock, access: { usedSeconds: 600, remainingSeconds: 600, metering: true } });
  expect(f.calls).toHaveLength(calls);
  expect(profile.snapshot()).toMatchObject({ sqlRowsWritten: 0, kvPuts: 0, kvDeletes: 0, alarmSets: 0, alarmDeletes: 0 });
  profile.restore();
  host.close(); guest.close();
 });
 it("Free20 status denies unauthenticated, mismatched and disabled reads", async () => {
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0);
  await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "status identity host");
  const read = (owner = hostId, auth = true) => f.stub.fetch("https://room.internal/internal/free20-status", {
   method: "POST", headers: { ...(auth ? { Authorization: `Bearer ${INTERNAL_SECRET}` } : {}), "Content-Type": "application/json" },
   body: JSON.stringify({ ownerUserId: owner, roomId: f.roomId, roomGeneration: 1 }),
  });
  expect((await read(hostId, false)).status).toBe(401);
  expect((await read("22222222-2222-4222-8222-222222222222")).status).toBe(503);
  expect((await read()).status).toBe(200);
  await runInDurableObject(f.stub, i => { free20Room(i).env = { ...free20Room(i).env, ANIDACHI_FREE20_ACCOUNTING_ENABLED: "false" }; });
  expect((await read()).status).toBe(404);
  host.close();
 });

 it("Free20 status does not refresh expired authority during an internal read", async () => {
  let clock = (Math.floor(Date.now() / 86_400_000) + 1) * 86_400_000 + 43_200_000;
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0);
  await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "status expiry host");
  const calls = f.calls.length;
  clock += 300_001;
  const response = await f.stub.fetch("https://room.internal/internal/free20-status", {
   method: "POST", headers: { Authorization: `Bearer ${INTERNAL_SECRET}` },
   body: JSON.stringify({ ownerUserId: hostId, roomId: f.roomId, roomGeneration: 1 }),
  });
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ code: "HOSTING_STATUS_UNAVAILABLE" });
  expect(f.calls).toHaveLength(calls);
  host.close();
 });

 it("server opt-in does not convert an unmarked legacy Free room", async () => {
  const f = await fixture("free", 3, 1800, true, false);
  const host = await f.join(0);
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).free20Accounting)).toBeNull();
  expect(f.calls.some(call => call.checkpointSequence !== undefined)).toBe(false);
  host.close();
 });
 it("marked Free20 admission fails before retaining a socket when the Worker is not enabled", async () => {
  const f = await fixture("free", 3, 1200, false, true);
  const now = Date.now();
  const token = await signRoomTokenForTest({ sub: hostId, roomId: f.roomId, role: "host", participantSessionId: "disabled", hostUserId: hostId,
   mediaLease: RoomMediaCapabilityLeaseSchema.parse({ roomId: f.roomId, roomGeneration: 1, issuedAt: new Date(now).toISOString(), paidUntil: null,
    capabilities: { mediaProtocolVersion: 3, hostPlanCode: "free", maxParticipants: 4, maxCameras: 4, maxMediaSeats: 4, capabilityRevision: 1, capabilitiesValidUntil: new Date(now+1800000).toISOString() } }) }, TEST_SECRET_ENV);
  const response = await f.stub.fetch(`https://room.test/?roomToken=${encodeURIComponent(token)}`, { headers: { Upgrade: "websocket" } });
  expect(response.status).toBe(503);
  expect(await runInDurableObject(f.stub, (_instance,state) => state.getWebSockets().length)).toBe(0);
 });

 it("Free20 paid time survives eviction with stale policy, retains pinned caps and settles the I/O tail once", async () => {
  const start = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000; let clock = start;
  const day = new Date(start).toISOString().slice(0, 10);
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true); f.setPriorUsage(420);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "paid host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "paid guest");
  const savedPolicy = await runInDurableObject(f.stub, async (_i, ctx) => ctx.storage.get<RoomPolicyState>("room_policy_v2"));
  clock += 180000; f.setUnlimited(); f.beforeBudgetReply(() => { clock += 2000; });
  await runInDurableObject(f.stub, async instance => { const i = free20Room(instance); i.roomPolicy.refreshAt = clock; await i.serviceRoomPolicy(clock); });
  const applied = await runInDurableObject(f.stub, instance => { const i = free20Room(instance); return { ended: i.endedTombstone, meter: i.roomMeter, right: i.free20Accounting.unlimited, caps: i.roomPolicy.lease.capabilities, quota: i.currentRoomSnapshot().quota }; });
  expect(applied.ended).toBeNull(); expect(applied.right?.kind).toBe("confirmed_unlimited");
  expect(applied.meter).toMatchObject({ accumulatedMs: 182000, activeSince: null, acknowledgedSeconds: 180 });
  expect(applied.caps).toMatchObject({ hostPlanCode: "free", maxParticipants: 4, maxCameras: 4, maxMediaSeats: 4 });
  expect(applied.quota).toBeUndefined(); expect(f.ledger.get(day)).toBe(180);
  // Crash after SQL commit but before the new policy KV write: SQL wins on restore.
  await runInDurableObject(f.stub, async (_i, ctx) => ctx.storage.put("room_policy_v2", savedPolicy));
  await evictDurableObject(f.stub); clock += 300000;
  await runInDurableObject(f.stub, async instance => { const i = free20Room(instance); await i.serviceRoomPolicy(clock); });
  expect(f.ledger.get(day)).toBe(182);
  const restored = await runInDurableObject(f.stub, instance => { const i = free20Room(instance); return { meter: i.roomMeter, quota: i.currentRoomSnapshot().quota, ended: i.endedTombstone }; });
  expect(restored.ended).toBeNull(); expect(restored.quota).toBeUndefined(); expect(restored.meter.accumulatedMs).toBe(182000);
  // A known Free account returns to its saved remainder, not a fresh allowance.
  f.setUnlimited(false); clock += 60000;
  await runInDurableObject(f.stub, async instance => { const i = free20Room(instance); i.roomPolicy.refreshAt = clock; await i.serviceRoomPolicy(clock); });
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).currentRoomSnapshot().quota?.remainingSeconds)).toBe(598);
 });

 it.each(["before", "during", "stopped"])("Free20 paid confirmation cannot revive a room at quota zero: %s", async (boundary) => {
  const start = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000; let clock = start;
  const day = new Date(start).toISOString().slice(0, 10);
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true); f.setPriorUsage(1140);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "boundary host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "boundary guest");
  f.setUnlimited(); clock += boundary === "during" ? 59000 : 60000;
  if (boundary === "during") f.beforeBudgetReply(() => { clock += 1000; });
  if (boundary === "stopped") {
   guest.close();
   await vi.waitFor(async () => expect(await runInDurableObject(f.stub, instance => free20Room(instance).roomMeter.activeSince)).toBeNull());
  }
  await runInDurableObject(f.stub, async instance => { const i = free20Room(instance); i.roomPolicy.refreshAt = clock; await i.serviceRoomPolicy(clock); });
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).endedTombstone)).toMatchObject({ reason: "quota_exhausted", endedAt: start + 60000, usageFinalized: true });
  expect(f.ledger.get(day)).toBe(60);
 });

 it("Free20 paid room settles its frozen tail before finalization and never charges paid viewing", async () => {
  const start = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000; let clock = start;
  const day = new Date(start).toISOString().slice(0, 10);
  vi.spyOn(Date, "now").mockImplementation(() => clock);
  const f = await fixture("free", 3, 1200, true);
  const host = await f.join(0); await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "terminal paid host");
  const guest = await f.join(1); await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "terminal paid guest");
  clock += 180000; f.setUnlimited(); f.beforeBudgetReply(() => { clock += 2000; });
  await runInDurableObject(f.stub, async instance => { const i = free20Room(instance); i.roomPolicy.refreshAt = clock; await i.serviceRoomPolicy(clock); });
  clock += 60000;
  const ended = await endRoom(f.stub, { endedAt: clock, reason: "host_ended" });
  expect(ended.status).toBe(200); await ended.text();
  expect(f.ledger.get(day)).toBe(182);
  expect(f.calls.filter(c => c.settleOnly).at(-1)?.usage).toEqual([{ day, seconds: 182 }]);
  expect(await runInDurableObject(f.stub, instance => free20Room(instance).endedTombstone?.usageFinalized)).toBe(true);
  const before = f.calls.length;
  await runInDurableObject(f.stub, async instance => free20Room(instance).serviceRoomPolicy(clock));
  expect(f.calls).toHaveLength(before);
 });

 it("Free20 wiring persists the request before I/O and restores the ACK/budget after a torn policy write", async () => {
  const start=(Math.floor(Date.now()/86400000)+1)*86400000+43200000;
  const clock=vi.spyOn(Date,"now").mockReturnValue(start);
  const f=await fixture("free",3,1200,true);f.setPriorUsage(420);
  const host=await f.join(0);await host.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","Free20 host");
  const guest=await f.join(1);await guest.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT"&&e.participants.length===2,"Free20 guest");
  const before=await runInDurableObject(f.stub,async(instance,state)=>({policy:await state.storage.get("room_policy_v2"),meter:(free20Room(instance)).roomMeter}));
  clock.mockReturnValue(start+180000);
  await runInDurableObject(f.stub,async(instance,state)=>{
   const i=free20Room(instance); i.roomPolicy.refreshAt=Date.now();
   const fetchBefore=fetch;
   const spy=vi.spyOn(globalThis,"fetch").mockImplementation(async(input,init)=>{
    if(String(input).endsWith("/free20-budget")){
     const pending=JSON.parse(state.storage.sql.exec<{value_json:string}>("SELECT value_json FROM room_meta WHERE key = ?","room_free20_accounting_v1").toArray()[0]?.value_json ?? "null");
     expect(pending.pending).toEqual(JSON.parse(String(init?.body)));
     expect(readStoredRoomMeter(state.storage)?.accumulatedMs).toBe(180000);
    }
    return fetchBefore(input,init);
   });
   try{await i.serviceRoomPolicy(Date.now());}finally{spy.mockRestore();}
   expect(i.currentRoomSnapshot().quota?.remainingSeconds).toBe(600);
   expect(i.roomMeter.acknowledgedSeconds).toBe(180);
   // Simulate a crash after atomic accounting success but before legacy policy KV.
   await state.storage.put("room_policy_v2",{...before.policy as RoomPolicyState,budget:null});
  });
  expect(f.calls.filter((c)=>c.checkpointSequence!==undefined).length).toBe(2);
  expect(f.calls.filter((c)=>c.operation==="room_policy_v2")).toHaveLength(0);
  await evictDurableObject(f.stub,{webSockets:"hibernate"});
  const restored=await runInDurableObject(f.stub,instance=>{
   const i=free20Room(instance);return {quota:i.currentRoomSnapshot().quota,ack:i.roomMeter.acknowledgedSeconds,sequence:i.free20Accounting.sequence};
  });
  expect(restored).toMatchObject({quota:{remainingSeconds:600},ack:180,sequence:2});
  host.close();guest.close();
 });

 it.each([false, true])("Free20 wiring freezes a lost-response room and retries cumulative settlement before finalization after eviction: paid=%s",async(paid)=>{
  const start=(Math.floor(Date.now()/86400000)+1)*86400000+43200000;
  const clock=vi.spyOn(Date,"now").mockReturnValue(start);vi.spyOn(Math,"random").mockReturnValue(0);
  const f=await fixture("free",3,1200,true);const host=await f.join(0);await host.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","host");
  const guest=await f.join(1);await guest.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT"&&e.participants.length===2,"guest");
  clock.mockReturnValue(start+180000);f.setUnlimited(paid);f.loseBudgetReply();f.setFail();
  await runInDurableObject(f.stub,async(instance)=>{const i=free20Room(instance);i.roomPolicy.refreshAt=Date.now();await i.serviceRoomPolicy(Date.now());});
  expect(f.calls.filter((c)=>c.reason)).toHaveLength(0);
  const frozen=await runInDurableObject(f.stub,instance=>{const i=free20Room(instance);return {meter:i.roomMeter,pending:i.free20Accounting.pending,retry:i.terminalIntent.nextAttemptAt};});
  expect(frozen.meter).toMatchObject({accumulatedMs:180000,activeSince:null,acknowledgedSeconds:0});
  expect(frozen.pending?.usage[0]?.seconds).toBe(180);
  await evictDurableObject(f.stub,{webSockets:"hibernate"});
  // Restore the existing settlement transport only; no budget may be issued to a terminal room.
  stubWebFetch(async(_url,init)=>{const b=JSON.parse(String(init?.body));f.calls.push(b);return Response.json({ok:true,roomId:f.roomId,roomGeneration:1,acknowledged:b.usage??[],policy:null,usageFinalized:true});});
  clock.mockReturnValue(frozen.retry);
  await runInDurableObject(f.stub,async instance=>{await (free20Room(instance)).runAlarmExclusive();});
  const settlement=f.calls.filter((c)=>c.settleOnly);
  expect(settlement.at(-1)?.usage).toEqual(frozen.pending?.usage);
  expect(f.calls.filter((c)=>c.checkpointSequence!==undefined)).toHaveLength(2);
  expect(f.calls.filter((c)=>c.reason)).toHaveLength(1);
  expect(await runInDurableObject(f.stub,instance=>(free20Room(instance)).endedTombstone?.usageFinalized)).toBe(true);
 });

 it.each([[false, false], [true, false], [false, true], [true, true]])("Free20 callback crossing midnight preserves an unexpired room and never revives an expired one: expired=%s paid=%s",async(expired, paid)=>{
  const midnight=(Math.floor(Date.now()/86400000)+2)*86400000;
  const start=midnight-120000;const clock=vi.spyOn(Date,"now").mockReturnValue(start);
  const f=await fixture("free",3,1200,true);if(expired)f.setPriorUsage(1140);
  const host=await f.join(0);await host.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","host");
  const guest=await f.join(1);await guest.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT"&&e.participants.length===2,"guest");
  clock.mockReturnValue(start+30000);f.setUnlimited(paid);f.beforeBudgetReply(()=>clock.mockReturnValue(midnight+10000));
  await runInDurableObject(f.stub,async instance=>{const i=free20Room(instance);i.roomPolicy.refreshAt=Date.now();await i.serviceRoomPolicy(Date.now());});
  const result=await runInDurableObject(f.stub,instance=>{const i=free20Room(instance);return {ended:i.endedTombstone,quota:i.endedTombstone?null:i.currentRoomSnapshot().quota};});
  const previousDay=new Date(start).toISOString().slice(0,10),day=new Date(midnight).toISOString().slice(0,10);
  if(expired){
   expect(result.ended).toMatchObject({reason:"quota_exhausted",endedAt:midnight-60000,usageFinalized:true});
   expect(f.ledger.get(previousDay)).toBe(60);expect(f.ledger.get(day)??0).toBe(0);
   expect(f.calls.filter((c)=>c.checkpointSequence!==undefined)).toHaveLength(2);
  }else{
   expect(result.ended).toBeNull();if(paid)expect(result.quota).toBeUndefined();else expect(result.quota).toMatchObject({day,remainingSeconds:1190});
   expect(f.ledger.get(previousDay)).toBe(120);expect(f.ledger.get(day)).toBe(10);
   expect(f.calls.filter((c)=>c.checkpointSequence!==undefined)).toHaveLength(3);
  }
  host.close();guest.close();
 });

 it("negotiated legacy mode survives restore and never reaches an old socket",async()=>{
   const f=await fixture("free",3,1200,false);
   const host=await f.join(0,"v2-session-0",true);
   const mode=await host.waitFor(e=>e.type==="HOSTING_TIME_LEGACY","explicit legacy mode");
   expect(mode).toEqual({type:"HOSTING_TIME_LEGACY",roomId:f.roomId,roomGeneration:1});
   const guest=await f.join(1); await guest.waitFor(e=>e.type==="ROOM_SNAPSHOT","old guest");
   expect(guest.hasEvent(e=>e.type==="HOSTING_TIME_LEGACY" || e.type==="HOSTING_TIME")).toBe(false);
   await evictDurableObject(f.stub,{webSockets:"hibernate"});
   const restored=await f.join(0,"v2-session-0",true);
   await restored.waitFor(e=>e.type==="HOSTING_TIME_LEGACY","legacy after restore");
   restored.close();host.close();guest.close();
 });
 it("negotiated hosting time survives wake and never reaches legacy sockets",async()=>{
   const f=await fixture("free",3,1200,true);
   const host=await f.join(0,"v2-session-0",true);
   const initial=await host.waitFor(e=>e.type==="HOSTING_TIME","solo hosting time") as Extract<ServerEvent,{type:"HOSTING_TIME"}>;
   expect(initial.snapshot.access).toMatchObject({kind:"daily_free",remainingSeconds:1200,metering:false});
   const guest=await f.join(1);
   await guest.waitFor(e=>e.type==="ROOM_SNAPSHOT","legacy guest");
   const active=await host.waitFor(e=>e.type==="HOSTING_TIME" && e.snapshot.access.kind==="daily_free" && e.snapshot.access.metering,"meter starts") as Extract<ServerEvent,{type:"HOSTING_TIME"}>;
   expect(active.snapshot.snapshotSequence).toBeGreaterThan(initial.snapshot.snapshotSequence);
   expect(guest.hasEvent(e=>e.type==="HOSTING_TIME")).toBe(false);
   await evictDurableObject(f.stub,{webSockets:"hibernate"});
   host.send({type:"HOSTING_TIME_REQUEST",roomId:f.roomId,requestId:"8fb7bc8d-49ef-4f43-9de3-1b6b31716c00"});
   const restored=await host.waitFor(e=>e.type==="HOSTING_TIME" && e.requestId==="8fb7bc8d-49ef-4f43-9de3-1b6b31716c00" && e.snapshot.snapshotSequence>active.snapshot.snapshotSequence,"correlated fresh reply after wake") as Extract<ServerEvent,{type:"HOSTING_TIME"}>;
   expect(restored.snapshot.access.kind).toBe("daily_free");
   expect(restored.requestId).toBe("8fb7bc8d-49ef-4f43-9de3-1b6b31716c00");
   guest.close();
   await host.waitFor(e=>e.type==="HOSTING_TIME" && e.snapshot.snapshotSequence>restored.snapshot.snapshotSequence && e.snapshot.access.kind==="daily_free" && !e.snapshot.access.metering,"meter stops");
   host.close();
 });
 it("hosting display corruption never resets durable ordering or ends accounting",async()=>{
   const f=await fixture("free",3,1200,true);
   const host=await f.join(0,"v2-session-0",true);
   await host.waitFor(e=>e.type==="HOSTING_TIME","initial hosting display");
   const before=host.countEvents(e=>e.type==="HOSTING_TIME");
   const result=await runInDurableObject(f.stub,async(instance,state)=>{
     state.storage.sql.exec("UPDATE room_meta SET value_json = ? WHERE key = ?","null","room_hosting_display_sequence_v1");
     await (instance as any).publishHostingTime(true);
     return {row:state.storage.sql.exec<{value_json:string}>("SELECT value_json FROM room_meta WHERE key = ?","room_hosting_display_sequence_v1").toArray()[0]?.value_json,
       ended:(instance as any).endedTombstone};
   });
   expect(result).toEqual({row:"null",ended:null});
   expect(host.countEvents(e=>e.type==="HOSTING_TIME")).toBe(before);
   host.close();
 });
 it("continues a running room at the old deadline and closes at the new exact deadline", async () => {
  const start = (Math.floor(Date.now() / 86400000) + 1) * 86400000 + 43200000;
  const clock = vi.spyOn(Date, "now").mockReturnValue(start);
  const f = await fixture("free", 3, 1200, true);
  f.setPriorUsage(1080);
  const host = await f.join(0);
  await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "host at minute 18");
  const guest = await f.join(1);
  await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "guest joined");
  f.setDailyBudget(1800);
  for (const seconds of [120, 300, 600, 719]) {
    clock.mockReturnValue(start + seconds * 1000);
    await runInDurableObject(f.stub, async instance => {
      const room = free20Room(instance);
      await room.serviceRoomPolicy(Date.now());
      expect(room.endedTombstone).toBeFalsy();
      expect(room.currentRoomSnapshot().quota?.remainingSeconds).toBe(720 - seconds);
    });
  }
  clock.mockReturnValue(start + 720000);
  await runInDurableObject(f.stub, async instance => {
    const room = free20Room(instance);
    await room.serviceRoomPolicy(Date.now());
    expect(room.endedTombstone).toMatchObject({ reason: "quota_exhausted", endedAt: start + 720000 });
  });
  expect(f.ledger.get(new Date(start).toISOString().slice(0, 10))).toBe(720);
 });
 it("Free20 alarm ends exactly at twenty minutes without selecting a five-minute warning",async()=>{
  const start=(Math.floor(Date.now()/86400000)+1)*86400000+43200000;const clock=vi.spyOn(Date,"now").mockReturnValue(start);
  const f=await fixture("free",3,1200,true);const host=await f.join(0);await host.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","host");
  const guest=await f.join(1);await guest.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT"&&e.participants.length===2,"guest");
  for(const seconds of [300,600,900,1190]){
   clock.mockReturnValue(start+seconds*1000);
   await runInDurableObject(f.stub,async instance=>{await (free20Room(instance)).serviceRoomPolicy(Date.now());});
  }
  expect(host.hasEvent(e=>e.type==="ERROR"&&e.code==="ROOM_QUOTA_WARNING")).toBe(false);
  clock.mockReturnValue(start+1201000);
  await runInDurableObject(f.stub,async instance=>{await (free20Room(instance)).runAlarmExclusive();});
  expect(await runInDurableObject(f.stub,instance=>(free20Room(instance)).endedTombstone)).toMatchObject({reason:"quota_exhausted",endedAt:start+1200000,usageFinalized:true});
  expect(f.ledger.get(new Date(start).toISOString().slice(0,10))).toBe(1200);
 });

 it("caps failed settlement traffic while retaining frozen usage through eviction", async () => {
  const start=(Math.floor(Date.now()/86400000)+1)*86400000+43200000;
  const clock=vi.spyOn(Date,"now").mockReturnValue(start);
  vi.spyOn(Math,"random").mockReturnValue(0);
  const f=await fixture("free",3);const host=await f.join(0);await host.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","host");
  const guest=await f.join(1);await guest.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT"&&e.participants.length===2,"guest");
  await runInDurableObject(f.stub,async(instance)=>{const i=instance as any;i.updateRoomMeter({...i.roomMeter,accumulatedMs:50000,activeSince:null},start);});
  f.setFail();const end=()=>endRoom(f.stub,{endedAt:start,reason:"host_ended"});
  const first=await end();expect(first.status).toBe(503);expect(await first.json()).toMatchObject({webFinalized:false});
  const before=f.calls.length;
  for(let i=0;i<10;i++){const early=await end();expect(early.status).toBe(502);await early.text();}
  expect(f.calls).toHaveLength(before);
  for(let step=1;step<=120;step++){
   clock.mockReturnValue(start+step*30000);
   if(step===60)await evictDurableObject(f.stub,{webSockets:"hibernate"});
   await runInDurableObject(f.stub,async instance=>{await (instance as any).runAlarmExclusive();});
  }
  const settlements=f.calls.filter((call:any)=>call.settleOnly) as {usage:{day:string;seconds:number}[]}[];
  expect(settlements).toHaveLength(15);
  for(const settlement of settlements)expect(settlement.usage).toEqual([{day:new Date(start).toISOString().slice(0,10),seconds:50}]);
  const stored=await runInDurableObject(f.stub,async(_instance,state)=>({intent:await state.storage.get<any>("room_terminal_intent_v1"),meter:readStoredRoomMeter(state.storage)}));
  expect(stored.intent).toMatchObject({fencedAt:start,finalizedAt:null,attempts:15,usage:{day:new Date(start).toISOString().slice(0,10),seconds:50}});
  expect(stored.meter).toMatchObject({accumulatedMs:50000,acknowledgedSeconds:0,activeSince:null});
  host.close();guest.close();
 });

	it("settles frozen usage before a blocked terminal source without repeating network work before retry", async () => {
		const start = (Math.floor(Date.now() / 86_400_000) + 1) * 86_400_000 + 43_200_000;
		const day = new Date(start).toISOString().slice(0, 10);
		const clock = vi.spyOn(Date, "now").mockReturnValue(start);
		const f = await fixture("free", 3);
		const host = await f.join(0);
		await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "source retry host");
		const guest = await f.join(1);
		await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "source retry guest");
		f.setSourceFailure();
		const sourceUrl = "https://www.crunchyroll.com/watch/frozen-usage";
		host.send({ type: "HOST_STATE", roomId: f.roomId,
			state: playbackState("crunchyroll|watch/frozen-usage", sourceUrl),
			source: sourceDescriptor("crunchyroll|watch/frozen-usage", "Frozen usage", sourceUrl),
		});
		await waitForRoomRuntime(f.stub, value => value.pendingSource?.attempts === 1, "blocked source");
		clock.mockReturnValue(start + 12_000);
		const end = () => endRoom(f.stub, { endedAt: start + 12_000, reason: "host_ended" });
		const initial = await end();
		expect(initial.status).toBe(502);
		await initial.text();
		expect(f.ledger.get(day)).toBe(12);
		const before = f.calls.length;
		for (let retry = 0; retry < 3; retry++) {
			const response = await end();
			expect(response.status).toBe(502);
			await response.text();
		}
		expect(f.calls).toHaveLength(before);
		expect(await readRoomRuntime(f.stub)).toMatchObject({ pendingSource: { attempts: 2 }, tombstone: null });
		clock.mockReturnValue(await runInDurableObject(f.stub, async (_instance,state) => (await state.storage.get<any>("room_terminal_intent_v1")).nextAttemptAt));
		const retry = await end();
		expect(retry.status).toBe(502);
		await retry.text();
		expect(f.ledger.get(day)).toBe(12);
    expect(f.calls.slice(before).filter((call:any)=>call.operation==="room_policy_v2")).toHaveLength(0);
		expect(await readRoomRuntime(f.stub)).toMatchObject({ pendingSource: { attempts: 3 }, tombstone: null });
		host.close(); guest.close();
	});

  it("delivers late Disney+ series identity to an already joined guest on the same generation", async () => {
    const f = await fixture("plus", 3);
    const host = await f.join(0);
    const guest = await f.join(1);
    await guest.waitFor(event => event.type === "ROOM_MEDIA_SNAPSHOT" && event.participants.length === 2, "joined");
    const id = "2e6c6ae8-47b0-4382-a7ae-df89950eece3";
    const url = `https://www.disneyplus.com/play/${id}`;
    const state = playbackState(`disneyplus|play/${id}`, url);
    const source = { provider: "disneyplus" as const, sourceUrl: url, canonicalUrl: url, videoFingerprint: state.videoFingerprint, title: "Episode" };
    const identity = { kind: "episode" as const, providerSeriesId: "ba195597-9083-40d9-b9ac-71eaa632b69d", providerEpisodeIdentifier: id };
    try {
      host.send({ type: "HOST_STATE", roomId: f.roomId, state, source });
      const initial = await guest.waitFor(event => event.type === "SOURCE_CHANGED", "initial playback");
      host.send({ type: "HOST_STATE", roomId: f.roomId, state, source: { ...source, disneyplusIdentity: identity } });
      const enriched = await guest.waitFor(event => event.type === "ROOM_SNAPSHOT" && !!event.source?.disneyplusIdentity, "late series metadata");
      expect(initial.type === "SOURCE_CHANGED" && enriched.type === "ROOM_SNAPSHOT" && enriched.sourceGeneration === initial.sourceGeneration).toBe(true);
      expect(enriched.type === "ROOM_SNAPSHOT" && enriched.source?.disneyplusIdentity).toEqual(identity);
    } finally {
      host.close();
      guest.close();
    }
  });

  it.each([
    ["free", 1, false, false], ["free", 2, false, false], ["plus", 2, false, false], ["pro", 2, false, false],
    ["free", 1, true, false], ["free", 2, true, false], ["free", 2, true, true],
  ] as const)("storage write profile: %s with %i participants, Free20=%s paid=%s", async (plan, participants, free20, paid = false) => {
    const f = await fixture(plan, 3, 1800, free20);
    f.setUnlimited(paid);
    const host = await f.join(0,"v2-session-0",free20);
    await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "profile host joined");
    const observer = participants === 2 ? await f.join(1) : host;
    await observer.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === participants, "profile ready");
    const initial = playbackState("crunchyroll|watch/storage-profile", "https://www.crunchyroll.com/watch/storage-profile");
    host.send({ type: "HOST_STATE", roomId: f.roomId, state: { ...initial, hostTime: 0 },
      source: sourceDescriptor(initial.videoFingerprint, "Storage profile", initial.sourceUrl) });
    // Establish the source before measuring repeated playback state writes.
    await host.waitFor(e => e.type === "SOURCE_CHANGED", "profile source established");
    await runInDurableObject(f.stub, async (instance) => {
      await (instance as any).runRoomSourceDeliveryExclusively(false);
    });
    let profile!: ReturnType<typeof observeRoomStorage>;
    const before = await runInDurableObject(f.stub, (instance, state) => {
      profile = observeRoomStorage(state.storage);
      return (instance as any).room.serverSeq as number;
    });
    const displayEventsBefore = host.countEvents(e=>e.type==="HOSTING_TIME");
    if(free20) expect(displayEventsBefore).toBeGreaterThan(0);
    const start = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    const frames = 20;
    const budgetCallsBefore = f.calls.filter(c => c.checkpointSequence !== undefined || c.operation === "room_policy_v2").length;
    try {
      for (let n = 1; n <= frames; n++) {
        clock.mockReturnValue(start + n * 1500);
        host.send({ type: "HOST_STATE", roomId: f.roomId, state: { ...initial, hostTime: n, updatedAt: start + n * 1500 } });
        // Flush the actual WS handler; don't call the private playback method.
        await runInDurableObject(f.stub, async (_instance, state) => { await state.storage.sync(); });
        if (participants === 2) {
          await observer.waitFor(e => e.type === "HOST_STATE" && e.state.hostTime === n, `profile frame ${n}`);
        } else {
          // A host does not receive its own HOST_STATE broadcast.
          for (let retry = 0; retry < 100; retry++) {
            const current = await runInDurableObject(f.stub, instance => (instance as any).room.serverSeq as number);
            if (current === before + n) break;
            await sleep(5);
          }
        }
      }
      const final = await runInDurableObject(f.stub, async (instance, state) => {
        await state.storage.sync();
        const room = instance as any;
        return { seq: room.room.serverSeq, meter: room.roomMeter, counts: profile.snapshot() };
      });
      expect(final.seq).toBe(before + frames);
      expect(final.meter.activeSince === null).toBe(paid || plan !== "free" || participants === 1);
      const budgetCalls = f.calls.filter(c => c.checkpointSequence !== undefined || c.operation === "room_policy_v2").length - budgetCallsBefore;
      expect(budgetCalls).toBe(0);
      expect(host.countEvents(e=>e.type==="HOSTING_TIME")).toBe(displayEventsBefore);
      console.info("ROOM_STORAGE_PROFILE", JSON.stringify({ plan, participants, free20, paid, frames, budgetCalls, ...final.counts }));
      expect(final.counts, JSON.stringify({ plan, participants, frames, ...final.counts })).toMatchObject({
        sqlRowsWritten: frames,
        kvPuts: 0,
        alarmSets: 0,
        alarmDeletes: 0,
      });
    } finally {
      profile.restore();
      clock.mockRestore();
    }
  });

  it("keeps the active anchor between frames and durably settles it before renewal", async () => {
    // Workerd's alarm clock is real even when Date.now is mocked. Keep the
    // synthetic noon safely in the future so native alarms cannot fire early.
    const start = (Math.floor(Date.now() / 86_400_000) + 1) * 86_400_000 + 43_200_000;
    const day = new Date(start).toISOString().slice(0, 10);
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    const f = await fixture("free", 3);
    const host = await f.join(0);
    await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "meter host");
    const guest = await f.join(1);
    await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "meter guest");
    const initial = playbackState("crunchyroll|watch/meter-profile", "https://www.crunchyroll.com/watch/meter-profile");
    for (const elapsed of [1500, 30_000]) {
      clock.mockReturnValue(start + elapsed);
      host.send({ type: "HOST_STATE", roomId: f.roomId,
        state: { ...initial, hostTime: elapsed / 1000 },
        source: sourceDescriptor(initial.videoFingerprint, "Meter profile", initial.sourceUrl) });
      await guest.waitFor(e => e.type === "HOST_STATE" && e.state.hostTime === elapsed / 1000, "meter frame");
    }
    let storage!: DurableObjectStorage;
    const meter = await runInDurableObject(f.stub, (instance, state) => {
      storage = state.storage;
      return (instance as any).roomMeter;
    });
    expect(meter.activeSince).toBe(start);
    expect(meter.accumulatedMs).toBe(0);
    expect(roomUsageSummary(meter, start + 30_000).seconds).toBe(30);
    const callback = fetch;
    let durableAtDelivery: unknown;
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      if (JSON.parse(String(init?.body ?? "{}")).operation === "room_policy_v2")
        durableAtDelivery = readStoredRoomMeter(storage);
      return callback(input, init);
    });
    clock.mockReturnValue(start + 60_000);
    await runInDurableObject(f.stub, async instance => {
      const room = instance as any;
      room.roomPolicy.refreshAt = start + 60_000;
      await room.serviceRoomPolicy(start + 60_000);
    });
    expect(durableAtDelivery).toMatchObject({ accumulatedMs: 60_000, activeSince: start + 60_000 });
    expect(f.ledger.get(day)).toBe(60);
    await runInDurableObject(f.stub, async instance => { await (instance as any).serviceRoomPolicy(start + 60_000); });
    expect(f.ledger.get(day)).toBe(60);
  });

  it.each([true, false])("wake retains an overdue quota across UTC (alarm present: %s)", async (alarmPresent) => {
    // Keep even the pre-midnight deadline ahead of Workerd's real clock.
    const midnight = (Math.floor(Date.now() / 86_400_000) + 2) * 86_400_000;
    const start = midnight - 120_000;
    const due = midnight - 60_000;
    const previousDay = new Date(start).toISOString().slice(0, 10);
    const day = new Date(midnight).toISOString().slice(0, 10);
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    const f = await fixture("free", 3);
    const host = await f.join(0);
    await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "wake quota host");
    const guest = await f.join(1);
    await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "wake quota guest");
    await runInDurableObject(f.stub, async (instance, state) => {
      const room = instance as any;
      room.roomPolicy.budget.allowedSeconds = 60;
      room.roomPolicy.quotaWarnedDay = previousDay;
      room.roomPolicy.alarmAt = due;
      await state.storage.put("room_policy_v2", room.roomPolicy);
      if (alarmPresent) await state.storage.setAlarm(due);
      else await state.storage.deleteAlarm();
      await state.storage.sync();
    });
    clock.mockReturnValue(midnight + 30_000);
    await evictDurableObject(f.stub, { webSockets: "hibernate" });
    const restored = await runInDurableObject(f.stub, async (instance, state) => ({
      meter: (instance as any).roomMeter,
      policy: await state.storage.get<any>("room_policy_v2"),
      alarm: await state.storage.getAlarm(),
    }));
    expect(restored.meter).toMatchObject({ day: previousDay, activeSince: start, accumulatedMs: 0 });
    expect(restored.policy.alarmAt).toBe(due);
    expect(restored.alarm).toBe(due);
    await runDurableObjectAlarm(f.stub);
    const ended = await host.waitFor(e => e.type === "ROOM_ENDED", "original exhaustion after wake");
    expect(ended).toMatchObject({ reason: "quota_exhausted", endedAt: due });
    expect(f.ledger.get(previousDay)).toBe(60);
    expect(f.ledger.get(day) ?? 0).toBe(0);
  });

it("v3 durably fences revocation, receiver-only sessions and two grants for the last seat", async () => {
	const f = await fixture("pro", 3);
	const clients: RuntimeRoomClient[] = [];
	for (let i = 0; i < 10; i++) {
		const c = await f.join(i);
		clients.push(c);
		await c.waitFor(
			(e) =>
				e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === i + 1,
			"v3 join",
		);
	}
	const cmd = (
		i: number,
		enabled: boolean,
		revision = 0,
		requestId = `seat-${i}-${revision}`,
	) => ({
		type: "SET_MEDIA_SEAT",
		roomId: f.roomId,
		roomGeneration: 1,
		targetUserId: i === 0 ? hostId : `v2-user-${i}`,
		targetParticipantSessionId: `v2-session-${i}`,
		expectedSeatRevision: revision,
		enabled,
		requestId,
	});
	clients[0]!.send(cmd(1, false));
	await clients[0]!.waitFor(
		(e) =>
			e.type === "MEDIA_SEAT_RESULT" &&
			e.requestId === "seat-1-0" &&
			e.code === "OK",
		"revoke durable",
	);
	clients[0]!.send(cmd(8, true));
	clients[0]!.send(cmd(9, true));
	await clients[0]!.waitFor(
		(e) =>
			e.type === "MEDIA_SEAT_RESULT" &&
			e.requestId === "seat-8-0" &&
			e.code === "OK",
		"last seat granted",
	);
	await clients[0]!.waitFor(
		(e) =>
			e.type === "MEDIA_SEAT_RESULT" &&
			e.requestId === "seat-9-0" &&
			e.code === "MEDIA_LIMIT_REACHED",
		"second grant denied",
	);
	for (let i = 2; i < 7; i++)
		clients[i]!.send({
			type: "SET_MEDIA_INTENT",
			roomId: f.roomId,
			roomGeneration: 1,
			participantSessionId: `v2-session-${i}`,
			media: "camera",
			enabled: true,
			requestId: `camera-${i}`,
			intentSequence: 1,
			revocationEpoch: 0,
		});
	await Promise.all(
		clients
			.slice(2, 7)
			.map((c, i) =>
				c.waitFor(
					(e) =>
						(e.type === "MEDIA_INTENT_ACK" ||
							e.type === "MEDIA_INTENT_ERROR") &&
						e.requestId === `camera-${i + 2}`,
					"camera race",
				),
			),
	);
	expect(
		clients
			.slice(2, 7)
			.filter((c) =>
				c.hasEvent(
					(e) => e.type === "MEDIA_INTENT_ACK" && e.media === "camera",
				),
			),
	).toHaveLength(4);
	expect(
		await runInDurableObject(f.stub, async (_i, state) =>
			state.storage.sql
				.exec("SELECT user_id FROM room_media_seat_denials")
				.toArray(),
		),
	).toEqual([{ user_id: "v2-user-1" }]);
	await evictDurableObject(f.stub, { webSockets: "hibernate" });
	const replaced = await f.join(1, "new-session");
	await replaced.waitFor(
		(e) =>
			e.type === "ROOM_MEDIA_SNAPSHOT" &&
			e.participants.some(
				(p) =>
					p.participantSessionId === "new-session" &&
					"mediaSeatGranted" in p &&
					!p.mediaSeatGranted,
			),
		"denial restored",
	);
	replaced.send({
		type: "SET_MEDIA_INTENT",
		roomId: f.roomId,
		roomGeneration: 1,
		participantSessionId: "new-session",
		media: "microphone",
		enabled: true,
		requestId: "denied-new",
		intentSequence: 1,
		revocationEpoch: 0,
	});
	await replaced.waitFor(
		(e) => e.type === "MEDIA_INTENT_ERROR" && e.code === "MEDIA_SEAT_REQUIRED",
		"new session cannot bypass",
	);
 replaced.close();
 await clients[0]!.waitFor(e=>e.type === "ROOM_SNAPSHOT" && e.participants.some(p=>p.id==="v2-user-1" && p.connected===false),"denied member disconnected");
 await makeParticipantDisconnectDue(f.stub,"v2-user-1","new-session");
 await runDurableObjectAlarm(f.stub);
 expect(await runInDurableObject(f.stub,async(instance)=>(instance as any).room.hasParticipant("v2-user-1"))).toBe(false);
 await evictDurableObject(f.stub,{webSockets:"hibernate"});
 const rejoined=await f.join(1,"after-grace");
 await rejoined.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT" && e.participants.some(p=>p.participantSessionId==="after-grace" && "mediaSeatGranted" in p && !p.mediaSeatGranted),"denial survives real departure");
 expect((await endRoom(f.stub,{endedAt:Date.now(),reason:"host_ended"})).status).toBe(200);
 expect(await runInDurableObject(f.stub,async(_i,state)=>state.storage.sql.exec("SELECT user_id FROM room_media_seat_denials").toArray())).toEqual([]);

});
it.each([2, 3] as const)("keeps reported v%s cameras on after hibernation and microphone changes", async (version) => {
  const f = await fixture("plus", version);
  const host = await f.join(0);
  await host.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT", "media admitted");
  const cameraIntent = {type: "SET_MEDIA_INTENT", roomId: f.roomId, roomGeneration: 1,
    participantSessionId: "v2-session-0", media: "camera", enabled: true,
    requestId: "camera-before-wake", intentSequence: 1, revocationEpoch: 0};
  host.send(cameraIntent);
  await host.waitFor(e => e.type === "MEDIA_INTENT_ACK" && e.requestId === "camera-before-wake", "camera granted");
  host.send({type: "CAMERA_ON", roomId: f.roomId, userId: hostId});
  await host.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.participants.some(p => p.id === hostId && p.cameraEnabled), "camera reported");
  const receiver = await f.join(1);
  await receiver.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.participants.length === 2, "receiver joined");
  for (const [enabled, sequence] of [[true, 1], [false, 2]] as const) {
    await evictDurableObject(f.stub, {webSockets: "hibernate"});
    const requestId = `microphone-${sequence}`;
    host.send({...cameraIntent, media: "microphone", enabled, intentSequence: sequence, requestId});
    const ack = await host.waitFor(e => e.type === "MEDIA_INTENT_ACK" && e.requestId === requestId, "microphone after wake");
    expect(ack).toMatchObject({state: {cameraGranted: true, microphoneGranted: enabled}});
    const snapshot = await receiver.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.serverSeq === (ack as Extract<ServerEvent, {type: "MEDIA_INTENT_ACK"}>).snapshotSequence, "receiver sees media change");
    expect(snapshot).toMatchObject({participants: expect.arrayContaining([expect.objectContaining({id: hostId, cameraEnabled: true})])});
  }
  host.send({type: "CAMERA_OFF", roomId: f.roomId, userId: hostId});
  await receiver.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.participants.some(p => p.id === hostId && !p.cameraEnabled), "camera really stopped");
});

it.each([
	"before-write",
	"after-write",
 "sync",
])("v3 settles a failed durable seat write (%s) after rollback and permits retry", async (phase) => {
	const f = await fixture("pro", 3);
	const host = await f.join(0);
	await host.waitFor((e) => e.type === "ROOM_MEDIA_SNAPSHOT", "joined");
	await runInDurableObject(f.stub, async (instance, state) => {
		const i = instance as any;
		const persist = i.persistRoomState.bind(i);
		let fail = true;
  if(phase === "sync") {
   const sync=state.storage.sync.bind(state.storage);
   state.storage.sync=async()=>{if(fail && i.room.mediaFor(hostId)?.mediaSeatGranted===false){fail=false;throw new Error("injected sync failure");}return sync();};
   return;
  }
		i.persistRoomState = () => {
			if (fail && i.room.mediaFor(hostId)?.mediaSeatGranted === false) {
				fail = false;
				if (phase === "after-write") persist();
				throw new Error("injected storage failure");
			}
			persist();
		};
	});
	host.send({
		type: "SET_MEDIA_SEAT",
		roomId: f.roomId,
		roomGeneration: 1,
		targetUserId: hostId,
		targetParticipantSessionId: "v2-session-0",
		expectedSeatRevision: 0,
		enabled: false,
		requestId: "failed-revoke",
	});
	const failure = await host.waitFor(
		(e) => e.type === "MEDIA_SEAT_RESULT" && e.requestId === "failed-revoke",
		"correlated storage failure",
	);
	expect(failure).toMatchObject({code: "MEDIA_UNAVAILABLE", targetParticipantSessionId: "v2-session-0",
		snapshot: {roomId: f.roomId, roomGeneration: 1, participants: [expect.objectContaining({
			participantSessionId: "v2-session-0", mediaSeatGranted: true, seatRevision: 0,
		})]}});
	expect(
		host.hasEvent(
			(e) => e.type === "MEDIA_SEAT_RESULT" && e.requestId === "failed-revoke" && e.code === "OK",
		),
	).toBe(false);
	await evictDurableObject(f.stub, { webSockets: "hibernate" });
	expect(
		await runInDurableObject(f.stub, async (instance, state) => ({
			media: (instance as any).room.mediaFor(hostId),
			denials: state.storage.sql
				.exec("SELECT user_id FROM room_media_seat_denials")
				.toArray(),
		})),
	).toMatchObject({
		media: { mediaSeatGranted: true, seatRevision: 0 },
		denials: [],
	});
	expect(host.hasEvent((e) => e.type === "ERROR" && e.code === "MEDIA_UNAVAILABLE")).toBe(false);
	host.send({type: "SET_MEDIA_SEAT", roomId: f.roomId, roomGeneration: 1,
		targetUserId: hostId, targetParticipantSessionId: "v2-session-0", expectedSeatRevision: 0,
		enabled: false, requestId: "retry-revoke"});
	expect(await host.waitFor((e) => e.type === "MEDIA_SEAT_RESULT" && e.requestId === "retry-revoke", "retry on same socket"))
		.toMatchObject({code: "OK", snapshot: {participants: [expect.objectContaining({mediaSeatGranted: false, seatRevision: 1})]}});
});

it("v3 interrupts a seat command when durable rollback cannot be established", async () => {
	const f = await fixture("pro", 3);
	const host = await f.join(0);
	await host.waitFor((e) => e.type === "ROOM_MEDIA_SNAPSHOT", "joined");
	await runInDurableObject(f.stub, async (instance) => {
		const i = instance as any;
		const persist = i.persistRoomState.bind(i);
		let failedMutation = false;
		let failedRollback = false;
		i.persistRoomState = () => {
			if (!failedMutation && i.room.mediaFor(hostId)?.mediaSeatGranted === false) {
				failedMutation = true;
				throw new Error("injected mutation failure");
			}
			if (failedMutation && !failedRollback) {
				failedRollback = true;
				throw new Error("injected rollback failure");
			}
			persist();
		};
	});
	host.send({type: "SET_MEDIA_SEAT", roomId: f.roomId, roomGeneration: 1,
		targetUserId: hostId, targetParticipantSessionId: "v2-session-0", expectedSeatRevision: 0,
		enabled: false, requestId: "unsafe-rollback"});
	await host.waitForClose(1011, "unconfirmed rollback interrupts the transport");
	expect(host.hasEvent((e) => e.type === "MEDIA_SEAT_RESULT" && e.requestId === "unsafe-rollback")).toBe(false);
});

it.each([
	{ version: 2, enabled: true, phase: "after-write" },
	{ version: 2, enabled: false, phase: "sync" },
	{ version: 3, enabled: true, phase: "after-write" },
	{ version: 3, enabled: false, phase: "after-write" },
	{ version: 3, enabled: true, phase: "sync" },
	{ version: 3, enabled: false, phase: "sync" },
] as const)("v$version rolls back camera enabled=$enabled after $phase failure", async ({
	version,
	enabled,
	phase,
}) => {
	const f = await fixture("pro", version);
	const host = await f.join(0);
	await host.waitFor((e) => e.type === "ROOM_MEDIA_SNAPSHOT", "host joined");
	const intent = (on: boolean, sequence: number, requestId: string) => ({
		type: "SET_MEDIA_INTENT",
		roomId: f.roomId,
		roomGeneration: 1,
		participantSessionId: "v2-session-0",
		media: "camera",
		enabled: on,
		intentSequence: sequence,
		revocationEpoch: 0,
		requestId,
	});
	if (!enabled) {
		host.send(intent(true, 1, "initial-camera"));
		await host.waitFor(
			(e) => e.type === "MEDIA_INTENT_ACK" && e.requestId === "initial-camera",
			"initial camera granted",
		);
	}
	const sequence = enabled ? 1 : 2;
	const before = await runInDurableObject(f.stub, async (instance) =>
		structuredClone((instance as any).room.mediaFor(hostId)),
	);
	await runInDurableObject(f.stub, async (instance, state) => {
		const i = instance as any;
		let fail = true;
		const shouldFail = () =>
			fail && i.room.mediaFor(hostId)?.cameraIntentSequence === sequence;
		if (phase === "sync") {
			const sync = state.storage.sync.bind(state.storage);
			state.storage.sync = async () => {
				if (shouldFail()) {
					fail = false;
					throw new Error("injected intent sync failure");
				}
				return sync();
			};
		} else {
			const persist = i.persistRoomState.bind(i);
			i.persistRoomState = () => {
				persist();
				if (shouldFail()) {
					fail = false;
					throw new Error("injected post-write intent failure");
				}
			};
		}
	});
	host.send(intent(enabled, sequence, "failed-camera"));
	await host.waitFor(
		(e) => e.type === "ERROR" && e.code === "MEDIA_UNAVAILABLE",
		"intent storage error",
	);
	expect(
		host.hasEvent(
			(e) => e.type === "MEDIA_INTENT_ACK" && e.requestId === "failed-camera",
		),
	).toBe(false);
	expect(
		await runInDurableObject(f.stub, async (instance) =>
			(instance as any).room.mediaFor(hostId),
		),
	).toEqual(before);
	await evictDurableObject(f.stub, { webSockets: "hibernate" });
	expect(
		await runInDurableObject(f.stub, async (instance) =>
			(instance as any).room.mediaFor(hostId),
		),
	).toEqual(before);
	host.send(intent(enabled, sequence, "retry-camera"));
	await host.waitFor(
		(e) =>
			e.type === "MEDIA_INTENT_ACK" &&
			e.requestId === "retry-camera" &&
			e.state.cameraGranted === enabled &&
			e.state.cameraIntentSequence === sequence,
		"retry after durable rollback",
	);
});
  it("routes 14 authorized v2 SDP targets while retaining single-target and reconnect budgets", async () => {
    const f = await fixture(); const clients: RuntimeRoomClient[] = [];
    for (let i=0; i<15; i++) { const c=await f.join(i); clients.push(c); await c.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT" && e.participants.length===i+1,"joined"); }
    clients[0]!.send({type:"SET_MEDIA_INTENT",roomId:f.roomId,roomGeneration:1,participantSessionId:"v2-session-0",media:"camera",enabled:true,requestId:"rate-camera",intentSequence:1,revocationEpoch:0});
    await clients[0]!.waitFor(e=>e.type==="MEDIA_INTENT_ACK","grant");
    const signal=(target:number,n:number)=>({type:"P2P_SIGNAL",roomId:f.roomId,fromUserId:hostId,toUserId:`v2-user-${target}`,senderConnectionId:"rate-connection",clientSignalId:`rate-${target}-${n}`,signal:{kind:"offer",sdp:{type:"offer",sdp:`v=0\r\na=x-${target}-${n}\r\n`}}});
    for(let target=1;target<15;target++) { clients[0]!.send(signal(target,0)); await clients[target]!.waitFor(e=>e.type==="P2P_SIGNAL" && e.clientSignalId===`rate-${target}-0`,"authorized target"); }
    expect(clients[0]!.hasEvent(e=>e.type==="ERROR" && e.code==="RATE_LIMITED")).toBe(false);
    for(let n=1;n<8;n++) clients[0]!.send(signal(1,n));
    await clients[1]!.waitFor(e=>e.type==="P2P_SIGNAL" && e.clientSignalId==="rate-1-7","target budget eight");
    clients[0]!.send(signal(1,8)); await clients[0]!.waitFor(e=>e.type==="ERROR" && e.code==="RATE_LIMITED","ninth rejected");
    const replacement=await f.join(0); await replacement.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","reconnected");
    replacement.send(signal(1,9)); await replacement.waitFor(e=>e.type==="ERROR" && e.code==="RATE_LIMITED","budget retained");
    for (const c of clients) c.close(); replacement.close();
  });
  it("retains staggered target budget across actual socket release and reconnect", async () => {
    const f=await fixture();const host=await f.join(0),receiver=await f.join(1);
    await receiver.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","joined");
    host.send({type:"SET_MEDIA_INTENT",roomId:f.roomId,roomGeneration:1,participantSessionId:"v2-session-0",media:"camera",enabled:true,requestId:"staggered-camera",intentSequence:1,revocationEpoch:0});
    await host.waitFor(e=>e.type==="MEDIA_INTENT_ACK","grant");
    await new Promise(resolve=>setTimeout(resolve,9000));
    const signal=(n:number)=>({type:"P2P_SIGNAL",roomId:f.roomId,fromUserId:hostId,toUserId:"v2-user-1",senderConnectionId:"staggered",clientSignalId:`staggered-${n}`,signal:{kind:"offer",sdp:{type:"offer",sdp:`v=0\r\na=x-${n}\r\n`}}});
    for(let n=0;n<8;n++) host.send(signal(n));
    await receiver.waitFor(e=>e.type==="P2P_SIGNAL"&&e.clientSignalId==="staggered-7","eight target SDPs");
    host.send(signal(8));await host.waitFor(e=>e.type==="ERROR"&&e.code==="RATE_LIMITED","ninth denied");host.close();
    await new Promise(resolve=>setTimeout(resolve,1200));
    const replacement=await f.join(0);await replacement.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","rejoined");
    replacement.send(signal(9));await replacement.waitFor(e=>e.type==="ERROR"&&e.code==="RATE_LIMITED","target window retained");
    replacement.send(signal(10));await replacement.waitForClose(1008,"third target rejection retained");receiver.close();
  },20000);
  it("does not grant target budgets to receiver-only, forged-source, out-of-scope or malformed v2 traffic", async () => {
    const f=await fixture(); const host=await f.join(0), receiver=await f.join(1);
    await receiver.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","joined");
    const signal={type:"P2P_SIGNAL",roomId:f.roomId,fromUserId:hostId,toUserId:"v2-user-1",senderConnectionId:"invalid",clientSignalId:"invalid",signal:{kind:"offer",sdp:{type:"offer",sdp:"v=0"}}};
    host.send(signal); await host.waitFor(e=>e.type==="ERROR" && e.code==="INVALID_P2P_SIGNAL","receiver pair denied");
    host.send({...signal,fromUserId:"forged",clientSignalId:"forged"});
    host.send({...signal,roomId:"wrong-room",clientSignalId:"wrong-room"});
    await host.waitFor(e=>e.type==="ERROR" && e.code==="ROOM_SCOPE_MISMATCH","scope rejected");
    for(let n=0;n<122;n++) { try {host.sendRaw("malformed");} catch {break;} }
    await host.waitForClose(1008,"generic malformed budget"); receiver.close();
  });
  it("charges camera-only voice-start attempts to the unchanged general control budget", async () => {
    const f=await fixture(); const host=await f.join(0), receiver=await f.join(1);
    await receiver.waitFor(e=>e.type==="ROOM_MEDIA_SNAPSHOT","joined");
    host.send({type:"SET_MEDIA_INTENT",roomId:f.roomId,roomGeneration:1,participantSessionId:"v2-session-0",media:"camera",enabled:true,requestId:"camera-only",intentSequence:1,revocationEpoch:0});
    await host.waitFor(e=>e.type==="MEDIA_INTENT_ACK","camera grant");
    for(let n=0;n<44;n++) {try {host.send({type:"P2P_SIGNAL",roomId:f.roomId,fromUserId:hostId,toUserId:"v2-user-1",senderConnectionId:"unauthorized-voice-connection",clientSignalId:`unauthorized-voice-${n}`,signal:{kind:"voice-start"}});} catch {break;}}
    await host.waitForClose(1008,"invalid voice controls use general40 budget");
    expect(receiver.hasEvent(e=>e.type==="P2P_SIGNAL")).toBe(false); receiver.close();
  });
	it("atomically grants4cameras/8microphones, denies16th participant, and keeps receiver-only signaling bounded", async () => {
		const f = await fixture();
		const clients: RuntimeRoomClient[] = [];
		for (let i = 0; i < 15; i++) {
			const client = await f.join(i);
			clients.push(client);
			await client.waitFor(
				(e) =>
					e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === i + 1,
				"v2 joined",
			);
		}
		const extra = await f.join(15);
		await extra.waitFor(
			(e) => e.type === "ERROR" && e.code === "ROOM_FULL",
			"16th denied",
		);
		const intent = (i: number, media: "camera" | "microphone") => ({
			type: "SET_MEDIA_INTENT",
			roomId: f.roomId,
			roomGeneration: 1,
			participantSessionId: `v2-session-${i}`,
			media,
			enabled: true,
			requestId: `${media}-${i}`,
			intentSequence: 1,
			revocationEpoch: 0,
		});
		for (let i = 0; i < 5; i++) clients[i]!.send(intent(i, "camera"));
		await Promise.all(
			clients
				.slice(0, 5)
				.map((c, i) =>
					c.waitFor(
						(e) =>
							(e.type === "MEDIA_INTENT_ACK" ||
								e.type === "MEDIA_INTENT_ERROR") &&
							e.requestId === `camera-${i}`,
						"camera outcome",
					),
				),
		);
		expect(
			clients.filter((c) =>
				c.hasEvent(
					(e) => e.type === "MEDIA_INTENT_ACK" && e.media === "camera",
				),
			).length,
		).toBe(4);
		for (let i = 0; i < 9; i++) clients[i]!.send(intent(i, "microphone"));
		await Promise.all(
			clients
				.slice(0, 9)
				.map((c, i) =>
					c.waitFor(
						(e) =>
							(e.type === "MEDIA_INTENT_ACK" ||
								e.type === "MEDIA_INTENT_ERROR") &&
							e.requestId === `microphone-${i}`,
						"mic outcome",
					),
				),
		);
		expect(
			clients.filter((c) =>
				c.hasEvent(
					(e) => e.type === "MEDIA_INTENT_ACK" && e.media === "microphone",
				),
			).length,
		).toBe(8);
		await evictDurableObject(f.stub, { webSockets: "hibernate" });
		// Application frames allocate the restored subject budgets; auto-response
		// keepalives and a single sender cannot prove the Pro capacity.
		for (let i = 0; i < clients.length; i++) {
			clients[i]!.send({ type: "PING", roomId: f.roomId, sentAt: 9000 + i });
			await clients[i]!.waitFor(
				(e) => e.type === "PONG" && e.sentAt === 9000 + i,
				`post-wake application traffic from participant ${i + 1}`,
			);
		}
		clients[0]!.send({
			type: "SET_MEDIA_INTENT",
			roomId: f.roomId,
			roomGeneration: 1,
			participantSessionId: "v2-session-0",
			media: "camera",
			enabled: false,
			requestId: "after-wake",
			intentSequence: 2,
			revocationEpoch: 0,
		});
		await clients[0]!.waitFor(
			(e) =>
				e.type === "MEDIA_INTENT_ACK" &&
				e.requestId === "after-wake" &&
				!e.state.cameraGranted &&
				e.state.microphoneGranted,
			"independent persisted grants after wake",
		);
	});
	it("persists authority-loss closing deadline across renewed tokens and wake", async () => {
		const f = await fixture();
		const host = await f.join(0);
		await host.waitFor((e) => e.type === "ROOM_MEDIA_SNAPSHOT", "host joined");
		f.setDeny();
		await runInDurableObject(f.stub, async (instance, state) => {
			const p = await state.storage.get<any>("room_policy_v2");
			p.refreshAt = Date.now() - 1;
			await state.storage.put("room_policy_v2", p);
			(instance as any).roomPolicy = p;
		});
		await runDurableObjectAlarm(f.stub);
		const closing = await runInDurableObject(
			f.stub,
			async (_i, state) =>
				(await state.storage.get<any>("room_policy_v2")).closingAt,
		);
		expect(closing).toBeGreaterThan(Date.now());
		expect(closing).toBeLessThanOrEqual(Date.now() + 300_000);
		await evictDurableObject(f.stub, { webSockets: "hibernate" });
		const replacement = await f.join(0, "replacement-host");
		await replacement.waitFor(
			(e) => e.type === "ROOM_MEDIA_SNAPSHOT" && e.closingAt !== null,
			"same closing deadline",
		);
		expect(
			await runInDurableObject(
				f.stub,
				async (_i, state) =>
					(await state.storage.get<any>("room_policy_v2")).closingAt,
			),
		).toBe(closing);
		await runInDurableObject(f.stub, async (instance, state) => {
			const p = await state.storage.get<any>("room_policy_v2");
			p.closingAt = Date.now() - 1;
			await state.storage.put("room_policy_v2", p);
			(instance as any).roomPolicy = p;
		});
		await runDurableObjectAlarm(f.stub);
		await replacement.waitFor(
			(e) => e.type === "ROOM_ENDED" && e.reason === "capability_expired",
			"terminal authority loss",
		);
		expect((await replacement.waitFor(e => e.type === "ROOM_ENDED", "terminal cause")) as object).not.toHaveProperty("hostingCutover");
	});
	it.each([1200, 1800] as const)("meters host+guest, preserves cumulative ACKs and settles before ending a %ss allowance", async (dailyLimit) => {
    // This scenario keeps 600 seconds in one UTC day; midnight rollover has dedicated cases below.
    const start = (Math.floor(Date.now() / 86_400_000) + 1) * 86_400_000 + 43_200_000;
    const day = new Date(start).toISOString().slice(0, 10);
    vi.spyOn(Date, "now").mockReturnValue(start);
		const f = await fixture("free", 2, dailyLimit);
		const host = await f.join(0);
		await host.waitFor((e) => e.type === "ROOM_MEDIA_SNAPSHOT", "solo host");
		expect(
			await runInDurableObject(
				f.stub,
				(instance) => (instance as any).roomMeter.activeSince,
			),
		).toBeNull();
		const guest = await f.join(1);
		await guest.waitFor(
			(e) => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2,
			"guest",
		);
		await runInDurableObject(f.stub, async (instance, state) => {
			const i = instance as any;
			i.roomMeter = {
				...i.roomMeter,
				accumulatedMs: 300000,
				acknowledgedSeconds: 300,
				activeSince: Date.now() - 300000,
			};
			i.roomPolicy.refreshAt = 0;
			await state.storage.put("room_policy_v2", i.roomPolicy);
			await i.serviceRoomPolicy(Date.now());
		});
		const values = await runInDurableObject(f.stub, (instance) => {
			const i = instance as any;
			return {
				allowed: i.roomPolicy.budget.allowedSeconds,
				seconds: Math.floor(i.roomMeter.accumulatedMs / 1000),
			};
		});
		expect(values.allowed - values.seconds).toBe(dailyLimit - 600);
    expect(values.seconds).toBe(600);
    expect(f.ledger.get(day)).toBe(600);
    const reconciled = await host.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.quota?.remainingSeconds === dailyLimit - 600, "published ACK-reconciled budget");
    expect(reconciled.type === "ROOM_SNAPSHOT" && reconciled.quota?.metering).toBe(true);
		await runInDurableObject(f.stub, async (instance) => {
			const i = instance as any;
			i.roomMeter = {
				...i.roomMeter,
				accumulatedMs: dailyLimit * 1000,
				activeSince: Date.now(),
			};
			await i.serviceRoomPolicy(Date.now());
		});
		await host.waitFor(
			(e) => e.type === "ROOM_ENDED" && e.reason === "quota_exhausted",
			"quota end",
		);
		const terminal = f.calls.findIndex(
			(c: any) => c.reason === "quota_exhausted",
		);
		expect(terminal).toBeGreaterThan(0);
		expect((f.calls[terminal - 1] as any).operation).toBe("room_policy_v2");
		expect((f.calls[terminal - 1] as any).settleOnly).toBe(true);
	});
  it.each([false, true])("preserves a 1200s allowance through paused playback, hibernation and reconnect, Free20=%s", async (free20) => {
    // Both candidate and legacy authority are synthetic; real environment flags stay off.
    const start = (Math.floor(Date.now() / 86_400_000) + 1) * 86_400_000 + 43_200_000;
    const clock = vi.spyOn(Date, "now").mockReturnValue(start);
    const f = await fixture("free", 3, 1200, free20);
    const host = await f.join(0);
    await host.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.quota?.metering === false, "solo host does not spend");
    clock.mockReturnValue(start + 60_000);
    const guest = await f.join(1);
    await guest.waitFor(e => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2, "guest starts meter");
    const paused = { ...playbackState("crunchyroll|watch/free20-paused", "https://www.crunchyroll.com/watch/free20-paused"), playing: false };
    host.send({ type: "HOST_STATE", roomId: f.roomId, state: paused,
      source: sourceDescriptor(paused.videoFingerprint, "Paused metering", paused.sourceUrl) });
    await guest.waitFor(e => e.type === "HOST_STATE" && !e.state.playing, "paused playback");
    clock.mockReturnValue(start + 120_000);
    await evictDurableObject(f.stub, { webSockets: "hibernate" });
    const restored = await runInDurableObject(f.stub, instance => {
      const room = instance as any;
      return { seconds: roomUsageSummary(room.roomMeter, Date.now()).seconds, budget: room.roomPolicy.budget };
    });
    expect(restored.seconds).toBe(60);
    expect(restored.budget.allowedSeconds).toBe(1200);
    guest.close();
    await host.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.quota?.metering === false && e.participants.some(p => !p.connected), "guest leaves, meter stops");
    clock.mockReturnValue(start + 180_000);
    const replacement = await f.join(1);
    await replacement.waitFor(e => e.type === "ROOM_SNAPSHOT" && e.quota?.metering === true, "guest reconnects");
    clock.mockReturnValue(start + 240_000);
    const quota = await runInDurableObject(f.stub, instance => (instance as any).currentRoomSnapshot().quota);
    expect(quota).toMatchObject({ remainingSeconds: 1080, metering: true });
  });
  it("publishes paused v2 quota while a disconnected guest keeps a reservation", async () => {
    const f=await fixture("free"); const host=await f.join(0);
    await host.waitFor(e=>e.type==="ROOM_SNAPSHOT"&&e.quota?.metering===false,"solo paused quota");
    const guest=await f.join(1);
    await host.waitFor(e=>e.type==="ROOM_SNAPSHOT"&&e.quota?.metering===true,"live guest meters");
    guest.close();
    const paused=await host.waitFor(e=>e.type==="ROOM_SNAPSHOT"&&e.quota?.metering===false&&e.participants.some(p=>p.connected===false),"reserved guest paused quota");
    expect(paused.type==="ROOM_SNAPSHOT"&&paused.quota?.remainingSeconds).toBeGreaterThan(0);
  });
	it.each([2,3] as const)("v%s retains grants through same-session grace and resets capture on replacement", async (version) => {
		const f = await fixture("pro",version);
		const host = await f.join(0);
		await host.waitFor((e) => e.type === "ROOM_MEDIA_SNAPSHOT", "host");
		let guest = await f.join(1);
		await guest.waitFor(
			(e) => e.type === "ROOM_MEDIA_SNAPSHOT" && e.participants.length === 2,
			"guest",
		);
		guest.send({
			type: "SET_MEDIA_INTENT",
			roomId: f.roomId,
			roomGeneration: 1,
			participantSessionId: "v2-session-1",
			media: "microphone",
			enabled: true,
			requestId: "mic",
			intentSequence: 1,
			revocationEpoch: 0,
		});
		await guest.waitFor((e) => e.type === "MEDIA_INTENT_ACK", "mic granted");
		guest.close();
		await host.waitFor(
			(e) =>
				e.type === "ROOM_SNAPSHOT" &&
				e.participants.some(
					(p) => p.id === "v2-user-1" && p.connected === false,
				),
			"reserved disconnected participant",
		);
		await evictDurableObject(f.stub, { webSockets: "hibernate" });
		guest = await f.join(1);
		await guest.waitFor(
			(e) =>
				e.type === "ROOM_MEDIA_SNAPSHOT" &&
				e.participants.some(
					(p) =>
						p.participantSessionId === "v2-session-1" && p.microphoneGranted,
				),
			"same session retained grant",
		);
		const replacement = await f.join(1, "new-session");
		await replacement.waitFor(
			(e) =>
				e.type === "ROOM_MEDIA_SNAPSHOT" &&
				e.participants.some(
					(p) =>
						p.participantSessionId === "new-session" && !p.microphoneGranted,
				),
			"replacement resets grant",
		);
		expect(
			await runInDurableObject(
				f.stub,
				(instance) =>
					(instance as any).room.mediaFor("v2-user-1").microphoneGranted,
			),
		).toBe(false);
	});
 it.each([['free',4],['plus',6]] as const)('enforces %s participant cap including host',async(plan,cap)=>{
  const f=await fixture(plan);for(let i=0;i<cap;i++){const c=await f.join(i);await c.waitFor(e=>e.type==='ROOM_MEDIA_SNAPSHOT'&&e.participants.length===i+1,'admitted');}
  const extra=await f.join(cap);await extra.waitFor(e=>e.type==='ERROR'&&e.code==='ROOM_FULL','participant cap denial');
 });
 it('releases expired reconnect reservation and fails closed on quota accounting uncertainty',async()=>{
  const f=await fixture('free');const h=await f.join(0);await h.waitFor(e=>e.type==='ROOM_MEDIA_SNAPSHOT','host');const g=await f.join(1);await g.waitFor(e=>e.type==='ROOM_MEDIA_SNAPSHOT'&&e.participants.length===2,'guest');g.close();
  await h.waitFor(e=>e.type==='ROOM_SNAPSHOT'&&e.participants.some(p=>p.connected===false),'disconnected reservation');
  await runInDurableObject(f.stub,async(instance,state)=>{const stored=await state.storage.get<any>('participant_disconnects_v1');for(const record of stored.records){record.departureAt=Date.now()-1;record.nextAttemptAt=Date.now()-1;record.deadlineAt=Date.now()-1;record.disconnectedAt=record.deadlineAt-60000;record.departureAt=record.deadlineAt;}await state.storage.put('participant_disconnects_v1',stored);});
  await runDurableObjectAlarm(f.stub);
  expect(await runInDurableObject(f.stub,instance=>(instance as any).room.hasParticipant('v2-user-1'))).toBe(false);
  f.setFail();await runInDurableObject(f.stub,async(instance,state)=>{const i=instance as any;i.roomPolicy.budget=null;i.roomPolicy.refreshAt=0;await state.storage.put('room_policy_v2',i.roomPolicy);await i.serviceRoomPolicy(Date.now());});
  const closed=await runInDurableObject(f.stub,instance=>{const i=instance as any;return {closingAt:i.roomPolicy.closingAt,activeSince:i.roomMeter.activeSince};});expect(closed.closingAt).toBeLessThanOrEqual(Date.now());expect(closed.activeSince).toBeNull();
  await h.waitFor(e=>e.type==='ROOM_ENDED'&&e.reason==='accounting_unavailable','live enforcement before durable accounting');
  await h.waitForClose(4004,'accounting outage closes transport');
  expect(await runInDurableObject(f.stub,async(instance,state)=>{const i=instance as any;const p=await state.storage.get<any>('room_policy_v2');return {ending:p.endingReason,finalized:!!i.endedTombstone,retry:p.alarmAt>Date.now()};})).toEqual({ending:'accounting_unavailable',finalized:false,retry:true});
 });

 it('closes live use before a stalled quota ACK and finalizes the frozen cumulative usage once',async()=>{
  const f=await fixture('free');const h=await f.join(0);await h.waitFor(e=>e.type==='ROOM_MEDIA_SNAPSHOT','host');const g=await f.join(1);await g.waitFor(e=>e.type==='ROOM_MEDIA_SNAPSHOT'&&e.participants.length===2,'guest');
  f.stallSettlement();
  const ending=runInDurableObject(f.stub,async(instance)=>{const i=instance as any;i.roomMeter.accumulatedMs=1800000;i.roomMeter.activeSince=null;await i.serviceRoomPolicy(Date.now());});
  await h.waitFor(e=>e.type==='ROOM_ENDED'&&e.reason==='quota_exhausted','end while accounting stalled');await h.waitForClose(4004,'closed before ACK');
  expect(f.ledger.get(new Date().toISOString().slice(0,10))??0).toBeLessThan(1800);
  f.releaseSettlement();await ending;
  expect(f.ledger.get(new Date().toISOString().slice(0,10))).toBe(1800);
  await runDurableObjectAlarm(f.stub);
  expect(f.ledger.get(new Date().toISOString().slice(0,10))).toBe(1800);
  expect(h.countEvents(e=>e.type==='ROOM_ENDED')).toBe(1);
 });

 it.each(([1200, 1800] as const).flatMap(limit => [
  [`delayed midnight (${limit})`,limit-180,false,limit-60,180,false,limit],
  [`exact midnight exhaustion (${limit})`,limit-120,false,limit,180,false,limit],
  [`pre-midnight exhaustion (${limit})`,limit-60,false,limit,0,true,limit],
  [`new-day accounting unavailable (${limit})`,limit-180,true,limit-60,180,true,limit],
 ] as const))('handles %s without extending yesterday quota',async(_name,used,fail,oldSeconds,newSeconds,ended,dailyLimit)=>{
  const f=await fixture('free',2,dailyLimit);const h=await f.join(0);await h.waitFor(e=>e.type==='ROOM_MEDIA_SNAPSHOT','host');const g=await f.join(1);await g.waitFor(e=>e.type==='ROOM_MEDIA_SNAPSHOT'&&e.participants.length===2,'guest');
  const midnight=Math.floor(Date.now()/86400000)*86400000;const now=midnight+180000;
  const previousDay=new Date(midnight-1).toISOString().slice(0,10);const day=new Date(midnight).toISOString().slice(0,10);
  const clock=vi.spyOn(Date,'now').mockReturnValue(now);
  try {
   if(fail)f.setFail();
   await runInDurableObject(f.stub,async(instance,state)=>{const i=instance as any;i.roomMeter={schemaVersion:2,day:previousDay,accumulatedMs:used*1000,activeSince:midnight-120000,acknowledgedSeconds:0,pending:[],accountingBlocked:false};i.roomPolicy.budget={day:previousDay,allowedSeconds:dailyLimit};i.roomPolicy.refreshAt=0;await state.storage.put('room_policy_v2',i.roomPolicy);await i.serviceRoomPolicy(now);});
   const result=await runInDurableObject(f.stub,instance=>{const i=instance as any;return {ending:i.roomPolicy?.endingReason??i.endedTombstone?.reason??null,day:i.roomMeter.day,seconds:Math.floor(i.roomMeter.accumulatedMs/1000),pending:i.roomMeter.pending};});
   expect(!!result.ending).toBe(ended);
   if(!ended){const renewed=await h.waitFor(e=>e.type==='ROOM_SNAPSHOT'&&e.quota?.day===day&&e.quota.measuredAt===now,'published new UTC budget');expect(renewed.type==='ROOM_SNAPSHOT'&&renewed.quota?.remainingSeconds).toBe(dailyLimit-newSeconds);expect(f.ledger.get(previousDay)).toBe(oldSeconds);expect(f.ledger.get(day)).toBe(newSeconds);expect(result.day).toBe(day);expect(result.seconds).toBe(newSeconds);}
   else if(fail){expect(result.ending).toBe('accounting_unavailable');expect(result.pending).toContainEqual({day:previousDay,seconds:oldSeconds});await h.waitForClose(4004,'unsafe new-day accounting');}
   else {expect(f.ledger.get(previousDay)).toBe(oldSeconds);expect(f.ledger.get(day)??0).toBe(0);const event=await h.waitFor(e=>e.type==='ROOM_ENDED','old day exhaustion');expect(event.type==='ROOM_ENDED'&&event.endedAt).toBe(midnight-60000);}
  } finally {clock.mockRestore();}
 });

});
