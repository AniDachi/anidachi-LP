import { ROOM_DISCONNECT_GRACE_MS, RoomRecoveryCandidateSchema, type RoomRecoveryCandidate } from "@anidachi/protocol";
import { ABSENT_KEY, PENDING_KEY, RECOVERY_PATH, finishEmptyRoom } from "./room-recovery";
import { type Free20ContextTransferRequest } from "@anidachi/protocol";
import { FREE20_TRANSFER_KEY, FREE20_TRANSFER_EPOCH_KEY, parseFree20TransferRequest, parseFree20ScopeTransfer, transferFree20Scope, free20TransferReceiptKey, type Free20ScopeTransfer } from "./free20-scope-transfer";
import { notifyWebFree20Context } from "./internal-web-client";
import { PARTICIPANT_DISCONNECT_STORAGE_KEY, upsertParticipantDisconnect } from "./participant-disconnect";
import {RoomMediaV3SnapshotSchema} from "@anidachi/protocol";
import {
	ROOM_POLICY_STORAGE_KEY,
	initialRoomPolicy,
	failRoomPolicy,
	renewRoomPolicy,
	nextRoomPolicyAlarm,
	type RoomPolicyState,
} from "./room-capability";
import { InternalWebCallbackError, checkWebRoomAdmission, confirmWebHostJoin, notifyWebRoomPolicy, notifyWebFree20Budget } from "./internal-web-client";
import { createFree20AccountingState, prepareFree20Accounting, acknowledgeFree20Accounting, settleFree20Accounting, type Free20AccountingState } from "./free20-room-accounting";
import { readFree20LiveStatus, projectHostingTime, hostingTimeChangeKey, type HostingDisplayContext } from "./free20-live-status";
import { nextHostingTimeSequence, readHostingTimeRight, writeHostingTimeRight } from "./hosting-time-storage";
import { Free20LiveStatusRequestSchema, Free20RoomRefreshRequestSchema, type Free20RoomRefreshRequest, type Free20RoomRefreshReceipt } from "@anidachi/protocol";
import {
	roomUsageBuckets,
	acknowledgeRoomUsageDay,
	reconcileLegacyRoomMeter,
} from "./room-metering";
import {
  ROOM_PRESENCE_STORAGE_KEY,
  parsePresenceState,
  presencePairs,
  coalescePresence,
  claimPresence,
  acknowledgePresence,
} from "./room-presence-evidence";
import { scheduled } from "./recovery-scheduler";
import {
  disneyPlusHistoryKeys,
  hboMaxHistoryKeys,
  parseMaintenanceMode,
  maintenanceHttpResponse,
  ClientEventSchema,
  InternalRoomDetachCommandSchema,
  InternalRoomDepartureCommandSchema,
  MAX_ROOM_FRAME_BYTES,
  MAX_ROOM_ID_CHARS,
  type ClientEvent,
  type InternalRoomDetachCommand,
  type InternalRoomDepartureCommand,
  type Participant,
  type RoomDetachAcknowledgement,
  type RoomSourcePersistenceCallback,
  type RoomUsageSummary,
  type ServerEvent,
} from "@anidachi/protocol";
import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  signRoomHistoryAttestation,
  verifyRoomToken,
  type VerifiedRoomToken,
} from "./auth";
import { createIceServersPayload } from "./ice-servers";
import { workerJwtKeys } from "./auth";
import { hasValidInternalAuthorization } from "./internal-auth";
import { ROOM_TERMINAL_STORAGE_KEY, roomTerminalRetryAt, parseRoomTerminalIntent, type RoomTerminalIntent } from "./room-terminal";
import {
  notifyWebParticipantDeparted,
  notifyWebRoomEnded,
  notifyWebRoomPresence,
  notifyWebRoomSource,
} from "./internal-web-client";
import {
  endedRoomTombstone,
  parseEndRoomCommand,
  type EndedRoomTombstone,
  type EndRoomCommand,
} from "./room-lifecycle";
import {
  acknowledgeStoredParticipantDisconnect,
  cancelStoredParticipantDisconnectForJoin,
  claimDueStoredParticipantDisconnects,
  claimStoredParticipantDisconnect,
  createParticipantDisconnect,
  expediteStoredParticipantDisconnect,
  MAX_PERSISTED_PARTICIPANT_DISCONNECTS,
  readStoredParticipantDisconnects,
  storeParticipantDisconnect,
  type PendingParticipantDisconnect,
} from "./participant-disconnect";
import {
  getP2PSignalDedupeKey,
  RecentP2PSignalBuffer,
  type BufferedP2PSignalEvent,
} from "./p2p-signal-buffer";
import {
  createRoomMeterState,
  reconcileRoomMeter,
  roomUsageSummary,
  type RoomMeterState,
} from "./room-metering";
import {
  initializeRoomStorage,
  activateStoredRoomLifecycle,
  claimStoredRoomEndAttempt,
  clearStoredRoomLifecycleAndAlarm,
  markStoredRoomEmpty,
  persistEndedRoomTombstoneAndClearRuntime,
  readEndedRoomTombstone,
  readNextP2PServerSeq,
  readStoredP2PReplayMetadata,
  readStoredRoomLifecycle,
  readStoredRoomMeter,
  readStoredFree20Accounting,
  writeStoredFree20Accounting,
  readStoredRoomState,
  createStoredP2PReplayMetadata,
  writeNextP2PServerSeq,
  writeStoredP2PReplayMetadata,
  writeStoredRoomMeter,
  writeStoredRoomState,
} from "./room-persistence";
import { createPrivacySafeHmacId } from "./privacy-id";
import {
  attachmentToVerifiedRoomToken,
  createRoomSocketAttachment,
  parseRoomSocketAttachment,
  updateRoomSocketAttachment,
  type RoomSocketAttachment,
} from "./room-socket-attachment";
import {
  RoomRateLimiter,
  RoomSubjectRateLimiters,
  type RoomEventClass,
  type RoomRateLimitDecision,
} from "./room-rate-limit";
import { RoomAdmission } from "./room-admission";
import { RoomState, type RoomStateSnapshot } from "./room-state";
import {
  ROOM_SOURCE_RETRY_BASE_MS,
  acknowledgeStoredRoomSourceAttempt,
  claimStoredRoomSourceAttempt,
  enqueueStoredRoomSource,
  ensureStoredRoomSourcePending,
  readStoredRoomSourcePersistence,
  reconcileStoredRoomAlarm,
} from "./room-source-persistence";
import {
  emitRoomTelemetry,
  type AnalyticsEngineDataset,
  type RoomTelemetryContext,
} from "./telemetry";

export interface Env {
  ANIDACHI_ROOM_RECOVERY_ENABLED?: string;
  ANIDACHI_FREE20_ACCOUNTING_ENABLED?: string;
  ANIDACHI_CAMPAIGN_EMAILS_ENABLED?: string;
  ANIDACHI_MAINTENANCE_MODE?: string;
  ROOMS: DurableObjectNamespace;
  CLOUDFLARE_TURN_KEY_ID?: string;
  CLOUDFLARE_TURN_KEY_API_TOKEN?: string;
  CLOUDFLARE_TURN_TTL_SECONDS?: string;
  ANIDACHI_JWT_SECRET?: string;
  ANIDACHI_JWT_SECRET_NEXT?: string;
  ANIDACHI_JWT_ROTATION?: string;
  ANIDACHI_ENV?: string;
  ANIDACHI_INTERNAL_API_SECRET?: string;
  ANIDACHI_INTERNAL_API_SECRET_NEXT?: string;
  ANIDACHI_INTERNAL_API_ROTATION?: string;
  ANIDACHI_WEB_INTERNAL_BASE_URL?: string;
  ROOM_ANALYTICS?: AnalyticsEngineDataset;
}

export const app = new Hono<{ Bindings: Env }>();

app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Authorization", "Content-Type"],
    allowMethods: ["GET", "POST", "OPTIONS"],
  }),
);

// CORS handles harmless preflights first. Existing sockets and DO alarms are separate.
app.use("*", async (c, next) => {
  if (
    parseMaintenanceMode(c.env.ANIDACHI_MAINTENANCE_MODE) === "closed" &&
    !(c.req.method === "GET" && c.req.path === "/")
  ) {
    const { body, status, headers } = maintenanceHttpResponse();
    return c.json(body, status, headers);
  }
  await next();
});

app.get("/", (c) => {
  if (parseMaintenanceMode(c.env.ANIDACHI_MAINTENANCE_MODE) === "closed") {
    // Configured admission status is not evidence of global drain or readiness.
    return c.json(
      { ok: true, service: "anidachi-api", maintenance: "closed" },
      200,
      { "Cache-Control": "no-store" },
    );
  }
  return c.json({ ok: true, service: "anidachi-api" });
});

app.post("/internal/rooms/:roomId/free20-context", async (c) => {
  const headers = { "Cache-Control": "private, no-store" };
  const authorization = c.req.header("authorization") ?? null;
  if (!hasValidInternalAuthorization(authorization, c.env))
    return c.json({ code: "UNAUTHORIZED" }, 401, headers);
  const command = await parseFree20TransferRequest(c.req.raw);
  if (!command || command.roomId !== c.req.param("roomId"))
    return c.json({ code: "INVALID_TRANSFER_REQUEST" }, 400, headers);
  try {
    const stub = c.env.ROOMS.get(c.env.ROOMS.idFromName(command.roomId));
    return await stub.fetch(new Request("https://room.internal/internal/free20-context", {
      method: "POST", headers: { Authorization: authorization!, "Content-Type": "application/json" }, body: JSON.stringify(command),
    }));
  } catch { return c.json({ code: "ROOM_AUTHORITY_UNAVAILABLE" }, 503, headers); }
});

app.post("/internal/rooms/:roomId/free20-refresh", async (c) => {
  const headers = { "Cache-Control": "private, no-store" };
  const authorization = c.req.header("authorization") ?? null;
  if (!hasValidInternalAuthorization(authorization, c.env))
    return c.json({ code: "UNAUTHORIZED" }, 401, headers);
  if (c.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED !== "true")
    return c.json({ code: "FREE20_DISABLED" }, 404, headers);
  const command = Free20RoomRefreshRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!command.success || command.data.roomId !== c.req.param("roomId"))
    return c.json({ code: "INVALID_REFRESH_REQUEST" }, 400, headers);
  try {
    const stub = c.env.ROOMS.get(c.env.ROOMS.idFromName(command.data.roomId));
    return await stub.fetch(new Request("https://room.internal/internal/free20-refresh", {
      method: "POST", headers: { Authorization: authorization!, "Content-Type": "application/json" },
      body: JSON.stringify(command.data),
    }));
  } catch {
    return c.json({ code: "FREE20_REFRESH_UNAVAILABLE" }, 503, headers);
  }
});

app.post("/internal/rooms/:roomId/free20-status", async (c) => {
  const headers = { "Cache-Control": "private, no-store" };
  const authorization = c.req.header("authorization") ?? null;
  if (!hasValidInternalAuthorization(authorization, c.env))
    return c.json({ code: "UNAUTHORIZED" }, 401, headers);
  if (c.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED !== "true")
    return c.json({ code: "FREE20_DISABLED" }, 404, headers);
  const command = Free20LiveStatusRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!command.success || command.data.roomId !== c.req.param("roomId"))
    return c.json({ code: "INVALID_STATUS_REQUEST" }, 400, headers);
  try {
    const stub = c.env.ROOMS.get(c.env.ROOMS.idFromName(command.data.roomId));
    return await stub.fetch(new Request("https://room.internal/internal/free20-status", {
      method: "POST", headers: { Authorization: authorization!, "Content-Type": "application/json" },
      body: JSON.stringify(command.data),
    }));
  } catch {
    return c.json({ code: "HOSTING_STATUS_UNAVAILABLE" }, 503, headers);
  }
});

app.post("/internal/rooms/:roomId/end", async (c) => {
  const authorization = c.req.header("authorization") ?? null;
	if (
		!hasValidInternalAuthorization(
    authorization,
    c.env,
		)
	) {
		return c.json(
			{ error: "UNAUTHORIZED", message: "Invalid internal authorization" },
			401,
		);
  }
  const roomId = c.req.param("roomId");
  if (roomId.length === 0 || roomId.length > MAX_ROOM_ID_CHARS) {
		return c.json(
			{ error: "INVALID_ROOM_ID", message: "Invalid room id" },
			400,
		);
  }
  const body = await c.req.json().catch(() => null);
  const command = parseEndRoomCommand(body);
  if (!command) {
		return c.json(
			{ error: "INVALID_END_COMMAND", message: "Invalid room end command" },
			400,
		);
  }
  const id = c.env.ROOMS.idFromName(roomId);
  const stub = c.env.ROOMS.get(id);
	return stub.fetch(
		new Request(`https://room.internal/internal/end`, {
    method: "POST",
    headers: {
      Authorization: authorization!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
		}),
	);
});

app.post("/internal/rooms/:roomId/participants/:userId/depart", async (c) => {
  const authorization = c.req.header("authorization") ?? null;
	if (
		!hasValidInternalAuthorization(
    authorization,
    c.env,
		)
	) {
    return c.json(
      { error: "UNAUTHORIZED", message: "Invalid internal authorization" },
      401,
    );
  }
  const roomId = c.req.param("roomId");
  const userId = c.req.param("userId");
  if (roomId.length === 0 || roomId.length > MAX_ROOM_ID_CHARS) {
		return c.json(
			{ error: "INVALID_ROOM_ID", message: "Invalid room id" },
			400,
		);
  }
  const command = InternalRoomDepartureCommandSchema.safeParse(
    await c.req.json().catch(() => null),
  );
  if (
    !command.success ||
    command.data.roomId !== roomId ||
    command.data.userId !== userId
  ) {
    return c.json(
			{
				error: "INVALID_DEPARTURE_COMMAND",
				message: "Invalid departure command",
			},
      400,
    );
  }
  const id = c.env.ROOMS.idFromName(roomId);
  const stub = c.env.ROOMS.get(id);
	return stub.fetch(
		new Request("https://room.internal/internal/depart", {
    method: "POST",
    headers: {
      Authorization: authorization!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command.data),
		}),
	);
});

app.post("/internal/rooms/:roomId/participants/:userId/detach", async (c) => {
  const authorization = c.req.header("authorization") ?? null;
	if (
		!hasValidInternalAuthorization(
    authorization,
    c.env,
		)
	) {
    return c.json(
      { error: "UNAUTHORIZED", message: "Invalid internal authorization" },
      401,
    );
  }
  const roomId = c.req.param("roomId");
  const userId = c.req.param("userId");
  if (roomId.length === 0 || roomId.length > MAX_ROOM_ID_CHARS) {
		return c.json(
			{ error: "INVALID_ROOM_ID", message: "Invalid room id" },
			400,
		);
  }
  const command = InternalRoomDetachCommandSchema.safeParse(
    await c.req.json().catch(() => null),
  );
  if (
    !command.success ||
    command.data.roomId !== roomId ||
    command.data.userId !== userId
  ) {
    return c.json(
      { error: "INVALID_DETACH_COMMAND", message: "Invalid detach command" },
      400,
    );
  }
  const stub = c.env.ROOMS.get(c.env.ROOMS.idFromName(roomId));
	return stub.fetch(
		new Request("https://room.internal/internal/detach", {
    method: "POST",
    headers: {
      Authorization: authorization!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command.data),
		}),
	);
});

app.post("/rooms", (c) => {
  return c.json(
    {
      error: "AUTH_REQUIRED",
      message: "Create Anidachi rooms through the website API.",
    },
    410,
  );
});

app.get("/rooms/:roomId/ice-servers", async (c) => {
  c.header("Cache-Control", "no-store");
  const roomId = c.req.param("roomId");
  const roomToken = readBearerToken(c.req.header("authorization"));
  if (!roomToken) {
    return c.json(
      {
        error: "ROOM_TOKEN_REQUIRED",
        message: "Bearer room token is required",
      },
      401,
    );
  }

  const verified = await verifyRoomToken(roomToken, roomId, c.env);
  if (!verified) {
		return c.json(
			{ error: "INVALID_ROOM_TOKEN", message: "Invalid or expired room token" },
			401,
		);
  }

  try {
    return c.json(
      await createIceServersPayload(c.env, {
        now: Date.now(),
        roomId,
        userId: verified.sub,
      }),
    );
  } catch (error) {
    console.error("[Anidachi] ICE server generation failed", error);
    return c.json(
      {
        error: "ICE_SERVER_GENERATION_FAILED",
				message:
					error instanceof Error
						? error.message
						: "Failed to generate ICE servers",
      },
      502,
    );
  }
});

app.get("/ws/:roomId", async (c) => {
  const roomId = c.req.param("roomId");
  if (roomId.length === 0 || roomId.length > MAX_ROOM_ID_CHARS) {
		return c.json(
			{ error: "INVALID_ROOM_ID", message: "Invalid room id" },
			400,
		);
  }

  const roomToken = c.req.query("roomToken");
  if (!roomToken) {
		return c.json(
			{ error: "ROOM_TOKEN_REQUIRED", message: "Room token is required" },
			401,
		);
  }

  const verified = await verifyRoomToken(roomToken, roomId, c.env);
  if (!verified) {
		return c.json(
			{ error: "INVALID_ROOM_TOKEN", message: "Invalid or expired room token" },
			401,
		);
  }

  const id = c.env.ROOMS.idFromName(roomId);
  const stub = c.env.ROOMS.get(id);
  return stub.fetch(c.req.raw);
});

function encode(event: ServerEvent): string {
  return JSON.stringify(event);
}

const HIBERNATION_KEEPALIVE_PING = "ping";
const HIBERNATION_KEEPALIVE_PONG = "pong";

export function closeInvalidRoomFrame(
	socket: WebSocket,
	raw: string | ArrayBuffer,
): boolean {
	const frameBytes =
		typeof raw === "string"
			? new TextEncoder().encode(raw).byteLength
			: raw.byteLength;
  if (typeof raw === "string" && frameBytes <= MAX_ROOM_FRAME_BYTES) {
    return false;
  }

  socket.close(1009, "Room frame exceeds supported size");
  return true;
}

export function isRoomEventInScope(
	event: ClientEvent,
	roomId: string,
): boolean {
	return (
		event.roomId === roomId &&
		(event.type !== "REACTION" || event.reaction.roomId === roomId)
	);
}

export function consumeRoomFrameBoundary(
  socket: WebSocket,
  limiter: RoomRateLimiter,
  raw: string | ArrayBuffer,
  now = Date.now(),
): RoomRateLimitDecision | null {
  return closeInvalidRoomFrame(socket, raw) ? null : limiter.consumeTotal(now);
}

function getRoomEventClass(event: ClientEvent): RoomEventClass {
  if (event.type === "REACTION") return "reaction";
  if (event.type !== "P2P_SIGNAL") return "control";
  if (event.signal.kind === "ice") return "ice";
	if (event.signal.kind === "offer" || event.signal.kind === "answer")
		return "sdp";
  return "control";
}

export function consumeParsedRoomEventBoundary(
  limiter: RoomRateLimiter,
  event: ClientEvent,
  roomId: string,
  now = Date.now(),
): { rateLimit: RoomRateLimitDecision; inScope: boolean } {
  const rateLimit = limiter.consumeClass(getRoomEventClass(event), now);
  return {
    rateLimit,
    inScope: rateLimit.allowed && isRoomEventInScope(event, roomId),
  };
}

export function closeRoomRateLimitedSocket(
  socket: WebSocket,
  decision: RoomRateLimitDecision,
): void {
  if (decision.close) {
    socket.close(1008, "Room event rate exceeded");
  }
}

export function addP2PSignalForDispatch(
  buffer: RecentP2PSignalBuffer,
  event: BufferedP2PSignalEvent,
  now = Date.now(),
): BufferedP2PSignalEvent | null {
  const result = buffer.add(event, now);
  return result.duplicate ? null : result.event;
}

export function sendAndCloseEndedRoomSockets(
  sockets: Iterable<WebSocket>,
  event: Extract<ServerEvent, { type: "ROOM_ENDED" }>,
): void {
  const encoded = encode(event);
  for (const socket of sockets) {
    try {
      socket.send(encoded);
    } catch {
      /* stale socket */
    }
  }
  for (const socket of sockets) {
    try {
      socket.close(4004, "Room ended");
    } catch {
      /* stale socket */
    }
  }
}

function roomEndedEvent(
  roomId: string,
  tombstone: EndedRoomTombstone,
): Extract<ServerEvent, { type: "ROOM_ENDED" }> {
  return {
    type: "ROOM_ENDED",
    roomId,
    endedAt: tombstone.endedAt,
    reason: tombstone.reason,
    ...(tombstone.reason === "capability_expired" && tombstone.cutover && tombstone.endedAt >= tombstone.cutover.closingAt
      ? { hostingCutover: true as const } : {}),
  };
}

export function handleRoomWebSocketMessageBoundary(
  socket: WebSocket,
  roomId: string,
  tombstone: EndedRoomTombstone | null,
  dispatch: () => void,
): boolean {
  if (tombstone) {
    sendAndCloseEndedRoomSockets([socket], roomEndedEvent(roomId, tombstone));
    return false;
  }
  dispatch();
  return true;
}

export function persistRoomEndAfterDisablingAutoResponse(
  state: Pick<DurableObjectState, "setWebSocketAutoResponse">,
  persist: () => void,
): void {
  state.setWebSocketAutoResponse();
  persist();
}

class Free20QuotaExhausted extends Error {
  constructor(readonly endedAt: number) { super("Free20 allowance exhausted"); }
}

export class RoomDurableObject {
  private room: RoomState;
  private readonly participantsBySocket = new Map<WebSocket, string>();
  private readonly p2pSignalBuffer = new RecentP2PSignalBuffer();
	private readonly p2pSignalOperationsBySocket = new Map<
		WebSocket,
		Promise<void>
	>();
  private readonly persistedP2PDedupeHashes = new Set<string>();
  private readonly socketsByParticipant = new Map<string, WebSocket>();
  private readonly verifiedBySocket = new Map<WebSocket, VerifiedRoomToken>();
  private readonly sessionIdBySocket = new Map<WebSocket, string | undefined>();
  private readonly admissionIdBySocket = new Map<WebSocket, string>();
	private readonly admissionTimeoutBySocket = new Map<
		WebSocket,
		ReturnType<typeof setTimeout>
	>();
  private admission: RoomAdmission;
  private readonly rateLimitersBySubject = new RoomSubjectRateLimiters();
  private nextP2PServerSeq = 1;
  private endedTombstone: ReturnType<typeof endedRoomTombstone> | null;
  private roomMeter: RoomMeterState;
  private free20Accounting: Free20AccountingState | null;
  private hostingTimeKey: string | null = null;
  private hostingDisplayRight: HostingDisplayContext['displayTime'] = null;
  private readonly hostingTimeRequestAt = new WeakMap<WebSocket,number>();
	private roomPolicy: RoomPolicyState | null = null;
  private scopeTransfer: Free20ScopeTransfer | null = null;
  private scopeTransferEpoch = 0;
  private roomEndQueue: Promise<void> = Promise.resolve();
  private roomEndInProgress = false;
  private terminalIntent: RoomTerminalIntent | null = null;
  private terminalIntentDurable = false;
  private roomSourceDeliveryQueue: Promise<void> = Promise.resolve();
  private roomSourceRepairNeeded = false;
  private presenceDelivery: Promise<void> | null = null;

  constructor(
    private readonly state: DurableObjectState,
    private readonly env: Env,
  ) {
    initializeRoomStorage(state.storage);

    const roomId = state.id.name ?? "room";
    this.endedTombstone = readEndedRoomTombstone(state.storage);
		this.roomMeter =
			readStoredRoomMeter(state.storage) ?? createRoomMeterState();
		this.free20Accounting = readStoredFree20Accounting(state.storage, this.roomMeter);
    this.hostingDisplayRight = readHostingTimeRight(state.storage);
    this.scopeTransfer = parseFree20ScopeTransfer(state.storage.kv.get(FREE20_TRANSFER_KEY));
    this.scopeTransferEpoch = state.storage.kv.get<number>(FREE20_TRANSFER_EPOCH_KEY) ?? 0;
		this.room = new RoomState(
			roomId,
			undefined,
			readStoredRoomState(state.storage) ?? undefined,
		);
    this.admission = new RoomAdmission({
      maxParticipants: this.room.roomCapabilities.maxParticipants,
    });
    // Frozen persisted capabilities must initialize budgets before any restored
    // socket sends an application frame (without a new upgrade request).
    this.rateLimitersBySubject.setMaxParticipants(
      this.room.roomCapabilities.maxParticipants,
    );
		const replayMetadata = this.endedTombstone
			? []
			: readStoredP2PReplayMetadata(state.storage);
    const latestStoredSeq = replayMetadata.at(-1)?.serverSeq ?? 0;
    for (const item of replayMetadata) {
      this.persistedP2PDedupeHashes.add(item.dedupeHash);
    }
    this.nextP2PServerSeq = Math.max(
      readNextP2PServerSeq(state.storage) ?? 1,
      latestStoredSeq + 1,
    );
    // A newly constructed object has no raw SDP/ICE replay in memory. The
    // durable sequence high-water mark survives longer than metadata TTL, so
    // any client behind it must renegotiate instead of waiting for media
    // signals that cannot be replayed.
    this.p2pSignalBuffer.markReplayGapThrough(this.nextP2PServerSeq - 1);
    state.setWebSocketAutoResponse();
    state.blockConcurrencyWhile(async () => {
      this.terminalIntent = parseRoomTerminalIntent(await state.storage.get(ROOM_TERMINAL_STORAGE_KEY));
      this.terminalIntentDurable = this.terminalIntent !== null;
      if (!this.endedTombstone) {
				this.roomPolicy =
					(await state.storage.get<RoomPolicyState>(ROOM_POLICY_STORAGE_KEY)) ??
					null;
				if (!!this.room.mediaSnapshot !== !!this.roomPolicy)
					throw new Error("Missing durable room policy or media state");
				if (this.free20Accounting) {
					if (!this.roomPolicy || !this.isFreeRoom()) throw new Error("Missing Free20 room authority");
					const budget = this.free20Accounting.budget;
					const checkpoint = this.free20Accounting.unlimited ?? budget?.checkpoint;
					if (checkpoint && (checkpoint.roomId !== this.room.roomId ||
						checkpoint.roomGeneration !== this.room.roomGeneration ||
						checkpoint.ownerUserId !== this.roomPolicy.hostId)) throw new Error("Free20 restore binding mismatch");
					// SQL accounting is authoritative even if the later policy KV write was interrupted.
					this.roomPolicy.budget = budget ? { day: budget.checkpoint.utcDay, allowedSeconds: budget.allowedSeconds } : null;
					if (checkpoint) this.roomPolicy.refreshAt = Math.min(this.roomPolicy.refreshAt, checkpoint.refreshBy);
				}
        if (this.terminalIntent?.finalizedAt !== null && this.terminalIntent) {
          // Recovery after Web ACK/intent commit but before the SQL tombstone.
          await this.applyTerminalRoomState(endedRoomTombstone(this.terminalIntent, {
            ...(this.terminalIntent.usage ? { usage: this.terminalIntent.usage } : {}), usageFinalized: true,
          }));
        }
      }
      if (this.endedTombstone) {
        await this.applyTerminalRoomState(this.endedTombstone);
      } else if (this.terminalIntent) {
        await state.storage.transaction(t => reconcileStoredRoomAlarm(t));
        this.closeTerminalSockets();
      } else {
        if (await this.ensureCurrentRoomSourcePending()) {
          state.waitUntil(this.runRoomSourceDeliveryExclusively(false));
        }
        state.setWebSocketAutoResponse(
				new WebSocketRequestResponsePair(
					HIBERNATION_KEEPALIVE_PING,
					HIBERNATION_KEEPALIVE_PONG,
				),
      );
        this.restoreWebSocketsFromAttachments();
        // An evicted actor may wake without a socket or its close event. Do
        // this before an alarm or guest frame can charge the missing interval.
        if (this.roomPolicy && !this.scopeTransfer && !this.terminalIntent &&
            this.roomMeter.activeSince !== null && !this.shouldMeterRoom()) {
          this.updateRoomMeter({ ...this.roomMeter, activeSince: null }, Date.now());
        }
        if (this.scopeTransfer) {
          if (this.scopeTransfer.request.roomId !== this.room.roomId || this.scopeTransfer.request.ownerUserId !== this.roomPolicy?.hostId || this.roomMeter.activeSince !== null)
            throw new Error("Invalid restored transfer fence");
          this.room.disconnect(this.scopeTransfer.request.ownerUserId);
          this.persistRoomState();
        }
        if (this.roomPolicy) {
          // Preserve the durable interval and its original deadline until policy
          // servicing checks overdue exhaustion before UTC rollover. Recovery
          // also re-arms a missing alarm from the existing durable obligations.
          await state.storage.transaction(t => reconcileStoredRoomAlarm(t));
        } else {
          this.reconcileRoomUsage(Date.now());
        }
      }
    });
  }

  private get telemetryContext(): RoomTelemetryContext {
    return { env: this.env.ANIDACHI_ENV ?? "local", roomId: this.room.roomId };
  }

	private track(
		name: Parameters<typeof emitRoomTelemetry>[2]["name"],
		extra?: { role?: string; value?: number },
	): void {
		emitRoomTelemetry(this.env.ROOM_ANALYTICS, this.telemetryContext, {
			name,
			...extra,
		});
  }

  private restoreWebSocketsFromAttachments(): void {
    const now = Date.now();
    for (const socket of this.state.getWebSockets()) {
      const attachment = parseRoomSocketAttachment(
        socket.deserializeAttachment(),
        this.room.roomId,
      );
      if (!attachment) {
        socket.close(4000, "Invalid Anidachi socket state");
        continue;
      }

			if (this.scopeTransfer && attachment.verified.role === "host") {
        socket.close(4002, "Session taken over");
        continue;
      }
      this.verifiedBySocket.set(
				socket,
				attachmentToVerifiedRoomToken(attachment),
			);
			if (attachment.verified.capabilities && !this.room.mediaSnapshot) {
        this.room.setCapabilities(attachment.verified.capabilities);
				this.admission.setMaxParticipants(
					attachment.verified.capabilities.maxParticipants,
				);
        this.rateLimitersBySubject.setMaxParticipants(
          attachment.verified.capabilities.maxParticipants,
        );
      }
      const admissionId = crypto.randomUUID();
      this.admissionIdBySocket.set(socket, admissionId);
      if (!attachment.admission.joined) {
				if (
					now >= attachment.admission.deadlineAt ||
					!this.admission.restore({
          deadlineAt: attachment.admission.deadlineAt,
          joined: false,
          socketId: admissionId,
          subject: attachment.verified.sub,
					})
				) {
          this.admissionIdBySocket.delete(socket);
          this.verifiedBySocket.delete(socket);
          socket.close(4001, "Room JOIN admission expired");
          continue;
        }
        this.scheduleAdmissionTimeout(socket, attachment.admission.deadlineAt);
      } else {
        this.admission.restore({
          deadlineAt: attachment.admission.deadlineAt,
          joined: true,
          socketId: admissionId,
          subject: attachment.verified.sub,
        });
      }
      if (!attachment.participant) {
        continue;
      }

			const existingSocket = this.socketsByParticipant.get(
				attachment.participant.id,
			);
      if (existingSocket && existingSocket !== socket) {
        const existingAttachment = this.getSocketAttachment(existingSocket);
        const keepExisting =
          (existingAttachment?.lastSeenAt ?? 0) >= attachment.lastSeenAt ||
          (existingAttachment?.connectedAt ?? 0) >= attachment.connectedAt;
        if (keepExisting) {
          socket.close(4000, "Duplicate stale Anidachi session");
          continue;
        }

        this.participantsBySocket.delete(existingSocket);
        this.verifiedBySocket.delete(existingSocket);
        this.sessionIdBySocket.delete(existingSocket);
        existingSocket.close(4000, "Duplicate stale Anidachi session");
      }

      if (!this.room.hasParticipant(attachment.participant.id)) {
				this.room.join({
					...attachment.participant,
					participantSessionId: attachment.participantSessionId,
				});
      }
      this.participantsBySocket.set(socket, attachment.participant.id);
      this.socketsByParticipant.set(attachment.participant.id, socket);
      this.sessionIdBySocket.set(socket, attachment.participantSessionId);
    }
  }

  private getSocketAttachment(socket: WebSocket): RoomSocketAttachment | null {
		return parseRoomSocketAttachment(
			socket.deserializeAttachment(),
			this.room.roomId,
		);
  }

	private writeSocketAttachment(
		socket: WebSocket,
		attachment: RoomSocketAttachment,
	): void {
    socket.serializeAttachment(attachment);
  }

  private touchSocketAttachment(socket: WebSocket): void {
    const attachment = this.getSocketAttachment(socket);
    if (!attachment) {
      return;
    }
		this.writeSocketAttachment(
			socket,
			updateRoomSocketAttachment(attachment, { lastSeenAt: Date.now() }),
		);
  }

	private scheduleAdmissionTimeout(
		socket: WebSocket,
		deadlineAt: number,
	): void {
		const timeout = setTimeout(
			() => {
      this.expirePendingAdmission(socket, deadlineAt);
			},
			Math.max(0, deadlineAt - Date.now()),
		);
    this.admissionTimeoutBySocket.set(socket, timeout);
  }

  private clearAdmissionTimeout(socket: WebSocket): void {
    const timeout = this.admissionTimeoutBySocket.get(socket);
    if (timeout !== undefined) clearTimeout(timeout);
    this.admissionTimeoutBySocket.delete(socket);
  }

  private releaseAdmission(socket: WebSocket): boolean {
    this.clearAdmissionTimeout(socket);
    const admissionId = this.admissionIdBySocket.get(socket);
    this.admissionIdBySocket.delete(socket);
    return admissionId ? this.admission.release(admissionId) : false;
  }

  private expirePendingAdmission(socket: WebSocket, deadlineAt: number): void {
    const attachment = this.getSocketAttachment(socket);
		if (
			!attachment ||
			attachment.admission.joined ||
			attachment.admission.deadlineAt !== deadlineAt
		) {
      return;
    }
    this.send(socket, {
      type: "ERROR",
      code: "JOIN_DEADLINE_EXCEEDED",
      message: "Join the room within 10 seconds of connecting.",
    });
    this.releaseAdmission(socket);
    try {
      socket.close(4001, "Room JOIN admission expired");
    } catch {
      /* stale socket */
    }
  }

  private hasJoinDeadlineElapsed(socket: WebSocket, now = Date.now()): boolean {
    const attachment = this.getSocketAttachment(socket);
    if (!attachment || attachment.admission.joined) return false;
    if (now < attachment.admission.deadlineAt) return false;
    this.expirePendingAdmission(socket, attachment.admission.deadlineAt);
    return true;
  }

  private hasSocketForSubject(subject: string): boolean {
    for (const verified of this.verifiedBySocket.values()) {
      if (verified.sub === subject) return true;
    }
    return false;
  }

  private persistRoomState(): void {
    writeStoredRoomState(this.state.storage, this.room.toSnapshot());
  }

  private async restoreMediaPreimage(
    socket: WebSocket,
    before: RoomStateSnapshot,
  ): Promise<boolean> {
    this.room = new RoomState(this.room.roomId, undefined, before);
    // A failed write/sync must not resurrect a rejected mutation on wake.
    try {
      this.persistRoomState();
      await this.state.storage.sync();
      return true;
    } catch {
      socket.close(1011, "Media persistence unavailable");
      return false;
    }
  }

  private persistP2PState(): void {
    writeNextP2PServerSeq(this.state.storage, this.nextP2PServerSeq);
  }

  private isFreeRoom(): boolean {
    return this.room.roomCapabilities.hostPlanCode === "free";
  }

  private async publishHostingTime(force = false, recovery?: {socket:WebSocket;requestId:string}): Promise<void> {
    const policy = this.roomPolicy;
    if (this.endedTombstone || this.terminalIntent || policy?.endingReason) return;
    const recipients = [...this.participantsBySocket.keys()].filter(socket =>
      (!recovery || recovery.socket === socket) && socket.readyState === WebSocket.OPEN && this.getSocketAttachment(socket)?.hostingTimeVersion === 1);
    if (recipients.length === 0) return;
    if (!this.free20Accounting) {
      const key = `legacy:${this.room.roomId}:${this.room.roomGeneration}`;
      if (!force && key === this.hostingTimeKey) return;
      for (const socket of recipients) this.send(socket, {
        type: "HOSTING_TIME_LEGACY", roomId: this.room.roomId, roomGeneration: this.room.roomGeneration,
      });
      this.hostingTimeKey = key;
      return;
    }
    if (!policy) return;
    const now = Date.now();
    const context: HostingDisplayContext = {
      binding:{ownerUserId:policy.hostId,roomId:this.room.roomId,roomGeneration:this.room.roomGeneration,
        utcDay:new Date(now).toISOString().slice(0,10)},
      accounting:this.free20Accounting,meter:this.roomMeter,
      validUntil:Math.min(policy.refreshAt,Date.parse(policy.lease.capabilities.capabilitiesValidUntil)),
      terminal:false,displayTime:this.hostingDisplayRight ?? null,
    };
    const key = hostingTimeChangeKey(context);
    if (!force && key === this.hostingTimeKey) return;
    try {
      const event = projectHostingTime(context,0,now);
      if (!event) return;
      event.snapshot.snapshotSequence = nextHostingTimeSequence(this.state.storage,now);
      if (recovery) event.requestId = recovery.requestId;
      await this.state.storage.sync();
      this.hostingTimeKey=key;
      for (const socket of recipients) this.send(socket,event);
    } catch {
      // Display failure cannot change accounting or grant time. The last
      // observation expires locally; a subsequent lifecycle/recovery can retry.
    }
  }

  private shouldMeterRoom(): boolean {
		if (this.scopeTransfer || !this.isFreeRoom() || this.roomPolicy?.endingReason || this.free20Accounting?.unlimited) return false;
    let hostJoined = false;
    let guestJoined = false;
    for (const socket of this.participantsBySocket.keys()) {
			if (socket.readyState !== WebSocket.OPEN) continue;
      const verified = this.verifiedBySocket.get(socket);
      if (verified?.role === "host") hostJoined = true;
      if (verified?.role === "member") guestJoined = true;
      if (hostJoined && guestJoined) return true;
    }
    return false;
  }

  private updateRoomMeter(next: RoomMeterState, now: number): void {
    if (next === this.roomMeter) return;
    writeStoredRoomMeter(this.state.storage, next, now);
    this.roomMeter = next;
  }

  private persistFree20Accounting(meter: RoomMeterState, accounting: Free20AccountingState, now: number): void {
    writeStoredFree20Accounting(this.state.storage, meter, accounting, now);
    this.roomMeter = meter;
    this.free20Accounting = accounting;
  }

  private free20ExhaustedAt(policy: RoomPolicyState, now: number): number | null {
    if (this.free20Accounting?.unlimited) return null;
    const meter = this.roomMeter;
    if (!policy.budget || policy.budget.day !== meter.day) return null;
    // A departure can materialize the last second before the alarm runs.
    // Stopping the interval must not make an already spent budget renewable.
    if (meter.activeSince === null)
      return meter.accumulatedMs >= policy.budget.allowedSeconds * 1000 ? now : null;
    const at = meter.activeSince + Math.max(0, policy.budget.allowedSeconds * 1000 - meter.accumulatedMs);
    const midnight = Date.parse(`${policy.budget.day}T00:00:00Z`) + 86400000;
    return now >= at && at < midnight ? at : null;
  }

  private canRefreshPreviousDailyLimit(policy: RoomPolicyState, now: number): boolean {
    return this.free20Accounting?.budget?.checkpoint.budgetSeconds === 1200 &&
      policy.budget?.day === new Date(now).toISOString().slice(0, 10);
  }

  // An open room may reach its cached 20-minute deadline just as the server
  // activates 30. Only an authenticated same-day increase can supersede it.
  private async recheckPreviousDailyDeadline(policy: RoomPolicyState, now: number): Promise<RoomPolicyState> {
    const deadline = this.free20ExhaustedAt(policy, now);
    if (deadline === null || !this.canRefreshPreviousDailyLimit(policy, now)) return policy;
    try {
      return await this.refreshFree20RoomPolicy(policy);
    } catch {
      return policy; // The original terminal time still governs settlement.
    }
  }

  private async refreshFree20RoomPolicy(policy: RoomPolicyState): Promise<RoomPolicyState> {
    // One extra attempt is allowed only when bounded I/O straddles UTC midnight.
    // This is an event-driven reconciliation, never a quota polling loop.
    for (let attempt = 0; attempt < 2; attempt++) {
      const now = Date.now();
      const expired = this.free20ExhaustedAt(policy, now);
      if (expired !== null && !this.canRefreshPreviousDailyLimit(policy, now)) throw new Free20QuotaExhausted(expired);
      const materializeAt = expired ?? now;
      const meter = reconcileRoomMeter(reconcileRoomMeter(this.roomMeter, false, materializeAt), this.shouldMeterRoom(), materializeAt);
      if (!this.free20Accounting) throw new Error("Free20 accounting not selected");
      const pending = prepareFree20Accounting(this.free20Accounting, meter, this.room);
      if (!pending.pending || !meter.day) throw new Error("Missing Free20 request");
      this.persistFree20Accounting(meter, pending, now);
      await this.state.storage.sync();
      const response = await notifyWebFree20Budget(this.env, pending.pending);
      const receivedAt = Date.now();
      const expiredDuringRequest = this.free20ExhaustedAt(policy, receivedAt);
      const increased = this.canRefreshPreviousDailyLimit(policy, receivedAt) &&
        "budgetSeconds" in response.checkpoint && response.checkpoint.budgetSeconds === 1800 &&
        response.checkpoint.utcDay === meter.day && !response.policy.denied;
      if (expiredDuringRequest !== null && !increased) throw new Free20QuotaExhausted(expiredDuringRequest);
      if (new Date(receivedAt).toISOString().slice(0, 10) !== meter.day) continue;
      if (response.policy.denied) throw new Error("Free20 media authority denied");
      const token = await verifyRoomToken(response.policy.roomToken, this.room.roomId, this.env);
      if (!token?.mediaLease || token.hostUserId !== policy.hostId || token.role !== "host" ||
          token.mediaLease.roomGeneration !== this.room.roomGeneration) throw new Error("Invalid Free20 renewal authority");
      const updated = renewRoomPolicy(policy, token.mediaLease);
      if (updated === policy) throw new Error("Stale Free20 renewal");
      const acceptedAt = Date.now();
      const expiredDuringVerification = this.free20ExhaustedAt(policy, acceptedAt);
      if (expiredDuringVerification !== null && (!increased || !this.canRefreshPreviousDailyLimit(policy, acceptedAt))) throw new Free20QuotaExhausted(expiredDuringVerification);
      if (new Date(acceptedAt).toISOString().slice(0, 10) !== meter.day) continue;
      const result = acknowledgeFree20Accounting(pending, meter, response.checkpoint, {
        ownerUserId: policy.hostId, roomId: this.room.roomId, roomGeneration: this.room.roomGeneration,
        utcDay: meter.day,
      }, acceptedAt);
      const budget = result.state.budget;
      const checkpoint = result.state.unlimited ?? budget?.checkpoint;
      if (!checkpoint) throw new Error("Missing reconciled Free20 time authority");
      this.persistFree20Accounting(result.meter, result.state, acceptedAt);
      this.hostingDisplayRight = response.displayTime && result.state.unlimited ? {
        ...response.displayTime,ownerUserId:policy.hostId,roomId:this.room.roomId,
        roomGeneration:this.room.roomGeneration,checkpointSequence:result.state.unlimited.checkpointSequence,
      } : null;
      try { writeHostingTimeRight(this.state.storage,this.hostingDisplayRight,acceptedAt); }
      catch { this.hostingDisplayRight=null; }
      this.room.setMediaCapabilities(token.mediaLease.capabilities);
      return { ...updated, budget: budget ? { day: budget.checkpoint.utcDay, allowedSeconds: budget.allowedSeconds } : null,
        refreshAt: Math.min(updated.refreshAt, checkpoint.refreshBy) };
    }
    throw new Error("Free20 UTC period changed during reconciliation");
  }

  private reconcileRoomUsage(now: number): void {
    this.updateRoomMeter(
			(this.room.mediaSnapshot ? reconcileRoomMeter : reconcileLegacyRoomMeter)(
				this.roomMeter,
				this.shouldMeterRoom(),
				now,
			),
			now,
		);
		if (this.roomPolicy && !this.endedTombstone)
			this.state.waitUntil(this.persistRoomPolicyDeadline(now));
	}

	private async persistRoomPolicyDeadline(now: number): Promise<void> {
		if (!this.roomPolicy || this.endedTombstone || this.terminalIntent || this.roomPolicy.endingReason) return;
		this.roomPolicy.alarmAt = nextRoomPolicyAlarm(
			this.roomPolicy,
			now,
			this.roomMeter,
			this.shouldMeterRoom(),
			this.free20Accounting === null,
			!this.free20Accounting?.unlimited,
		);
		if (this.free20Accounting && this.free20ExhaustedAt(this.roomPolicy, now) !== null)
			this.roomPolicy.alarmAt = now;
		await this.state.storage.transaction(async (transaction) => {
			const stored = await transaction.get<RoomPolicyState>(ROOM_POLICY_STORAGE_KEY);
			// Policy may change in place while awaiting storage. Never use an
			// object-identity cache, or let background reconciliation revive terminal work.
			if (!this.roomPolicy || this.endedTombstone || this.terminalIntent || this.roomPolicy.endingReason) return;
			if (JSON.stringify(stored) !== JSON.stringify(this.roomPolicy))
				await transaction.put(ROOM_POLICY_STORAGE_KEY, this.roomPolicy);
			await reconcileStoredRoomAlarm(transaction);
		});
	}
	private async settleRoomUsage(): Promise<boolean> {
		if (!this.roomPolicy || !this.isFreeRoom()) return true;
		try {
      if ((this.terminalIntent?.attempts ?? 0) > 1 && roomUsageBuckets(this.roomMeter).length === 0) {
        // Confirm the local ACK writes before skipping an empty settlement call.
        await this.state.storage.sync();
        return !this.roomMeter.accountingBlocked;
      }
			if (this.free20Accounting) {
				const pending = prepareFree20Accounting(this.free20Accounting, this.roomMeter, this.room);
				if (!pending.pending) throw new Error("Missing Free20 settlement request");
				this.persistFree20Accounting(this.roomMeter, pending, Date.now());
				await this.state.storage.sync();
				const result = await notifyWebRoomPolicy(this.env, this.room.roomId, this.room.roomGeneration, pending.pending.usage, true);
				const settled = settleFree20Accounting(pending, this.roomMeter, result.acknowledged);
				this.persistFree20Accounting(settled.meter, settled.state, Date.now());
				await this.state.storage.sync();
				return true;
			}
			const result = await notifyWebRoomPolicy(
				this.env,
				this.room.roomId,
				this.room.roomGeneration,
				roomUsageBuckets(this.roomMeter),
				true,
			);
			for (const ack of result.acknowledged)
				this.updateRoomMeter(
					acknowledgeRoomUsageDay(this.roomMeter, ack.day, ack.seconds),
					Date.now(),
				);
			await this.state.storage.sync();
			return true;
		} catch (error) {
      if (this.terminalIntent) throw error;
			if (this.roomPolicy) {
				this.roomPolicy.alarmAt = Date.now() + 10_000;
				await this.state.storage.put(ROOM_POLICY_STORAGE_KEY, this.roomPolicy);
				await this.state.storage.transaction((t) =>
					reconcileStoredRoomAlarm(t),
				);
			}
			return false;
		}
	}
	private async serviceRoomPolicy(now: number, forceFree20Refresh = false): Promise<void> {
		let policy = this.roomPolicy;
		if (!policy || this.endedTombstone || this.terminalIntent || this.scopeTransfer) return;
    if (policy.endingReason && policy.closingAt !== null) {
      if (now >= policy.alarmAt) await this.endRoomExclusive({ reason: policy.endingReason, endedAt: policy.closingAt });
      return;
    }
		if (this.canRefreshPreviousDailyLimit(policy, now) && this.free20ExhaustedAt(policy, now) !== null) {
			policy = this.roomPolicy = await this.recheckPreviousDailyDeadline(policy, now);
			now = Date.now();
		}
		if (this.free20Accounting && this.roomMeter.activeSince === null && this.free20ExhaustedAt(policy, now) !== null) {
			await this.endRoomExclusive({ reason: "quota_exhausted", endedAt: now });
			return;
		}
		if (
			this.isFreeRoom() &&
			policy.budget?.day === this.roomMeter.day &&
			this.roomMeter.activeSince !== null
		) {
			const exhaustedAt =
				this.roomMeter.activeSince +
				Math.max(
					0,
					policy.budget.allowedSeconds * 1000 - this.roomMeter.accumulatedMs,
				);
			// A day's allowance governs only its half-open UTC interval. A delayed
			// alarm must settle midnight before evaluating the following day's budget.
			const budgetEndsAt =
				Date.parse(`${policy.budget.day}T00:00:00.000Z`) + 86_400_000;
			if (now >= exhaustedAt && exhaustedAt < budgetEndsAt) {
				this.updateRoomMeter(
					reconcileRoomMeter(this.roomMeter, false, exhaustedAt),
					exhaustedAt,
				);
				await this.endRoomExclusive({
					reason: "quota_exhausted",
					endedAt: exhaustedAt,
				});
				return;
			}
		}
		this.updateRoomMeter(
      reconcileRoomMeter(this.roomMeter, this.shouldMeterRoom(), now),
      now,
    );
		let usage = roomUsageSummary(this.roomMeter, now);
		const leaseExpiry = Date.parse(
			policy.lease.capabilities.capabilitiesValidUntil,
		);
		if (now >= leaseExpiry) policy = failRoomPolicy(policy, leaseExpiry);
		const needsBudget =
			this.isFreeRoom() && !this.free20Accounting?.unlimited &&
			(!policy.budget ||
				policy.budget.day !== usage.day ||
				this.roomMeter.pending.length > 0);
		if (this.roomMeter.accountingBlocked) {
			await this.endRoomExclusive({
				reason: "accounting_unavailable",
				endedAt: now,
			});
			return;
		}
		if (this.free20Accounting && (forceFree20Refresh || now >= policy.refreshAt || needsBudget || this.free20Accounting.pending)) {
			try {
				policy = await this.refreshFree20RoomPolicy(policy);
				now = Date.now();
				usage = roomUsageSummary(this.roomMeter, now);
			} catch (error) {
				const exhaustedAt = error instanceof Free20QuotaExhausted ? error.endedAt : null;
				const endedAt = exhaustedAt ?? Date.now();
				this.updateRoomMeter(reconcileRoomMeter(this.roomMeter, false, endedAt), endedAt);
				await this.endRoomExclusive({ reason: exhaustedAt === null ? "accounting_unavailable" : "quota_exhausted", endedAt });
				return;
			}
		} else if (policy.closingAt === null && (now >= policy.refreshAt || needsBudget)) {
			try {
				// Cumulative usage is persisted locally before the bounded external call.
				// Ordinary frames retain their durable activeSince anchor; only this
				// delivery checkpoint materializes elapsed time into the usage buckets.
				this.updateRoomMeter(reconcileRoomMeter(this.roomMeter, false, now), now);
				this.updateRoomMeter(reconcileRoomMeter(this.roomMeter, this.shouldMeterRoom(), now), now);
				await this.state.storage.sync();
				const result = await notifyWebRoomPolicy(
					this.env,
					this.room.roomId,
					this.room.roomGeneration,
					roomUsageBuckets(this.roomMeter),
				);
				for (const ack of result.acknowledged)
					this.updateRoomMeter(
						acknowledgeRoomUsageDay(this.roomMeter, ack.day, ack.seconds),
						now,
					);
				const renewal = result.policy as {
					denied?: boolean;
					closingAt?: string;
					roomToken?: string;
					quota?: { day: string; remainingSeconds: number; resetAt: string };
				} | null;
				if (renewal?.denied === true) {
					const end = Date.parse(renewal.closingAt ?? "");
					if (!Number.isFinite(end)) throw new Error("Invalid denial");
					policy = { ...policy, closingAt: Math.min(now + 300_000, end) };
				} else {
					const token =
						typeof renewal?.roomToken === "string"
							? await verifyRoomToken(
									renewal.roomToken,
									this.room.roomId,
									this.env,
								)
							: null;
					if (
						!token?.mediaLease ||
						token.hostUserId !== policy.hostId ||
						token.role !== "host" ||
						token.mediaLease.roomGeneration !== this.room.roomGeneration
					)
						throw new Error("Invalid renewal authority");
					const updated = renewRoomPolicy(policy, token.mediaLease);
					if (updated === policy) throw new Error("Stale renewal");
					policy = updated;
					this.room.setMediaCapabilities(token.mediaLease.capabilities);
					if (this.isFreeRoom()) {
						const quota = renewal?.quota;
						if (
							!quota ||
							quota.day !== usage.day ||
							!Number.isSafeInteger(quota.remainingSeconds) ||
							quota.remainingSeconds < 0 ||
							quota.remainingSeconds > 1800
						)
							throw new Error("Invalid quota");
						const allowed =
							quota.remainingSeconds + this.roomMeter.acknowledgedSeconds;
						policy.budget = {
							day: usage.day,
							allowedSeconds:
								policy.budget?.day === usage.day
									? Math.min(policy.budget.allowedSeconds, allowed)
									: allowed,
						};
					}
				}
			} catch {
				policy = failRoomPolicy(policy, now);
				this.broadcast({
					type: "ERROR",
					code: needsBudget
						? "ROOM_ACCOUNTING_UNAVAILABLE"
						: "ROOM_AUTHORITY_UNAVAILABLE",
					message: needsBudget
						? "Room accounting could not be verified"
						: "Room authority could not be renewed; room closes in five minutes",
				});
				if (needsBudget) {
					policy.closingAt = now;
					this.roomPolicy = policy;
					await this.endRoomExclusive({
						reason: "accounting_unavailable",
						endedAt: now,
					});
					return;
				}
			}
		}
		if (now >= Date.parse(policy.lease.capabilities.capabilitiesValidUntil))
			policy = failRoomPolicy(
				policy,
				Date.parse(policy.lease.capabilities.capabilitiesValidUntil),
			);
		this.roomPolicy = policy;
		if (policy.closingAt) {
			if (!this.room.mediaSnapshot?.closingAt)
				this.broadcast({
					type: "ERROR",
					code: "ROOM_CAPABILITY_WARNING",
					message:
						"Room capabilities could not be retained; this room is closing in five minutes",
				});
			this.room.closeMediaAt(policy.closingAt);
			if (now >= policy.closingAt) {
				await this.endRoomExclusive({
					reason: policy.endingReason ?? "capability_expired",
					endedAt: policy.closingAt,
				});
				return;
			}
		}
		if (this.isFreeRoom() && policy.budget?.day === usage.day) {
			const remaining = policy.budget.allowedSeconds - usage.seconds;
			if (remaining <= 0) {
				await this.endRoomExclusive({
					reason: "quota_exhausted",
					endedAt: now,
				});
				return;
			}
			if (!this.free20Accounting && remaining <= 300 && policy.quotaWarnedDay !== usage.day) {
				policy.quotaWarnedDay = usage.day;
				this.broadcast({
					type: "ERROR",
					code: "ROOM_QUOTA_WARNING",
					message: "Five minutes or less of Free room time remain",
				});
			}
		}
		this.persistRoomState();
		this.updateRoomMeter(
			reconcileRoomMeter(this.roomMeter, this.shouldMeterRoom(), Date.now()),
			Date.now(),
		);
		await this.persistRoomPolicyDeadline(Date.now());
    // Existing policy alarms also publish day/budget renewal to connected clients.
    this.broadcast(this.currentRoomSnapshot(Date.now()));
    await this.publishHostingTime();
  }

  private stopRoomUsage(now: number): RoomUsageSummary | undefined {
    if (!this.isFreeRoom()) return undefined;
		this.updateRoomMeter(
			(this.room.mediaSnapshot ? reconcileRoomMeter : reconcileLegacyRoomMeter)(
				this.roomMeter,
				false,
				now,
			),
			now,
		);
		return this.room.mediaSnapshot
			? roomUsageSummary(this.roomMeter, now)
			: {
					day: this.roomMeter.day ?? new Date(now).toISOString().slice(0, 10),
					seconds: Math.floor(this.roomMeter.accumulatedMs / 1000),
				};
  }

  private currentRoomSnapshot(
    now = Date.now(),
  ): Extract<ServerEvent, { type: "ROOM_SNAPSHOT" }> {
    const snapshot = this.room.snapshot;
    if (snapshot.type !== "ROOM_SNAPSHOT") {
      throw new Error("Room state returned a non-snapshot event");
    }
    if (!this.isFreeRoom()) return snapshot;
    if (this.room.mediaSnapshot) {
      const roomUsage = roomUsageSummary(this.roomMeter, now);
      const budget = this.roomPolicy?.budget;
      return {
        ...snapshot, roomUsage,
        ...(budget?.day === roomUsage.day ? { quota: {
          day: roomUsage.day,
          remainingSeconds: Math.max(0, budget.allowedSeconds - roomUsage.seconds),
          metering: this.shouldMeterRoom(),
          measuredAt: now,
        } } : {}),
      };
    }
    return { ...snapshot, roomUsage: {
      day: this.roomMeter.day ?? new Date(now).toISOString().slice(0, 10),
      seconds: Math.floor((this.roomMeter.accumulatedMs + (this.roomMeter.activeSince === null ? 0 : Math.max(0, now - this.roomMeter.activeSince))) / 1000),
    } };
  }

	private async runRoomEndExclusively<T>(
		operation: () => Promise<T>,
	): Promise<T> {
    const previous = this.roomEndQueue;
    let release: () => void = () => {};
    this.roomEndQueue = new Promise<void>((resolve) => {
      release = resolve;
    });
    await previous;
    try {
      return await operation();
    } finally {
      release();
    }
  }

  private runRoomSourceDeliveryExclusively(force: boolean, terminalAttempt = false): Promise<boolean> {
    const delivery = this.roomSourceDeliveryQueue.then(
      () => this.deliverPendingRoomSource(force, terminalAttempt),
      () => this.deliverPendingRoomSource(force, terminalAttempt),
    );
    this.roomSourceDeliveryQueue = delivery.then(
      () => undefined,
      () => undefined,
    );
    return delivery;
  }

  private currentRoomSourceCallback(): RoomSourcePersistenceCallback | null {
    const source = this.room.currentDurableSource;
    return source
      ? {
          roomId: this.room.roomId,
          sourceGeneration: this.room.sourceGeneration,
          source,
        }
      : null;
  }

  private async ensureCurrentRoomSourcePending(): Promise<boolean> {
    const callback = this.currentRoomSourceCallback();
    if (!callback) {
      this.roomSourceRepairNeeded = false;
      return true;
    }
    try {
      await ensureStoredRoomSourcePending(
        this.state.storage,
        callback,
        Date.now(),
      );
      this.roomSourceRepairNeeded = false;
      return true;
    } catch {
      this.roomSourceRepairNeeded = true;
      return false;
    }
  }

  private async deliverPendingRoomSource(force: boolean, terminalAttempt = false): Promise<boolean> {
    try {
			if (!(await this.ensureCurrentRoomSourcePending())) return false;
      const attempt = await claimStoredRoomSourceAttempt(
        this.state.storage,
        Date.now(),
        { force },
      );
      if (!attempt) {
				return (
					(await readStoredRoomSourcePersistence(this.state.storage)) === null
				);
      }
			await notifyWebRoomSource(this.env, this.room.roomId, attempt.callback);
      await acknowledgeStoredRoomSourceAttempt(
        this.state.storage,
        attempt.callback.sourceGeneration,
      );
			return (
				(await readStoredRoomSourcePersistence(this.state.storage)) === null
			);
    } catch (error) {
      if (terminalAttempt) throw error;
      // A completed claim already committed its retry deadline before I/O;
      // storage failures remain fail-closed and cannot allow room finalization.
      return false;
    }
  }

  private async refreshFree20RoomExclusive(request: Free20RoomRefreshRequest): Promise<Response> {
    const headers = { "Cache-Control": "private, no-store" };
    const receipt = (outcome: Free20RoomRefreshReceipt["outcome"]) => Response.json({ request, outcome } satisfies Free20RoomRefreshReceipt, { headers });
    const terminal = () => !!(this.endedTombstone || this.terminalIntent || this.roomEndInProgress || this.roomPolicy?.endingReason || this.roomPolicy?.closingAt != null);
    try {
      const policy = this.roomPolicy;
      if (this.scopeTransfer) throw new Error("Free20 transfer pending");
      if (policy && (policy.hostId !== request.ownerUserId || policy.lease.roomGeneration !== request.roomGeneration))
        return receipt("stale");
      if (terminal()) return receipt("terminal");
      if (!policy || !this.isFreeRoom() || !this.free20Accounting)
        throw new Error("Missing marked Free20 room authority");
      const stored = await this.state.storage.get<unknown>("free20_refresh_completed_v1");
      if (stored !== undefined) {
        const completed = Free20RoomRefreshRequestSchema.parse(stored);
        if (completed.ownerUserId !== request.ownerUserId || completed.roomId !== request.roomId || completed.roomGeneration !== request.roomGeneration)
          throw new Error("Free20 refresh completion binding mismatch");
        // This ACK says the command was processed, not that its time right is current.
        if (completed.revision >= request.revision) return receipt("applied");
      }
      const previousRevision = policy.lease.capabilities.capabilityRevision;
      await this.serviceRoomPolicy(Date.now(), true);
      if (this.terminalIntent?.reason === "accounting_unavailable" || this.endedTombstone?.reason === "accounting_unavailable")
        throw new Error("Free20 refresh authority unavailable");
      if (terminal()) return receipt("terminal");
      if (this.free20Accounting.pending || !this.roomPolicy || this.roomPolicy.lease.capabilities.capabilityRevision <= previousRevision)
        throw new Error("Free20 refresh did not complete");
      // Policy, cumulative ACK and meter must commit before the independent command
      // high-water mark. A crash in between can repeat idempotent settlement safely.
      await this.state.storage.sync();
      await this.state.storage.put("free20_refresh_completed_v1", request);
      await this.state.storage.sync();
      return receipt("applied");
    } catch {
      return Response.json({ code: "FREE20_REFRESH_UNAVAILABLE" }, { status: 503, headers });
    }
  }

  private async free20TransferBootstrap(request: Free20ContextTransferRequest): Promise<VerifiedRoomToken | null> {
    if (this.roomPolicy) return null;
    const pristine = () => !this.room.mediaSnapshot && !this.free20Accounting && !this.room.participants.length &&
      !this.state.getWebSockets().length && this.roomMeter.activeSince === null && this.roomMeter.accumulatedMs === 0 &&
      this.roomMeter.acknowledgedSeconds === 0 && this.roomMeter.pending.length === 0 && !this.roomMeter.accountingBlocked;
    const terminal = () => !!(this.terminalIntent || this.endedTombstone || this.roomEndInProgress || this.roomPolicy?.closingAt != null);
    if (!pristine() || terminal()) throw new Error("Uncertain uninitialized room");
    const authority = await checkWebRoomAdmission(this.env, this.room.roomId, request.ownerUserId);
    if (!authority.allowed || authority.hostingTimeMode !== "daily_free20" || authority.roomGeneration !== request.roomGeneration || terminal())
      throw new Error("Missing bootstrap authority");
    if (!this.roomPolicy && !pristine()) throw new Error("Room changed during bootstrap");
    const response = await notifyWebRoomPolicy(this.env, this.room.roomId, this.room.roomGeneration, [], false);
    const policy = response.policy as { denied?: boolean; roomToken?: unknown } | null;
    if (terminal() || policy?.denied !== false || typeof policy.roomToken !== "string") throw new Error("Bootstrap denied");
    const token = await verifyRoomToken(policy.roomToken, this.room.roomId, this.env);
    if (terminal() || !token?.mediaLease || token.role !== "host" || token.sub !== request.ownerUserId || token.hostUserId !== request.ownerUserId ||
      token.mediaLease.roomGeneration !== request.roomGeneration || token.mediaLease.capabilities.hostPlanCode !== "free")
      throw new Error("Invalid bootstrap host authority");
    if (!this.roomPolicy && !pristine()) throw new Error("Room changed during bootstrap");
    const currentPolicy = this.roomPolicy as RoomPolicyState | null;
    if (currentPolicy && currentPolicy.hostId !== request.ownerUserId) throw new Error("Bootstrap owner changed");
    return token;
  }

  private async transferFree20ContextExclusive(request: Free20ContextTransferRequest): Promise<Response> {
    if (this.roomPolicy?.hostId === request.ownerUserId && !this.endedTombstone && !this.terminalIntent) {
      const disconnects = await readStoredParticipantDisconnects(this.state.storage);
      const host = disconnects?.records.find(record => record.role === "host");
      if (host && Date.now() >= host.deadlineAt) {
        await this.endRoomExclusive({ reason: "host_disconnected", endedAt: host.deadlineAt });
        return Response.json({ code: "ROOM_AUTHORITY_UNAVAILABLE" }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
      }
    }
    return transferFree20Scope(request, {
      storage: this.state.storage,
      pending: () => this.scopeTransfer,
      terminal: () => !!(this.endedTombstone || this.terminalIntent || this.roomEndInProgress || this.roomPolicy?.endingReason || this.roomPolicy?.closingAt != null),
      matches: r => !this.roomPolicy || (r.ownerUserId === this.roomPolicy.hostId && r.roomGeneration === this.room.roomGeneration),
      start: async r => {
        const bootstrap = await this.free20TransferBootstrap(r);
        if (!this.roomPolicy && bootstrap?.mediaLease) {
          // Only verified SQL-frozen capabilities may initialize a virgin DO.
          // These caches cannot admit/spend before the atomic intent commit below.
          this.roomPolicy = initialRoomPolicy(r.ownerUserId, bootstrap.mediaLease, Date.now());
          this.room.setMediaCapabilities(bootstrap.mediaLease.capabilities);
          if (bootstrap.capabilities) this.room.setCapabilities(bootstrap.capabilities);
          this.free20Accounting = createFree20AccountingState();
        }
        if (!this.roomPolicy || !this.free20Accounting || !this.isFreeRoom()) throw new Error("Missing marked room authority");
        const now = Date.now();
        this.roomPolicy = await this.recheckPreviousDailyDeadline(this.roomPolicy, now);
        const exhaustedAt = this.free20ExhaustedAt(this.roomPolicy, now);
        if (exhaustedAt !== null) { await this.endRoomExclusive({ reason: "quota_exhausted", endedAt: exhaustedAt }); throw new Error("Exhausted"); }
        const previous = await readStoredParticipantDisconnects(this.state.storage);
        const existing = previous?.records.find(record => record.userId === r.ownerUserId);
        const host = this.socketsByParticipant.get(r.ownerUserId);
        const session = host ? this.sessionIdBySocket.get(host) :
          (bootstrap && !this.room.participants.length && this.roomMeter.accumulatedMs === 0 ? bootstrap.participantSessionId : undefined);
        const disconnect = existing ?? (session ? createParticipantDisconnect({ userId: r.ownerUserId, role: "host", participantSessionId: session, disconnectedAt: now }) : null);
        if (!disconnect) throw new Error("Missing host disconnect authority");
        const intent: Free20ScopeTransfer = { version: 1, request: r, disconnect, fencedAt: now, nextAttemptAt: Math.min(now + 5000, disconnect.deadlineAt), phase: "stopped" };
        const meter = reconcileRoomMeter(this.roomMeter, false, now);
        // Memory also fails closed if storage has an uncertain result. No I/O is allowed until sync.
        this.scopeTransfer = intent;
        const epoch = this.scopeTransferEpoch + 1;
        this.scopeTransferEpoch = epoch;
        this.state.storage.transactionSync(() => {
          this.state.storage.kv.put(FREE20_TRANSFER_KEY, intent);
          this.state.storage.kv.put(ROOM_POLICY_STORAGE_KEY, this.roomPolicy);
          this.persistRoomState();
          this.state.storage.kv.put(FREE20_TRANSFER_EPOCH_KEY, epoch);
          this.state.storage.kv.put(PARTICIPANT_DISCONNECT_STORAGE_KEY, upsertParticipantDisconnect(previous, disconnect, MAX_PERSISTED_PARTICIPANT_DISCONNECTS));
          writeStoredFree20Accounting(this.state.storage, meter, this.free20Accounting!, now);
        });
        this.roomMeter = meter;
        await this.state.storage.transaction(t => reconcileStoredRoomAlarm(t));
        await this.state.storage.sync();
      },
      save: async intent => {
        // Repeating the atomic freeze also repairs an initial rolled-back transaction.
        // Once frozen, accounting may already have advanced its UTC day. Only
        // an initial failed freeze still has an interval to materialize.
        const meter = this.roomMeter.activeSince === null ? this.roomMeter : reconcileRoomMeter(this.roomMeter, false, intent.fencedAt);
        this.state.storage.transactionSync(() => {
          this.state.storage.kv.put(FREE20_TRANSFER_KEY, intent);
          this.state.storage.kv.put(ROOM_POLICY_STORAGE_KEY, this.roomPolicy);
          this.persistRoomState();
          this.state.storage.kv.put(FREE20_TRANSFER_EPOCH_KEY, this.scopeTransferEpoch);
          writeStoredFree20Accounting(this.state.storage, meter, this.free20Accounting!, Date.now());
        });
        this.roomMeter = meter;
        this.scopeTransfer = intent;
        await this.state.storage.transaction(t => reconcileStoredRoomAlarm(t));
        await this.state.storage.sync();
      },
      detach: intent => this.detachHostForFree20Transfer(intent),
      settle: () => this.settleRoomUsage(),
      attach: r => notifyWebFree20Context(this.env, r),
      checkpoint: async () => {
        if (!this.roomPolicy) throw new Error("Missing transfer policy");
        // Forced direct refresh inside this queue: no queued/self-fetch recursion.
        this.roomPolicy = await this.refreshFree20RoomPolicy(this.roomPolicy);
        this.persistRoomState();
        await this.persistRoomPolicyDeadline(Date.now());
        if (!this.free20Accounting || this.free20Accounting.pending) throw new Error("Unconfirmed transfer budget");
        const exhaustedAt = this.free20ExhaustedAt(this.roomPolicy, Date.now());
        if (exhaustedAt !== null) { await this.endRoomExclusive({ reason: "quota_exhausted", endedAt: exhaustedAt }); throw new Error("Exhausted"); }
      },
      complete: async intent => {
        this.state.storage.transactionSync(() => {
          this.state.storage.kv.put(free20TransferReceiptKey(intent.request), intent.request);
          this.state.storage.kv.delete(FREE20_TRANSFER_KEY);
        });
        await this.state.storage.sync();
        this.scopeTransfer = null;
        await this.state.storage.transaction(t => reconcileStoredRoomAlarm(t));
      },
      expire: async endedAt => { await this.endRoomExclusive({ reason: "host_disconnected", endedAt }); },
    });
  }

  private async detachHostForFree20Transfer(intent: Free20ScopeTransfer): Promise<void> {
    // Preserve guests and host identity; terminal host-departure is intentionally not used.
    const host = this.socketsByParticipant.get(intent.request.ownerUserId);
    if (host) await this.beginParticipantDisconnect(host, intent.disconnect.disconnectedAt);
    else {
      await storeParticipantDisconnect(this.state.storage, intent.disconnect, MAX_PERSISTED_PARTICIPANT_DISCONNECTS, reconcileStoredRoomAlarm);
      this.room.disconnect(intent.request.ownerUserId);
      this.persistRoomState();
    }
    for (const socket of this.state.getWebSockets()) {
      const attachment = this.getSocketAttachment(socket);
      if (attachment?.verified.role !== "host") continue;
      this.releaseAdmission(socket);
      this.verifiedBySocket.delete(socket);
      this.sessionIdBySocket.delete(socket);
      this.send(socket, { type: "ERROR", code: "SESSION_TAKEN_OVER", message: "This room was opened in another session." });
      socket.close(4002, "Session taken over");
    }
    await this.state.storage.sync();
  }

  private upgradesInFlight = 0;

  // Keep admissions fenced across eviction and a lost SQL receipt. Replaying
  // the same probe is safe because SQL consumes it under the account lock.
  private async resolveEmptyRecovery(): Promise<"ended" | "changed" | "ambiguous" | null> {
    const raw = this.state.storage.kv.get(PENDING_KEY);
    if (raw === undefined) return null;
    const candidate = RoomRecoveryCandidateSchema.parse(raw);
    if (candidate.roomId !== this.room.roomId) throw new Error("Recovery identity mismatch");
    const outcome = await finishEmptyRoom(this.env, candidate);
    this.state.storage.kv.delete(PENDING_KEY);
    return outcome;
  }

  private async reconcileMissingParticipant(candidate: RoomRecoveryCandidate): Promise<Response> {
    const ok = () => new Response(null, { status: 204 });
    const uncertain = () => new Response(null, { status: 503 });
    const storage = this.state.storage;
    if (this.upgradesInFlight || this.scopeTransfer || this.roomEndInProgress || this.endedTombstone) return ok();
    if (await this.resolveEmptyRecovery() === "ended") return ok();
    const sockets = this.state.getWebSockets();
    for (const socket of sockets) {
      const attachment = this.getSocketAttachment(socket);
      if (!attachment) return uncertain();
      if (attachment.verified.sub === candidate.userId ||
          (candidate.role === "host" && attachment.verified.role === "host")) {
        if (candidate.role === "host" && storage.kv.get(ABSENT_KEY)) storage.kv.delete(ABSENT_KEY);
        return ok();
      }
    }
    if (this.roomPolicy) {
      if ((this.roomPolicy.hostId === candidate.userId) !== (candidate.role === "host")) return uncertain();
      if (this.terminalIntent) {
        await storage.transaction(t => reconcileStoredRoomAlarm(t));
        return ok();
      }
      const pending = await readStoredParticipantDisconnects(storage);
      const previous = pending?.records.find(r => r.userId === candidate.userId);
      const member = this.room.participants.find(p => p.id === candidate.userId);
      const now = Date.now();
      // Repair any stale in-memory mapping before evaluating shared usage.
      const lost = this.socketsByParticipant.get(candidate.userId);
      if (lost) {
        if (lost.readyState === WebSocket.OPEN) return uncertain();
        this.participantsBySocket.delete(lost);
        this.verifiedBySocket.delete(lost);
        this.sessionIdBySocket.delete(lost);
        this.socketsByParticipant.delete(candidate.userId);
      }
      if (this.roomMeter.activeSince !== null && !this.shouldMeterRoom()) {
        this.updateRoomMeter({ ...this.roomMeter, activeSince: null }, now);
      }
      // Reuse the normal disconnect alarm, guest release and metered end.
      // A real JOIN cancels the record. Never extend an existing deadline.
      if (previous) {
        await storage.transaction(t => reconcileStoredRoomAlarm(t));
      } else {
        await storeParticipantDisconnect(storage, createParticipantDisconnect({
          userId: candidate.userId, participantSessionId: candidate.participantSessionId,
          role: candidate.role, disconnectedAt: now,
        }), MAX_PERSISTED_PARTICIPANT_DISCONNECTS, reconcileStoredRoomAlarm);
      }
      if (member && member.connected !== false) {
        this.room.disconnect(candidate.userId);
        this.persistRoomState();
        this.broadcast(this.currentRoomSnapshot());
        await this.publishHostingTime();
      }
      return ok();
    }
    if (candidate.role !== "host") return uncertain();

    // Legacy ticket-only rooms may never have initialized a Worker at all.
    // Raw metadata (even if corrupt), a participant or metering evidence
    // rules out the zero-usage fallback.
    if (sockets.length || this.room.participants.length || this.free20Accounting ||
        this.terminalIntent?.usage || storage.sql.exec("SELECT 1 FROM room_meta LIMIT 1").toArray().length) {
      return uncertain();
    }
    const identity = JSON.stringify([candidate.userId, candidate.participantSessionId, candidate.claimedAt]);
    const previous = storage.kv.get<{ identity: string; since: number }>(ABSENT_KEY);
    if (!previous || previous.identity !== identity) {
      storage.kv.put(ABSENT_KEY, { identity, since: Date.now() });
      return ok();
    }
    if (!(Date.now() - previous.since >= ROOM_DISCONNECT_GRACE_MS)) return ok();
    storage.kv.put(PENDING_KEY, candidate);
    await storage.sync();
    return await this.resolveEmptyRecovery() === "ambiguous" ? uncertain() : ok();
  }

  private recoveryInProgress = false;

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === RECOVERY_PATH) {
      if (!hasValidInternalAuthorization(request.headers.get("authorization"), this.env))
        return new Response(null, { status: 401 });
      const command = RoomRecoveryCandidateSchema.safeParse(await request.json().catch(() => null));
      if (!command.success || command.data.roomId !== this.room.roomId) return new Response(null, { status: 400 });
      return this.runRoomEndExclusively(async () => {
        this.recoveryInProgress = true;
        try { return await this.reconcileMissingParticipant(command.data); }
        catch { return new Response(null, { status: 503 }); }
        finally { this.recoveryInProgress = false; }
      });
    }
    if (request.method === "POST" && url.pathname === "/internal/free20-context") {
      const headers = { "Cache-Control": "private, no-store" };
      if (!hasValidInternalAuthorization(request.headers.get("authorization"), this.env))
        return Response.json({ code: "UNAUTHORIZED" }, { status: 401, headers });
      const command = await parseFree20TransferRequest(request);
      if (!command || command.roomId !== this.room.roomId)
        return Response.json({ code: "INVALID_TRANSFER_REQUEST" }, { status: 400, headers });
      const operation = this.runRoomEndExclusively(() => this.transferFree20ContextExclusive(command));
      this.state.waitUntil(operation.then(() => undefined));
      return operation;
    }
    if (request.method === "POST" && url.pathname === "/internal/free20-refresh") {
      const headers = { "Cache-Control": "private, no-store" };
      if (!hasValidInternalAuthorization(request.headers.get("authorization"), this.env))
        return Response.json({ code: "UNAUTHORIZED" }, { status: 401, headers });
      if (this.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED !== "true")
        return Response.json({ code: "FREE20_DISABLED" }, { status: 404, headers });
      const command = Free20RoomRefreshRequestSchema.safeParse(await request.json().catch(() => null));
      if (!command.success || command.data.roomId !== this.room.roomId)
        return Response.json({ code: "INVALID_REFRESH_REQUEST" }, { status: 400, headers });
      return this.runRoomEndExclusively(() => this.refreshFree20RoomExclusive(command.data));
    }
    if (request.method === "POST" && url.pathname === "/internal/free20-status") {
      const headers = { "Cache-Control": "private, no-store" };
      if (!hasValidInternalAuthorization(request.headers.get("authorization"), this.env))
        return Response.json({ code: "UNAUTHORIZED" }, { status: 401, headers });
      if (this.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED !== "true")
        return Response.json({ code: "FREE20_DISABLED" }, { status: 404, headers });
      const command = Free20LiveStatusRequestSchema.safeParse(await request.json().catch(() => null));
      if (!command.success) return Response.json({ code: "INVALID_STATUS_REQUEST" }, { status: 400, headers });
      return this.runRoomEndExclusively(async () => {
        try {
          const policy = this.roomPolicy;
          if (!policy || !this.isFreeRoom()) throw new Error("Missing finite room authority");
          const now = Date.now();
          const status = readFree20LiveStatus(command.data, {
            binding: { ownerUserId: policy.hostId, roomId: this.room.roomId, roomGeneration: this.room.roomGeneration, utcDay: new Date(now).toISOString().slice(0, 10) },
            accounting: this.free20Accounting, meter: this.roomMeter,
            validUntil: Math.min(policy.refreshAt, Date.parse(policy.lease.capabilities.capabilitiesValidUntil)),
            terminal: !!(this.endedTombstone || this.terminalIntent || this.roomEndInProgress || policy.endingReason || policy.closingAt !== null),
          }, now);
          return Response.json(status, { headers });
        } catch {
          return Response.json({ code: "HOSTING_STATUS_UNAVAILABLE" }, { status: 503, headers });
        }
      });
    }
    if (request.method === "POST" && url.pathname === "/internal/end") {
			if (
				!hasValidInternalAuthorization(
        request.headers.get("authorization"),
        this.env,
				)
			) {
        return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
      }
			const command = parseEndRoomCommand(
				await request.json().catch(() => null),
			);
			if (!command)
				return Response.json({ error: "INVALID_END_COMMAND" }, { status: 400 });
      return this.endRoom(command);
    }
    if (request.method === "POST" && url.pathname === "/internal/depart") {
			if (
				!hasValidInternalAuthorization(
        request.headers.get("authorization"),
        this.env,
				)
			) {
        return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
      }
      const command = InternalRoomDepartureCommandSchema.safeParse(
        await request.json().catch(() => null),
      );
      if (!command.success || command.data.roomId !== this.room.roomId) {
        return Response.json(
          { error: "INVALID_DEPARTURE_COMMAND" },
          { status: 400 },
        );
      }
			return this.runRoomEndExclusively(() =>
				this.handleParticipantDeparture(command.data),
      );
    }
    if (request.method === "POST" && url.pathname === "/internal/detach") {
			if (
				!hasValidInternalAuthorization(
        request.headers.get("authorization"),
        this.env,
				)
			) {
        return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
      }
      const command = InternalRoomDetachCommandSchema.safeParse(
        await request.json().catch(() => null),
      );
      if (!command.success || command.data.roomId !== this.room.roomId) {
        return Response.json(
          { error: "INVALID_DETACH_COMMAND" },
          { status: 400 },
        );
      }
			return this.runRoomEndExclusively(() =>
				this.handleParticipantDetach(command.data),
      );
    }
    if (this.endedTombstone) {
      this.clearTerminalRuntimeState();
      sendAndCloseEndedRoomSockets(
        this.state.getWebSockets(),
        roomEndedEvent(this.room.roomId, this.endedTombstone),
      );
      return Response.json(
        { error: "ROOM_ENDED", endedAt: this.endedTombstone.endedAt },
        { status: 410 },
      );
    }
    if (this.roomEndInProgress || this.terminalIntent) {
      return Response.json({ error: "ROOM_ENDING" }, { status: 409 });
    }
    // Reserve the entire upgrade, including admission I/O, against a probe.
    // A queued probe checks this counter after entering the lifecycle queue.
    this.upgradesInFlight++;
    try {
      return await this.upgrade(request, url, this.scopeTransferEpoch);
    } finally {
      this.upgradesInFlight--;
    }
  }

  private async upgrade(request: Request, url: URL, admissionTransferEpoch: number): Promise<Response> {
    const upgradeHeader = request.headers.get("Upgrade");
    if (upgradeHeader !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }

    const roomToken = url.searchParams.get("roomToken");
    if (!roomToken) {
      this.track("ws_token_reject");
      return new Response("Missing room token", { status: 401 });
    }

		const verified = await verifyRoomToken(
			roomToken,
			this.room.roomId,
			this.env,
		);
    if (!verified) {
      this.track("ws_token_reject");
      return new Response("Invalid room token", { status: 401 });
    }
    if (this.recoveryInProgress || this.state.storage.kv.get(PENDING_KEY) !== undefined) {
      try {
        await this.runRoomEndExclusively(() => this.resolveEmptyRecovery());
      } catch {
        return Response.json({ error: "ROOM_AUTHORITY_UNAVAILABLE" }, { status: 503 });
      }
    }
    if (verified.role === "host" && this.scopeTransfer)
      return Response.json({ code: "ROOM_AUTHORITY_UNAVAILABLE" }, { status: 503 });
    let authority;
    try {
      authority = await checkWebRoomAdmission(this.env, this.room.roomId, verified.sub);
    } catch {
      return Response.json({ error: "ROOM_AUTHORITY_UNAVAILABLE" }, { status: 503 });
    }
    // Network I/O can overlap a terminal command. Never mutate room policy or
    // accept a socket using an answer obtained before that local fence.
    if (this.roomEndInProgress || this.terminalIntent || this.endedTombstone) {
      return Response.json({ error: "ROOM_ENDING" }, { status: 409 });
    }
    if (!authority.allowed) {
      if (authority.cutover) {
        const ended = await this.endRoom({ endedAt: authority.cutover.closingAt, reason: "capability_expired", cutover: authority.cutover });
        await ended.body?.cancel();
      }
      return Response.json({ error: authority.code }, { status: authority.code === "ROOM_ENDED" ? 410 : 403 });
    }
    if (authority.roomGeneration !== this.room.roomGeneration) {
      return Response.json({ error: "ROOM_PROTOCOL_MISMATCH" }, { status: 426 });
    }
    const dailyFree20 = authority.hostingTimeMode === "daily_free20";
    if (dailyFree20 && (!verified.mediaLease || verified.mediaLease.capabilities.hostPlanCode !== "free" ||
        (!this.free20Accounting && this.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED !== "true"))) {
      return Response.json({ error: "ROOM_AUTHORITY_UNAVAILABLE" }, { status: 503 });
    }
    if (this.roomPolicy && dailyFree20 !== (this.free20Accounting !== null)) {
      return Response.json({ error: "ROOM_AUTHORITY_UNAVAILABLE" }, { status: 503 });
    }
		if (this.room.mediaSnapshot && !verified.mediaLease)
			return Response.json({ error: "ROOM_UPDATE_REQUIRED" }, { status: 426 });
		if (verified.mediaLease) {
			if (!this.roomPolicy) {
				if (this.room.participants.length)
					return Response.json(
						{ error: "ROOM_PROTOCOL_MISMATCH" },
						{ status: 426 },
					);
				this.roomPolicy = initialRoomPolicy(
					verified.hostUserId!,
					verified.mediaLease,
					Date.now(),
				);
				this.room.setMediaCapabilities(verified.mediaLease.capabilities);
				if (verified.capabilities)
					this.room.setCapabilities(verified.capabilities);
				this.persistRoomState();
				if (dailyFree20)
					this.persistFree20Accounting(this.roomMeter, createFree20AccountingState(), Date.now());
				await this.persistRoomPolicyDeadline(Date.now());
			} else if (
				verified.hostUserId !== this.roomPolicy.hostId ||
				verified.mediaLease.capabilities.hostPlanCode !==
					this.roomPolicy.lease.capabilities.hostPlanCode ||
				verified.mediaLease.roomGeneration !== this.room.roomGeneration
			)
				return Response.json(
					{ error: "ROOM_PROTOCOL_MISMATCH" },
					{ status: 426 },
				);
			this.admission.setMaxParticipants(
				verified.mediaLease.capabilities.maxParticipants,
			);
			this.rateLimitersBySubject.setMaxParticipants(
				verified.mediaLease.capabilities.maxParticipants,
			);
			await this.runRoomEndExclusively(() =>
				this.serviceRoomPolicy(Date.now()),
			);
			if (this.endedTombstone)
				return Response.json({ error: "ROOM_ENDED" }, { status: 410 });
      if(this.roomPolicy?.endingReason)return Response.json({error:"ROOM_ENDING"},{status:409});
		}
		if (verified.capabilities && !this.room.mediaSnapshot) {
      this.room.setCapabilities(verified.capabilities);
      this.admission.setMaxParticipants(verified.capabilities.maxParticipants);
			this.rateLimitersBySubject.setMaxParticipants(
				verified.capabilities.maxParticipants,
			);
    }
		const tombstoneAfterVerification = readEndedRoomTombstone(
			this.state.storage,
		);
    if (tombstoneAfterVerification) {
      this.endedTombstone = tombstoneAfterVerification;
      return Response.json(
        { error: "ROOM_ENDED", endedAt: tombstoneAfterVerification.endedAt },
        { status: 410 },
      );
    }
    const lifecycle = await readStoredRoomLifecycle(this.state.storage);
    if (lifecycle?.status === "ending") {
      return Response.json(
        { error: "ROOM_ENDING", endedAt: lifecycle.endedAt },
        { status: 409 },
      );
    }
    if (lifecycle?.status === "ended") {
      return Response.json(
        { error: "ROOM_ENDED", endedAt: lifecycle.endedAt },
        { status: 410 },
      );
    }
    if (this.roomEndInProgress || this.terminalIntent || this.endedTombstone) {
      return Response.json({ error: "ROOM_ENDING" }, { status: 409 });
    }

    if (verified.role === "host" && (this.scopeTransfer || admissionTransferEpoch !== this.scopeTransferEpoch))
      return Response.json({ code: "ROOM_AUTHORITY_UNAVAILABLE" }, { status: 503 });
    const admissionId = crypto.randomUUID();
    const admittedAt = Date.now();
		const reservation = this.admission.reserve(
			verified.sub,
			admissionId,
			admittedAt,
		);
    if (!reservation.allowed) {
      return Response.json({ error: "ROOM_ADMISSION_LIMIT" }, { status: 429 });
    }

    let server: WebSocket | undefined;
    let accepted = false;
    try {
      const pair = new WebSocketPair();
      const client = pair[0];
      server = pair[1];
      this.state.acceptWebSocket(server);
      accepted = true;
      this.writeSocketAttachment(
        server,
        createRoomSocketAttachment(this.room.roomId, verified, admittedAt, {
          deadlineAt: reservation.deadlineAt,
          joined: false,
          ...(verified.role === "host" && authority.confirmHostJoin ? { confirmHostJoin: true } : {}),
        }),
      );
      this.admissionIdBySocket.set(server, admissionId);
      this.scheduleAdmissionTimeout(server, reservation.deadlineAt);
      this.verifiedBySocket.set(server, verified);
      this.track("ws_open", { role: verified.role });

      return new Response(null, { status: 101, webSocket: client });
    } catch {
      if (server && this.admissionIdBySocket.has(server)) {
        this.releaseAdmission(server);
        this.verifiedBySocket.delete(server);
      } else {
        this.admission.release(admissionId);
      }
      if (accepted && server) {
        try {
          server.close(1011, "Room admission setup failed");
        } catch {
          /* stale socket */
        }
      }
			return Response.json(
				{ error: "ROOM_ADMISSION_SETUP_FAILED" },
				{ status: 503 },
			);
    }
  }

  private endRoom(command: EndRoomCommand): Promise<Response> {
    return this.runRoomEndExclusively(() => this.endRoomExclusive(command));
  }

  private async retryRoomPolicyEnd(command:EndRoomCommand):Promise<void> {
    if(!this.roomPolicy)return;
    this.roomPolicy.closingAt=Math.min(this.roomPolicy.closingAt??command.endedAt,command.endedAt);
    this.roomPolicy.endingReason=command.reason;
    this.roomPolicy.alarmAt=Date.now()+10_000;
    this.room.closeMediaAt(this.roomPolicy.closingAt);this.persistRoomState();
    await this.state.storage.transaction(async transaction=>{await transaction.put(ROOM_POLICY_STORAGE_KEY,this.roomPolicy!);await reconcileStoredRoomAlarm(transaction);});
  }
  private async endRoomExclusive(command: EndRoomCommand): Promise<Response> {
    if (this.terminalIntent && !this.terminalIntentDurable) {
      try {
        const stored = parseRoomTerminalIntent(await this.state.storage.get(ROOM_TERMINAL_STORAGE_KEY));
        await this.state.storage.sync();
        if (stored) {
          this.terminalIntent = stored;
          this.terminalIntentDurable = true;
        }
      } catch {
        return Response.json({ error: "ROOM_END_CALLBACK_FAILED", retryable: true }, { status: 502 });
      }
    }
    if (command.cutover) {
      const current = this.terminalIntent?.cutover;
      if (command.cutover.roomId !== this.room.roomId || command.cutover.roomGeneration !== (current?.roomGeneration ?? this.room.roomGeneration)
        || command.cutover.closingAt > Date.now()
        || (current && (current.revision !== command.cutover.revision || current.closingAt !== command.cutover.closingAt))
        || (!this.terminalIntent && !this.endedTombstone && this.room.roomCapabilities.hostPlanCode !== "free")) {
        return Response.json({ error: "ROOM_CUTOVER_CONFLICT" }, { status: 409 });
      }
      if (this.terminalIntent && !current) await this.persistTerminalIntent({ ...this.terminalIntent, cutover: command.cutover });
      if (this.endedTombstone && !this.terminalIntent) return Response.json({ error: "ROOM_TERMINAL_PROOF_UNAVAILABLE" }, { status: 409 });
    }
    if (this.terminalIntent?.finalizedAt != null && !this.endedTombstone) {
      await this.applyTerminalRoomState(endedRoomTombstone(this.terminalIntent, {
        ...(this.terminalIntent.usage ? { usage: this.terminalIntent.usage } : {}), usageFinalized: true,
      }));
    }
    if (this.endedTombstone) {
      await this.applyTerminalRoomState(this.endedTombstone);
      return Response.json({
        ok: true,
        alreadyEnded: true,
        webFinalized: this.endedTombstone.usageFinalized === true,
        ...this.endedTombstone,
        ...this.terminalReceipt(),
      });
    }

    this.roomEndInProgress = true;
    let claimedAttempt: RoomTerminalIntent | null = null;
    try {
      if (!this.terminalIntent) {
        const fencedAt = Date.now();
        const usage = this.stopRoomUsage(fencedAt);
        if (this.roomPolicy) await this.retryRoomPolicyEnd(command);
        await this.persistTerminalIntent({ ...command, endedAt: command.cutover ? fencedAt : command.endedAt,
          schemaVersion: 1, fencedAt, finalizedAt: null, attempts: 0, nextAttemptAt: fencedAt,
          ...(usage ? { usage } : {}),
        });
      }
      this.closeTerminalSockets();
      const claim = await this.claimTerminalAttempt();
      const intent = claim?.intent ?? null;
      claimedAttempt = intent;
      if (!intent) return Response.json({ error: "ROOM_END_CALLBACK_FAILED", retryable: true, ...this.terminalReceipt() }, { status: 502 });
      try {
        if (this.roomPolicy && !(await this.settleRoomUsage())) {
          return Response.json({ error: "ROOM_ACCOUNTING_UNAVAILABLE", ...this.terminalReceipt() }, { status: 503 });
        }
      } catch (error) {
        await this.deferTerminalAttempt(intent, error);
        return Response.json({ error: "ROOM_ACCOUNTING_UNAVAILABLE", ...this.terminalReceipt() }, { status: 503 });
      }
      if (!(await this.runRoomSourceDeliveryExclusively(claim!.firstAttempt, true))) {
        await this.deferTerminalAttempt(intent);
        return Response.json({ error: "ROOM_END_CALLBACK_FAILED", retryable: true, ...this.terminalReceipt() }, { status: 502 });
      }
      await notifyWebRoomEnded(this.env, this.room.roomId, {
        endedAt: intent.endedAt, reason: intent.reason,
        ...(intent.usage ? { usage: intent.usage } : {}),
      });
      await this.persistTerminalIntent({ ...intent, finalizedAt: Date.now() }, intent);
      const tombstone = endedRoomTombstone(intent, { ...(intent.usage ? { usage: intent.usage } : {}), usageFinalized: true });
      await this.applyTerminalRoomState(tombstone);
      return Response.json({
        ok: true,
        alreadyEnded: false,
        webFinalized: true,
        ...tombstone,
        ...this.terminalReceipt(),
      });
    } catch (error) {
      if (this.terminalIntentDurable && claimedAttempt) await this.deferTerminalAttempt(claimedAttempt, error).catch(() => undefined);
      // Retry deadline was committed before any network I/O. Storage failures
      // also cannot be converted into success or reopening the live room.
      this.closeTerminalSockets();
      return Response.json({ error: "ROOM_END_CALLBACK_FAILED", retryable: true, ...this.terminalReceipt() }, { status: 502 });
    } finally {
      this.roomEndInProgress = false;
    }
  }

  private async claimTerminalAttempt(): Promise<{ intent: RoomTerminalIntent; firstAttempt: boolean } | null> {
    let claimed: RoomTerminalIntent | null = null;
    let firstAttempt = false;
    this.terminalIntentDurable = false;
    await this.state.storage.transaction(async transaction => {
      const current = parseRoomTerminalIntent(await transaction.get(ROOM_TERMINAL_STORAGE_KEY));
      if (!current) throw new Error("Missing terminal authority");
      this.terminalIntent = current;
      const now = Date.now();
      const source = await readStoredRoomSourcePersistence(transaction);
      const first = current.attempts === 0;
      firstAttempt = first;
      const nextAttemptAt = first ? current.nextAttemptAt : Math.max(current.nextAttemptAt, source?.nextAttemptAt ?? 0);
      if (now < nextAttemptAt) {
        if (nextAttemptAt !== current.nextAttemptAt) {
          this.terminalIntent = { ...current, nextAttemptAt };
          await transaction.put(ROOM_TERMINAL_STORAGE_KEY, this.terminalIntent);
        }
      } else {
        claimed = { ...current, attempts: Math.min(Number.MAX_SAFE_INTEGER, (current.attempts ?? 0) + 1), nextAttemptAt: roomTerminalRetryAt((current.attempts ?? 0) + 1, now) };
        this.terminalIntent = claimed;
        await transaction.put(ROOM_TERMINAL_STORAGE_KEY, claimed);
      }
      await reconcileStoredRoomAlarm(transaction);
    });
    this.terminalIntentDurable = false;
    await this.state.storage.sync();
    this.terminalIntentDurable = true;
    // First-delivery behavior comes from the persisted pre-claim state, including recovery.
    return claimed ? { intent: claimed, firstAttempt } : null;
  }

  private async deferTerminalAttempt(attempt: RoomTerminalIntent, error?: unknown): Promise<void> {
    const retryAfterAt = error instanceof InternalWebCallbackError ? error.retryAfterAt ?? 0 : 0;
    this.terminalIntentDurable = false;
    await this.state.storage.transaction(async transaction => {
      const current = parseRoomTerminalIntent(await transaction.get(ROOM_TERMINAL_STORAGE_KEY));
      if (!current || current.attempts !== attempt.attempts || current.fencedAt !== attempt.fencedAt || current.finalizedAt !== null) return;
      const source = await readStoredRoomSourcePersistence(transaction);
      const nextAttemptAt = Math.max(current.nextAttemptAt, source?.nextAttemptAt ?? 0, retryAfterAt);
      this.terminalIntent = { ...current, nextAttemptAt };
      if (nextAttemptAt !== current.nextAttemptAt) await transaction.put(ROOM_TERMINAL_STORAGE_KEY, this.terminalIntent);
      await reconcileStoredRoomAlarm(transaction);
    });
    await this.state.storage.sync();
    this.terminalIntentDurable = true;
  }

  private async persistTerminalIntent(intent: RoomTerminalIntent, expectedAttempt?: RoomTerminalIntent): Promise<void> {
    // Gate concurrent work even if storage returns an unknown outcome. Only a
    // confirmed flush can be reported as durable fence/finalization evidence.
    const previous = this.terminalIntent;
    this.terminalIntent = intent;
    this.terminalIntentDurable = false;
    try {
      await this.state.storage.transaction(async transaction => {
        if (expectedAttempt) {
          const current = parseRoomTerminalIntent(await transaction.get(ROOM_TERMINAL_STORAGE_KEY));
          if (!current || current.attempts !== expectedAttempt.attempts || current.fencedAt !== expectedAttempt.fencedAt) throw new Error("Stale terminal callback completion");
        }
        await transaction.put(ROOM_TERMINAL_STORAGE_KEY, intent);
        await reconcileStoredRoomAlarm(transaction);
      });
      await this.state.storage.sync();
      this.terminalIntentDurable = true;
    } catch (error) {
      // A failed completion commit retains the fence, never an in-memory ACK.
      if (expectedAttempt && previous) this.terminalIntent = previous;
      throw error;
    }
  }

  private terminalReceipt() {
    const intent = this.terminalIntent;
    return intent && this.terminalIntentDurable ? { ...(intent.cutover ? { cutover: intent.cutover } : {}), fencedAt: intent.fencedAt,
      finalizedAt: intent.finalizedAt, webFinalized: intent.finalizedAt !== null } : {};
  }

  private closeTerminalSockets(): void {
    if (!this.terminalIntent) return;
    this.state.setWebSocketAutoResponse();
    for (const socket of this.admissionIdBySocket.keys()) this.releaseAdmission(socket);
    sendAndCloseEndedRoomSockets(this.state.getWebSockets().filter(socket => socket.readyState === WebSocket.OPEN),
      roomEndedEvent(this.room.roomId, endedRoomTombstone(this.terminalIntent)));
  }

  private async applyTerminalRoomState(
    tombstone: ReturnType<typeof endedRoomTombstone>,
  ): Promise<void> {
    persistRoomEndAfterDisablingAutoResponse(this.state, () => {
      persistEndedRoomTombstoneAndClearRuntime(this.state.storage, tombstone);
    });
    await this.state.storage.sync();
    this.endedTombstone = tombstone;

    const event = roomEndedEvent(this.room.roomId, tombstone);
    const sockets = this.state.getWebSockets();
    this.clearTerminalRuntimeState();
    sendAndCloseEndedRoomSockets(sockets, event);
    await clearStoredRoomLifecycleAndAlarm(this.state.storage);
    if (this.terminalIntent?.finalizedAt != null && !this.terminalIntent.runtimeFinalized) {
      await this.persistTerminalIntent({ ...this.terminalIntent, runtimeFinalized: true });
    }
  }

  private clearTerminalRuntimeState(): void {
    this.p2pSignalBuffer.clear();
    this.nextP2PServerSeq = 1;
    this.room = new RoomState(this.room.roomId);
    this.participantsBySocket.clear();
    this.socketsByParticipant.clear();
    this.verifiedBySocket.clear();
    this.sessionIdBySocket.clear();
		for (const timeout of this.admissionTimeoutBySocket.values())
			clearTimeout(timeout);
    this.admissionTimeoutBySocket.clear();
    this.admissionIdBySocket.clear();
    this.admission = new RoomAdmission({
      maxParticipants: this.room.roomCapabilities.maxParticipants,
    });
    this.rateLimitersBySubject.clear();
  }

	async webSocketMessage(
		socket: WebSocket,
		raw: string | ArrayBuffer,
	): Promise<void> {
    if (this.endedTombstone || this.terminalIntent) {
      sendAndCloseEndedRoomSockets(
        [socket],
        roomEndedEvent(this.room.roomId, this.endedTombstone ?? endedRoomTombstone(this.terminalIntent!)),
      );
      return;
    }
    if (this.roomEndInProgress) return;
		if (this.roomPolicy)
			await this.runRoomEndExclusively(() =>
				this.serviceRoomPolicy(Date.now()),
			);
		if (
			this.endedTombstone ||
      this.terminalIntent ||
			(this.roomPolicy?.closingAt !== null &&
				this.roomPolicy?.closingAt !== undefined &&
				this.roomPolicy.closingAt <= Date.now())
		)
			return;
    await this.handleMessage(socket, raw);
  }

  async webSocketClose(
    socket: WebSocket,
    code: number,
    reason: string,
    _wasClean: boolean,
  ): Promise<void> {
    await this.handleClose(socket);
    try {
      socket.close(code, reason);
    } catch {
      /* already closed */
    }
  }

  async webSocketError(socket: WebSocket, error: unknown): Promise<void> {
    console.error("[Anidachi] Room WebSocket error", {
      name: error instanceof Error ? error.name : "WebSocketError",
    });
    await this.handleClose(socket);
    try {
      socket.close(1011, "Room WebSocket error");
    } catch {
      /* already closed */
    }
  }

  async alarm(): Promise<void> {
    this.startPresenceDelivery();
    await this.runRoomEndExclusively(() => this.runAlarmExclusive());
  }

  private startPresenceDelivery(): void {
    if (this.presenceDelivery) return;
    const operation = this.deliverPresence()
      .catch(() => undefined)
      .finally(() => {
        if (this.presenceDelivery === operation) this.presenceDelivery = null;
      });
    this.presenceDelivery = operation;
    this.state.waitUntil(operation);
  }

  private async deliverPresence(): Promise<void> {
    const claimed = await this.state.storage.transaction(
      async (transaction) => {
        const current = parsePresenceState(
          await transaction.get(ROOM_PRESENCE_STORAGE_KEY),
        );
        if (!current) return [];
        const { state, claimed } = claimPresence(current, Date.now());
        await transaction.put(ROOM_PRESENCE_STORAGE_KEY, state);
        await reconcileStoredRoomAlarm(transaction);
        return claimed;
      },
    );
    await Promise.all(
      claimed.map(async (claim) => {
        try {
          await notifyWebRoomPresence(this.env, claim.evidence);
          await this.state.storage.transaction(async (transaction) => {
            const current = parsePresenceState(
              await transaction.get(ROOM_PRESENCE_STORAGE_KEY),
            );
            if (current)
              await transaction.put(
                ROOM_PRESENCE_STORAGE_KEY,
                acknowledgePresence(current, claim),
              );
            await reconcileStoredRoomAlarm(transaction);
          });
        } catch {
          /* Durable claim already owns a finite retry deadline. */
        }
      }),
    );
  }

  private async runAlarmExclusive(): Promise<void> {
    if (this.terminalIntent && !this.terminalIntent.runtimeFinalized) {
      // Read the durable record: alarms can be replayed after eviction/restart.
      const intent = parseRoomTerminalIntent(await this.state.storage.get(ROOM_TERMINAL_STORAGE_KEY));
      if (intent && intent.nextAttemptAt <= Date.now()) await this.endRoomExclusive(intent);
      else await this.state.storage.transaction(t => reconcileStoredRoomAlarm(t));
      return;
    }
    if (this.scopeTransfer) {
      const intent = this.scopeTransfer;
      if (Date.now() >= intent.disconnect.deadlineAt) await this.endRoomExclusive({ reason: "host_disconnected", endedAt: intent.disconnect.deadlineAt });
      else if (Date.now() >= intent.nextAttemptAt) await this.transferFree20ContextExclusive(intent.request);
      else await this.state.storage.transaction(t => reconcileStoredRoomAlarm(t));
      if (this.terminalIntent || this.endedTombstone) return;
      if (this.scopeTransfer) {
        // Transfer owns host accounting, but source/guest obligations still own
        // their existing deadlines. Leaving a due source untouched spins the
        // single shared alarm and can starve bounded transfer recovery.
        const due = await claimDueStoredParticipantDisconnects(this.state.storage, Date.now(), reconcileStoredRoomAlarm);
        for (const disconnect of due) {
          if (disconnect.role === "host") {
            await this.endRoomExclusive({ reason: "host_disconnected", endedAt: disconnect.deadlineAt });
            return;
          }
          try { await this.deliverGuestParticipantDeparture(disconnect); } catch { /* durable retry retained */ }
        }
        await this.runRoomSourceDeliveryExclusively(false);
        await this.state.storage.transaction(t => reconcileStoredRoomAlarm(t));
        return;
      }
    }
		if (this.roomPolicy) await this.serviceRoomPolicy(Date.now());
    if (this.endedTombstone) {
      await clearStoredRoomLifecycleAndAlarm(this.state.storage);
      return;
    }

    const disconnects = await claimDueStoredParticipantDisconnects(
      this.state.storage,
      Date.now(),
      reconcileStoredRoomAlarm,
    );
    const hostDisconnect = disconnects.find((record) => record.role === "host");
    if (hostDisconnect) {
      await this.endRoomExclusive({
        endedAt: hostDisconnect.departureAt,
        reason: "host_disconnected",
      });
      return;
    }
    for (const disconnect of disconnects) {
      try {
        await this.deliverGuestParticipantDeparture(disconnect);
      } catch {
        // The claim committed its bounded retry deadline before external I/O.
      }
    }

    const sourceDurable = await this.runRoomSourceDeliveryExclusively(false);
    if (!sourceDurable) {
      await this.state.storage.transaction((transaction) =>
        reconcileStoredRoomAlarm(
          transaction,
          Date.now() + ROOM_SOURCE_RETRY_BASE_MS,
				),
			);
      return;
    }

    this.roomEndInProgress = true;
    try {
      if (this.participantsBySocket.size > 0) {
        const activation = await activateStoredRoomLifecycle(
          this.state.storage,
          Date.now(),
        );
        if (activation.accepted) return;
      }
      const attempt = await claimStoredRoomEndAttempt(
        this.state.storage,
        this.room.roomId,
        Date.now(),
      );
      if (!attempt) return;

      this.track(
        attempt.attempts > 1
          ? "room_end_callback_retry"
          : "room_end_callback_attempt",
        { value: attempt.attempts },
      );
      const usage = this.stopRoomUsage(attempt.endedAt);
			if (this.roomPolicy && !(await this.settleRoomUsage())) return;

      try {
        await notifyWebRoomEnded(this.env, this.room.roomId, {
          endedAt: attempt.endedAt,
          eventId: attempt.eventId,
          reason: "empty_timeout",
          ...(usage ? { usage } : {}),
        });
      } catch {
        this.track("room_end_callback_failure", { value: attempt.attempts });
        // The claim already persisted the next retry alarm and callback identity.
        return;
      }

      this.track("room_end_callback_success", { value: attempt.attempts });
      await this.applyTerminalRoomState(
        endedRoomTombstone(
          {
            endedAt: attempt.endedAt,
            reason: "empty_timeout",
          },
          {
            ...(usage ? { usage } : {}),
            usageFinalized: true,
          },
        ),
      );
    } finally {
      this.roomEndInProgress = false;
    }
  }

	private async handleMessage(
		socket: WebSocket,
		raw: string | ArrayBuffer,
	): Promise<void> {
    if (this.hasJoinDeadlineElapsed(socket)) return;
    const verified = this.verifiedBySocket.get(socket);
    if (verified?.role === "host" && this.scopeTransfer) {
      this.releaseAdmission(socket);
      socket.close(4002, "Session taken over");
      return;
    }
    if (!verified) {
      socket.close(4000, "Invalid Anidachi socket state");
      return;
    }
    const limiter = this.rateLimitersBySubject.forSubject(verified.sub);
    if (!limiter) {
      socket.close(1008, "Room event rate capacity exceeded");
      return;
    }
    const v2Limit = verified.mediaLease && this.room.mediaSnapshot ? this.room.mediaSnapshot.capabilities.maxParticipants : null;
    const frameRateLimit = v2Limit ? (closeInvalidRoomFrame(socket, raw) ? null : limiter.consumeFrameCeiling(v2Limit)) : consumeRoomFrameBoundary(socket, limiter, raw);
    if (!frameRateLimit) {
      return;
    }
    if (this.rejectRateLimitedEvent(socket, frameRateLimit)) return;
    if (typeof raw !== "string") {
      return;
    }
    if (raw === HIBERNATION_KEEPALIVE_PING) {
      if (v2Limit && this.rejectRateLimitedEvent(socket, limiter.consumeTotal())) return;
      socket.send(HIBERNATION_KEEPALIVE_PONG);
      this.touchSocketAttachment(socket);
      return;
    }

    let event: ClientEvent;
    try {
      event = ClientEventSchema.parse(JSON.parse(raw));
    } catch {
      if (v2Limit && this.rejectRateLimitedEvent(socket, limiter.consumeTotal())) return;
			this.send(socket, {
				type: "ERROR",
				code: "INVALID_EVENT",
				message: "Invalid room event",
			});
      return;
    }

    const authorizedTarget = v2Limit && event.type === "P2P_SIGNAL" && this.isCurrentMediaSignalPair(socket, event) ? event.toUserId : null;
    if (v2Limit && !authorizedTarget && this.rejectRateLimitedEvent(socket, limiter.consumeTotal())) return;
    const parsedBoundary = authorizedTarget && v2Limit ? {
      rateLimit: limiter.consumeTarget(authorizedTarget, getRoomEventClass(event), v2Limit),
      inScope: true,
    } : consumeParsedRoomEventBoundary(limiter, event, this.room.roomId);
    if (this.rejectRateLimitedEvent(socket, parsedBoundary.rateLimit)) return;
    if (!parsedBoundary.inScope) {
      this.send(socket, {
        type: "ERROR",
        code: "ROOM_SCOPE_MISMATCH",
        message: "Room event does not match this room",
      });
      return;
    }

    this.touchSocketAttachment(socket);

    switch (event.type) {
		case "HOSTING_TIME_REQUEST": {
      const participantId=this.participantsBySocket.get(socket);
      if (!participantId || this.socketsByParticipant.get(participantId)!==socket || this.getSocketAttachment(socket)?.hostingTimeVersion !== 1) return;
      const now=Date.now();
      if (now-(this.hostingTimeRequestAt.get(socket) ?? -Infinity)<5_000) return;
      this.hostingTimeRequestAt.set(socket,now);
      await this.runRoomEndExclusively(()=>this.publishHostingTime(true,{socket,requestId:event.requestId}));
      return;
    }
		case "SET_MEDIA_SEAT":
			await this.runRoomEndExclusively(async () => {
				const userId = this.participantsBySocket.get(socket);
				if (!userId || this.socketsByParticipant.get(userId) !== socket) return;
				const before = this.room.toSnapshot();
				if (before.media?.capabilities.mediaProtocolVersion !== 3) {
					this.send(socket, {
						type: "ERROR",
						code: "MEDIA_FORBIDDEN",
						message: "Room does not support host-managed media seats",
					});
					return;
				}
				try {
					const result = this.room.applyMediaSeatCommand(userId, event);
					this.persistRoomState();
					await this.state.storage.sync();
					const snapshot = RoomMediaV3SnapshotSchema.parse(
						this.room.mediaSnapshot,
					);
					this.send(socket, {
						type: "MEDIA_SEAT_RESULT",
						requestId: event.requestId,
						targetParticipantSessionId: event.targetParticipantSessionId,
						code: result.accepted ? "OK" : result.code,
						snapshot,
					});
					this.broadcast(this.currentRoomSnapshot());
				} catch {
					if (!(await this.restoreMediaPreimage(socket, before))) return;
					// Settle only this seat command after the preimage is durable. A
					// generic media ERROR would also disable the host's own camera.
					this.send(socket, {
						type: "MEDIA_SEAT_RESULT",
						requestId: event.requestId,
						targetParticipantSessionId: event.targetParticipantSessionId,
						code: "MEDIA_UNAVAILABLE",
						snapshot: RoomMediaV3SnapshotSchema.parse(this.room.mediaSnapshot),
					});
				}
			});
			return;
			case "SET_MEDIA_INTENT":
			case "REVOKE_MEDIA_GRANT":
				await this.runRoomEndExclusively(async () => {
					const userId = this.participantsBySocket.get(socket);
					if (!userId || this.socketsByParticipant.get(userId) !== socket)
						return;
					const before = this.room.toSnapshot();
					try {
						const reply =
							event.type === "SET_MEDIA_INTENT"
								? this.room.applyMediaIntent(userId, event)
								: null;
						if (
							event.type === "REVOKE_MEDIA_GRANT" &&
							!this.room.revokeMediaGrant(userId, event)
						) {
							this.send(socket, {
								type: "ERROR",
								code: "MEDIA_FORBIDDEN",
								message: "Media revoke was not accepted",
							});
							return;
						}
						this.persistRoomState();
						await this.state.storage.sync();
						if (reply) this.send(socket, reply);
						this.broadcast(this.currentRoomSnapshot());
					} catch {
						await this.restoreMediaPreimage(socket, before);
						this.send(socket, {
							type: "ERROR",
							code: "MEDIA_UNAVAILABLE",
							message: "Media intent was not committed",
						});
					}
				});
				return;
      case "PING":
        this.handlePing(socket, event);
        return;
      case "JOIN":
        await this.runRoomEndExclusively(() => this.handleJoin(socket, event));
        return;
      case "HOST_STATE":
        await this.handleHostState(socket, event);
        return;
      case "REACTION":
        this.handleReaction(socket, event);
        return;
      case "CAMERA_ON":
      case "CAMERA_OFF":
        this.handleCamera(socket, event);
        return;
      case "MEDIA_JOIN_REQUEST":
      case "MEDIA_JOIN_CANCEL":
      case "MEDIA_SEAT_LEAVE":
      case "MEDIA_SEAT_GRANT":
      case "MEDIA_SEAT_REVOKE":
        this.handleMediaSeat(socket, event);
        return;
      case "P2P_SIGNAL":
        await this.handleP2PSignal(socket, event);
        return;
      case "PLAY":
      case "PAUSE":
      case "SEEK":
        this.handlePlaybackCommand(socket, event);
        return;
    }
  }

	private rejectRateLimitedEvent(
		socket: WebSocket,
		rateLimit: RoomRateLimitDecision,
	): boolean {
    if (!rateLimit.allowed) {
      this.send(socket, {
        type: "ERROR",
        code: "RATE_LIMITED",
        message: `Room event rate exceeded; retry in ${rateLimit.retryAfterMs}ms`,
      });
      closeRoomRateLimitedSocket(socket, rateLimit);
      return true;
    }
    return false;
  }

	private handlePing(
		socket: WebSocket,
		event: Extract<ClientEvent, { type: "PING" }>,
	): void {
    this.send(socket, {
      type: "PONG",
      roomId: this.room.roomId,
      sentAt: event.sentAt,
      serverTime: Date.now(),
    });
  }

  private async handleJoin(
    socket: WebSocket,
    event: Extract<ClientEvent, { type: "JOIN" }>,
  ): Promise<void> {
    if (this.hasJoinDeadlineElapsed(socket)) return;
    const verified = this.verifiedBySocket.get(socket);
    if (!verified) {
      this.send(socket, {
        type: "ERROR",
        code: "AUTH_REQUIRED",
        message: "Room token is required before joining",
      });
      return;
    }
    if (
      !event.participantSessionId ||
      event.participantSessionId !== verified.participantSessionId
    ) {
      this.send(socket, {
        type: "ERROR",
        code: "PARTICIPANT_SESSION_MISMATCH",
        message: "Reconnect with the room session issued for this tab.",
      });
      this.releaseAdmission(socket);
      try {
        socket.close(4001, "Room participant session mismatch");
      } catch {
        /* stale socket */
      }
      return;
    }

    const admissionId = this.admissionIdBySocket.get(socket);
		const admission = admissionId
			? this.admission.canJoin(admissionId, Date.now())
			: null;
    if (!admission?.allowed) {
			this.expirePendingAdmission(
				socket,
				this.getSocketAttachment(socket)?.admission.deadlineAt ?? 0,
			);
      return;
    }

    const serverParticipant: Participant = {
      id: verified.sub,
      displayName: verified.displayName || `User ${verified.sub.slice(0, 4)}`,
      avatarUrl: verified.avatarUrl ?? undefined,
      role: verified.role === "host" ? "host" : "viewer",
      cameraEnabled: false,
      mediaSeat: "none",
      syncStatus: "unknown",
      lastSeenAt: Date.now(),
    };

    // Checked before stale-socket replacement so a reconnecting member is never
    // rejected as an extra participant.
    if (!this.room.canAdmit(serverParticipant.id)) {
      this.track("room_full", { role: serverParticipant.role });
      this.send(socket, {
        type: "ERROR",
        code: "ROOM_FULL",
        message: `This watch room is full (max ${this.room.roomCapabilities.maxParticipants} people).`,
      });
      socket.close(4003, "Room is full");
      return;
    }

    const activation = await activateStoredRoomLifecycle(
      this.state.storage,
      Date.now(),
    );
    if (!activation.accepted) {
      if (activation.lifecycle?.status === "ending") {
        this.send(socket, {
          type: "ROOM_ENDED",
          roomId: this.room.roomId,
          endedAt: activation.lifecycle.endedAt,
          reason: "empty_timeout",
        });
        socket.close(4004, "Room is ending");
        return;
      }
      if (activation.lifecycle?.status === "ended") {
				this.send(
					socket,
					roomEndedEvent(
          this.room.roomId,
          endedRoomTombstone(activation.lifecycle),
					),
				);
        socket.close(4004, "Room ended");
        return;
      }
      socket.close(1011, "Room lifecycle state is unavailable");
      return;
    }
    if (this.endedTombstone) {
      this.send(socket, roomEndedEvent(this.room.roomId, this.endedTombstone));
      socket.close(4004, "Room ended");
      return;
    }
    if (this.roomEndInProgress) {
      socket.close(1013, "Room end in progress");
      return;
    }

    const existingSocket = this.socketsByParticipant.get(serverParticipant.id);
    const attachment = this.getSocketAttachment(socket);
    if (!attachment) {
      this.send(socket, {
        type: "ERROR",
        code: "JOIN_COMMIT_FAILED",
				message:
					"Unable to commit this room join. Please reconnect and try again.",
      });
      this.releaseAdmission(socket);
      try {
        socket.close(1011, "Room admission attachment is unavailable");
      } catch {
        /* stale socket */
      }
      return;
    }

    // Keep the existing participant socket and the pending admission intact
    // until both durable writes have succeeded. A failed attachment or room
    // persistence write must leave this socket eligible to retry before its
    // original absolute deadline.
		if (
			this.room.mediaSnapshot &&
			this.room.participants.some(
				(p) =>
					p.id !== serverParticipant.id &&
					p.participantSessionId === event.participantSessionId,
			)
		) {
			this.send(socket, {
				type: "ERROR",
				code: "MEDIA_STALE_SESSION",
				message: "Participant session is already in use",
			});
			return;
		}
    const roomBeforeJoin = this.room.toSnapshot();
		const joined = this.room.join({
			...serverParticipant,
			participantSessionId: event.participantSessionId,
		});
    const commitAt = Date.now();
		const commitAdmission = admissionId
			? this.admission.canJoin(admissionId, commitAt)
			: null;
    if (!commitAdmission?.allowed) {
      this.room = new RoomState(this.room.roomId, undefined, roomBeforeJoin);
      this.expirePendingAdmission(socket, attachment.admission.deadlineAt);
      return;
    }

    const patch: Parameters<typeof updateRoomSocketAttachment>[1] = {
      admission: { ...attachment.admission, joined: true },
      lastSeenAt: commitAt,
      participant: joined,
      participantSessionId: event.participantSessionId,
    };
    if (event.hostingTimeVersion === 1) patch.hostingTimeVersion=1;
    const joinedAttachment = updateRoomSocketAttachment(attachment, patch);

    let closeUnconfirmedHost = false;
    try {
      this.writeSocketAttachment(socket, joinedAttachment);
      this.persistRoomState();
      if (attachment.admission.confirmHostJoin) {
        const confirmed = await confirmWebHostJoin(
          this.env, this.room.roomId, verified.sub, event.participantSessionId,
        ).catch(() => null);
        if (confirmed === false) {
          socket.close(4002, "Host reservation no longer current");
          throw new Error("Host reservation no longer current");
        }
        if (confirmed === null) {
          if (existingSocket) throw new Error("Host admission unavailable");
          // The DB may have committed before the reply was lost. Give this
          // socket normal disconnect cleanup without publishing a first snapshot.
          closeUnconfirmedHost = true;
        }
      }
      await cancelStoredParticipantDisconnectForJoin(
        this.state.storage,
        verified.sub,
        event.participantSessionId,
        reconcileStoredRoomAlarm,
      ).catch(error => {
        if (!attachment.admission.confirmHostJoin || existingSocket) throw error;
        closeUnconfirmedHost = true;
      });
    } catch {
      this.room = new RoomState(this.room.roomId, undefined, roomBeforeJoin);
      try {
        this.writeSocketAttachment(socket, attachment);
        this.persistRoomState();
      } catch {
        this.releaseAdmission(socket);
        try {
          socket.close(1011, "Room join rollback failed");
        } catch {
          /* stale socket */
        }
        return;
      }
      this.send(socket, {
        type: "ERROR",
        code: "JOIN_COMMIT_FAILED",
				message:
					"Unable to commit this room join. Please retry before the join deadline.",
      });
      return;
    }

		const joinedAdmission = admissionId
			? this.admission.join(admissionId, commitAt)
			: null;
    if (!joinedAdmission?.allowed) {
      // `canJoin` above and this call share the same timestamp, so this is only
      // defensive against an unexpected in-memory admission inconsistency.
      this.room = new RoomState(this.room.roomId, undefined, roomBeforeJoin);
      try {
        this.writeSocketAttachment(socket, attachment);
        this.persistRoomState();
      } catch {
        this.releaseAdmission(socket);
        try {
          socket.close(1011, "Room join rollback failed");
        } catch {
          /* stale socket */
        }
        return;
      }
      this.expirePendingAdmission(socket, attachment.admission.deadlineAt);
      return;
    }
    this.clearAdmissionTimeout(socket);

		const existingSessionId =
			existingSocket && existingSocket !== socket
      ? this.sessionIdBySocket.get(existingSocket)
      : undefined;
    if (existingSocket && existingSocket !== socket) {
      this.participantsBySocket.delete(existingSocket);
      this.verifiedBySocket.delete(existingSocket);
      this.sessionIdBySocket.delete(existingSocket);
    }

    // Install the replacement before attempting best-effort retirement of the
    // incumbent. A stale socket can throw from send/close, but it must never
    // prevent the already durable replacement from becoming authoritative.
    this.participantsBySocket.set(socket, joined.id);
    this.socketsByParticipant.set(joined.id, socket);
    this.sessionIdBySocket.set(socket, event.participantSessionId);
    if (closeUnconfirmedHost) {
      socket.close(1011, "Host admission could not be confirmed");
      return;
    }
    // Capture only committed authoritative OPEN sockets. Disconnected grace
    // participants and pre-JOIN admissions are deliberately absent.
    const live = [...this.socketsByParticipant.entries()].flatMap(
      ([userId, current]) => {
        const sessionId = this.sessionIdBySocket.get(current);
        const verified = this.verifiedBySocket.get(current);
        return current.readyState === WebSocket.OPEN &&
          verified?.sub === userId &&
          sessionId
          ? [{ userId, sessionId }]
          : [];
      },
    );
    const evidence = presencePairs(
      this.room.roomId,
      this.room.roomGeneration,
      live,
      Date.now(),
    ).filter((pair) =>
      pair.participants.some((person) => person.userId === joined.id),
    );
    if (evidence.length) {
      await this.state.storage.transaction(async (transaction) => {
        const current = parsePresenceState(
          await transaction.get(ROOM_PRESENCE_STORAGE_KEY),
        );
        await transaction.put(
          ROOM_PRESENCE_STORAGE_KEY,
          coalescePresence(current, evidence, Date.now()),
        );
        await reconcileStoredRoomAlarm(transaction);
      });
      this.startPresenceDelivery();
    }

    if (existingSocket && existingSocket !== socket) {
			const sameSession = existingSessionId === event.participantSessionId;

      try {
        if (sameSession) {
          // Same tab reconnecting: silently retire the stale socket.
          existingSocket.close(4000, "Replaced by a newer Anidachi session");
        } else {
          // A different tab/device took the session over. Tell the displaced
          // socket terminally so it stops instead of reconnect-fighting (one
          // active session). The displaced client suppresses reconnect on this.
          this.track("session_taken_over");
          this.send(existingSocket, {
            type: "ERROR",
            code: "SESSION_TAKEN_OVER",
            message: "This room was opened in another tab or device.",
          });
          existingSocket.close(4002, "Session taken over");
        }
      } catch {
        // The incumbent is no longer authoritative; continue the committed
        // replacement's snapshot/history path even if stale-socket cleanup
        // cannot be observed by the platform.
      }
    }

    this.reconcileRoomUsage(Date.now());
    const lastSeenP2PServerSeq = event.lastSeenP2PServerSeq ?? 0;
    const replayAt = Date.now();
    const p2pResyncRequired = this.p2pSignalBuffer.requiresResyncAfter(
      lastSeenP2PServerSeq,
      replayAt,
    );
    this.send(socket, {
      ...this.currentRoomSnapshot(replayAt),
      ...(p2pResyncRequired ? { p2pResyncRequired: true } : {}),
    });
    await this.publishHostingTime(true);
    await this.sendRoomHistoryAuthority(socket);
    this.replayP2PSignals(socket, joined.id, lastSeenP2PServerSeq, replayAt);
    this.broadcast({ type: "PARTICIPANT_JOINED", participant: joined }, socket);
    if (this.room.mediaSnapshot) this.broadcast(this.currentRoomSnapshot(), socket);
		this.track("join", {
			role: joined.role,
			value: this.room.participants.length,
		});
  }

  private handleReaction(
    socket: WebSocket,
    event: Extract<ClientEvent, { type: "REACTION" }>,
  ): void {
    const userId = this.participantsBySocket.get(socket);
    if (!userId || userId !== event.reaction.userId) {
      this.send(socket, {
        type: "ERROR",
        code: "NOT_PARTICIPANT",
        message: "Only joined room participants can send reactions",
      });
      return;
    }

    this.broadcast({ type: "REACTION", reaction: event.reaction });
  }

  private async handleHostState(
    socket: WebSocket,
    event: Extract<ClientEvent, { type: "HOST_STATE" }>,
  ): Promise<void> {
    const userId = this.participantsBySocket.get(socket);
    const result = userId
      ? this.room.updateHostState(userId, event.state, event.source)
      : {
          accepted: false as const,
          sourceChanged: false as const,
          code: "NOT_HOST" as const,
        };
    if (!result.accepted) {
      const code = result.code;
      this.send(socket, {
        type: "ERROR",
        code,
        message:
          code === "SOURCE_PROVIDER_MISMATCH"
            ? "Source provider does not match the room provider"
            : code === "INVALID_SOURCE"
              ? "Source descriptor is invalid"
              : "Only joined room participants can update playback state",
      });
      return;
    }
    const normalizedState = result.state;
    this.persistRoomState();

    if (result.sourceChanged) {
      try {
        await enqueueStoredRoomSource(
          this.state.storage,
          {
            roomId: this.room.roomId,
            sourceGeneration: this.room.sourceGeneration,
            source: result.durableSource,
          },
          Date.now(),
        );
        this.roomSourceRepairNeeded = false;
      } catch {
        this.roomSourceRepairNeeded = true;
      }
      this.broadcast({
        type: "SOURCE_CHANGED",
        roomId: this.room.roomId,
        roomGeneration: this.room.roomGeneration,
        sourceGeneration: this.room.sourceGeneration,
        serverSeq: this.room.serverSeq,
        serverReceivedAt: Date.now(),
        source: result.source,
				...(result.previousSource
					? { previousSource: result.previousSource }
					: {}),
        hostState: normalizedState,
      });
      this.state.waitUntil(this.runRoomSourceDeliveryExclusively(false));
    } else if (this.roomSourceRepairNeeded) {
      this.state.waitUntil(this.runRoomSourceDeliveryExclusively(false));
    }

    // A gather is a live host command. A reconnect receives only the saved playback state.
    const gather = event.syncGuests && result.source &&
      !("hostSurface" in normalizedState && normalizedState.hostSurface === "catalog") && this.room.currentHostId === userId &&
      this.room.currentDurableSource?.videoFingerprint === normalizedState.videoFingerprint;
    if (gather) this.broadcast({ type: "HOST_STATE", state: normalizedState, syncGuests: true }, socket);

    if (result.sourceChanged) {
      await this.refreshRoomHistoryAuthorities();
    }

    // A host can resolve the series after the guest has already joined this playback.
    if (!result.sourceChanged && result.source?.episodeSeriesId &&
      result.source.episodeSeriesId !== result.previousSource?.episodeSeriesId) {
      this.broadcast(this.currentRoomSnapshot(), socket);
    }
    const identity = event.source?.disneyplusIdentity;
    const previousIdentity = result.previousSource?.disneyplusIdentity;
    if (!result.sourceChanged && identity &&
      (!previousIdentity || disneyPlusHistoryKeys(identity).titleKey !== disneyPlusHistoryKeys(previousIdentity).titleKey)) {
      this.broadcast(this.currentRoomSnapshot(), socket);
    }
    const hboIdentity = event.source?.hbomaxIdentity;
    const previousHboIdentity = result.previousSource?.hbomaxIdentity;
    if (!result.sourceChanged && hboIdentity &&
      (!previousHboIdentity || hboMaxHistoryKeys(hboIdentity).titleKey !== hboMaxHistoryKeys(previousHboIdentity).titleKey)) {
      this.broadcast(this.currentRoomSnapshot(), socket);
    }
    if (!gather) this.broadcast({ type: "HOST_STATE", state: normalizedState }, socket);
  }

  private async refreshRoomHistoryAuthorities(): Promise<void> {
    for (const socket of this.socketsByParticipant.values()) {
      await this.sendRoomHistoryAuthority(socket);
    }
  }

  private async sendRoomHistoryAuthority(socket: WebSocket): Promise<void> {
    if (this.endedTombstone || this.roomEndInProgress) {
      return;
    }

		const lifecycleBeforeSigning = await readStoredRoomLifecycle(
			this.state.storage,
		);
    if (
      lifecycleBeforeSigning?.status === "ending" ||
      lifecycleBeforeSigning?.status === "ended" ||
      this.endedTombstone ||
      this.roomEndInProgress
    ) {
      return;
    }

    const verified = this.verifiedBySocket.get(socket);
    const participantId = this.participantsBySocket.get(socket);
    const participantSessionId = this.sessionIdBySocket.get(socket);
    const attachment = this.getSocketAttachment(socket);
    if (
      !verified ||
      !participantId ||
      !participantSessionId ||
      participantId !== verified.sub ||
      this.socketsByParticipant.get(participantId) !== socket ||
      !this.room.hasParticipant(participantId) ||
      attachment?.participant?.id !== participantId ||
      attachment.participantSessionId !== participantSessionId ||
      attachment.verified.sub !== verified.sub
    ) {
      return;
    }

    const roomGeneration = this.room.roomGeneration;
    const sourceGeneration = this.room.sourceGeneration;
    let attestation: string;
    try {
      attestation = await signRoomHistoryAttestation(
        {
          sub: verified.sub,
          roomId: this.room.roomId,
          participantSessionId,
          roomGeneration,
          sourceGeneration,
        },
        this.env,
      );
    } catch {
      return;
    }

		const lifecycleAfterSigning = await readStoredRoomLifecycle(
			this.state.storage,
		);
    if (
      lifecycleAfterSigning?.status === "ending" ||
      lifecycleAfterSigning?.status === "ended" ||
      this.endedTombstone ||
      this.roomEndInProgress ||
      this.room.roomGeneration !== roomGeneration ||
      this.room.sourceGeneration !== sourceGeneration ||
      this.verifiedBySocket.get(socket)?.sub !== verified.sub ||
      this.participantsBySocket.get(socket) !== participantId ||
      this.sessionIdBySocket.get(socket) !== participantSessionId ||
      this.socketsByParticipant.get(participantId) !== socket
    ) {
      return;
    }

    this.send(socket, {
      type: "ROOM_HISTORY_AUTHORITY",
      roomId: this.room.roomId,
      participantSessionId,
      roomGeneration,
      sourceGeneration,
      attestation,
    });
  }

  private handlePlaybackCommand(
    socket: WebSocket,
    event: Extract<ClientEvent, { type: "PLAY" | "PAUSE" | "SEEK" }>,
  ): void {
    const userId = this.participantsBySocket.get(socket);
		if (
			!userId ||
			userId !== event.byUserId ||
			!this.room.canControlPlayback(userId)
		) {
      this.send(socket, {
        type: "ERROR",
        code: "NOT_PARTICIPANT",
        message: "Only joined room participants can control playback",
      });
      return;
    }

    this.broadcast(event, socket);
  }

  private handleCamera(
    socket: WebSocket,
    event: Extract<ClientEvent, { type: "CAMERA_ON" | "CAMERA_OFF" }>,
  ): void {
    const userId = this.participantsBySocket.get(socket);
    if (!userId || this.socketsByParticipant.get(userId) !== socket || userId !== event.userId) {
      this.send(socket, {
        type: "ERROR",
        code: "NOT_PARTICIPANT",
        message: "Only joined room participants can update their camera",
      });
      return;
    }

    const wantsCamera = event.type === "CAMERA_ON";
    if (wantsCamera && !this.room.canEnableCamera(userId)) {
      this.send(socket, {
        type: "ERROR",
        code:
          this.room.roomCapabilities.maxMediaSeats === 0
            ? "MEDIA_UNAVAILABLE"
            : "MEDIA_SEAT_REQUIRED",
        message:
          this.room.roomCapabilities.maxMediaSeats === 0
            ? "This room does not include live media seats."
            : "Join live media before turning on camera.",
      });
      return;
    }

    const participant = this.room.setCamera(userId, wantsCamera);
    if (!participant) {
      return;
    }

    const attachment = this.getSocketAttachment(socket);
    if (attachment) {
      this.writeSocketAttachment(
        socket,
        updateRoomSocketAttachment(attachment, {
          lastSeenAt: Date.now(),
          participant,
        }),
      );
    }
    this.persistRoomState();
    this.broadcast(this.currentRoomSnapshot());
  }

  private handleMediaSeat(
    socket: WebSocket,
    event: Extract<
      ClientEvent,
      {
        type:
          | "MEDIA_JOIN_REQUEST"
          | "MEDIA_JOIN_CANCEL"
          | "MEDIA_SEAT_LEAVE"
          | "MEDIA_SEAT_GRANT"
          | "MEDIA_SEAT_REVOKE";
      }
    >,
  ): void {
		if (this.room.mediaSnapshot) {
			this.send(socket, {
				type: "ERROR",
				code: "ROOM_UPDATE_REQUIRED",
				message: "Use independent media intents",
			});
			return;
		}
    const userId = this.participantsBySocket.get(socket);
    if (!userId) {
      this.send(socket, {
        type: "ERROR",
        code: "NOT_PARTICIPANT",
        message: "Only joined room participants can update live media seats",
      });
      return;
    }

    if (event.type === "MEDIA_JOIN_REQUEST") {
      if (event.userId !== userId) {
        this.send(socket, {
          type: "ERROR",
          code: "NOT_PARTICIPANT",
          message: "Participants can only request their own live media seat",
        });
        return;
      }
      const participant = this.room.requestMediaSeat(userId);
      this.writeParticipantAttachment(socket, participant);
      this.persistRoomState();
      this.broadcast(this.currentRoomSnapshot());
      return;
    }

    if (event.type === "MEDIA_JOIN_CANCEL") {
      if (event.userId !== userId) {
        this.send(socket, {
          type: "ERROR",
          code: "NOT_PARTICIPANT",
          message: "Participants can only cancel their own live media request",
        });
        return;
      }
      const participant = this.room.cancelMediaSeatRequest(userId);
      this.writeParticipantAttachment(socket, participant);
      this.persistRoomState();
      this.broadcast(this.currentRoomSnapshot());
      return;
    }

    if (event.type === "MEDIA_SEAT_LEAVE") {
      if (event.userId !== userId) {
        this.send(socket, {
          type: "ERROR",
          code: "NOT_PARTICIPANT",
          message: "Participants can only leave their own live media seat",
        });
        return;
      }
      const participant = this.room.leaveMediaSeat(userId);
      this.writeParticipantAttachment(socket, participant);
      this.persistRoomState();
      this.broadcast(this.currentRoomSnapshot());
      return;
    }

    const result =
      event.type === "MEDIA_SEAT_GRANT"
        ? this.room.grantMediaSeat(event.targetUserId, userId)
        : this.room.revokeMediaSeat(event.targetUserId, userId);

    if (!result.accepted) {
			this.send(
				socket,
				mediaSeatError(result.code, this.room.roomCapabilities.maxMediaSeats),
			);
      return;
    }

    const targetSocket = this.socketsByParticipant.get(result.participant.id);
    if (targetSocket) {
      this.writeParticipantAttachment(targetSocket, result.participant);
    }
    this.persistRoomState();
    this.broadcast(this.currentRoomSnapshot());
  }

  private isCurrentMediaSignalPair(socket: WebSocket, event: Extract<ClientEvent, { type: "P2P_SIGNAL" }>): boolean {
    const sender = this.participantsBySocket.get(socket);
    const target = this.socketsByParticipant.get(event.toUserId);
    return Boolean(sender && sender === event.fromUserId && this.socketsByParticipant.get(sender) === socket &&
      socket.readyState === WebSocket.OPEN && target?.readyState === WebSocket.OPEN &&
      event.roomId === this.room.roomId &&
      (event.roomGeneration === undefined || event.roomGeneration === this.room.roomGeneration) &&
      (event.sourceGeneration === undefined || event.sourceGeneration === this.room.sourceGeneration) &&
      this.room.canSignal(sender, event.toUserId) &&
      (event.signal.kind !== "voice-start" || this.room.mediaFor(sender)?.microphoneGranted));
  }

  private handleP2PSignal(
    socket: WebSocket,
    event: Extract<ClientEvent, { type: "P2P_SIGNAL" }>,
  ): Promise<void> {
		const previous =
			this.p2pSignalOperationsBySocket.get(socket) ?? Promise.resolve();
    const operation = previous
      .catch(() => undefined)
      .then(() => this.handleP2PSignalInOrder(socket, event));
    this.p2pSignalOperationsBySocket.set(socket, operation);
    return operation.finally(() => {
      if (this.p2pSignalOperationsBySocket.get(socket) === operation) {
        this.p2pSignalOperationsBySocket.delete(socket);
      }
    });
  }

  private async handleP2PSignalInOrder(
    socket: WebSocket,
    event: Extract<ClientEvent, { type: "P2P_SIGNAL" }>,
  ): Promise<void> {
    const senderId = this.participantsBySocket.get(socket);
    if (this.room.mediaSnapshot && !this.isCurrentMediaSignalPair(socket, event)) {
      this.send(socket, { type: "ERROR", code: "INVALID_P2P_SIGNAL", message: "Media pair is no longer authorized" }); return;
    }
    if (
      !senderId ||
      senderId !== event.fromUserId ||
			!this.room.canSignal(senderId, event.toUserId) ||
			(this.room.mediaSnapshot &&
				event.signal.kind === "voice-start" &&
				!this.room.mediaFor(senderId)?.microphoneGranted)
    ) {
      this.send(socket, {
        type: "ERROR",
        code: "INVALID_P2P_SIGNAL",
        message: "P2P signals can only be sent between live media participants",
      });
      return;
    }

    const authorizedRoomGeneration = this.room.roomGeneration;
    const authorizedSourceGeneration = this.room.sourceGeneration;

    this.p2pSignalBuffer.prune(Date.now());
    if (this.p2pSignalBuffer.hasSeen(event)) {
      return;
    }

    const keys = workerJwtKeys(this.env);
    const replayHash = (key: string) => createPrivacySafeHmacId(
      key, "anidachi:p2p-replay-dedupe:v1", [getP2PSignalDedupeKey(event)],
    );
    const [dedupeHash, priorHash] = await Promise.all([
      replayHash(keys.active),
      keys.alternate ? replayHash(keys.alternate) : undefined,
    ]);
    if (
      this.endedTombstone ||
      (this.room.mediaSnapshot && !this.isCurrentMediaSignalPair(socket, event)) ||
      this.participantsBySocket.get(socket) !== senderId ||
      this.socketsByParticipant.get(senderId) !== socket ||
      this.room.roomGeneration !== authorizedRoomGeneration ||
      this.room.sourceGeneration !== authorizedSourceGeneration ||
			!this.room.canSignal(senderId, event.toUserId) ||
			(this.room.mediaSnapshot &&
				event.signal.kind === "voice-start" &&
				!this.room.mediaFor(senderId)?.microphoneGranted)
    ) {
      return;
    }
    if (
      this.persistedP2PDedupeHashes.has(dedupeHash) ||
      (priorHash && this.persistedP2PDedupeHashes.has(priorHash))
    ) {
      return;
    }

    const serverReceivedAt = Date.now();
    this.p2pSignalBuffer.prune(serverReceivedAt);
    if (this.p2pSignalBuffer.hasSeen(event)) {
      return;
    }

    const forwarded: BufferedP2PSignalEvent = {
      ...event,
      roomGeneration: this.room.roomGeneration,
      serverReceivedAt,
      serverSeq: this.nextP2PServerSeq++,
      sourceGeneration: this.room.sourceGeneration,
    };

    const buffered = addP2PSignalForDispatch(
      this.p2pSignalBuffer,
      forwarded,
      forwarded.serverReceivedAt,
    );
    if (!buffered) {
      return;
    }
    writeStoredP2PReplayMetadata(
      this.state.storage,
      createStoredP2PReplayMetadata(buffered, dedupeHash),
      forwarded.serverReceivedAt,
    );
    this.persistP2PState();
    const target = this.socketsByParticipant.get(event.toUserId);
    if (!target) {
      console.log(
        JSON.stringify({
          event: "p2p.signal.buffered_offline_target",
          serverSeq: buffered.serverSeq,
          signalKind: event.signal.kind,
        }),
      );
      return;
    }

    this.track("p2p_signal");
    this.send(target, buffered);
  }

  private replayP2PSignals(
    socket: WebSocket,
    participantId: string,
    afterServerSeq: number,
    now = Date.now(),
  ): void {
    const replay = this.p2pSignalBuffer
      .replayFor(participantId, afterServerSeq, now, {
        roomGeneration: this.room.roomGeneration,
        sourceGeneration: this.room.sourceGeneration,
      })
      .filter((event) => this.room.canSignal(event.fromUserId, participantId));
    for (const event of replay) {
      this.send(socket, event);
    }

    if (replay.length > 0) {
      this.track("p2p_replay", { value: replay.length });
      console.log(
        JSON.stringify({
          event: "p2p.signal.replay",
          afterServerSeq,
          replayed: replay.length,
        }),
      );
    }
  }

  private async handleParticipantDeparture(
    command: InternalRoomDepartureCommand,
  ): Promise<Response> {
    if (this.endedTombstone) {
      return departureResponse("room_ended");
    }

    const currentSocket = this.socketsByParticipant.get(command.userId);
    const currentSessionId = currentSocket
      ? this.sessionIdBySocket.get(currentSocket)
      : undefined;
    let pending: PendingParticipantDisconnect | undefined;
    if (currentSocket) {
      if (currentSessionId !== command.participantSessionId) {
        return departureResponse("stale");
      }
			pending =
				(await this.beginParticipantDisconnect(
        currentSocket,
        command.requestedAt,
				)) ?? undefined;
      try {
        currentSocket.close(1000, "Participant left the room");
      } catch {
        /* the exact session is already detached */
      }
    } else {
      const stored = await readStoredParticipantDisconnects(this.state.storage);
      pending = stored?.records.find(
        (record) =>
          record.userId === command.userId &&
          record.participantSessionId === command.participantSessionId,
      );
    }
    if (!pending) return departureResponse("stale");
		this.releaseMediaReservation(command.userId, command.participantSessionId);

    const expedited = await expediteStoredParticipantDisconnect(
      this.state.storage,
      command.userId,
      command.participantSessionId,
      command.requestedAt,
      reconcileStoredRoomAlarm,
    );
    if (expedited === "stale") return departureResponse("stale");
    const attempt = await claimStoredParticipantDisconnect(
      this.state.storage,
      command.userId,
      command.participantSessionId,
      command.requestedAt,
      reconcileStoredRoomAlarm,
      true,
    );
    if (!attempt) return departureResponse("stale");

    if (attempt.role === "host") {
      const response = await this.endRoomExclusive({
        endedAt: attempt.departureAt,
        reason: "host_disconnected",
      });
      return response.ok ? departureResponse("room_ended") : response;
    }

    try {
      const outcome = await this.deliverGuestParticipantDeparture(attempt);
      return departureResponse(outcome);
    } catch {
      return Response.json(
        {
          error: "PARTICIPANT_DEPARTURE_CALLBACK_FAILED",
          message: "Participant departure callback failed",
          retryable: true,
        },
        { status: 502 },
      );
    }
  }

  private async handleParticipantDetach(
    command: InternalRoomDetachCommand,
  ): Promise<Response> {
    if (this.endedTombstone) return detachResponse("stale");

    const currentSocket = this.socketsByParticipant.get(command.userId);
    const currentSessionId = currentSocket
      ? this.sessionIdBySocket.get(currentSocket)
      : undefined;
    let pending: PendingParticipantDisconnect | undefined;
    if (currentSocket) {
      if (currentSessionId !== command.participantSessionId) {
        return detachResponse("stale");
      }
      if (this.verifiedBySocket.get(currentSocket)?.role === "host") {
        return Response.json(
          { error: "HOST_DETACH_FORBIDDEN" },
          { status: 409 },
        );
      }
			pending =
				(await this.beginParticipantDisconnect(
        currentSocket,
        command.requestedAt,
				)) ?? undefined;
      try {
        currentSocket.close(1000, "Participant left the room");
      } catch {
        /* exact live state is already detached */
      }
    } else {
      const stored = await readStoredParticipantDisconnects(this.state.storage);
      pending = stored?.records.find(
        (record) =>
          record.userId === command.userId &&
          record.participantSessionId === command.participantSessionId,
      );
    }
    if (!pending) return detachResponse("stale");
		this.releaseMediaReservation(command.userId, command.participantSessionId);
    if (pending.role === "host") {
			return Response.json({ error: "HOST_DETACH_FORBIDDEN" }, { status: 409 });
    }

    await acknowledgeStoredParticipantDisconnect(
      this.state.storage,
      command.userId,
      command.participantSessionId,
      reconcileStoredRoomAlarm,
    );
    return detachResponse("detached");
  }

	private releaseMediaReservation(userId: string, sessionId: string): void {
		const participant = this.room.participants.find((p) => p.id === userId);
		if (
			this.room.mediaSnapshot &&
			participant?.participantSessionId === sessionId &&
			participant.connected === false
		) {
			this.room.leave(userId);
			this.persistRoomState();
			this.broadcast({ type: "PARTICIPANT_LEFT", participant });
			this.broadcast(this.currentRoomSnapshot());
		}
	}
  private async deliverGuestParticipantDeparture(
    record: PendingParticipantDisconnect,
  ): Promise<"departed" | "stale"> {
		this.releaseMediaReservation(record.userId, record.participantSessionId);
    const outcome = await notifyWebParticipantDeparted(
      this.env,
      this.room.roomId,
      record.userId,
      {
        roomId: this.room.roomId,
        userId: record.userId,
        participantSessionId: record.participantSessionId,
        departedAt: record.departureAt,
      },
    );
    await acknowledgeStoredParticipantDisconnect(
      this.state.storage,
      record.userId,
      record.participantSessionId,
      reconcileStoredRoomAlarm,
    );
    return outcome;
  }

  private handleClose(socket: WebSocket): Promise<void> {
		return this.runRoomEndExclusively(() => this.handleCloseExclusive(socket));
  }

  private async handleCloseExclusive(socket: WebSocket): Promise<void> {
    if (this.terminalIntent || this.endedTombstone) return;
    await this.beginParticipantDisconnect(socket, Date.now());
  }

  private async beginParticipantDisconnect(
    socket: WebSocket,
    disconnectedAt: number,
  ): Promise<PendingParticipantDisconnect | null> {
    const participantId = this.participantsBySocket.get(socket);
    const verified = this.verifiedBySocket.get(socket);
    const participantSessionId = this.sessionIdBySocket.get(socket);
    const isCurrent = Boolean(
      participantId && this.socketsByParticipant.get(participantId) === socket,
    );
    this.releaseAdmission(socket);
    this.verifiedBySocket.delete(socket);
    this.sessionIdBySocket.delete(socket);
    if (verified && !this.hasSocketForSubject(verified.sub)) {
      this.rateLimitersBySubject.releaseSubject(verified.sub);
    }
    if (!participantId || !isCurrent) {
      this.participantsBySocket.delete(socket);
      return null;
    }
    if (
      !verified ||
      verified.sub !== participantId ||
      !participantSessionId ||
      participantSessionId !== verified.participantSessionId
    ) {
      throw new Error("Joined socket is missing participant session authority");
    }

    const pending = createParticipantDisconnect({
      userId: participantId,
      role: verified.role,
      participantSessionId,
      disconnectedAt,
    });
    await storeParticipantDisconnect(
      this.state.storage,
      pending,
      // Disconnected users leave live occupancy immediately, so rapid guest
      // turnover can legitimately exceed the simultaneous seat cap.
      MAX_PERSISTED_PARTICIPANT_DISCONNECTS,
      reconcileStoredRoomAlarm,
    );

    this.participantsBySocket.delete(socket);
    this.socketsByParticipant.delete(participantId);
		const participant = this.room.mediaSnapshot
			? this.room.disconnect(participantId)
			: this.room.leave(participantId);
    this.persistRoomState();
    this.reconcileRoomUsage(Date.now());
    this.track("ws_close", { value: this.room.participants.length });
    await this.publishHostingTime();

    if (participant) {
			if (!this.room.mediaSnapshot)
      this.broadcast({ type: "PARTICIPANT_LEFT", participant });
      this.broadcast(this.currentRoomSnapshot());
    }
    if (this.participantsBySocket.size === 0 && !this.endedTombstone) {
      await markStoredRoomEmpty(this.state.storage, Date.now());
      if (this.participantsBySocket.size > 0) {
        await activateStoredRoomLifecycle(this.state.storage, Date.now());
      }
    }
    return pending;
  }

  private send(socket: WebSocket, event: ServerEvent): void {
    try {
      socket.send(encode(event));
			if (event.type === "ROOM_SNAPSHOT" && this.room.mediaSnapshot)
				socket.send(encode(this.room.mediaSnapshot));
    } catch {
      this.state.waitUntil(this.handleClose(socket));
    }
  }

  private broadcast(event: ServerEvent, except?: WebSocket): void {
    for (const socket of this.socketsByParticipant.values()) {
      if (socket !== except) {
        this.send(socket, event);
      }
    }
  }

	private writeParticipantAttachment(
		socket: WebSocket,
		participant: Participant | null,
	): void {
    if (!participant) {
      return;
    }
    const attachment = this.getSocketAttachment(socket);
    if (!attachment) {
      return;
    }
    this.writeSocketAttachment(
      socket,
      updateRoomSocketAttachment(attachment, {
        lastSeenAt: Date.now(),
        participant,
      }),
    );
  }
}

function departureResponse(
  outcome: "departed" | "room_ended" | "stale",
): Response {
  return Response.json({ ok: true, outcome });
}

function detachResponse(
  outcome: RoomDetachAcknowledgement["outcome"],
): Response {
  const acknowledgement: RoomDetachAcknowledgement = { ok: true, outcome };
  return Response.json(acknowledgement);
}

function mediaSeatError(
  code: "MEDIA_SEATS_FULL" | "NOT_HOST" | "NOT_PARTICIPANT",
  maxMediaSeats: number,
): ServerEvent {
  if (code === "NOT_HOST") {
    return {
      type: "ERROR",
      code,
      message: "Only the host can manage live media seats",
    };
  }
  if (code === "NOT_PARTICIPANT") {
    return {
      type: "ERROR",
      code,
      message: "Live media participant was not found",
    };
  }
  return {
    type: "ERROR",
    code,
    message:
      maxMediaSeats === 0
        ? "This room does not include live media seats."
        : `This room has no free live media seats (max ${maxMediaSeats}).`,
  };
}

function readBearerToken(authorization: string | undefined): string | null {
  const match = authorization?.match(/^Bearer\s+([^\s]+)$/i);
  return match?.[1] ?? null;
}

export default { fetch: app.fetch, scheduled } satisfies ExportedHandler<Env>;
