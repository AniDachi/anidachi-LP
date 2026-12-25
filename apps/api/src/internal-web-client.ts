import { internalKeys } from "./internal-auth";
import { Free20ContextTransferReceiptSchema, type Free20ContextTransferRequest } from "@anidachi/protocol";
import {
  FREE20_DISPLAY_VERSION_HEADER,
  Free20RoomBudgetRequestSchema,
  Free20RoomBudgetResponseSchema,
  type Free20RoomBudgetRequest,
  type Free20RoomBudgetResponse,
  RoomHostingAdmissionSchema,
  RoomHostJoinReceiptSchema,
  type RoomHostingAdmission,
  RoomPresenceEvidenceSchema,
	RoomUsageSummarySchema,
  RoomPresenceAcknowledgementSchema,
  type RoomPresenceEvidence,
  RoomDepartureAcknowledgementSchema,
  RoomDepartureCallbackSchema,
  EndedRoomSourceReceiptSchema,
  RoomSourcePersistenceAcknowledgementSchema,
  RoomSourcePersistenceCallbackSchema,
  type RoomSourcePersistenceCallback,
  type RoomDepartureCallback,
  type RoomUsageSummary,
} from "@anidachi/protocol";
import type { EndRoomCommand } from "./room-lifecycle";

export interface InternalWebLifecycleEnv {
  ANIDACHI_INTERNAL_API_SECRET?: string;
  ANIDACHI_INTERNAL_API_SECRET_NEXT?: string;
  ANIDACHI_INTERNAL_API_ROTATION?: string;
  ANIDACHI_WEB_INTERNAL_BASE_URL?: string;
}

export const INTERNAL_WEB_CALLBACK_TIMEOUT_MS = 8_000;
const INTERNAL_WEB_CALLBACK_MAX_TIMEOUT_MS = 15_000;

type RoomEndCallback = EndRoomCommand & {
  eventId?: string;
  usage?: RoomUsageSummary;
};

/** Recheck durable room authority even for tokens issued before a cutover. */
export async function checkWebRoomAdmission(
  env: InternalWebLifecycleEnv,
  roomId: string,
  userId: string,
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = INTERNAL_WEB_CALLBACK_TIMEOUT_MS,
): Promise<RoomHostingAdmission> {
  const config = internalWebCallbackConfig(env);
  const { response, body } = await fetchAndReadJsonWithBoundedTimeout(
    fetchImplementation,
    new URL(`/api/internal/rooms/${encodeURIComponent(roomId)}/admission`, config.baseUrl),
    {
      method: "POST",
      // workerd supports manual/follow; reject redirects via the status check.
      redirect: "manual",
      headers: { Authorization: `Bearer ${config.secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    },
    timeoutMs,
  );
  const result = RoomHostingAdmissionSchema.safeParse(body);
  if (response.status !== 200 || !result.success || result.data.roomId !== roomId) {
    throw new Error("Room admission authority unavailable");
  }
  return result.data;
}

export async function confirmWebHostJoin(
  env: InternalWebLifecycleEnv,
  roomId: string,
  userId: string,
  participantSessionId: string,
): Promise<boolean> {
  const config = internalWebCallbackConfig(env);
  const { response, body } = await fetchAndReadJsonWithBoundedTimeout(fetch,
    new URL(`/api/internal/rooms/${encodeURIComponent(roomId)}/host-joined`, config.baseUrl),
    { method: "POST", redirect: "manual",
      headers: { Authorization: `Bearer ${config.secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ userId, participantSessionId }) },
    INTERNAL_WEB_CALLBACK_TIMEOUT_MS);
  const receipt = RoomHostJoinReceiptSchema.safeParse(body);
  if (response.status !== 200 || !receipt.success)
    throw new Error("Invalid host JOIN acknowledgement");
  return receipt.data.confirmed;
}

export async function notifyWebRoomEnded(
  env: InternalWebLifecycleEnv,
  roomId: string,
  command: RoomEndCallback,
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = INTERNAL_WEB_CALLBACK_TIMEOUT_MS,
): Promise<void> {
  const config = internalWebCallbackConfig(env);
  let response: Response;
  let body: unknown;
  try {
    ({ response, body } = await fetchAndReadJsonWithBoundedTimeout(
      fetchImplementation,
			new URL(
				`/api/internal/rooms/${encodeURIComponent(roomId)}/ended`,
				config.baseUrl,
			),
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(command),
      },
      timeoutMs,
    ));
  } catch {
    throw new Error("Room lifecycle Web callback request failed");
  }
  if (!response.ok) {
    throw internalWebCallbackFailure(`Room lifecycle Web callback failed (${response.status})`, response);
  }

  const acknowledgement = body as Record<string, unknown> | null;
  if (
    acknowledgement?.ok !== true ||
    acknowledgement.usageFinalized !== true ||
		(command.eventId !== undefined &&
			acknowledgement.eventId !== command.eventId)
  ) {
		throw new Error(
			"Room lifecycle Web callback returned an invalid acknowledgement",
		);
  }
}

export async function notifyWebRoomSource(
  env: InternalWebLifecycleEnv,
  roomId: string,
  callback: RoomSourcePersistenceCallback,
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = INTERNAL_WEB_CALLBACK_TIMEOUT_MS,
): Promise<void> {
  const config = internalWebCallbackConfig(env);
	const parsedCallback =
		RoomSourcePersistenceCallbackSchema.safeParse(callback);
  if (!parsedCallback.success || parsedCallback.data.roomId !== roomId) {
    throw new Error("Room source Web callback received an invalid callback");
  }

  let response: Response;
  let body: unknown;
  try {
    ({ response, body } = await fetchAndReadJsonWithBoundedTimeout(
      fetchImplementation,
			new URL(
				`/api/internal/rooms/${encodeURIComponent(roomId)}/source`,
				config.baseUrl,
			),
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsedCallback.data),
      },
      timeoutMs,
    ));
  } catch {
    throw new Error("Room source Web callback request failed");
  }
  if (!response.ok) {
    throw internalWebCallbackFailure(`Room source Web callback failed (${response.status})`, response);
  }

  const generation = parsedCallback.data.sourceGeneration;
  const acknowledgement = RoomSourcePersistenceAcknowledgementSchema.safeParse(body);
  if (acknowledgement.success && acknowledgement.data.sourceGeneration === generation) {
    return;
  }

  const ended = EndedRoomSourceReceiptSchema.safeParse(body);
  if (
    response.status !== 200 || !ended.success ||
    ended.data.roomId !== roomId || ended.data.sourceGeneration !== generation
  ) {
    throw new Error("Room source Web callback returned an invalid acknowledgement");
  }
}

export async function notifyWebParticipantDeparted(
  env: InternalWebLifecycleEnv,
  roomId: string,
  userId: string,
  callback: RoomDepartureCallback,
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = INTERNAL_WEB_CALLBACK_TIMEOUT_MS,
): Promise<"departed" | "stale"> {
  const config = internalWebCallbackConfig(env);
  const parsedCallback = RoomDepartureCallbackSchema.safeParse(callback);
  if (
    !parsedCallback.success ||
    parsedCallback.data.roomId !== roomId ||
    parsedCallback.data.userId !== userId
  ) {
		throw new Error(
			"Participant departure Web callback received an invalid callback",
		);
  }

  let response: Response;
  let body: unknown;
  try {
    ({ response, body } = await fetchAndReadJsonWithBoundedTimeout(
      fetchImplementation,
      new URL(
        `/api/internal/rooms/${encodeURIComponent(roomId)}/participants/${encodeURIComponent(userId)}/departed`,
        config.baseUrl,
      ),
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsedCallback.data),
      },
      timeoutMs,
    ));
  } catch {
    throw new Error("Participant departure Web callback request failed");
  }
  if (!response.ok) {
		throw new Error(
			`Participant departure Web callback failed (${response.status})`,
		);
  }

  const acknowledgement = RoomDepartureAcknowledgementSchema.safeParse(body);
  if (
    !acknowledgement.success ||
    (acknowledgement.data.outcome !== "departed" &&
      acknowledgement.data.outcome !== "stale")
  ) {
    throw new Error(
      "Participant departure Web callback returned an invalid acknowledgement",
    );
  }
  return acknowledgement.data.outcome;
}

function boundedInternalWebCallbackTimeout(timeoutMs: number): number {
  return Number.isFinite(timeoutMs)
		? Math.max(
				1,
				Math.min(INTERNAL_WEB_CALLBACK_MAX_TIMEOUT_MS, Math.floor(timeoutMs)),
			)
    : INTERNAL_WEB_CALLBACK_TIMEOUT_MS;
}

export async function fetchAndReadJsonWithBoundedTimeout(
  fetchImplementation: typeof fetch,
  input: URL,
  init: RequestInit,
  timeoutMs: number,
  maxBytes = Number.POSITIVE_INFINITY,
  readErrorBody = false,
): Promise<{ body: unknown; response: Response }> {
  const controller = new AbortController();
  let bodyReader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_resolve, reject) => {
    timeout = setTimeout(() => {
      controller.abort();
      void bodyReader?.cancel().catch(() => undefined);
      reject(new Error("Internal Web callback deadline exceeded"));
    }, boundedInternalWebCallbackTimeout(timeoutMs));
  });
  const operation = (async () => {
    const response = await fetchImplementation(input, {
      ...init,
      signal: controller.signal,
    });
    if (!response.ok && !readErrorBody) {
      await response.body?.cancel().catch(() => undefined);
      return { body: null, response };
    }
    const body = await readJsonResponseBody(response, (reader) => {
      bodyReader = reader;
    }, maxBytes);
    return { body, response };
  })();
  try {
    return await Promise.race([operation, deadline]);
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}

async function readJsonResponseBody(
  response: Response,
  captureReader: (reader: ReadableStreamDefaultReader<Uint8Array>) => void,
  maxBytes: number,
): Promise<unknown> {
  if (!response.body) return null;

  const reader = response.body.getReader();
  captureReader(reader);
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) { void reader.cancel().catch(() => undefined); throw new Error("Internal response too large"); }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function internalWebCallbackConfig(env: InternalWebLifecycleEnv): {
  baseUrl: URL;
  secret: string;
} {
  const secret = internalKeys(env).active;
  const rawBaseUrl = env.ANIDACHI_WEB_INTERNAL_BASE_URL;
  if (!secret || !rawBaseUrl) {
    throw new Error("Room lifecycle Web callback is not configured");
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(rawBaseUrl);
  } catch {
    throw new Error("Room lifecycle Web callback is not configured");
  }
	const secureTransport =
		baseUrl.protocol === "https:" ||
		(baseUrl.protocol === "http:" && isLoopbackHostname(baseUrl.hostname));
  if (
    !secureTransport ||
    baseUrl.username !== "" ||
    baseUrl.password !== "" ||
    baseUrl.hash !== "" ||
    baseUrl.search !== "" ||
    baseUrl.pathname !== "/"
  ) {
    throw new Error("Room lifecycle Web callback is not configured");
  }
  return { baseUrl, secret };
}

function isLoopbackHostname(hostname: string): boolean {
	return (
		hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "127.0.0.1" ||
		hostname === "[::1]"
	);
}

export async function notifyWebRoomPresence(
  env: InternalWebLifecycleEnv,
  evidence: RoomPresenceEvidence,
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = INTERNAL_WEB_CALLBACK_TIMEOUT_MS,
): Promise<void> {
  const config = internalWebCallbackConfig(env);
  const input = RoomPresenceEvidenceSchema.parse(evidence);
  const { response, body } = await fetchAndReadJsonWithBoundedTimeout(
    fetchImplementation,
    new URL("/api/internal/rooms/presence-evidence", config.baseUrl),
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    },
    timeoutMs,
  );
  if (
    !response.ok ||
    !RoomPresenceAcknowledgementSchema.safeParse(body).success
  )
    throw new Error("Room presence callback failed");
}

export async function notifyWebRoomPolicy(
	env: InternalWebLifecycleEnv,
	roomId: string,
	roomGeneration: number,
	usage: RoomUsageSummary[],
	settleOnly = false,
): Promise<{ acknowledged: RoomUsageSummary[]; policy: unknown }> {
	const config = internalWebCallbackConfig(env);
	const { response, body } = await fetchAndReadJsonWithBoundedTimeout(
		fetch,
		new URL(
			`/api/internal/rooms/${encodeURIComponent(roomId)}/ended`,
			config.baseUrl,
		),
		{
			method: "POST",
			headers: {
				Authorization: `Bearer ${config.secret}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				operation: "room_policy_v2",
				roomGeneration,
				usage,
				settleOnly,
			}),
		},
		INTERNAL_WEB_CALLBACK_TIMEOUT_MS,
	);
	const result = body as Record<string, unknown> | null;
	if (
		!response.ok ||
		result?.ok !== true ||
		result.roomId !== roomId ||
		result.roomGeneration !== roomGeneration ||
		!Array.isArray(result.acknowledged)
	)
		throw internalWebCallbackFailure("Room policy callback failed", response);
	const acknowledged = RoomUsageSummarySchema.array()
		.max(2)
		.parse(result.acknowledged);
	if (
		usage.some(
			(u) =>
				!acknowledged.some((a) => a.day === u.day && a.seconds >= u.seconds),
		)
	)
		throw new Error("Room usage not acknowledged");
	return { acknowledged, policy: result.policy };
}

export async function notifyWebFree20Budget(
	env: InternalWebLifecycleEnv,
	input: Free20RoomBudgetRequest,
	fetchImplementation: typeof fetch = fetch,
	timeoutMs = INTERNAL_WEB_CALLBACK_TIMEOUT_MS,
): Promise<Free20RoomBudgetResponse> {
	const request = Free20RoomBudgetRequestSchema.parse(input);
	const config = internalWebCallbackConfig(env);
	const { response, body } = await fetchAndReadJsonWithBoundedTimeout(
		fetchImplementation,
		new URL(`/api/internal/rooms/${encodeURIComponent(request.roomId)}/free20-budget`, config.baseUrl),
		{
			method: "POST", redirect: "manual",
			headers: { Authorization: `Bearer ${config.secret}`, "Content-Type": "application/json", [FREE20_DISPLAY_VERSION_HEADER]: "1" },
			body: JSON.stringify(request),
		}, timeoutMs,
	);
	if (response.status !== 200) throw internalWebCallbackFailure("Free20 budget callback failed", response);
	let decoded = Free20RoomBudgetResponseSchema.safeParse(body);
  if (!decoded.success && body && typeof body === "object" && !Array.isArray(body) && "displayTime" in body) {
    // Optional presentation must not poison a valid signed accounting response.
    // Every other field still passes the same strict schema and binding checks.
    const { displayTime: _displayTime, ...accounting } = body;
    decoded = Free20RoomBudgetResponseSchema.safeParse(accounting);
  }
  if (!decoded.success) throw new Error("Invalid Free20 budget response");
  const result = decoded.data;
	if (result.checkpoint.roomId !== request.roomId || result.checkpoint.roomGeneration !== request.roomGeneration ||
		result.checkpoint.checkpointSequence !== request.checkpointSequence)
		throw new Error("Free20 budget response binding mismatch");
	return result;
}

// A local error carries HTTP pacing only; no wire acknowledgement contract changes.
export class InternalWebCallbackError extends Error {
    constructor(message: string, readonly retryAfterAt?: number) { super(message); }
}
function internalWebCallbackFailure(message: string, response: Response): InternalWebCallbackError {
    let retryAfterAt: number | undefined;
    if (response.status === 429 || response.status === 503) {
        const value = response.headers.get("Retry-After")?.trim();
        if (value && /^\d+$/.test(value)) {
            const seconds = Number(value);
            const deadline = Date.now() + seconds * 1000;
            if (Number.isSafeInteger(seconds) && Number.isSafeInteger(deadline))
                retryAfterAt = deadline;
        }
        else if (value && /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(value)) {
            const deadline = Date.parse(value);
            if (Number.isSafeInteger(deadline) && deadline >= 0)
                retryAfterAt = deadline;
        }
    }
    return new InternalWebCallbackError(message, retryAfterAt);
}

export async function notifyWebFree20Context(env: InternalWebLifecycleEnv, request: Free20ContextTransferRequest): Promise<void> {
  const config = internalWebCallbackConfig(env);
  const { response, body } = await fetchAndReadJsonWithBoundedTimeout(fetch,
    new URL(`/api/internal/rooms/${encodeURIComponent(request.roomId)}/free20-context`, config.baseUrl),
    { method: "POST", redirect: "manual", headers: { Authorization: `Bearer ${config.secret}`, "Content-Type": "application/json" }, body: JSON.stringify(request) },
    INTERNAL_WEB_CALLBACK_TIMEOUT_MS, 4096, true);
  if (response.status === 409 && body && typeof body === "object" && (body as { code?: unknown }).code === "FREE20_CONTEXT_BUSY") throw new Error("FREE20_CONTEXT_BUSY");
  const receipt = Free20ContextTransferReceiptSchema.safeParse(body);
  if (response.status !== 200 || !receipt.success || receipt.data.transferId !== request.transferId ||
      receipt.data.ownerUserId !== request.ownerUserId || receipt.data.roomId !== request.roomId || receipt.data.roomGeneration !== request.roomGeneration)
    throw new Error("Free20 attachment unavailable");
}
