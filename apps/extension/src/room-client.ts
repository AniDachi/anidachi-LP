import type { Free20Request } from "./free20-abuse-client";
import type { RoomHostingTimeScope } from "./room-hosting-time";
import {
  ActiveRoomConflictResponseSchema,
  PrimeMarketplaceSchema,
  type PrimeMarketplace,
  RoomLobbyProviderSchema,
  type RoomLobbyProvider,
  ACCOUNT_HOSTING_OWNER_HEADER,
  FREE20_CLIENT_HEADER,
  FREE20_CLIENT_VERSION,
  ClientEventSchema,
  HOST_SUBSCRIPTION_REQUIRED,
  ROOM_CONNECT_REQUEST_TIMEOUT_MS,
  RoomSessionAdmissionInputSchema,
  RoomCodeSchema,
  RoomCapabilitiesSchema,
  RoomMediaCapabilitiesSchema,
  type RoomMediaCapabilities,
  type RoomMediaKind,
  ServerEventSchema,
  canonicalizeRoomSourceUrl,
  isLegacyRoomSourceFingerprintAlias,
  type ActiveRoomConflictResponse,
  type ClientEvent,
  type MediaIntent,
  type Participant,
  type RoomCapabilities,
  type RoomHistoryAuthority,
  type ServerEvent,
} from "@anidachi/protocol";
import { RoomMediaSession } from "./room-media-session";
import { API_WS_BASE, WEB_HTTP_BASE } from "./constants";
import { logDebug, roomEventDebugSnapshot } from "./debug-log";
import type { RoomSendDisposition, SignalingTransportReady } from "./media-types";
import {
  departExactRoomSession,
  type RoomTabDepartureDependencies,
  type RoomTabDepartureOutcome,
} from "./room-departure";
import {
  acknowledgeRoomDepartureAdmissionHandoff,
  claimRoomDepartureAdmissionHandoffCleanup,
  isRoomDepartureRetryOperation,
  markRoomDepartureAdmissionHandoff,
  requestRoomDepartureAdmissionCleanup,
  renewRoomDepartureAdmissionIntent,
  retryRoomDepartureAdmission,
  settleRoomDepartureAdmission,
  type RoomDepartureRetryAttemptOutcome,
  type RoomDepartureRetryIdentity,
  type RoomDepartureRetryOperation,
} from "./room-departure-retry";
import {
  issuePrivilegedRoomAuthority,
  reservePrivilegedRoomAuthorityForTab,
  type IssuedRoomAuthorityInput,
  type PrivilegedOverlayIntentDependencies,
  type PrivilegedOverlayContext,
} from "./privileged-overlay-intent";
import {
  captureRoomSessionIdentity,
  clearRoomSessionForDepartureIfMatch,
  confirmRoomSessionForTab,
  discardPreparedRoomSessionIfMatch,
  isPreparedRoomSession,
  loadRoomSessionForTab,
  retainPreparedRoomSessionForDepartureRetry,
  roomSessionIdentityMatches,
  type PreparedRoomSession,
  type RoomSessionBackgroundDependencies,
  type RoomSessionRecord,
} from "./room-session-storage";

export { ROOM_CONNECT_REQUEST_TIMEOUT_MS };

type ConfirmedAdmissionDepartureOutcome = Extract<
  RoomTabDepartureOutcome,
  "active-room-changed" | "already_departed" | "departed" | "room_ended" | "stale"
>;

export type RoomAdmissionCompletion =
  | { kind: "cleanup-confirmed"; outcome: ConfirmedAdmissionDepartureOutcome }
  | { kind: "cleanup-failed"; outcome: RoomTabDepartureOutcome }
  | { kind: "cleanup-superseded" }
  | { kind: "not-cancelled" };

export interface RoomAdmissionCleanupOwnership {
  operation: RoomDepartureRetryOperation;
  owned: boolean;
}

interface RoomAdmissionReservation {
  readonly completion: Promise<RoomAdmissionCompletion>;
  readonly identity: RoomDepartureRetryIdentity;
  readonly operationPersisted: Promise<RoomDepartureRetryOperation>;
  readonly participantSessionId: string;
  readonly requestCleanup: (
    operation: RoomDepartureRetryOperation,
  ) => Promise<boolean>;
  readonly retryCleanup: (
    operation: RoomDepartureRetryOperation,
  ) => Promise<RoomDepartureRetryAttemptOutcome>;
  readonly sequence: number;
  readonly tabId: number;
  cancelled: boolean;
  explicitDepartureObserver: boolean;
  intentPersistenceConfirmed: boolean;
  cleanupIntentPersisted: Promise<RoomAdmissionCleanupOwnership> | null;
  settled: boolean;
  resolve(result: RoomAdmissionCompletion): void;
}

export interface RoomAdmissionCancellation {
  completion: Promise<RoomAdmissionCompletion>;
  intentPersisted: Promise<RoomAdmissionCleanupOwnership>;
  retryCleanup(
    operation: RoomDepartureRetryOperation,
  ): Promise<RoomDepartureRetryAttemptOutcome>;
}

export class RoomAdmissionFence {
  private readonly currentByTab = new Map<number, RoomAdmissionReservation>();
  private nextSequence = 0;

  begin(
    tabId: number,
    identity: RoomDepartureRetryIdentity,
    renewIntent: (
      identity: RoomDepartureRetryIdentity,
    ) => Promise<RoomDepartureRetryOperation> = renewRoomDepartureAdmissionIntent,
    requestCleanup: (
      operation: RoomDepartureRetryOperation,
    ) => Promise<boolean> = requestRoomDepartureAdmissionCleanup,
    retryCleanup: (
      operation: RoomDepartureRetryOperation,
    ) => Promise<RoomDepartureRetryAttemptOutcome> = retryRoomDepartureAdmission,
  ): RoomAdmissionReservation {
    const previous = this.currentByTab.get(tabId);
    if (previous && !previous.settled) {
      this.cancelReservation(previous, false);
    }
    if (this.nextSequence >= Number.MAX_SAFE_INTEGER) {
      throw new Error("Room admission sequence is exhausted");
    }
    let resolve!: (result: RoomAdmissionCompletion) => void;
    const completion = new Promise<RoomAdmissionCompletion>((nextResolve) => {
      resolve = nextResolve;
    });
    const reservation: RoomAdmissionReservation = {
      cancelled: false,
      cleanupIntentPersisted: null,
      completion,
      explicitDepartureObserver: false,
      identity,
      intentPersistenceConfirmed: false,
      operationPersisted: renewIntent(identity),
      participantSessionId: identity.participantSessionId,
      requestCleanup,
      retryCleanup,
      resolve,
      sequence: ++this.nextSequence,
      settled: false,
      tabId,
    };
    this.currentByTab.set(tabId, reservation);
    return reservation;
  }

  cancel(
    tabId: number,
    participantSessionId: string,
  ): RoomAdmissionCancellation | null {
    const current = this.currentByTab.get(tabId);
    if (
      !current ||
      current.settled ||
      current.participantSessionId !== participantSessionId
    ) {
      return null;
    }
    return this.cancelReservation(current, true);
  }

  cancelAny(tabId: number): Promise<RoomAdmissionCleanupOwnership> | null {
    const current = this.currentByTab.get(tabId);
    if (current && !current.settled) {
      return this.cancelReservation(current, false).intentPersisted;
    }
    return null;
  }

  isCurrent(reservation: RoomAdmissionReservation): boolean {
    return (
      !reservation.cancelled &&
      !reservation.settled &&
      this.currentByTab.get(reservation.tabId) === reservation
    );
  }

  finish(
    reservation: RoomAdmissionReservation,
    result: RoomAdmissionCompletion,
  ): void {
    if (reservation.settled) return;
    reservation.settled = true;
    if (this.currentByTab.get(reservation.tabId) === reservation) {
      this.currentByTab.delete(reservation.tabId);
    }
    reservation.resolve(result);
  }

  private cancelReservation(
    reservation: RoomAdmissionReservation,
    explicitDepartureObserver: boolean,
  ): RoomAdmissionCancellation {
    reservation.cancelled = true;
    if (explicitDepartureObserver) reservation.explicitDepartureObserver = true;
    reservation.cleanupIntentPersisted ??= reservation.operationPersisted.then(
      async (operation) => {
        const owned = await reservation.requestCleanup(operation);
        reservation.intentPersistenceConfirmed = owned;
        return { operation, owned };
      },
    );
    return {
      completion: reservation.completion,
      intentPersisted: reservation.cleanupIntentPersisted,
      retryCleanup: reservation.retryCleanup,
    };
  }
}

const defaultRoomAdmissionFence = new RoomAdmissionFence();

export function cancelRoomAdmissionForDeparture(
  tabId: number,
  participantSessionId: string,
  fence: RoomAdmissionFence = defaultRoomAdmissionFence,
): RoomAdmissionCancellation | null {
  return fence.cancel(tabId, participantSessionId);
}

export function cancelRoomAdmissionForTab(
  tabId: number,
  fence: RoomAdmissionFence = defaultRoomAdmissionFence,
): Promise<RoomAdmissionCleanupOwnership> | null {
  return fence.cancelAny(tabId);
}

export type RoomConnectionStatus = "idle" | "connecting" | "connected" | "closed" | "error";

export interface RoomClientOptions {
  /** Local invitation hint for the extension transport. Never part of JOIN. */
  roomCode?: string;
  roomId: string;
  roomToken: string;
  participant: Participant;
  videoFingerprint: string;
  lastSeenP2PServerSeq?: number;
  participantSessionId: string;
  reconnect?: boolean;
  onEvent: (event: ServerEvent) => void;
  onRestoredChat?: (reaction: Extract<ServerEvent, {type: "REACTION"}>["reaction"]) => void;
  onRestoredHostingTime?: (scope: RoomHostingTimeScope) => void;
  onStatus: (status: RoomConnectionStatus) => void;
  onHistoryAuthority?: (authority: RoomHistoryAuthority | null) => void;
  onTerminalClose?: (code: number) => void;
  onTransportReady?: (ready: SignalingTransportReady) => void;
  admissionHandoff?: RoomAdmissionHandoff;
  acknowledgeAdmissionHandoff?: (
    handoff: RoomAdmissionHandoff,
  ) => Promise<boolean>;
}

/** Free-plan daily quota summary attached to room API responses (PD2). */
export interface RoomQuotaSummary {
  remainingSeconds: number;
  resetAt: string;
}

export interface CreatedRoom {
  roomCode?: string;
  roomId: string;
  roomToken: string;
  shareableLink: string;
  /** True when an idempotent retry returned the already-created room. */
  reused?: boolean;
  capabilities?: RoomCapabilities | RoomMediaCapabilities;
  quota?: RoomQuotaSummary | null;
  /** Background-issued per-tab authority for privileged room actions. */
  privilegedRoomAuthority?: PrivilegedOverlayContext | null;
}

export interface AdmittedRoom extends CreatedRoom {
  roomSession: RoomSessionRecord;
}

export interface CreateRoomInput {
  lobbyProvider?: RoomLobbyProvider;
  lobbyMarketplace?: PrimeMarketplace;
  sourceUrl?: string;
  primeNavigation?: import("@anidachi/protocol").PrimeNavigation;
  videoFingerprint?: string;
  title?: string | null;
  showId?: string;
  episodeId?: string;
  /** Per-click idempotency key; retries with the same id reuse the room. */
  clientRequestId?: string;
}

/** Room API error that keeps the machine-readable code across the bridge. */
export class RoomApiError extends Error {
  readonly activeRoom?: ActiveRoomConflictResponse["activeRoom"];
  readonly code?: string;
  readonly resetAt?: string;
  readonly status?: number;

  constructor(
    message: string,
    code?: string,
    resetAt?: string,
    status?: number,
    activeRoom?: ActiveRoomConflictResponse["activeRoom"],
  ) {
    super(message);
    this.name = "RoomApiError";
    this.code = code;
    this.resetAt = resetAt;
    this.status = status;
    this.activeRoom = activeRoom;
  }
}

export function isQuotaExhaustedError(error: unknown): error is RoomApiError {
  return error instanceof RoomApiError && error.code === "QUOTA_EXHAUSTED";
}

export function isHostingSubscriptionRequiredError(error: unknown): error is RoomApiError {
  return error instanceof RoomApiError && error.status === 403 && error.code === HOST_SUBSCRIPTION_REQUIRED;
}

export function isActiveRoomConflictError(error: unknown): error is RoomApiError & {
  activeRoom: ActiveRoomConflictResponse["activeRoom"];
} {
  return error instanceof RoomApiError &&
    error.code === "ACTIVE_ROOM_CONFLICT" &&
    error.status === 409 &&
    error.activeRoom !== undefined;
}

export function isTerminalRoomJoinError(error: unknown): error is RoomApiError {
  return (
    error instanceof RoomApiError &&
    error.code !== "QUOTA_EXHAUSTED" &&
    (error.status === 403 || error.status === 404 || error.status === 426 || error.code === "ROOM_UPDATE_REQUIRED")
  );
}

const ROOM_HTTP_MESSAGE_TYPE = "ANIDACHI_ROOM_HTTP";
export const ROOM_ADMISSION_HANDOFF_MESSAGE_TYPE =
  "ANIDACHI_ROOM_ADMISSION_HANDOFF" as const;
const ROOM_KEEPALIVE_INTERVAL_MS = 20_000;
const ROOM_KEEPALIVE_TIMEOUT_MS = 45_000;
const ROOM_ADMISSION_HANDOFF_ACK_INITIAL_DELAY_MS = 250;
const ROOM_ADMISSION_HANDOFF_ACK_MAX_DELAY_MS = 4_000;
const HIBERNATION_KEEPALIVE_PING = "ping";
const HIBERNATION_KEEPALIVE_PONG = "pong";
export const ROOM_SESSION_TAKEN_OVER_CLOSE_CODE = 4002;
export const ROOM_FULL_CLOSE_CODE = 4003;
export const ROOM_ENDED_CLOSE_CODE = 4004;

const roomAuthorityRequestSequenceByTab = new Map<number, number>();
let nextRoomAuthorityRequestSequence = 0;

export function isTerminalRoomCloseCode(code: number): boolean {
  return (
    code === ROOM_SESSION_TAKEN_OVER_CLOSE_CODE ||
    code === ROOM_FULL_CLOSE_CODE ||
    code === ROOM_ENDED_CLOSE_CODE
  );
}

export type RoomHttpCommand = "create-room" | "connect-room";

export type RoomAdmissionHandoff = RoomDepartureRetryOperation & {
  tabId: number;
};

export type RoomAdmissionHandoffRequest = {
  type: typeof ROOM_ADMISSION_HANDOFF_MESSAGE_TYPE;
  command: "acknowledge";
  handoff: RoomAdmissionHandoff;
};

export type RoomAdmissionHandoffResponse =
  | { ok: true; acknowledged: boolean }
  | { ok: false; error: string };

export type RoomHttpMessage =
  | {
      type: typeof ROOM_HTTP_MESSAGE_TYPE;
      command: "create-room";
      accessToken: string;
      roomSession: PreparedRoomSession;
      input?: CreateRoomInput;
    }
  | {
      type: typeof ROOM_HTTP_MESSAGE_TYPE;
      command: "connect-room";
      expectedLobby?: RoomLobbyProvider;
      accessToken: string;
      roomId: string;
      roomSession: PreparedRoomSession;
    }
  ;

export type RoomHttpMessageResponse =
  | { ok: true; room: AdmittedRoom }
  | {
      ok: true;
      connection: {
        roomToken: string;
        capabilities?: RoomCapabilities | RoomMediaCapabilities;
        quota?: RoomQuotaSummary | null;
        privilegedRoomAuthority?: PrivilegedOverlayContext | null;
        roomSession: RoomSessionRecord;
        admissionHandoff?: RoomAdmissionHandoff;
      };
    }
  | { ok: true; ended: { endedAt: string | null } }
  | {
      ok: false;
      error: string;
      code?: string;
      resetAt?: string;
      status?: number;
      activeRoom?: ActiveRoomConflictResponse["activeRoom"];
    };

export function buildRoomWebSocketUrl(roomId: string, roomToken: string): string {
  const url = new URL(`${API_WS_BASE}/ws/${encodeURIComponent(roomId)}`);
  url.searchParams.set("roomToken", roomToken);
  return url.toString();
}

export function createWebsiteRoomHeaders(accessToken: string): Record<string, string> {
  return {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };
}

async function websiteRoomHttpError(response: Response, fallback: string): Promise<RoomApiError> {
  const body = (await response.json().catch(() => null)) as {
    error?: unknown;
    message?: unknown;
    code?: unknown;
    resetAt?: unknown;
  } | null;
  const conflict = response.status === 409
    ? ActiveRoomConflictResponseSchema.safeParse(body)
    : null;
  const detail =
    (typeof body?.message === "string" && body.message) ||
    (typeof body?.error === "string" && body.error) ||
    (typeof body?.code === "string" && body.code) ||
    fallback;

  return new RoomApiError(
    `${detail} (${response.status})`,
    typeof body?.code === "string" ? body.code : undefined,
    typeof body?.resetAt === "string" ? body.resetAt : undefined,
    response.status,
    conflict?.success ? conflict.data.activeRoom : undefined,
  );
}

function parseQuotaSummary(value: unknown): RoomQuotaSummary | null {
  if (typeof value !== "object" || value === null) return null;
  const quota = value as Record<string, unknown>;
  if (typeof quota.remainingSeconds !== "number" || typeof quota.resetAt !== "string") {
    return null;
  }
  return { remainingSeconds: quota.remainingSeconds, resetAt: quota.resetAt };
}

function parseRoomCapabilities(value: unknown): RoomCapabilities | RoomMediaCapabilities | undefined {
  if (value === undefined || value === null) return undefined;
  const parsed = RoomCapabilitiesSchema.or(RoomMediaCapabilitiesSchema).safeParse(value);
  return parsed.success ? parsed.data : undefined;
}

function isCreateRoomInput(value: unknown): value is CreateRoomInput {
  if (value === undefined) return true;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const input = value as Record<string, unknown>;
  return (
    (input.lobbyMarketplace === undefined || (input.lobbyProvider === "primevideo" && PrimeMarketplaceSchema.safeParse(input.lobbyMarketplace).success)) &&
    (input.lobbyProvider === undefined || RoomLobbyProviderSchema.safeParse(input.lobbyProvider).success) &&
    (input.sourceUrl === undefined || typeof input.sourceUrl === "string") &&
    (input.videoFingerprint === undefined || typeof input.videoFingerprint === "string") &&
    (input.title === undefined || input.title === null || typeof input.title === "string") &&
    (input.showId === undefined || typeof input.showId === "string") &&
    (input.episodeId === undefined || typeof input.episodeId === "string") &&
    (input.clientRequestId === undefined || typeof input.clientRequestId === "string")
  );
}

export function createRoomHttpMessage(
  accessToken: string,
  roomSession: PreparedRoomSession,
  input?: CreateRoomInput,
): RoomHttpMessage {
  return {
    type: ROOM_HTTP_MESSAGE_TYPE,
    command: "create-room",
    accessToken,
    roomSession,
    input,
  };
}

export function connectRoomHttpMessage(
  roomId: string,
  accessToken: string,
  roomSession: PreparedRoomSession,
  expectedLobby?: RoomLobbyProvider,
): RoomHttpMessage {
  return {
    type: ROOM_HTTP_MESSAGE_TYPE,
    command: "connect-room",
    ...(expectedLobby && { expectedLobby }),
    roomId,
    accessToken,
    roomSession,
  };
}

export function isRoomHttpMessage(value: unknown): value is RoomHttpMessage {
  if (typeof value !== "object" || value === null) return false;
  const message = value as Partial<RoomHttpMessage>;
  if (message.type !== ROOM_HTTP_MESSAGE_TYPE) return false;
  if (message.command === "create-room") {
    return typeof message.accessToken === "string" &&
      isPreparedRoomSession(message.roomSession) &&
      isCreateRoomInput(message.input);
  }
  if (message.command === "connect-room") {
    return typeof message.accessToken === "string" &&
      (message.expectedLobby === undefined || RoomLobbyProviderSchema.safeParse(message.expectedLobby).success) &&
      typeof message.roomId === "string" &&
      isPreparedRoomSession(message.roomSession) &&
      message.roomSession.roomId === message.roomId;
  }
  return false;
}

export function roomAdmissionHandoffMessage(
  handoff: RoomAdmissionHandoff,
): RoomAdmissionHandoffRequest {
  if (!isRoomDepartureRetryOperation(handoff)) {
    throw new Error("Invalid room admission handoff");
  }
  if (!Number.isInteger(handoff.tabId) || handoff.tabId < 0) {
    throw new Error("Invalid room admission handoff tab");
  }
  return {
    type: ROOM_ADMISSION_HANDOFF_MESSAGE_TYPE,
    command: "acknowledge",
    handoff,
  };
}

export function isRoomAdmissionHandoffMessage(
  value: unknown,
): value is RoomAdmissionHandoffRequest {
  if (typeof value !== "object" || value === null) return false;
  const message = value as Partial<RoomAdmissionHandoffRequest>;
  return message.type === ROOM_ADMISSION_HANDOFF_MESSAGE_TYPE &&
    message.command === "acknowledge" &&
    isRoomDepartureRetryOperation(message.handoff) &&
    typeof message.handoff === "object" &&
    message.handoff !== null &&
    Number.isInteger((message.handoff as Partial<RoomAdmissionHandoff>).tabId) &&
    ((message.handoff as Partial<RoomAdmissionHandoff>).tabId ?? -1) >= 0;
}

type RoomContextRequest = { ownerUserId: string; request: Free20Request };

export async function createWebsiteRoomFromApi(
  accessToken: string,
  participantSessionId: string,
  input?: CreateRoomInput,
  contextRequest?: RoomContextRequest,
): Promise<CreatedRoom> {
  const admission = RoomSessionAdmissionInputSchema.parse({ participantSessionId });
  const normalizedInput = normalizeCreateRoomInput(input);
  logDebug("room.http", "create website room request", {
    webHttpBase: WEB_HTTP_BASE,
    hasSourceUrl: Boolean(normalizedInput?.sourceUrl),
    videoFingerprint: normalizedInput?.videoFingerprint,
  });
  const response = await (contextRequest?.request ?? fetch)(new URL("/api/rooms", WEB_HTTP_BASE), {
    method: "POST",
    headers: { ...createWebsiteRoomHeaders(accessToken), "X-Anidachi-Media-Protocol": "3", [FREE20_CLIENT_HEADER]: String(FREE20_CLIENT_VERSION), ...(contextRequest ? { [ACCOUNT_HOSTING_OWNER_HEADER]: contextRequest.ownerUserId } : {}) },
    body: JSON.stringify({
      ...(normalizedInput ?? {}),
      participantSessionId: admission.participantSessionId,
    }),
  });

  if (!response.ok) {
    logDebug("room.http", "create website room failed", { status: response.status });
    throw await websiteRoomHttpError(response, "Failed to create website room");
  }

  const payload = (await response.json()) as {
    roomId: string;
    roomCode?: unknown;
    roomToken?: unknown;
    shareableLink?: unknown;
    reused?: unknown;
    capabilities?: unknown;
    mediaCapabilities?: unknown;
    quota?: unknown;
  };
  if (typeof payload.roomToken !== "string" || typeof payload.shareableLink !== "string") {
    throw new Error("Website room response is missing roomToken or shareableLink");
  }

  logDebug("room.http", "create website room success", {
    roomId: payload.roomId,
    reused: payload.reused === true,
  });
  const roomCode = RoomCodeSchema.safeParse(payload.roomCode).data;
  return {
    ...(roomCode ? { roomCode } : {}),
    roomId: payload.roomId,
    roomToken: payload.roomToken,
    shareableLink: payload.shareableLink,
    reused: payload.reused === true,
    capabilities: parseRoomCapabilities(payload.mediaCapabilities) ?? parseRoomCapabilities(payload.capabilities),
    quota: parseQuotaSummary(payload.quota),
  };
}

function normalizeCreateRoomInput(input?: CreateRoomInput): CreateRoomInput | undefined {
  if (!input) return undefined;
  const { sourceUrl, videoFingerprint } = input;
  if (sourceUrl === undefined && videoFingerprint === undefined) return input;
  if (sourceUrl === undefined || videoFingerprint === undefined) {
    throw invalidCreateRoomSourceError();
  }

  const canonical = canonicalizeRoomSourceUrl(sourceUrl);
  if (
    !canonical.ok ||
    (
      videoFingerprint !== canonical.source.videoFingerprint &&
      !isLegacyRoomSourceFingerprintAlias(sourceUrl, videoFingerprint)
    )
  ) {
    throw invalidCreateRoomSourceError();
  }
  return {
    ...input,
    sourceUrl: canonical.source.sourceUrl,
    videoFingerprint: canonical.source.videoFingerprint,
  };
}

function invalidCreateRoomSourceError(): RoomApiError {
  return new RoomApiError("Invalid room source", "INVALID_SOURCE");
}

export async function connectWebsiteRoomFromApi(
  roomId: string,
  accessToken: string,
  participantSessionId: string,
  contextRequest?: RoomContextRequest,
  expectedLobby?: RoomLobbyProvider,
): Promise<{
  roomToken: string;
  capabilities?: RoomCapabilities | RoomMediaCapabilities;
  quota?: RoomQuotaSummary | null;
}> {
  const admission = RoomSessionAdmissionInputSchema.parse({ participantSessionId });
  logDebug("room.http", "connect website room request", { webHttpBase: WEB_HTTP_BASE, roomId });
  const abortController = new AbortController();
  const timeoutId = setTimeout(
    () => abortController.abort(),
    ROOM_CONNECT_REQUEST_TIMEOUT_MS,
  );
  let response: Response;
  try {
    response = await (contextRequest?.request ?? fetch)(
      new URL(`/api/rooms/${encodeURIComponent(roomId)}/connect`, WEB_HTTP_BASE),
      {
        method: "POST",
        headers: { ...createWebsiteRoomHeaders(accessToken), "X-Anidachi-Media-Protocol": "3", [FREE20_CLIENT_HEADER]: String(FREE20_CLIENT_VERSION), ...(contextRequest ? { [ACCOUNT_HOSTING_OWNER_HEADER]: contextRequest.ownerUserId } : {}) },
        body: JSON.stringify({ ...admission, ...(expectedLobby && { expectedLobby }) }),
        signal: abortController.signal,
      },
    );

    if (!response.ok) {
      logDebug("room.http", "connect website room failed", { roomId, status: response.status });
      throw await websiteRoomHttpError(response, "Failed to connect website room");
    }

    const payload = (await response.json()) as {
      roomToken?: unknown;
      capabilities?: unknown;
      mediaCapabilities?: unknown;
      quota?: unknown;
    };
    if (typeof payload.roomToken !== "string") {
      throw new Error("Website room connect response is missing roomToken");
    }
    return {
      roomToken: payload.roomToken,
      capabilities: parseRoomCapabilities(payload.mediaCapabilities) ?? parseRoomCapabilities(payload.capabilities),
      quota: parseQuotaSummary(payload.quota),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function endWebsiteRoomFromApi(
  roomId: string,
  accessToken: string,
): Promise<{ endedAt: string | null }> {
  logDebug("room.http", "end website room request", { webHttpBase: WEB_HTTP_BASE, roomId });
  const response = await fetch(
    new URL(`/api/rooms/${encodeURIComponent(roomId)}/end`, WEB_HTTP_BASE),
    {
      method: "POST",
      headers: createWebsiteRoomHeaders(accessToken),
    },
  );

  if (!response.ok) {
    logDebug("room.http", "end website room failed", { roomId, status: response.status });
    throw await websiteRoomHttpError(response, "Failed to end room");
  }

  const payload = (await response.json()) as { endedAt?: unknown };
  return { endedAt: typeof payload.endedAt === "string" ? payload.endedAt : null };
}

export interface RoomHttpBackgroundDependencies {
  request?: Free20Request;
  issueAuthority?: (
    input: IssuedRoomAuthorityInput,
    sender: { tab?: { id?: number } },
    dependencies?: PrivilegedOverlayIntentDependencies,
  ) => Promise<PrivilegedOverlayContext | null>;
  authorityDependencies?: PrivilegedOverlayIntentDependencies;
  authorityRequestSequences?: Map<number, number>;
  roomSessionDependencies?: RoomSessionBackgroundDependencies;
  admissionFence?: RoomAdmissionFence;
  cancelledAdmissionDepartureDependencies?: RoomTabDepartureDependencies;
  confirmRoomSession?: (
    tabId: number,
    prepared: PreparedRoomSession,
    roomId: string,
    dependencies?: RoomSessionBackgroundDependencies,
  ) => Promise<RoomSessionRecord | null>;
  discardPreparedRoomSession?: (
    tabId: number,
    prepared: PreparedRoomSession,
    dependencies?: RoomSessionBackgroundDependencies,
  ) => Promise<boolean>;
  renewCancelledAdmissionDepartureIntent?: (
    identity: RoomDepartureRetryIdentity,
  ) => Promise<RoomDepartureRetryOperation>;
  requestCancelledAdmissionCleanup?: (
    operation: RoomDepartureRetryOperation,
  ) => Promise<boolean>;
  markAdmissionHandoff?: (
    operation: RoomDepartureRetryOperation,
  ) => Promise<boolean>;
  acknowledgeAdmissionHandoff?: (
    operation: RoomDepartureRetryOperation,
  ) => Promise<boolean>;
  claimAdmissionHandoffCleanup?: (
    identity: RoomDepartureRetryIdentity,
  ) => Promise<RoomDepartureRetryOperation | null>;
  settleCancelledAdmissionDeparture?: (
    operation: RoomDepartureRetryOperation,
  ) => Promise<RoomDepartureRetryAttemptOutcome>;
  retryCancelledAdmissionDeparture?: (
    operation: RoomDepartureRetryOperation,
  ) => Promise<RoomDepartureRetryAttemptOutcome>;
}

export async function handleRoomHttpMessage(
  message: RoomHttpMessage,
  sender: { tab?: { id?: number } } = {},
  dependencies: RoomHttpBackgroundDependencies = {},
): Promise<RoomHttpMessageResponse> {
  const senderTabId = sender.tab?.id;
  const admissionFence = dependencies.admissionFence ?? defaultRoomAdmissionFence;
  const admissionReservation =
    message.command === "connect-room" &&
    Number.isInteger(senderTabId) &&
    (senderTabId ?? -1) >= 0
      ? admissionFence.begin(
          senderTabId as number,
          {
            roomId: message.roomId,
            ownerUserId: message.roomSession.ownerUserId,
            participantSessionId: message.roomSession.participantSessionId,
          },
          dependencies.renewCancelledAdmissionDepartureIntent ??
            (dependencies.cancelledAdmissionDepartureDependencies
              ? async (identity) => ({ ...identity, generation: 1 })
              : renewRoomDepartureAdmissionIntent),
          dependencies.requestCancelledAdmissionCleanup ??
            (dependencies.cancelledAdmissionDepartureDependencies ||
                dependencies.renewCancelledAdmissionDepartureIntent
              ? async () => true
              : requestRoomDepartureAdmissionCleanup),
          dependencies.retryCancelledAdmissionDeparture ??
            (dependencies.cancelledAdmissionDepartureDependencies
              ? (operation) =>
                  departExactRoomSession(
                    {
                      version: 1,
                      revision: 1,
                      roomId: operation.roomId,
                      ownerUserId: operation.ownerUserId,
                      participantSessionId: operation.participantSessionId,
                      cameraEnabled: false,
                      voiceMode: "push-to-talk",
                    },
                    dependencies.cancelledAdmissionDepartureDependencies,
                  )
              : retryRoomDepartureAdmission),
        )
      : null;
  const admissionRecord =
    message.command === "connect-room"
      ? roomSessionRecordForAdmission(message.roomSession, message.roomId)
      : null;
  let admissionRequestConfirmedSettled = false;
  let admissionFinished = false;
  let admissionHandoff: RoomAdmissionHandoff | null = null;
  let shouldDiscardPrepared = true;
  const authorityRequest = reserveRoomAuthorityRequest(sender, dependencies.authorityRequestSequences);
  const usesPersistentAuthority = dependencies.issueAuthority === undefined;
  const authorityReservation =
    authorityRequest && usesPersistentAuthority
      ? reservePrivilegedRoomAuthorityForTab(authorityRequest.tabId, {
          sessionStorage: dependencies.authorityDependencies?.sessionStorage,
        }).then(
          (authorityGeneration) => ({ ok: true as const, authorityGeneration }),
          (error: unknown) => ({ ok: false as const, error }),
        )
      : Promise.resolve({
          ok: true as const,
          authorityGeneration: authorityRequest?.sequence ?? null,
        });
  const issueAuthority = dependencies.issueAuthority ?? issuePrivilegedRoomAuthority;
  const issueCurrentAuthority = async (
    input: Omit<IssuedRoomAuthorityInput, "authorityGeneration">,
  ) => {
    const reservation = await authorityReservation;
    if (!reservation.ok) throw reservation.error;
    if (usesPersistentAuthority && reservation.authorityGeneration === null) return null;
    if (!isCurrentRoomAuthorityRequest(authorityRequest, dependencies.authorityRequestSequences)) {
      return null;
    }
    return issueAuthority(
      {
        ...input,
        authorityGeneration: reservation.authorityGeneration ?? 1,
      },
      sender,
      {
        ...dependencies.authorityDependencies,
        isAuthorityRequestCurrent: () =>
          isCurrentRoomAuthorityRequest(authorityRequest, dependencies.authorityRequestSequences),
      },
    );
  };
  try {
    if (admissionReservation) {
      // The persisted generation owns every later cleanup decision. Do not
      // let the Web admission begin until this same-identity successor has
      // invalidated all older local operations.
      await admissionReservation.operationPersisted;
    }
    if (message.command === "create-room") {
      const room = await createWebsiteRoomFromApi(
        message.accessToken,
        message.roomSession.participantSessionId,
        message.input,
        dependencies.request ? { request: dependencies.request, ownerUserId: message.roomSession.ownerUserId } : undefined,
      );
      const roomSession = await confirmPreparedRoomSessionForSender(
        sender,
        message.roomSession,
        room.roomId,
        dependencies.roomSessionDependencies,
        dependencies.confirmRoomSession,
      );
      if (!roomSession) {
        throw new RoomApiError(
          "This room action was replaced by a newer tab action.",
          "STALE_ROOM_SESSION",
          undefined,
          409,
        );
      }
      const privilegedRoomAuthority = await issueCurrentAuthority({
        roomId: room.roomId,
        roomToken: room.roomToken,
      });
      return {
        ok: true,
        room: { ...room, privilegedRoomAuthority, roomSession },
      };
    }
    const connection = await connectWebsiteRoomFromApi(
      message.roomId,
      message.accessToken,
      message.roomSession.participantSessionId,
      dependencies.request ? { request: dependencies.request, ownerUserId: message.roomSession.ownerUserId } : undefined,
      message.expectedLobby,
    );
    admissionRequestConfirmedSettled = true;
    const roomSession = await confirmPreparedRoomSessionForSender(
      sender,
      message.roomSession,
      message.roomId,
      dependencies.roomSessionDependencies,
      dependencies.confirmRoomSession,
    );
    if (
      !roomSession ||
      (admissionReservation && !admissionFence.isCurrent(admissionReservation))
    ) {
      const cancelledRecord =
        roomSession ?? roomSessionRecordForAdmission(message.roomSession, message.roomId);
      if (admissionReservation) {
        const cleanup = await cleanupCancelledRoomAdmission(
          cancelledRecord,
          admissionReservation,
          dependencies,
        );
        const disposition = await ownCancelledAdmissionCleanupFailure(
          senderTabId as number,
          message.roomSession,
          cancelledRecord,
          admissionReservation,
          cleanup,
          dependencies,
        );
        shouldDiscardPrepared = disposition.shouldDiscardPrepared;
        admissionFence.finish(admissionReservation, cleanup);
        await clearUnobservedCancelledAdmission(
          senderTabId as number,
          cancelledRecord,
          admissionReservation,
          cleanup,
          disposition.backgroundOwnsDeparture,
          dependencies,
        );
        admissionFinished = true;
      }
      throw new RoomApiError(
        "This room action was replaced by a newer tab action.",
        "STALE_ROOM_SESSION",
        undefined,
        409,
      );
    }
    const privilegedRoomAuthority = await issueCurrentAuthority({
      roomId: message.roomId,
      roomToken: connection.roomToken,
    });
    if (admissionReservation && !admissionFence.isCurrent(admissionReservation)) {
      const cleanup = await cleanupCancelledRoomAdmission(
        roomSession,
        admissionReservation,
        dependencies,
      );
      const disposition = await ownCancelledAdmissionCleanupFailure(
        senderTabId as number,
        message.roomSession,
        roomSession,
        admissionReservation,
        cleanup,
        dependencies,
      );
      shouldDiscardPrepared = disposition.shouldDiscardPrepared;
      admissionFence.finish(admissionReservation, cleanup);
      await clearUnobservedCancelledAdmission(
        senderTabId as number,
        roomSession,
        admissionReservation,
        cleanup,
        disposition.backgroundOwnsDeparture,
        dependencies,
      );
      admissionFinished = true;
      throw new RoomApiError(
        "This room action was replaced by a newer tab action.",
        "STALE_ROOM_SESSION",
        undefined,
        409,
      );
    }
    if (admissionReservation) {
      const operation = await admissionReservation.operationPersisted;
      const handoffMarked = await (
        dependencies.markAdmissionHandoff
          ? dependencies.markAdmissionHandoff(operation)
          : dependencies.cancelledAdmissionDepartureDependencies ||
              dependencies.renewCancelledAdmissionDepartureIntent
            ? Promise.resolve(true)
            : markRoomDepartureAdmissionHandoff(operation)
      ).catch(() => false);
      if (!handoffMarked || !admissionFence.isCurrent(admissionReservation)) {
        const cleanup = await cleanupCancelledRoomAdmission(
          roomSession,
          admissionReservation,
          dependencies,
        );
        const disposition = await ownCancelledAdmissionCleanupFailure(
          senderTabId as number,
          message.roomSession,
          roomSession,
          admissionReservation,
          cleanup,
          dependencies,
        );
        shouldDiscardPrepared = disposition.shouldDiscardPrepared;
        admissionFence.finish(admissionReservation, cleanup);
        await clearUnobservedCancelledAdmission(
          senderTabId as number,
          roomSession,
          admissionReservation,
          cleanup,
          disposition.backgroundOwnsDeparture,
          dependencies,
        );
        admissionFinished = true;
        throw new RoomApiError(
          "This room action was replaced by a newer tab action.",
          "STALE_ROOM_SESSION",
          undefined,
          409,
        );
      }
      admissionHandoff = {
        ...operation,
        tabId: senderTabId as number,
      };
      admissionFence.finish(admissionReservation, { kind: "not-cancelled" });
      admissionFinished = true;
    }
    return {
      ok: true,
      connection: {
        ...connection,
        privilegedRoomAuthority,
        roomSession,
        ...(admissionHandoff ? { admissionHandoff } : {}),
      },
    };
  } catch (error) {
    if (admissionReservation && admissionRecord && !admissionFinished) {
      const completion = admissionFence.isCurrent(admissionReservation)
        ? { kind: "not-cancelled" as const }
        : admissionRequestConfirmedSettled
          ? await cleanupCancelledRoomAdmission(
              admissionRecord,
              admissionReservation,
              dependencies,
            )
          : await retryAmbiguousCancelledRoomAdmission(
              admissionRecord,
              admissionReservation,
              dependencies,
            );
      const disposition = await ownCancelledAdmissionCleanupFailure(
        senderTabId as number,
        message.roomSession,
        admissionRecord,
        admissionReservation,
        completion,
        dependencies,
      );
      shouldDiscardPrepared = disposition.shouldDiscardPrepared;
      admissionFence.finish(admissionReservation, completion);
      await clearUnobservedCancelledAdmission(
        senderTabId as number,
        admissionRecord,
        admissionReservation,
        completion,
        disposition.backgroundOwnsDeparture,
        dependencies,
      );
      admissionFinished = true;
    }
    if (shouldDiscardPrepared) {
      await discardPreparedRoomSessionForSender(
        sender,
        message.roomSession,
        dependencies.roomSessionDependencies,
        dependencies.discardPreparedRoomSession,
      );
    }
    const reservation = await authorityReservation;
    const responseError = reservation.ok ? error : reservation.error;
    if (responseError instanceof RoomApiError) {
      return {
        ok: false,
        error: responseError.message,
        code: responseError.code,
        resetAt: responseError.resetAt,
        status: responseError.status,
        activeRoom: responseError.activeRoom,
      };
    }
    return {
      ok: false,
      error: responseError instanceof Error ? responseError.message : "Room request failed",
    };
  }
}

async function ownCancelledAdmissionCleanupFailure(
  tabId: number,
  prepared: PreparedRoomSession,
  record: RoomSessionRecord,
  reservation: RoomAdmissionReservation,
  completion: RoomAdmissionCompletion,
  dependencies: RoomHttpBackgroundDependencies,
): Promise<{
  backgroundOwnsDeparture: boolean;
  shouldDiscardPrepared: boolean;
}> {
  if (completion.kind === "cleanup-superseded") {
    return { backgroundOwnsDeparture: false, shouldDiscardPrepared: true };
  }
  if (completion.kind !== "cleanup-failed") {
    return { backgroundOwnsDeparture: false, shouldDiscardPrepared: true };
  }

  if (reservation.explicitDepartureObserver) {
    try {
      await retainPreparedRoomSessionForDepartureRetry(
        tabId,
        prepared,
        record.roomId,
        dependencies.roomSessionDependencies,
      );
      return { backgroundOwnsDeparture: false, shouldDiscardPrepared: true };
    } catch {
      return { backgroundOwnsDeparture: false, shouldDiscardPrepared: false };
    }
  }

  if (reservation.intentPersistenceConfirmed) {
    return { backgroundOwnsDeparture: true, shouldDiscardPrepared: true };
  }
  return { backgroundOwnsDeparture: false, shouldDiscardPrepared: false };
}

async function cleanupCancelledRoomAdmission(
  record: RoomSessionRecord,
  reservation: RoomAdmissionReservation,
  dependencies: RoomHttpBackgroundDependencies,
): Promise<RoomAdmissionCompletion> {
  let cleanup: RoomAdmissionCleanupOwnership | null;
  try {
    cleanup = await reservation.cleanupIntentPersisted;
  } catch {
    return { kind: "cleanup-failed", outcome: "failed" };
  }
  if (!cleanup) return { kind: "cleanup-failed", outcome: "failed" };
  if (!cleanup.owned) return { kind: "cleanup-superseded" };
  const outcome = await (
    dependencies.settleCancelledAdmissionDeparture
      ? dependencies.settleCancelledAdmissionDeparture(cleanup.operation)
      : dependencies.cancelledAdmissionDepartureDependencies
        ? departExactRoomSession(
            record,
            dependencies.cancelledAdmissionDepartureDependencies,
          )
        : settleRoomDepartureAdmission(cleanup.operation)
  ).catch(() => "failed" as const);
  if (outcome === "operation-superseded") {
    return { kind: "cleanup-superseded" };
  }
  if (!isConfirmedAdmissionDepartureOutcome(outcome)) {
    return { kind: "cleanup-failed", outcome };
  }
  return { kind: "cleanup-confirmed", outcome };
}

async function retryAmbiguousCancelledRoomAdmission(
  record: RoomSessionRecord,
  reservation: RoomAdmissionReservation,
  dependencies: RoomHttpBackgroundDependencies,
): Promise<RoomAdmissionCompletion> {
  let cleanup: RoomAdmissionCleanupOwnership | null;
  try {
    cleanup = await reservation.cleanupIntentPersisted;
  } catch {
    return { kind: "cleanup-failed", outcome: "failed" };
  }
  if (!cleanup) return { kind: "cleanup-failed", outcome: "failed" };
  if (!cleanup.owned) return { kind: "cleanup-superseded" };
  const outcome = await (
    dependencies.retryCancelledAdmissionDeparture
      ? dependencies.retryCancelledAdmissionDeparture(cleanup.operation)
      : dependencies.cancelledAdmissionDepartureDependencies
        ? departExactRoomSession(
            record,
            dependencies.cancelledAdmissionDepartureDependencies,
          )
        : retryRoomDepartureAdmission(cleanup.operation)
  ).catch(() => "failed" as const);
  if (outcome === "operation-superseded") {
    return { kind: "cleanup-superseded" };
  }
  // A terminal result cannot confirm quiescence yet: the bounded Web request
  // may still commit after this exact attempt.
  return { kind: "cleanup-failed", outcome };
}

async function clearUnobservedCancelledAdmission(
  tabId: number,
  record: RoomSessionRecord,
  reservation: RoomAdmissionReservation,
  completion: RoomAdmissionCompletion,
  backgroundOwnsDeparture: boolean,
  dependencies: RoomHttpBackgroundDependencies,
): Promise<void> {
  if (
    reservation.explicitDepartureObserver ||
    (completion.kind !== "cleanup-confirmed" && !backgroundOwnsDeparture)
  ) {
    return;
  }
  await clearRoomSessionForDepartureIfMatch(
    tabId,
    record,
    dependencies.roomSessionDependencies,
  ).catch(() => false);
}

function roomSessionRecordForAdmission(
  prepared: PreparedRoomSession,
  roomId: string,
): RoomSessionRecord {
  return {
    version: prepared.version,
    revision: 1,
    roomId,
    ownerUserId: prepared.ownerUserId,
    participantSessionId: prepared.participantSessionId,
    cameraEnabled: false,
    voiceMode: "push-to-talk",
  };
}

function isConfirmedAdmissionDepartureOutcome(
  outcome: RoomTabDepartureOutcome,
): outcome is ConfirmedAdmissionDepartureOutcome {
  return (
    outcome === "departed" ||
    outcome === "room_ended" ||
    outcome === "already_departed" ||
    outcome === "stale"
  );
}

async function confirmPreparedRoomSessionForSender(
  sender: { tab?: { id?: number } },
  prepared: PreparedRoomSession,
  roomId: string,
  dependencies: RoomSessionBackgroundDependencies | undefined,
  confirm: RoomHttpBackgroundDependencies["confirmRoomSession"],
): Promise<RoomSessionRecord | null> {
  const tabId = sender.tab?.id;
  if (!Number.isInteger(tabId) || (tabId ?? -1) < 0) {
    throw new Error("Room admission is missing a sender tab");
  }
  return (confirm ?? confirmRoomSessionForTab)(
    tabId as number,
    prepared,
    roomId,
    dependencies,
  );
}

async function discardPreparedRoomSessionForSender(
  sender: { tab?: { id?: number } },
  prepared: PreparedRoomSession,
  dependencies: RoomSessionBackgroundDependencies | undefined,
  discard: RoomHttpBackgroundDependencies["discardPreparedRoomSession"],
): Promise<void> {
  const tabId = sender.tab?.id;
  if (!Number.isInteger(tabId) || (tabId ?? -1) < 0) return;
  await (discard ?? discardPreparedRoomSessionIfMatch)(
    tabId as number,
    prepared,
    dependencies,
  ).catch(() => false);
}

export function clearRoomAuthorityRequestForTab(
  tabId: number,
  sequences: Map<number, number> = roomAuthorityRequestSequenceByTab,
): void {
  sequences.delete(tabId);
}

function reserveRoomAuthorityRequest(
  sender: { tab?: { id?: number } },
  sequences: Map<number, number> | undefined,
): { tabId: number; sequence: number } | null {
  const tabId = sender.tab?.id;
  if (!Number.isInteger(tabId) || (tabId ?? -1) < 0) return null;
  const target = sequences ?? roomAuthorityRequestSequenceByTab;
  if (nextRoomAuthorityRequestSequence >= Number.MAX_SAFE_INTEGER) {
    throw new Error("Room authority request sequence is exhausted");
  }
  const sequence = ++nextRoomAuthorityRequestSequence;
  target.set(tabId as number, sequence);
  return { tabId: tabId as number, sequence };
}

function isCurrentRoomAuthorityRequest(
  reservation: { tabId: number; sequence: number } | null,
  sequences: Map<number, number> | undefined,
): boolean {
  if (!reservation) return true;
  return (sequences ?? roomAuthorityRequestSequenceByTab).get(reservation.tabId) === reservation.sequence;
}

async function sendRoomHttpMessage(message: RoomHttpMessage): Promise<RoomHttpMessageResponse> {
  return chrome.runtime.sendMessage(message);
}

function assertRoomHttpResponse(
  response: RoomHttpMessageResponse | null | undefined,
): RoomHttpMessageResponse {
  if (!response || typeof response !== "object") {
    throw new Error("Room bridge did not return a response");
  }
  return response;
}

function bridgeError(response: Extract<RoomHttpMessageResponse, { ok: false }>): RoomApiError {
  return new RoomApiError(
    response.error,
    response.code,
    response.resetAt,
    response.status,
    response.activeRoom,
  );
}

export async function createRoom(
  accessToken: string,
  roomSession: PreparedRoomSession,
  input?: CreateRoomInput,
): Promise<AdmittedRoom> {
  logDebug("room.http", "create room through background bridge", { webHttpBase: WEB_HTTP_BASE });
  const response = assertRoomHttpResponse(
    await sendRoomHttpMessage(createRoomHttpMessage(accessToken, roomSession, input)),
  );
  if (!response.ok) throw bridgeError(response);
  if (!("room" in response)) throw new Error("Room bridge response is missing room");
  return response.room;
}

export async function connectWebsiteRoom(
  roomId: string,
  accessToken: string,
  roomSession: PreparedRoomSession,
  expectedLobby?: RoomLobbyProvider,
): Promise<{
  roomToken: string;
  capabilities?: RoomCapabilities | RoomMediaCapabilities;
  quota?: RoomQuotaSummary | null;
  privilegedRoomAuthority?: PrivilegedOverlayContext | null;
  roomSession: RoomSessionRecord;
  admissionHandoff?: RoomAdmissionHandoff;
}> {
  logDebug("room.http", "connect room through background bridge", {
    webHttpBase: WEB_HTTP_BASE,
    roomId,
  });
  const response = assertRoomHttpResponse(
    await sendRoomHttpMessage(connectRoomHttpMessage(roomId, accessToken, roomSession, expectedLobby)),
  );
  if (!response.ok) throw bridgeError(response);
  if (!("connection" in response)) throw new Error("Room bridge response is missing connection");
  return response.connection;
}

export async function acknowledgeRoomAdmissionHandoff(
  handoff: RoomAdmissionHandoff,
): Promise<boolean> {
  const response = await chrome.runtime.sendMessage<
    RoomAdmissionHandoffRequest,
    RoomAdmissionHandoffResponse
  >(roomAdmissionHandoffMessage(handoff));
  return response?.ok === true && response.acknowledged;
}

export async function handleRoomAdmissionHandoffMessage(
  message: RoomAdmissionHandoffRequest,
  sender: { tab?: { id?: number } },
  dependencies: RoomHttpBackgroundDependencies = {},
): Promise<RoomAdmissionHandoffResponse> {
  const tabId = sender.tab?.id;
  if (!Number.isInteger(tabId) || (tabId ?? -1) < 0) {
    return { ok: false, error: "Room admission handoff is missing a sender tab" };
  }
  if (message.handoff.tabId !== tabId) {
    return { ok: true, acknowledged: false };
  }
  try {
    const current = await loadRoomSessionForTab(
      tabId as number,
      dependencies.roomSessionDependencies,
    );
    if (
      !current ||
      !roomSessionIdentityMatches(current, {
        version: 1,
        roomId: message.handoff.roomId,
        ownerUserId: message.handoff.ownerUserId,
        participantSessionId: message.handoff.participantSessionId,
      })
    ) {
      return { ok: true, acknowledged: false };
    }
    const acknowledged = await (
      dependencies.acknowledgeAdmissionHandoff ??
      acknowledgeRoomDepartureAdmissionHandoff
    )(message.handoff);
    return { ok: true, acknowledged };
  } catch {
    return { ok: false, error: "Room admission handoff failed" };
  }
}

export async function cleanupRoomAdmissionHandoffForTab(
  tabId: number,
  dependencies: Pick<
    RoomHttpBackgroundDependencies,
    | "claimAdmissionHandoffCleanup"
    | "roomSessionDependencies"
    | "settleCancelledAdmissionDeparture"
  > = {},
): Promise<RoomDepartureRetryAttemptOutcome | "no-handoff"> {
  const current = await loadRoomSessionForTab(
    tabId,
    dependencies.roomSessionDependencies,
  );
  const identity = captureRoomSessionIdentity(current);
  if (!identity) return "no-handoff";
  const operation = await (
    dependencies.claimAdmissionHandoffCleanup ??
    claimRoomDepartureAdmissionHandoffCleanup
  )(identity);
  if (!operation) return "no-handoff";
  return (
    dependencies.settleCancelledAdmissionDeparture ??
    settleRoomDepartureAdmission
  )(operation);
}


export class RoomClient {
  media: RoomMediaSession | null = null;
  private mediaParticipants = new Map<string, Participant>();

  setMediaSeat(targetUserId: string, enabled: boolean): RoomSendDisposition {
    const sessionId = this.mediaParticipants.get(targetUserId)?.participantSessionId;
    if (!sessionId) return "dropped";
    const command = this.media?.setMediaSeat(targetUserId, sessionId, enabled);
    if (!command) return "dropped";
    const disposition = this.send(command);
    if (disposition === "dropped") this.media?.interruptSeatCommands();
    return disposition;
  }

  setMediaIntent(media: RoomMediaKind, enabled: boolean): RoomSendDisposition {
    const intent = this.media?.intent(media, enabled);
    return intent ? this.send(intent) : "dropped";
  }

  releaseFailedMedia(owner: Readonly<MediaIntent>): boolean {
    const intent = this.media?.disableFailedIntent(owner);
    if (!intent) return false;
    this.send(intent);
    return true;
  }

  /** A new HTTP admission for the same live Prime socket still needs its own durable acknowledgement. */
  rebindAdmissionHandoff(handoff: RoomAdmissionHandoff): void {
    this.replaceAdmissionHandoff?.(handoff);
  }
  private replaceAdmissionHandoff: ((handoff: RoomAdmissionHandoff) => void) | null = null;
  private cancelCurrentAdmissionHandoffAck: (() => void) | null = null;
  private currentSenderConnectionId = createRoomConnectionId();
  private currentHistoryAuthority: RoomHistoryAuthority | null = null;
  private currentHistoryBoundary: {
    roomId: string;
    participantSessionId: string;
    roomGeneration: number;
    sourceGeneration: number;
  } | null = null;
  private currentHistoryConnection: {
    roomId: string;
    participantSessionId: string;
  } | null = null;
  private keepaliveInterval: ReturnType<typeof setInterval> | null = null;
  private pendingEvents: ClientEvent[] = [];
  private pongTimeout: ReturnType<typeof setTimeout> | null = null;
  private currentStatusPublisher: ((status: RoomConnectionStatus) => void) | null = null;
  private ws: WebSocket | null = null;

  get senderConnectionId(): string {
    return this.currentSenderConnectionId;
  }

  get historyAuthority(): RoomHistoryAuthority | null {
    return this.currentHistoryAuthority;
  }

  connect(options: RoomClientOptions): void {
    this.closeSocket("reconnect", false);
    const historyConnection = {
      roomId: options.roomId,
      participantSessionId: options.participantSessionId,
    };
    const sameHistoryConnection =
      this.currentHistoryConnection?.roomId === historyConnection.roomId &&
      this.currentHistoryConnection.participantSessionId === historyConnection.participantSessionId;
    if (!sameHistoryConnection) {
      this.currentHistoryAuthority = null;
      this.currentHistoryBoundary = null;
    }
    this.currentHistoryConnection = historyConnection;
    if (!sameHistoryConnection) {
      this.media = new RoomMediaSession(options.roomId, options.participantSessionId);
      this.mediaParticipants.clear();
    }
    this.media?.beginTransport();
    const senderConnectionId = createRoomConnectionId();
    this.currentSenderConnectionId = senderConnectionId;
    this.pendingEvents = [];
    let lastStatus: RoomConnectionStatus = "idle";
    const publishStatus = (status: RoomConnectionStatus): void => {
      if (lastStatus === status) return;
      if (status === "closed" || status === "error") this.media?.interruptSeatCommands();
      lastStatus = status;
      options.onStatus(status);
    };
    this.currentStatusPublisher = publishStatus;
    publishStatus("connecting");
    logDebug("room.ws", "connecting", {
      apiWsBase: API_WS_BASE,
      senderConnectionId,
      roomId: options.roomId,
      participantId: options.participant.id,
      participantSessionId: options.participantSessionId,
      videoFingerprint: options.videoFingerprint,
    });

    const ws = new WebSocket(buildRoomWebSocketUrl(options.roomId, options.roomToken));
    this.ws = ws;
    let socketClosed = false;
    let transportReadyPublished = false;
    let handoffAckActive = false;
    let handoffAckAttemptInFlight = false;
    let handoffAckRetryCount = 0;
    let handoffAckRetryTimer: ReturnType<typeof setTimeout> | null = null;
    let handoffAckStarted = false;
    let joined = false;
    let currentHandoff = options.admissionHandoff;

    const isCurrentSocket = (): boolean =>
      this.ws === ws && !socketClosed;
    const cancelAdmissionHandoffAck = (): void => {
      handoffAckActive = false;
      if (handoffAckRetryTimer !== null) {
        clearTimeout(handoffAckRetryTimer);
        handoffAckRetryTimer = null;
      }
      if (this.cancelCurrentAdmissionHandoffAck === cancelAdmissionHandoffAck) {
        this.cancelCurrentAdmissionHandoffAck = null;
      }
    };
    const scheduleAdmissionHandoffAck = (): void => {
      if (!handoffAckActive || !isCurrentSocket()) {
        cancelAdmissionHandoffAck();
        return;
      }
      const delay = Math.min(
        ROOM_ADMISSION_HANDOFF_ACK_INITIAL_DELAY_MS *
          2 ** Math.min(handoffAckRetryCount, 30),
        ROOM_ADMISSION_HANDOFF_ACK_MAX_DELAY_MS,
      );
      handoffAckRetryCount += 1;
      handoffAckRetryTimer = setTimeout(() => {
        handoffAckRetryTimer = null;
        attemptAdmissionHandoffAck();
      }, delay);
    };
    const attemptAdmissionHandoffAck = (): void => {
      const handoff = currentHandoff;
      if (
        !handoff ||
        !handoffAckActive ||
        handoffAckAttemptInFlight ||
        !isCurrentSocket()
      ) {
        if (!isCurrentSocket()) cancelAdmissionHandoffAck();
        return;
      }
      handoffAckAttemptInFlight = true;
      let attempt: Promise<boolean>;
      try {
        attempt = (
          options.acknowledgeAdmissionHandoff ??
          acknowledgeRoomAdmissionHandoff
        )(handoff);
      } catch {
        handoffAckAttemptInFlight = false;
        scheduleAdmissionHandoffAck();
        return;
      }
      void Promise.resolve(attempt).then(
        (acknowledged) => {
          handoffAckAttemptInFlight = false;
          if (!handoffAckActive || !isCurrentSocket()) {
            cancelAdmissionHandoffAck();
            return;
          }
          if (handoff !== currentHandoff) {
            attemptAdmissionHandoffAck();
            return;
          }
          if (acknowledged) {
            cancelAdmissionHandoffAck();
            return;
          }
          scheduleAdmissionHandoffAck();
        },
        () => {
          handoffAckAttemptInFlight = false;
          scheduleAdmissionHandoffAck();
        },
      );
    };
    const startAdmissionHandoffAck = (): void => {
      const handoff = currentHandoff;
      if (
        handoffAckStarted ||
        !handoff ||
        handoff.roomId !== options.roomId ||
        handoff.ownerUserId !== options.participant.id ||
        handoff.participantSessionId !== options.participantSessionId ||
        !isCurrentSocket()
      ) {
        return;
      }
      handoffAckStarted = true;
      handoffAckActive = true;
      this.cancelCurrentAdmissionHandoffAck = cancelAdmissionHandoffAck;
      attemptAdmissionHandoffAck();
    };

    this.replaceAdmissionHandoff = (handoff) => {
      if (!isCurrentSocket() || handoff.roomId !== options.roomId ||
        handoff.ownerUserId !== options.participant.id || handoff.participantSessionId !== options.participantSessionId) return;
      cancelAdmissionHandoffAck();
      currentHandoff = handoff;
      handoffAckStarted = false;
      handoffAckRetryCount = 0;
      if (joined) startAdmissionHandoffAck();
    };

    ws.addEventListener("open", () => {
      if (this.ws !== ws || socketClosed) {
        return;
      }

      logDebug("room.ws", "open", {
        roomId: options.roomId,
        participantId: options.participant.id,
        participantSessionId: options.participantSessionId,
        senderConnectionId,
      });
      publishStatus("connected");
      const joinEvent: ClientEvent = {
        type: "JOIN",
        hostingTimeVersion: 1,
        roomId: options.roomId,
        participant: options.participant,
        videoFingerprint: options.videoFingerprint,
        participantSessionId: options.participantSessionId,
      };
      if (options.lastSeenP2PServerSeq !== undefined) {
        joinEvent.lastSeenP2PServerSeq = options.lastSeenP2PServerSeq;
      }
      this.send(joinEvent);
      this.flushPendingEvents();
      this.startKeepalive(ws, options.roomId);
    });

    ws.addEventListener("message", (message) => {
      if (this.ws !== ws || socketClosed) {
        return;
      }

      try {
        if (String(message.data) === HIBERNATION_KEEPALIVE_PONG) {
          this.clearPongTimeout();
          return;
        }
        const event = ServerEventSchema.parse(JSON.parse(String(message.data)));
        if (event.type === "PONG") {
          this.clearPongTimeout();
          return;
        }

        if (event.type === "ROOM_SNAPSHOT" && event.roomId === options.roomId) {
          // This exact socket has crossed the authoritative join boundary.
          // Start the durable handoff independently from all consumers below:
          // their failure must not leave a healthy socket vulnerable to the
          // background handoff deadline.
          joined = true;
          startAdmissionHandoffAck();
        }
        logDebug("room.recv", event.type, roomEventDebugSnapshot(event));
        const mediaAccepted = this.media?.consume(event);
        if (event.type !== "ROOM_SNAPSHOT" || mediaAccepted) this.observeParticipants(event);
        if (event.type === "ROOM_MEDIA_SNAPSHOT" && this.media?.snapshot?.roomId === event.roomId &&
          this.media.snapshot.roomGeneration === event.roomGeneration && this.media.snapshot.snapshotSequence === event.snapshotSequence) {
          for (const release of this.media?.releaseRestoredGrants() ?? []) this.send(release);
        }
        if (!mediaAccepted && ["ROOM_MEDIA_SNAPSHOT", "MEDIA_INTENT_ACK", "MEDIA_INTENT_ERROR", "MEDIA_SEAT_RESULT"].includes(event.type)) return;
        this.consumeHistoryAuthorityEvent(event, options);
        options.onEvent(event);
        if (
          event.type === "ROOM_SNAPSHOT" &&
          !transportReadyPublished &&
          this.ws === ws &&
          !socketClosed
        ) {
          options.onTransportReady?.({
            senderConnectionId,
            reconnect: options.reconnect === true,
            ...(event.p2pResyncRequired ? { forceMediaResync: true } : {}),
          });
          if (this.ws === ws && !socketClosed) {
            transportReadyPublished = true;
          }
        }
      } catch (error) {
        logDebug("room.recv", "invalid server event", {
          error: error instanceof Error ? error.message : String(error),
          raw: String(message.data).slice(0, 500),
        });
      }
    });

    ws.addEventListener("close", (event) => {
      if (this.ws !== ws) {
        return;
      }

      socketClosed = true;
      cancelAdmissionHandoffAck();
      logDebug("room.ws", "closed", {
        code: event.code,
        participantId: options.participant.id,
        participantSessionId: options.participantSessionId,
        reason: event.reason,
        roomId: options.roomId,
        senderConnectionId,
        wasClean: event.wasClean,
      });
      this.ws = null;
      if (this.currentStatusPublisher === publishStatus) {
        this.currentStatusPublisher = null;
      }
      this.stopKeepalive();
      if (isTerminalRoomCloseCode(event.code)) {
        options.onTerminalClose?.(event.code);
      }
      publishStatus("closed");
    });
    ws.addEventListener("error", () => {
      if (this.ws !== ws || socketClosed) {
        return;
      }

      logDebug("room.ws", "error");
      this.stopKeepalive();
      publishStatus("error");
    });
  }

  protected observeParticipants(event: ServerEvent): void {
    if (event.type === "ROOM_SNAPSHOT") {
      this.mediaParticipants = new Map(event.participants.map(p => [p.id, p]));
    } else if (event.type === "PARTICIPANT_JOINED") {
      this.mediaParticipants.set(event.participant.id, event.participant);
    } else if (event.type === "PARTICIPANT_LEFT") {
      this.mediaParticipants.delete(event.participant.id);
    }
  }

  private consumeHistoryAuthorityEvent(event: ServerEvent, options: RoomClientOptions): void {
    const participantSessionId = options.participantSessionId;

    if (event.type === "ROOM_SNAPSHOT" || event.type === "SOURCE_CHANGED") {
      if (event.roomId !== options.roomId) return;
      const nextBoundary = {
        roomId: event.roomId,
        participantSessionId,
        roomGeneration: event.roomGeneration,
        sourceGeneration: event.sourceGeneration,
      };
      const current = this.currentHistoryBoundary;
      if (current && isOlderHistoryBoundary(nextBoundary, current)) return;
      if (current && sameHistoryBoundary(current, nextBoundary)) return;
      this.currentHistoryBoundary = nextBoundary;
      this.currentHistoryAuthority = null;
      options.onHistoryAuthority?.(null);
      return;
    }

    if (event.type !== "ROOM_HISTORY_AUTHORITY") return;
    const boundary = this.currentHistoryBoundary;
    if (!boundary ||
      event.roomId !== options.roomId ||
      event.participantSessionId !== participantSessionId ||
      !sameHistoryBoundary(boundary, event)) return;

    const authority: RoomHistoryAuthority = {
      roomId: event.roomId,
      participantSessionId: event.participantSessionId,
      roomGeneration: event.roomGeneration,
      sourceGeneration: event.sourceGeneration,
      attestation: event.attestation,
    };
    this.currentHistoryAuthority = authority;
    options.onHistoryAuthority?.(authority);
  }

  send(event: ClientEvent): RoomSendDisposition {
    const parsed = ClientEventSchema.parse(event);
    const ws = this.ws;
    if (ws?.readyState === WebSocket.OPEN) {
      logDebug("room.send", parsed.type, roomEventDebugSnapshot(parsed));
      ws.send(JSON.stringify(parsed));
      if (parsed.type === "SET_MEDIA_INTENT") this.media?.markIntentSent(parsed);
      return "sent";
    }

    const shouldQueue = ws?.readyState === WebSocket.CONNECTING &&
      !(parsed.type === "HOST_STATE" && parsed.syncGuests);
    if (shouldQueue) {
      this.pendingEvents = [...this.pendingEvents, parsed].slice(-40);
    }

    logDebug(
      "room.send",
      shouldQueue ? "queued until socket opens" : "dropped because socket is not open",
      {
        readyState: this.ws?.readyState ?? null,
        event: roomEventDebugSnapshot(parsed),
      },
    );
    return shouldQueue ? "queued" : "dropped";
  }

  close(reason = "manual"): void {
    this.closeSocket(reason, true);
  }

  private closeSocket(reason: string, publishClosed: boolean): void {
    this.media?.interruptSeatCommands();
    this.stopKeepalive();
    this.replaceAdmissionHandoff = null;
    this.cancelCurrentAdmissionHandoffAck?.();
    const ws = this.ws;
    const statusPublisher = this.currentStatusPublisher;
    if (ws) {
      logDebug("room.ws", "closing", {
        reason,
        readyState: ws.readyState,
        senderConnectionId: this.currentSenderConnectionId,
      });
    }
    this.ws = null;
    this.currentStatusPublisher = null;
    if (publishClosed && ws) {
      statusPublisher?.("closed");
    }
    ws?.close();
    this.pendingEvents = [];
  }

  private startKeepalive(ws: WebSocket, roomId: string): void {
    this.stopKeepalive();
    logDebug("room.ws", "keepalive started", { roomId });
    this.keepaliveInterval = setInterval(() => {
      this.sendPing(ws, roomId);
    }, ROOM_KEEPALIVE_INTERVAL_MS);
    this.sendPing(ws, roomId);
  }

  private stopKeepalive(): void {
    if (this.keepaliveInterval !== null) {
      clearInterval(this.keepaliveInterval);
      this.keepaliveInterval = null;
    }
    this.clearPongTimeout();
  }

  private clearPongTimeout(): void {
    if (this.pongTimeout !== null) {
      clearTimeout(this.pongTimeout);
      this.pongTimeout = null;
    }
  }

  private sendPing(ws: WebSocket, roomId: string): void {
    if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) {
      return;
    }

    logDebug("room.send", "PING", { hibernationSafe: true, roomId });
    ws.send(HIBERNATION_KEEPALIVE_PING);

    if (this.pongTimeout !== null) {
      return;
    }

    this.pongTimeout = setTimeout(() => {
      if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) {
        return;
      }

      logDebug("room.ws", "pong timeout; closing socket for reconnect", { roomId });
      ws.close(4001, "Anidachi keepalive timeout");
    }, ROOM_KEEPALIVE_TIMEOUT_MS);
  }

  private flushPendingEvents(): void {
    const pending = this.pendingEvents;
    this.pendingEvents = [];
    for (const event of pending) {
      this.send(event);
    }
  }
}

function sameHistoryBoundary(
  left: Pick<RoomHistoryAuthority, "roomId" | "participantSessionId" | "roomGeneration" | "sourceGeneration">,
  right: Pick<RoomHistoryAuthority, "roomId" | "participantSessionId" | "roomGeneration" | "sourceGeneration">,
): boolean {
  return left.roomId === right.roomId &&
    left.participantSessionId === right.participantSessionId &&
    left.roomGeneration === right.roomGeneration &&
    left.sourceGeneration === right.sourceGeneration;
}

function isOlderHistoryBoundary(
  candidate: Pick<RoomHistoryAuthority, "roomGeneration" | "sourceGeneration">,
  current: Pick<RoomHistoryAuthority, "roomGeneration" | "sourceGeneration">,
): boolean {
  return candidate.roomGeneration < current.roomGeneration ||
    (candidate.roomGeneration === current.roomGeneration &&
      candidate.sourceGeneration < current.sourceGeneration);
}

function createRoomConnectionId(): string {
  return `connection-${crypto.randomUUID()}`;
}
