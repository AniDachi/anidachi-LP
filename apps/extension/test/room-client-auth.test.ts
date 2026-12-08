import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildRoomWebSocketUrl,
  connectWebsiteRoom,
  connectWebsiteRoomFromApi,
  connectRoomHttpMessage,
  createRoomHttpMessage,
  createRoom,
  createWebsiteRoomFromApi,
  createWebsiteRoomHeaders,
  endWebsiteRoomFromApi,
  handleRoomHttpMessage,
  isQuotaExhaustedError,
  isHostingSubscriptionRequiredError,
  isTerminalRoomJoinError,
  isRoomHttpMessage,
  RoomApiError,
  RoomAdmissionFence,
  ROOM_CONNECT_REQUEST_TIMEOUT_MS,
  RoomClient,
} from "../src/room-client";
import type { PreparedRoomSession } from "../src/room-session-storage";

class ControlledWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  static instances: ControlledWebSocket[] = [];

  readonly listeners = new Map<string, Array<(event: unknown) => void>>();
  readonly sent: string[] = [];
  readyState = ControlledWebSocket.CONNECTING;

  constructor(readonly url: string) {
    ControlledWebSocket.instances.push(this);
  }

  addEventListener(type: string, listener: (event: unknown) => void): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }

  close(code = 1000, reason = "client close"): void {
    if (this.readyState === ControlledWebSocket.CLOSED) return;
    this.readyState = ControlledWebSocket.CLOSED;
    this.dispatch("close", { code, reason, wasClean: code === 1000 });
  }

  send(data: string): void {
    this.sent.push(data);
  }

  open(): void {
    this.readyState = ControlledWebSocket.OPEN;
    this.dispatch("open", {});
  }

  message(value: unknown): void {
    this.dispatch("message", {
      data: typeof value === "string" ? value : JSON.stringify(value),
    });
  }

  dispatch(type: string, event: unknown): void {
    for (const listener of this.listeners.get(type) ?? []) {
      listener(event);
    }
  }
}

const roomParticipant = {
  id: "user-1",
  displayName: "User",
  role: "host" as const,
  cameraEnabled: false,
  mediaSeat: "none" as const,
  syncStatus: "unknown" as const,
  lastSeenAt: 0,
};

const preparedRoomSession: PreparedRoomSession = {
  version: 1 as const,
  preparationId: "preparation-1",
  roomId: null,
  ownerUserId: "user-1",
  participantSessionId: "participant-session-1",
};

function preparedRoomSessionFor(roomId: string): PreparedRoomSession {
  return {
    ...preparedRoomSession,
    preparationId: `preparation-${roomId}`,
    roomId,
  };
}

function confirmedRoomSession(
  roomId: string,
  prepared: PreparedRoomSession = preparedRoomSessionFor(roomId),
) {
  return {
    version: 1 as const,
    revision: 1,
    roomId,
    ownerUserId: prepared.ownerUserId,
    participantSessionId: prepared.participantSessionId,
    cameraEnabled: false,
    voiceMode: "push-to-talk" as const,
  };
}

const confirmRoomSession = vi.fn(async (
  _tabId: number,
  prepared: PreparedRoomSession,
  roomId: string,
) => confirmedRoomSession(roomId, prepared));

function roomSnapshot(roomId = "room-1") {
  return {
    type: "ROOM_SNAPSHOT" as const,
    roomId,
    roomGeneration: 1,
    serverSeq: 1,
    sourceGeneration: 1,
    participants: [roomParticipant],
  };
}

function roomHistoryAuthority(sourceGeneration = 1, attestation = `proof-${sourceGeneration}`) {
  return {
    type: "ROOM_HISTORY_AUTHORITY" as const,
    roomId: "room-1",
    participantSessionId: "participant-session-1",
    roomGeneration: 1,
    sourceGeneration,
    attestation,
  };
}

function roomHistoryAuthorityPayload(
  sourceGeneration = 1,
  attestation = `proof-${sourceGeneration}`,
) {
  const { type: _type, ...authority } = roomHistoryAuthority(sourceGeneration, attestation);
  return authority;
}

function sourceChanged(sourceGeneration: number) {
  const source = {
    provider: "crunchyroll" as const,
    sourceUrl: `https://www.crunchyroll.com/watch/episode-${sourceGeneration}`,
    canonicalUrl: `https://www.crunchyroll.com/watch/episode-${sourceGeneration}`,
    videoFingerprint: `crunchyroll|series-a|s1|e${sourceGeneration}`,
    title: `Episode ${sourceGeneration}`,
  };
  return {
    type: "SOURCE_CHANGED" as const,
    roomId: "room-1",
    roomGeneration: 1,
    sourceGeneration,
    serverSeq: sourceGeneration,
    serverReceivedAt: 1_000,
    source,
    hostState: {
      videoFingerprint: source.videoFingerprint,
      sourceUrl: source.sourceUrl,
      playing: true,
      hostTime: 10,
      updatedAt: 1_000,
      playbackRate: 1,
    },
  };
}

function installControlledWebSocket(): void {
  ControlledWebSocket.instances = [];
  vi.stubGlobal("WebSocket", ControlledWebSocket);
}

describe("authenticated room client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("builds websocket URLs with room tokens", () => {
    const url = new URL(buildRoomWebSocketUrl("room 1", "token+1"));

    expect(url.href).toBe("ws://127.0.0.1:8787/ws/room%201?roomToken=token%2B1");
  });

  it("creates website room headers with bearer auth", () => {
    expect(createWebsiteRoomHeaders("access-1")).toEqual({
      Authorization: "Bearer access-1",
      "Content-Type": "application/json",
    });
  });

  it("validates room bridge runtime messages", () => {
    expect(isRoomHttpMessage(createRoomHttpMessage("access-1", preparedRoomSession))).toBe(true);
    expect(
      isRoomHttpMessage(
        createRoomHttpMessage("access-1", preparedRoomSession, {
          sourceUrl: "https://www.youtube.com/watch?v=abc",
          videoFingerprint: "youtube|abc",
          title: "Video title",
        }),
      ),
    ).toBe(true);
    expect(
      isRoomHttpMessage(
        connectRoomHttpMessage("room-1", "access-1", preparedRoomSessionFor("room-1")),
      ),
    ).toBe(true);
    expect(isRoomHttpMessage({
      type: "ANIDACHI_ROOM_HTTP",
      command: "create-room",
      accessToken: "access-1",
    })).toBe(false);
    expect(isRoomHttpMessage({ type: "ANIDACHI_ROOM_HTTP", command: "unknown" })).toBe(false);
    expect(isRoomHttpMessage({ type: "ANIDACHI_ROOM_HTTP", command: "create-room" })).toBe(false);
    expect(
      isRoomHttpMessage({
        type: "ANIDACHI_ROOM_HTTP",
        command: "create-room",
        accessToken: "access-1",
        input: "bad",
      }),
    ).toBe(false);
  });

  it.each([["000012", "000012"], ["12345", undefined], [123456, undefined], [null, undefined]])(
    "only carries valid creation codes into the extension (%s)", async (roomCode, expected) => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
        roomId: "room-1", roomToken: "token", shareableLink: "https://example.test/room/room-1", roomCode,
      })));
      const result = await createWebsiteRoomFromApi("access-1", "participant-session-1");
      expect(result.roomCode).toBe(expected);
    },
  );

  it("creates authenticated website rooms from the background API helper", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          roomId: "room-1",
          roomToken: "room-token-1",
          shareableLink: "http://localhost:3003/room/room-1",
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const input = {
      sourceUrl: "https://www.crunchyroll.com/ru/watch/G8WUNM123/episode-one#ignored=value",
      videoFingerprint: "crunchyroll|watch/G8WUNM123",
      title: "Episode one",
      showId: "show-1",
      episodeId: "episode-1",
      clientRequestId: "click-1",
    };

    await expect(createWebsiteRoomFromApi(
      "access-1",
      "participant-session-1",
      input,
    )).resolves.toEqual({
      roomId: "room-1",
      roomToken: "room-token-1",
      shareableLink: "http://localhost:3003/room/room-1",
      reused: false,
      quota: null,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      new URL("http://localhost:3003/api/rooms"),
      {
        method: "POST",
        headers: {
          Authorization: "Bearer access-1",
          "Content-Type": "application/json",
          "X-Anidachi-Media-Protocol": "3",
          "x-anidachi-free20-client": "2",
        },
        body: JSON.stringify({
          sourceUrl: "https://www.crunchyroll.com/watch/G8WUNM123",
          videoFingerprint: "crunchyroll|watch/G8WUNM123",
          title: "Episode one",
          showId: "show-1",
          episodeId: "episode-1",
          clientRequestId: "click-1",
          participantSessionId: "participant-session-1",
        }),
      },
    );
  });

  it.each(["create", "connect"])("uses negotiated HTTP media capabilities before the first socket snapshot: %s", async operation => {
    const capabilities = { hostPlanCode: "free", maxParticipants: 4, maxMediaSeats: 4, canNameRoom: false, canSendPushInvites: false };
    const mediaCapabilities = { mediaProtocolVersion: 3, hostPlanCode: "free", maxParticipants: 4, maxMediaSeats: 4, maxCameras: 4, capabilityRevision: 1, capabilitiesValidUntil: "2026-11-02T12:30:00Z" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ roomId: "room-1", roomToken: "room-token-1", shareableLink: "http://localhost:3003/room/room-1", capabilities, mediaCapabilities })));
    const result = operation === "create" ? await createWebsiteRoomFromApi("access-1", "participant-session-1") : await connectWebsiteRoomFromApi("room-1", "access-1", "participant-session-1");
    expect(result.capabilities).toEqual(mediaCapabilities);
  });
  it.each(["create", "connect"])("preserves legacy admission when negotiated metadata is absent or invalid: %s", async operation => {
    const capabilities = { hostPlanCode: "free", maxParticipants: 4, maxMediaSeats: 4, canNameRoom: false, canSendPushInvites: false };
    for (const mediaCapabilities of [undefined, { mediaProtocolVersion: 3, maxParticipants: "unknown" }]) {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ roomId: "room-1", roomToken: "room-token-1", shareableLink: "http://localhost:3003/room/room-1", capabilities, mediaCapabilities })));
      const result = operation === "create" ? await createWebsiteRoomFromApi("access-1", "participant-session-1") : await connectWebsiteRoomFromApi("room-1", "access-1", "participant-session-1");
      expect(result.capabilities).toEqual(capabilities);
    }
  });
  it("canonicalizes the exact current youtu.be fingerprint alias before room creation", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        roomId: "room-1",
        roomToken: "room-token-1",
        shareableLink: "http://localhost:3003/room/room-1",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await createWebsiteRoomFromApi("access-1", "participant-session-1", {
      sourceUrl: "https://youtu.be/dQw4w9WgXcQ/",
      videoFingerprint: "youtube|/dQw4w9WgXcQ/",
      title: "Video title",
      showId: "show-1",
      episodeId: "episode-1",
      clientRequestId: "click-1",
    });

    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoFingerprint: "youtube|dQw4w9WgXcQ",
      title: "Video title",
      showId: "show-1",
      episodeId: "episode-1",
      clientRequestId: "click-1",
      participantSessionId: "participant-session-1",
    });
  });

  it.each([
    [{
      sourceUrl: "https://www.primevideo.com/detail/0HAQAA7JM43QWX0H6GUD3IOF70?jic=8%7CEgRzdm9k&ref_=atv_hm_hom_c_lAPtVn_brws_2_1",
      videoFingerprint: "primevideo|detail/0TBFWHTQWLSMFW67KBP9IC4UMU",
    }],
    [{ sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }],
    [{ videoFingerprint: "youtube|dQw4w9WgXcQ" }],
    [{
      sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoFingerprint: "youtube|wrong-video",
    }],
    [{
      sourceUrl: "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoFingerprint: "youtube|dQw4w9WgXcQ",
    }],
    [{
      sourceUrl: "https://user:secret@www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoFingerprint: "youtube|dQw4w9WgXcQ",
    }],
    [{
      sourceUrl: "https://studio.youtube.com/watch?v=dQw4w9WgXcQ",
      videoFingerprint: "youtube|dQw4w9WgXcQ",
    }],
    [{
      sourceUrl: "https://www.youtube.com/shorts/dQw4w9WgXcQ",
      videoFingerprint: "youtube|dQw4w9WgXcQ",
    }],
    [{
      sourceUrl: "https://youtu.be/dQw4w9WgXcQ?v=other-video",
      videoFingerprint: "youtube|/dQw4w9WgXcQ",
    }],
  ])("rejects invalid room source input before fetch: %j", async (input) => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        roomId: "room-1",
        roomToken: "room-token-1",
        shareableLink: "http://localhost:3003/room/room-1",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      createWebsiteRoomFromApi("access-1", "participant-session-1", input),
    ).rejects.toMatchObject({
      code: "INVALID_SOURCE",
      message: "Invalid room source",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("gets a room token for existing website rooms from the background API helper", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ roomToken: "room-token-2" }), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      connectWebsiteRoomFromApi("room-2", "access-1", "participant-session-1"),
    ).resolves.toEqual({
      roomToken: "room-token-2",
      quota: null,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      new URL("http://localhost:3003/api/rooms/room-2/connect"),
      {
        method: "POST",
        headers: {
          Authorization: "Bearer access-1",
          "Content-Type": "application/json",
          "X-Anidachi-Media-Protocol": "3",
          "x-anidachi-free20-client": "2",
        },
        body: JSON.stringify({ participantSessionId: "participant-session-1" }),
        signal: expect.any(AbortSignal),
      },
    );
  });

  it("bounds a connect request so an orphaned admission has a finite commit horizon", async () => {
    vi.useFakeTimers();
    try {
      let requestSignal: AbortSignal | undefined;
      vi.stubGlobal("fetch", vi.fn((_url: URL, init?: RequestInit) => {
        requestSignal = init?.signal ?? undefined;
        return new Promise<Response>((_resolve, reject) => {
          requestSignal?.addEventListener("abort", () => reject(new Error("aborted")));
        });
      }));

      const connecting = connectWebsiteRoomFromApi(
        "room-timeout",
        "access-1",
        "participant-session-1",
      );
      const rejected = expect(connecting).rejects.toThrow("aborted");
      await vi.advanceTimersByTimeAsync(ROOM_CONNECT_REQUEST_TIMEOUT_MS);

      await rejected;
      expect(requestSignal?.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it.each([
    { label: "success", ok: true, status: 200 },
    { label: "error", ok: false, status: 503 },
  ])("keeps the connect abort active through a stalled $label response body", async ({ ok, status }) => {
    vi.useFakeTimers();
    try {
      let requestSignal: AbortSignal | undefined;
      let resolveBody!: (value: unknown) => void;
      const body = new Promise<unknown>((resolve, reject) => {
        resolveBody = resolve;
        const attachAbort = () => {
          requestSignal?.addEventListener("abort", () => reject(new Error("body aborted")));
        };
        queueMicrotask(attachAbort);
      });
      vi.stubGlobal("fetch", vi.fn((_url: URL, init?: RequestInit) => {
        requestSignal = init?.signal ?? undefined;
        return Promise.resolve({
          ok,
          status,
          json: () => body,
        } as Response);
      }));

      const connecting = connectWebsiteRoomFromApi(
        `room-body-${status}`,
        "access-1",
        "participant-session-1",
      );
      const completed = connecting.then(
        () => "resolved" as const,
        () => "rejected" as const,
      );
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(ROOM_CONNECT_REQUEST_TIMEOUT_MS);
      const abortedBeforeManualBodyResolution = requestSignal?.aborted;
      if (!abortedBeforeManualBodyResolution) {
        resolveBody(
          ok
            ? { roomToken: "room-token-after-body" }
            : { code: "ROOM_DEPARTURE_UNAVAILABLE", message: "Unavailable" },
        );
      }

      await completed;
      expect(abortedBeforeManualBodyResolution).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("binds the prepared participant session into create and connect HTTP bodies", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({
        roomId: "room-1",
        roomToken: "room-token-1",
        shareableLink: "http://localhost:3003/room/room-1",
      }))
      .mockResolvedValueOnce(Response.json({ roomToken: "room-token-2" }));
    vi.stubGlobal("fetch", fetchMock);

    await createWebsiteRoomFromApi(
      "access-1",
      preparedRoomSession.participantSessionId,
      { clientRequestId: "click-1" },
    );
    await connectWebsiteRoomFromApi(
      "room-2",
      "access-1",
      preparedRoomSession.participantSessionId,
    );

    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      clientRequestId: "click-1",
      participantSessionId: "participant-session-1",
    });
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toEqual({
      participantSessionId: "participant-session-1",
    });
  });

  it("keeps an active-room conflict structured without replacing the live session", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      code: "ACTIVE_ROOM_CONFLICT",
      message: "You already have an active watch room.",
      activeRoom: {
        roomId: "room-active",
        role: "member",
        provider: "youtube",
        title: "Current video",
      },
    }), { status: 409 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleRoomHttpMessage(
      createRoomHttpMessage("access-1", preparedRoomSession),
      { tab: { id: 5 } },
      { issueAuthority: vi.fn().mockResolvedValue(null) },
    );

    expect(response).toEqual({
      ok: false,
      error: "You already have an active watch room. (409)",
      code: "ACTIVE_ROOM_CONFLICT",
      status: 409,
      activeRoom: {
        roomId: "room-active",
        role: "member",
        provider: "youtube",
        title: "Current video",
      },
    });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("parses quota, reused, and clientRequestId on create", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          roomId: "room-1",
          roomToken: "room-token-1",
          shareableLink: "http://localhost:3003/room/room-1",
          reused: true,
          quota: { remainingSeconds: 900, resetAt: "2026-06-14T00:00:00.000Z" },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const input = { clientRequestId: "click-1" };
    await expect(
      createWebsiteRoomFromApi("access-1", "participant-session-1", input),
    ).resolves.toEqual({
      roomId: "room-1",
      roomToken: "room-token-1",
      shareableLink: "http://localhost:3003/room/room-1",
      reused: true,
      quota: { remainingSeconds: 900, resetAt: "2026-06-14T00:00:00.000Z" },
    });
    expect(
      isRoomHttpMessage(createRoomHttpMessage("access-1", preparedRoomSession, input)),
    ).toBe(true);
  });

  it("surfaces quota exhaustion as a structured room api error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: "Daily free watch-party time is used up",
          code: "QUOTA_EXHAUSTED",
          resetAt: "2026-06-14T00:00:00.000Z",
          remainingSeconds: 0,
        }),
        { status: 403 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await handleRoomHttpMessage(
      createRoomHttpMessage("access-1", preparedRoomSession),
    );
    expect(response).toEqual({
      ok: false,
      error: "Daily free watch-party time is used up (403)",
      code: "QUOTA_EXHAUSTED",
      resetAt: "2026-06-14T00:00:00.000Z",
      status: 403,
    });
  });

  it("rebuilds quota errors across the runtime bridge", async () => {
    const sendMessage = vi.fn().mockResolvedValue({
      ok: false,
      error: "Daily free watch-party time is used up (403)",
      code: "QUOTA_EXHAUSTED",
      resetAt: "2026-06-14T00:00:00.000Z",
      status: 403,
    });
    vi.stubGlobal("chrome", { runtime: { sendMessage } });

    const error = await createRoom("access-1", preparedRoomSession).catch((caught) => caught);
    expect(isQuotaExhaustedError(error)).toBe(true);
    expect(error.resetAt).toBe("2026-06-14T00:00:00.000Z");
    expect(error.status).toBe(403);
  });

  it("classifies forbidden or missing room joins as terminal unless they are quota errors", () => {
    expect(isTerminalRoomJoinError(new RoomApiError("Forbidden", undefined, undefined, 403))).toBe(
      true,
    );
    expect(isTerminalRoomJoinError(new RoomApiError("Missing", undefined, undefined, 404))).toBe(
      true,
    );
    expect(
      isTerminalRoomJoinError(
        new RoomApiError(
          "Daily free watch-party time is used up",
          "QUOTA_EXHAUSTED",
          "2026-06-14T00:00:00.000Z",
          403,
        ),
      ),
    ).toBe(false);
    expect(isTerminalRoomJoinError(new RoomApiError("Server error", undefined, undefined, 500))).toBe(
      false,
    );
  });

  it("ends rooms through the api helper and runtime bridge", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, endedAt: "2026-06-13T12:00:00.000Z" }), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(endWebsiteRoomFromApi("room-3", "access-1")).resolves.toEqual({
      endedAt: "2026-06-13T12:00:00.000Z",
    });
    expect(fetchMock).toHaveBeenCalledWith(new URL("http://localhost:3003/api/rooms/room-3/end"), {
      method: "POST",
      headers: {
        Authorization: "Bearer access-1",
        "Content-Type": "application/json",
      },
    });

  });

  it("creates rooms through the extension runtime bridge", async () => {
    const sendMessage = vi.fn().mockResolvedValue({
      ok: true,
      room: {
        roomId: "room-1",
        roomToken: "room-token-1",
        shareableLink: "http://localhost:3003/room/room-1",
        roomSession: confirmedRoomSession("room-1", preparedRoomSession),
      },
    });
    vi.stubGlobal("chrome", { runtime: { sendMessage } });
    const input = {
      sourceUrl: "https://www.youtube.com/watch?v=abc",
      videoFingerprint: "youtube|abc",
      title: "Video title",
    };

    await expect(createRoom("access-1", preparedRoomSession, input)).resolves.toEqual({
      roomId: "room-1",
      roomToken: "room-token-1",
      shareableLink: "http://localhost:3003/room/room-1",
      roomSession: confirmedRoomSession("room-1", preparedRoomSession),
    });
    expect(sendMessage).toHaveBeenCalledWith(
      createRoomHttpMessage("access-1", preparedRoomSession, input),
    );
  });

  it("returns background-issued host authority only from a successful room response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          roomId: "room-privileged",
          roomToken: trustedRoomToken({
            sub: "user-a",
            roomId: "room-privileged",
            role: "host",
          }),
          shareableLink: "http://localhost:3003/room/room-privileged",
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const issueAuthority = vi.fn().mockResolvedValue({
      accountUserId: "user-a",
      roomId: "room-privileged",
      role: "host",
      authorityGeneration: 7,
    });

    const response = await (
      handleRoomHttpMessage as unknown as (
        message: ReturnType<typeof createRoomHttpMessage>,
        sender: { tab: { id: number } },
        dependencies: {
          confirmRoomSession: typeof confirmRoomSession;
          issueAuthority: typeof issueAuthority;
        },
      ) => Promise<unknown>
    )(
      createRoomHttpMessage("access-1", preparedRoomSession),
      { tab: { id: 41 } },
      { confirmRoomSession, issueAuthority },
    );

    expect(response).toMatchObject({
      ok: true,
      room: {
        roomId: "room-privileged",
        privilegedRoomAuthority: {
          accountUserId: "user-a",
          roomId: "room-privileged",
          role: "host",
          authorityGeneration: 7,
        },
      },
    });
  });

  it("does not let a late room bridge response issue authority over a newer join", async () => {
    const firstResponse = deferred<Response>();
    const secondResponse = deferred<Response>();
    vi.stubGlobal("fetch", vi.fn().mockReturnValueOnce(firstResponse.promise).mockReturnValueOnce(secondResponse.promise));
    const issueAuthority = vi.fn(async ({ roomId }: { roomId: string }) => ({
      accountUserId: "user-a",
      roomId,
      role: "host" as const,
      authorityGeneration: roomId === "room-new" ? 2 : 1,
    }));
    const sender = { tab: { id: 42 } };
    const firstPrepared = preparedRoomSessionFor("room-old");
    const secondPrepared = preparedRoomSessionFor("room-new");
    let admissionGeneration = 0;
    const dependencies = {
      admissionFence: new RoomAdmissionFence(),
      confirmRoomSession,
      issueAuthority,
      renewCancelledAdmissionDepartureIntent: async (identity: {
        roomId: string;
        ownerUserId: string;
        participantSessionId: string;
      }) => ({ ...identity, generation: ++admissionGeneration }),
      requestCancelledAdmissionCleanup: async () => true,
      markAdmissionHandoff: async () => true,
      settleCancelledAdmissionDeparture: async () => "departed" as const,
    };
    const first = handleRoomHttpMessage(
      connectRoomHttpMessage("room-old", "access-1", firstPrepared),
      sender,
      dependencies,
    );
    const second = handleRoomHttpMessage(
      connectRoomHttpMessage("room-new", "access-1", secondPrepared),
      sender,
      dependencies,
    );

    secondResponse.resolve(roomConnectionResponse("room-new"));
    await expect(second).resolves.toMatchObject({
      ok: true,
      connection: { privilegedRoomAuthority: { roomId: "room-new", authorityGeneration: 2 } },
    });
    firstResponse.resolve(roomConnectionResponse("room-old"));
    await expect(first).resolves.toMatchObject({
      ok: false,
      code: "STALE_ROOM_SESSION",
      status: 409,
    });
    expect(issueAuthority).toHaveBeenCalledTimes(1);
  });

  it("connects rooms through the extension runtime bridge", async () => {
    const sendMessage = vi.fn().mockResolvedValue({
      ok: true,
      connection: {
        roomToken: "room-token-2",
        roomSession: confirmedRoomSession("room-2", preparedRoomSessionFor("room-2")),
      },
    });
    vi.stubGlobal("chrome", { runtime: { sendMessage } });

    const prepared = preparedRoomSessionFor("room-2");
    await expect(connectWebsiteRoom("room-2", "access-1", prepared)).resolves.toEqual({
      roomToken: "room-token-2",
      roomSession: confirmedRoomSession("room-2", prepared),
    });
    expect(sendMessage).toHaveBeenCalledWith(
      connectRoomHttpMessage("room-2", "access-1", prepared),
    );
  });

  it("returns whether each valid room event was sent, queued, or dropped", () => {
    installControlledWebSocket();
    const client = new RoomClient();
    const event = (sentAt: number) => ({
      type: "PING" as const,
      roomId: "room-1",
      sentAt,
    });

    expect(client.send(event(1))).toBe("dropped");

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent: vi.fn(),
      onStatus: vi.fn(),
    });
    expect(client.send(event(2))).toBe("queued");

    const socket = ControlledWebSocket.instances[0];
    socket?.open();
    expect(
      socket?.sent.slice(0, 2).map((entry) => JSON.parse(entry).type),
    ).toEqual(["JOIN", "PING"]);
    expect(client.send(event(3))).toBe("sent");
    expect(JSON.parse(socket?.sent.at(-1) ?? "{}")).toMatchObject({
      type: "PING",
      sentAt: 3,
    });

    client.close();
    expect(client.send(event(4))).toBe("dropped");
  });

  it("publishes transport readiness once, after delivering the first room snapshot", () => {
    installControlledWebSocket();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const timeline: string[] = [];
    const onTransportReady = vi.fn(
      (ready: { senderConnectionId: string; reconnect: boolean }) => {
        timeline.push(`ready:${ready.senderConnectionId}`);
      },
    );
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      reconnect: true,
      onEvent: (event) => timeline.push(`event:${event.type}`),
      onStatus: vi.fn(),
      onTransportReady,
    });
    const senderConnectionId = client.senderConnectionId;
    const socket = ControlledWebSocket.instances[0];
    socket?.open();
    socket?.message("pong");
    socket?.message({
      type: "PONG",
      roomId: "room-1",
      sentAt: 1,
      serverTime: 2,
    });
    socket?.message("not-json");

    expect(onTransportReady).not.toHaveBeenCalled();
    expect(timeline).toEqual([]);

    socket?.message({ ...roomSnapshot(), p2pResyncRequired: true });

    expect(timeline).toEqual([
      "event:ROOM_SNAPSHOT",
      `ready:${senderConnectionId}`,
    ]);
    expect(onTransportReady).toHaveBeenCalledWith({
      forceMediaResync: true,
      senderConnectionId,
      reconnect: true,
    });

    socket?.message({ ...roomSnapshot(), serverSeq: 2 });
    expect(onTransportReady).toHaveBeenCalledTimes(1);
    expect(warn).not.toHaveBeenCalled();

    client.close();
  });

  it("acknowledges admission handoff only after the first authoritative room snapshot", async () => {
    installControlledWebSocket();
    const acknowledgeAdmissionHandoff = vi.fn(async () => true);
    const admissionHandoff = {
      tabId: 12,
      roomId: "room-1",
      ownerUserId: roomParticipant.id,
      participantSessionId: "participant-session-1",
      generation: 7,
    };
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      admissionHandoff,
      acknowledgeAdmissionHandoff,
      onEvent: vi.fn(),
      onStatus: vi.fn(),
    });
    const socket = ControlledWebSocket.instances[0];
    socket?.open();
    await Promise.resolve();
    expect(acknowledgeAdmissionHandoff).not.toHaveBeenCalled();

    socket?.message(roomSnapshot());
    await Promise.resolve();
    expect(acknowledgeAdmissionHandoff).toHaveBeenCalledOnce();
    expect(acknowledgeAdmissionHandoff).toHaveBeenCalledWith(admissionHandoff);

    socket?.message({ ...roomSnapshot(), serverSeq: 2 });
    await Promise.resolve();
    expect(acknowledgeAdmissionHandoff).toHaveBeenCalledOnce();
  });

  it("acknowledges a newer admission on the same live socket even while the previous ACK is in flight", async () => {
    installControlledWebSocket();
    let finish!: (value: boolean) => void;
    const acknowledge = vi.fn().mockImplementationOnce(() => new Promise<boolean>(resolve => { finish = resolve; }))
      .mockResolvedValue(true);
    const first = {tabId: 12, roomId: "room-1", ownerUserId: roomParticipant.id, participantSessionId: "s1", generation: 7};
    const client = new RoomClient();
    client.connect({roomId: first.roomId, roomToken: "token", participant: roomParticipant, participantSessionId: first.participantSessionId,
      videoFingerprint: "video-1", admissionHandoff: first, acknowledgeAdmissionHandoff: acknowledge, onEvent: vi.fn(), onStatus: vi.fn()});
    const socket = ControlledWebSocket.instances[0]!;
    socket.open();
    socket.message(roomSnapshot());
    const next = {...first, generation: 8};
    client.rebindAdmissionHandoff({...next, participantSessionId: "other"});
    client.rebindAdmissionHandoff(next);
    finish(true);
    await Promise.resolve();
    expect(acknowledge.mock.calls.map(([handoff]) => handoff)).toEqual([first, next]);
    expect(ControlledWebSocket.instances).toHaveLength(1);
    client.close();
  });

  it.each(["history", "event", "transport"] as const)(
    "starts the exact handoff acknowledgement even when the %s consumer throws",
    async (throwingConsumer) => {
      installControlledWebSocket();
      const acknowledgeAdmissionHandoff = vi.fn(async () => true);
      const admissionHandoff = {
        tabId: 14,
        roomId: "room-1",
        ownerUserId: roomParticipant.id,
        participantSessionId: "participant-session-1",
        generation: 9,
      };
      const fail = () => {
        throw new Error(`failed ${throwingConsumer} consumer`);
      };
      const client = new RoomClient();

      client.connect({
        roomId: "room-1",
        roomToken: "room-token-1",
        participant: roomParticipant,
        participantSessionId: "participant-session-1",
        videoFingerprint: "video-1",
        admissionHandoff,
        acknowledgeAdmissionHandoff,
        onEvent: throwingConsumer === "event" ? fail : vi.fn(),
        onStatus: vi.fn(),
        onHistoryAuthority:
          throwingConsumer === "history" ? fail : undefined,
        onTransportReady:
          throwingConsumer === "transport" ? fail : undefined,
      });
      const socket = ControlledWebSocket.instances[0];
      socket?.open();
      socket?.message(roomSnapshot());
      await Promise.resolve();

      expect(acknowledgeAdmissionHandoff).toHaveBeenCalledOnce();
      expect(acknowledgeAdmissionHandoff).toHaveBeenCalledWith(admissionHandoff);
      client.close();
    },
  );

  it("retries a rejected-by-background handoff acknowledgement until accepted", async () => {
    vi.useFakeTimers();
    try {
      installControlledWebSocket();
      const acknowledgeAdmissionHandoff = vi
        .fn<() => Promise<boolean>>()
        .mockResolvedValueOnce(false)
        .mockResolvedValueOnce(true);
      const client = new RoomClient();

      client.connect({
        roomId: "room-1",
        roomToken: "room-token-1",
        participant: roomParticipant,
        participantSessionId: "participant-session-1",
        videoFingerprint: "video-1",
        admissionHandoff: {
          tabId: 15,
          roomId: "room-1",
          ownerUserId: roomParticipant.id,
          participantSessionId: "participant-session-1",
          generation: 10,
        },
        acknowledgeAdmissionHandoff,
        onEvent: vi.fn(),
        onStatus: vi.fn(),
      });
      ControlledWebSocket.instances[0]?.open();
      ControlledWebSocket.instances[0]?.message(roomSnapshot());
      await Promise.resolve();
      expect(acknowledgeAdmissionHandoff).toHaveBeenCalledTimes(1);

      await vi.advanceTimersToNextTimerAsync();
      expect(acknowledgeAdmissionHandoff).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(acknowledgeAdmissionHandoff).toHaveBeenCalledTimes(2);
      client.close();
    } finally {
      vi.useRealTimers();
    }
  });

  it("retries a transport-rejected handoff acknowledgement until accepted", async () => {
    vi.useFakeTimers();
    try {
      installControlledWebSocket();
      const acknowledgeAdmissionHandoff = vi
        .fn<() => Promise<boolean>>()
        .mockRejectedValueOnce(new Error("background unavailable"))
        .mockResolvedValueOnce(true);
      const client = new RoomClient();

      client.connect({
        roomId: "room-1",
        roomToken: "room-token-1",
        participant: roomParticipant,
        participantSessionId: "participant-session-1",
        videoFingerprint: "video-1",
        admissionHandoff: {
          tabId: 16,
          roomId: "room-1",
          ownerUserId: roomParticipant.id,
          participantSessionId: "participant-session-1",
          generation: 11,
        },
        acknowledgeAdmissionHandoff,
        onEvent: vi.fn(),
        onStatus: vi.fn(),
      });
      ControlledWebSocket.instances[0]?.open();
      ControlledWebSocket.instances[0]?.message(roomSnapshot());
      await Promise.resolve();

      await vi.advanceTimersToNextTimerAsync();
      expect(acknowledgeAdmissionHandoff).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(acknowledgeAdmissionHandoff).toHaveBeenCalledTimes(2);
      client.close();
    } finally {
      vi.useRealTimers();
    }
  });

  it.each(["close", "replacement"] as const)(
    "cancels a pending handoff retry after socket %s",
    async (disposition) => {
      vi.useFakeTimers();
      try {
        installControlledWebSocket();
        const oldAcknowledgement = vi.fn(async () => false);
        const replacementAcknowledgement = vi.fn(async () => true);
        const client = new RoomClient();

        client.connect({
          roomId: "room-1",
          roomToken: "room-token-1",
          participant: roomParticipant,
          participantSessionId: "participant-session-old",
          videoFingerprint: "video-1",
          admissionHandoff: {
            tabId: 17,
            roomId: "room-1",
            ownerUserId: roomParticipant.id,
            participantSessionId: "participant-session-old",
            generation: 12,
          },
          acknowledgeAdmissionHandoff: oldAcknowledgement,
          onEvent: vi.fn(),
          onStatus: vi.fn(),
        });
        ControlledWebSocket.instances[0]?.open();
        ControlledWebSocket.instances[0]?.message(roomSnapshot());
        await Promise.resolve();
        expect(oldAcknowledgement).toHaveBeenCalledOnce();

        if (disposition === "close") {
          client.close();
        } else {
          client.connect({
            roomId: "room-1",
            roomToken: "room-token-2",
            participant: roomParticipant,
            participantSessionId: "participant-session-new",
            videoFingerprint: "video-1",
            admissionHandoff: {
              tabId: 17,
              roomId: "room-1",
              ownerUserId: roomParticipant.id,
              participantSessionId: "participant-session-new",
              generation: 13,
            },
            acknowledgeAdmissionHandoff: replacementAcknowledgement,
            onEvent: vi.fn(),
            onStatus: vi.fn(),
          });
          ControlledWebSocket.instances[1]?.open();
          ControlledWebSocket.instances[1]?.message(roomSnapshot());
          await Promise.resolve();
          expect(replacementAcknowledgement).toHaveBeenCalledOnce();
        }

        await vi.advanceTimersByTimeAsync(10_000);
        expect(oldAcknowledgement).toHaveBeenCalledOnce();
        expect(replacementAcknowledgement).toHaveBeenCalledTimes(
          disposition === "replacement" ? 1 : 0,
        );
        client.close();
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it("sends the bounded internal handoff acknowledgement through the extension runtime", async () => {
    installControlledWebSocket();
    const sendMessage = vi.fn(async () => ({ ok: true, acknowledged: true }));
    vi.stubGlobal("chrome", { runtime: { sendMessage } });
    const handoff = {
      tabId: 13,
      roomId: "room-1",
      ownerUserId: roomParticipant.id,
      participantSessionId: "participant-session-1",
      generation: 8,
    };
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      admissionHandoff: handoff,
      onEvent: vi.fn(),
      onStatus: vi.fn(),
    });
    ControlledWebSocket.instances[0]?.open();
    ControlledWebSocket.instances[0]?.message(roomSnapshot());
    await Promise.resolve();

    expect(sendMessage).toHaveBeenCalledWith({
      type: "ANIDACHI_ROOM_ADMISSION_HANDOFF",
      command: "acknowledge",
      handoff,
    });
  });

  it("retains only private history authority matching the current room session and generations", () => {
    installControlledWebSocket();
    const authorities: Array<ReturnType<typeof roomHistoryAuthorityPayload> | null> = [];
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent: vi.fn(),
      onStatus: vi.fn(),
      onHistoryAuthority: (authority) => authorities.push(authority),
    });
    const socket = ControlledWebSocket.instances[0];
    socket?.open();

    socket?.message(roomHistoryAuthority());
    expect(authorities).toEqual([]);

    socket?.message(roomSnapshot());
    expect(authorities).toEqual([null]);

    socket?.message({
      ...roomHistoryAuthority(),
      participantSessionId: "other-session",
      attestation: "wrong-session-proof",
    });
    socket?.message({
      ...roomHistoryAuthority(),
      sourceGeneration: 2,
      attestation: "future-proof",
    });
    expect(authorities).toEqual([null]);

    socket?.message(roomHistoryAuthority());
    expect(authorities).toEqual([null, roomHistoryAuthorityPayload()]);

    socket?.message(sourceChanged(2));
    expect(authorities).toEqual([null, roomHistoryAuthorityPayload(), null]);

    socket?.message(roomHistoryAuthority(1, "stale-proof"));
    expect(authorities).toEqual([null, roomHistoryAuthorityPayload(), null]);

    socket?.message(roomHistoryAuthority(2));
    expect(authorities).toEqual([
      null,
      roomHistoryAuthorityPayload(),
      null,
      roomHistoryAuthorityPayload(2),
    ]);
    expect(client.historyAuthority).toEqual(roomHistoryAuthorityPayload(2));
  });

  it("keeps same-tuple authority through reconnect until the replacement proof arrives", () => {
    installControlledWebSocket();
    const authorities: Array<ReturnType<typeof roomHistoryAuthorityPayload> | null> = [];
    const client = new RoomClient();
    const options = (roomToken: string) => ({
      roomId: "room-1",
      roomToken,
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent: vi.fn(),
      onStatus: vi.fn(),
      onHistoryAuthority: (authority: ReturnType<typeof roomHistoryAuthorityPayload> | null) =>
        authorities.push(authority),
    });

    client.connect(options("room-token-1"));
    ControlledWebSocket.instances[0]?.open();
    ControlledWebSocket.instances[0]?.message(roomSnapshot());
    ControlledWebSocket.instances[0]?.message(roomHistoryAuthority());
    expect(client.historyAuthority).toEqual(roomHistoryAuthorityPayload());

    client.connect(options("room-token-2"));
    ControlledWebSocket.instances[1]?.open();
    ControlledWebSocket.instances[1]?.message(roomSnapshot());

    expect(client.historyAuthority).toEqual(roomHistoryAuthorityPayload());
    expect(authorities).toEqual([null, roomHistoryAuthorityPayload()]);

    ControlledWebSocket.instances[1]?.message(roomHistoryAuthority(1, "replacement-proof"));
    expect(client.historyAuthority).toEqual(roomHistoryAuthorityPayload(1, "replacement-proof"));
    expect(authorities.at(-1)).toEqual(roomHistoryAuthorityPayload(1, "replacement-proof"));
  });

  it("does not publish transport readiness for stale or already-closed sockets", () => {
    installControlledWebSocket();
    const firstReady = vi.fn();
    const secondReady = vi.fn();
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      reconnect: false,
      onEvent: vi.fn(),
      onStatus: vi.fn(),
      onTransportReady: firstReady,
    });
    const firstSenderConnectionId = client.senderConnectionId;
    const firstSocket = ControlledWebSocket.instances[0];
    firstSocket?.open();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-2",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      reconnect: true,
      onEvent: vi.fn(),
      onStatus: vi.fn(),
      onTransportReady: secondReady,
    });
    const secondSenderConnectionId = client.senderConnectionId;
    const secondSocket = ControlledWebSocket.instances[1];
    secondSocket?.open();

    expect(secondSenderConnectionId).not.toBe(firstSenderConnectionId);
    firstSocket?.message(roomSnapshot());
    expect(firstReady).not.toHaveBeenCalled();
    expect(secondReady).not.toHaveBeenCalled();

    secondSocket?.close();
    secondSocket?.message(roomSnapshot());
    expect(secondReady).not.toHaveBeenCalled();
  });

  it("does not publish transport readiness when snapshot delivery closes the socket", () => {
    installControlledWebSocket();
    const onTransportReady = vi.fn();
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent: (event) => {
        if (event.type === "ROOM_SNAPSHOT") client.close();
      },
      onStatus: vi.fn(),
      onTransportReady,
    });
    const socket = ControlledWebSocket.instances[0];
    socket?.open();
    socket?.message(roomSnapshot());

    expect(onTransportReady).not.toHaveBeenCalled();
  });

  it("publishes one closed status for explicit close without a replacement transition", () => {
    installControlledWebSocket();
    const statuses: string[] = [];
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: roomParticipant,
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent: vi.fn(),
      onStatus: (status) => statuses.push(status),
    });
    ControlledWebSocket.instances[0]?.open();

    client.close();
    client.close();

    expect(statuses).toEqual(["connecting", "connected", "closed"]);
  });

  it("ignores close events from stale websocket connections", () => {
    const sockets: FakeWebSocket[] = [];
    class FakeWebSocket {
      static CONNECTING = 0;
      static OPEN = 1;
      static CLOSING = 2;
      static CLOSED = 3;

      readonly listeners = new Map<string, Array<(event: unknown) => void>>();
      readyState = FakeWebSocket.CONNECTING;
      url: string;

      constructor(url: string) {
        this.url = url;
        sockets.push(this);
      }

      addEventListener(type: string, listener: (event: unknown) => void): void {
        this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
      }

      close(): void {
        this.readyState = FakeWebSocket.CLOSED;
        this.dispatch("close", { code: 1000, reason: "client close", wasClean: true });
      }

      send(): void {}

      open(): void {
        this.readyState = FakeWebSocket.OPEN;
        this.dispatch("open", {});
      }

      dispatch(type: string, event: unknown): void {
        for (const listener of this.listeners.get(type) ?? []) {
          listener(event);
        }
      }
    }

    vi.stubGlobal("WebSocket", FakeWebSocket);
    const statuses: string[] = [];
    const client = new RoomClient();
    const options = (roomToken: string) => ({
      roomId: "room-1",
      roomToken,
      participant: {
        id: "user-1",
        displayName: "User",
        role: "host" as const,
        cameraEnabled: false,
        mediaSeat: "none" as const,
        syncStatus: "unknown" as const,
        lastSeenAt: 0,
      },
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent: vi.fn(),
      onStatus: (status: string) => statuses.push(status),
    });

    client.connect(options("room-token-1"));
    client.connect(options("room-token-2"));
    sockets[0]?.dispatch("close", { code: 1006, reason: "", wasClean: false });
    sockets[1]?.open();

    expect(statuses).toEqual(["connecting", "connecting", "connected"]);
  });

  it("keeps room websocket connections alive with ping and pong", () => {
    vi.useFakeTimers();

    const sockets: FakeWebSocket[] = [];
    class FakeWebSocket {
      static CONNECTING = 0;
      static OPEN = 1;
      static CLOSING = 2;
      static CLOSED = 3;

      readonly listeners = new Map<string, Array<(event: unknown) => void>>();
      readonly sent: string[] = [];
      readyState = FakeWebSocket.CONNECTING;
      url: string;

      constructor(url: string) {
        this.url = url;
        sockets.push(this);
      }

      addEventListener(type: string, listener: (event: unknown) => void): void {
        this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
      }

      close(code = 1000, reason = "client close"): void {
        this.readyState = FakeWebSocket.CLOSED;
        this.dispatch("close", { code, reason, wasClean: code === 1000 });
      }

      send(data: string): void {
        this.sent.push(data);
      }

      open(): void {
        this.readyState = FakeWebSocket.OPEN;
        this.dispatch("open", {});
      }

      message(data: unknown): void {
        this.dispatch("message", { data: JSON.stringify(data) });
      }

      dispatch(type: string, event: unknown): void {
        for (const listener of this.listeners.get(type) ?? []) {
          listener(event);
        }
      }
    }

    vi.stubGlobal("WebSocket", FakeWebSocket);
    const onEvent = vi.fn();
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: {
        id: "user-1",
        displayName: "User",
        role: "host",
        cameraEnabled: false,
        mediaSeat: "none",
        syncStatus: "unknown",
        lastSeenAt: 0,
      },
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent,
      onStatus: vi.fn(),
    });

    sockets[0]?.open();
    const firstPing = sockets[0]?.sent[1];

    expect(JSON.parse(sockets[0]?.sent[0] ?? "{}")).toMatchObject({ type: "JOIN" });
    expect(firstPing).toBe("ping");

    sockets[0]?.dispatch("message", { data: "pong" });
    vi.advanceTimersByTime(20_000);

    expect(onEvent).not.toHaveBeenCalled();
    expect(sockets[0]?.sent.at(-1)).toBe("ping");

    client.close();
    vi.useRealTimers();
  });

  it("closes stale room websocket connections when pong is missing", () => {
    vi.useFakeTimers();

    const sockets: FakeWebSocket[] = [];
    class FakeWebSocket {
      static CONNECTING = 0;
      static OPEN = 1;
      static CLOSING = 2;
      static CLOSED = 3;

      readonly listeners = new Map<string, Array<(event: unknown) => void>>();
      readyState = FakeWebSocket.CONNECTING;
      closeCode: number | null = null;
      closeReason: string | null = null;
      url: string;

      constructor(url: string) {
        this.url = url;
        sockets.push(this);
      }

      addEventListener(type: string, listener: (event: unknown) => void): void {
        this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
      }

      close(code = 1000, reason = "client close"): void {
        this.readyState = FakeWebSocket.CLOSED;
        this.closeCode = code;
        this.closeReason = reason;
        this.dispatch("close", { code, reason, wasClean: code === 1000 });
      }

      send(): void {}

      open(): void {
        this.readyState = FakeWebSocket.OPEN;
        this.dispatch("open", {});
      }

      dispatch(type: string, event: unknown): void {
        for (const listener of this.listeners.get(type) ?? []) {
          listener(event);
        }
      }
    }

    vi.stubGlobal("WebSocket", FakeWebSocket);
    const statuses: string[] = [];
    const client = new RoomClient();

    client.connect({
      roomId: "room-1",
      roomToken: "room-token-1",
      participant: {
        id: "user-1",
        displayName: "User",
        role: "host",
        cameraEnabled: false,
        mediaSeat: "none",
        syncStatus: "unknown",
        lastSeenAt: 0,
      },
      participantSessionId: "participant-session-1",
      videoFingerprint: "video-1",
      onEvent: vi.fn(),
      onStatus: (status) => statuses.push(status),
    });

    sockets[0]?.open();
    vi.advanceTimersByTime(45_000);

    expect(sockets[0]?.closeCode).toBe(4001);
    expect(sockets[0]?.closeReason).toBe("Anidachi keepalive timeout");
    expect(statuses).toEqual(["connecting", "connected", "closed"]);

    vi.useRealTimers();
  });

  it.each([4002, 4003, 4004])(
    "reports terminal close code %s when its ERROR frame is lost",
    (closeCode) => {
      const sockets: FakeWebSocket[] = [];
      class FakeWebSocket {
        static CONNECTING = 0;
        static OPEN = 1;
        static CLOSING = 2;
        static CLOSED = 3;
        readonly listeners = new Map<string, Array<(event: unknown) => void>>();
        readyState = FakeWebSocket.CONNECTING;
        constructor(readonly url: string) { sockets.push(this); }
        addEventListener(type: string, listener: (event: unknown) => void): void {
          this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
        }
        close(): void { this.readyState = FakeWebSocket.CLOSED; }
        send(): void {}
        dispatch(type: string, event: unknown): void {
          for (const listener of this.listeners.get(type) ?? []) listener(event);
        }
      }
      vi.stubGlobal("WebSocket", FakeWebSocket);
      const onTerminalClose = vi.fn();
      const client = new RoomClient();
      client.connect({
        roomId: "room-1",
        roomToken: "token",
        participant: {
          id: "user-1", displayName: "User", role: "viewer", cameraEnabled: false,
          mediaSeat: "none", syncStatus: "unknown", lastSeenAt: 0,
        },
        participantSessionId: "participant-session-1",
        videoFingerprint: "video-1",
        onEvent: vi.fn(),
        onStatus: vi.fn(),
        onTerminalClose,
      });

      sockets[0]?.dispatch("close", {
        code: closeCode,
        reason: "Terminal room close",
        wasClean: true,
      });
      expect(onTerminalClose).toHaveBeenCalledWith(closeCode);
    },
  );
});

function trustedRoomToken(payload: Record<string, unknown>): string {
  return `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ typ: "room", ...payload }))}.signature`;
}

function roomConnectionResponse(roomId: string): Response {
  return new Response(JSON.stringify({ roomToken: trustedRoomToken({ sub: "user-a", roomId, role: "host" }) }), {
    status: 200,
  });
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((nextResolve) => {
    resolve = nextResolve;
  });
  return { promise, resolve };
}

describe("negotiated media transport", () => {
 afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
 it("sends host seat changes with current session/revision and settles only its matching result", () => {
  installControlledWebSocket(); const client = new RoomClient();
  client.connect({roomId:"room",roomToken:"token",participant:roomParticipant,participantSessionId:"session",videoFingerprint:"video",onEvent:vi.fn(),onStatus:vi.fn()});
  const ws=ControlledWebSocket.instances.at(-1)!; ws.open();
  const guest={...roomParticipant,id:"guest",role:"viewer",participantSessionId:"guest-session"};
  ws.message({type:"ROOM_SNAPSHOT",roomId:"room",roomGeneration:1,sourceGeneration:1,serverSeq:1,participants:[{...roomParticipant,participantSessionId:"session"},guest]});
  const state={participantSessionId:"session",mediaSeatGranted:true,seatRevision:0,cameraGranted:false,microphoneGranted:false,cameraIntentSequence:0,microphoneIntentSequence:0,cameraRevocationEpoch:0,microphoneRevocationEpoch:0};
  const snapshot={type:"ROOM_MEDIA_SNAPSHOT",roomId:"room",roomGeneration:1,snapshotSequence:1,closingAt:null,
    capabilities:{mediaProtocolVersion:3,hostPlanCode:"free",maxParticipants:4,maxMediaSeats:4,maxCameras:4,capabilityRevision:1,capabilitiesValidUntil:"2026-09-15T12:30:00Z"},
    participants:[state,{...state,participantSessionId:"guest-session",mediaSeatGranted:false,seatRevision:7}]};
  ws.message(snapshot);
  expect(client.setMediaSeat("guest",true)).toBe("sent");
  const command=JSON.parse(ws.sent.at(-1)!);
  expect(command).toMatchObject({type:"SET_MEDIA_SEAT",targetUserId:"guest",targetParticipantSessionId:"guest-session",expectedSeatRevision:7,enabled:true,roomGeneration:1});
  expect(client.media!.seatControls.get("guest")).toEqual({pending:true,requestId:command.requestId});
  expect(client.media!.snapshot!.participants[1]).toMatchObject({mediaSeatGranted:false});
  ws.message({type:"MEDIA_SEAT_RESULT",requestId:"unrelated",targetParticipantSessionId:"guest-session",code:"OK",snapshot});
  expect(client.media!.seatControls.get("guest")).toEqual({pending:true,requestId:command.requestId});
  ws.message({type:"MEDIA_SEAT_RESULT",requestId:command.requestId,targetParticipantSessionId:"guest-session",code:"OK",snapshot:{...snapshot,snapshotSequence:2,participants:[state,{...snapshot.participants[1],mediaSeatGranted:true,seatRevision:8}]}});
  expect(client.media!.seatControls.get("guest")).toEqual({pending:false});
  expect(client.media!.snapshot!.participants[1]).toMatchObject({mediaSeatGranted:true,seatRevision:8});
  expect(client.setMediaSeat("guest",false)).toBe("sent");
  expect(JSON.parse(ws.sent.at(-1)!).expectedSeatRevision).toBe(8);
  ws.close();
  expect(client.media!.seatControls.get("guest")).toMatchObject({pending:false,error:expect.any(String)});
  client.close();
 });
 it("settles a rolled-back seat failure through the socket without losing own capture or a newer request", () => {
  installControlledWebSocket();
  const client = new RoomClient();
  const onEvent = vi.fn();
  client.connect({roomId:"room",roomToken:"token",participant:roomParticipant,participantSessionId:"session",videoFingerprint:"video",onEvent,onStatus:vi.fn()});
  const ws = ControlledWebSocket.instances.at(-1)!;
  ws.open();
  const guest = {...roomParticipant,id:"guest",role:"viewer",participantSessionId:"guest-session"};
  ws.message({type:"ROOM_SNAPSHOT",roomId:"room",roomGeneration:1,sourceGeneration:1,serverSeq:1,participants:[{...roomParticipant,participantSessionId:"session"},guest]});
  const state = {participantSessionId:"session",mediaSeatGranted:true,seatRevision:0,cameraGranted:false,microphoneGranted:false,cameraIntentSequence:0,microphoneIntentSequence:0,cameraRevocationEpoch:0,microphoneRevocationEpoch:0};
  const snapshot = {type:"ROOM_MEDIA_SNAPSHOT",roomId:"room",roomGeneration:1,snapshotSequence:1,closingAt:null,
    capabilities:{mediaProtocolVersion:3,hostPlanCode:"free",maxParticipants:4,maxMediaSeats:4,maxCameras:4,capabilityRevision:1,capabilitiesValidUntil:"2026-09-15T12:30:00Z"},
    participants:[state,{...state,participantSessionId:"guest-session",mediaSeatGranted:false,seatRevision:7}]};
  ws.message(snapshot);
  for (const media of ["camera", "microphone"] as const) {
    expect(client.setMediaIntent(media, true)).toBe("sent");
    const intent = JSON.parse(ws.sent.at(-1)!);
    state[`${media}Granted`] = true;
    state[`${media}IntentSequence`] = intent.intentSequence;
  }
  const restored = {...snapshot,snapshotSequence:3};
  ws.message(restored);
  const camera = client.media!.captureIntent("camera");
  const microphone = client.media!.captureIntent("microphone");
  expect(camera).toBeDefined();
  expect(microphone).toBeDefined();
  expect(client.setMediaSeat("guest",true)).toBe("sent");
  const command = JSON.parse(ws.sent.at(-1)!);
  const failure = {type:"MEDIA_SEAT_RESULT",requestId:command.requestId,targetParticipantSessionId:"guest-session",code:"MEDIA_UNAVAILABLE",snapshot:restored};
  // Neither wrong target/session, room nor generation may settle this row.
  for (const invalid of [
    {...failure,requestId:"unrelated"},
    {...failure,targetParticipantSessionId:"old-session"},
    {...failure,snapshot:{...restored,roomId:"other"}},
    {...failure,snapshot:{...restored,roomGeneration:0}},
  ]) {
    ws.message(invalid);
    expect(client.media!.seatControls.get("guest")).toEqual({pending:true,requestId:command.requestId});
  }
  onEvent.mockClear();
  ws.message(failure);
  expect(client.media!.seatControls.get("guest")).toMatchObject({pending:false,error:expect.any(String)});
  expect(onEvent).toHaveBeenCalledExactlyOnceWith(failure);
  expect(client.media!.captureIntent("camera")).toEqual(camera);
  expect(client.media!.captureIntent("microphone")).toEqual(microphone);
  expect(client.media!.snapshot!.participants[1]).toMatchObject({mediaSeatGranted:false,seatRevision:7});
  expect(ws.readyState).toBe(ControlledWebSocket.OPEN);
  expect(client.setMediaSeat("guest",true)).toBe("sent");
  const retry = JSON.parse(ws.sent.at(-1)!);
  expect(retry.requestId).not.toBe(command.requestId);
  // A newer snapshot may arrive before the old failure. Never regress authority
  // or clear the retry when the failed request is delivered again.
  const newer = {...restored,snapshotSequence:4,participants:[state,{...snapshot.participants[1],seatRevision:8}]};
  ws.message(newer);
  ws.message(failure);
  expect(client.media!.snapshot!.snapshotSequence).toBe(4);
  expect(client.media!.seatControls.get("guest")).toEqual({pending:true,requestId:retry.requestId});
  // A correlated failure can settle even when its snapshot is now stale.
  ws.message({...failure,requestId:retry.requestId});
  expect(client.media!.seatControls.get("guest")).toMatchObject({pending:false,error:expect.any(String)});
  expect(client.media!.snapshot!.snapshotSequence).toBe(4);
  expect(client.setMediaSeat("guest",true)).toBe("sent");
  const finalRetry = JSON.parse(ws.sent.at(-1)!);
  expect(finalRetry.expectedSeatRevision).toBe(8);
  ws.message({...failure,requestId:finalRetry.requestId,code:"OK",snapshot:{...newer,snapshotSequence:5,participants:[state,{...newer.participants[1],mediaSeatGranted:true,seatRevision:9}]}});
  expect(client.media!.seatControls.get("guest")).toEqual({pending:false});
  expect(client.media!.captureIntent("camera")).toEqual(camera);
  expect(client.media!.captureIntent("microphone")).toEqual(microphone);
  client.close();
 });
 it("uses actual socket ACK fencing and retains only same-session intent across reconnect", () => {
  installControlledWebSocket(); const client = new RoomClient();
  const options = {roomId:"room",roomToken:"token",participant:roomParticipant,participantSessionId:"session",videoFingerprint:"video",onEvent:vi.fn(),onStatus:vi.fn()};
  client.connect(options); let ws=ControlledWebSocket.instances.at(-1)!;ws.open();
  expect(client.setMediaIntent("camera",true)).toBe("dropped");
  ws.message({type:"ROOM_SNAPSHOT",roomId:"room",roomGeneration:1,sourceGeneration:1,serverSeq:1,participants:[{...roomParticipant,participantSessionId:"session"}]});
  const state={ participantSessionId:"session",cameraGranted:false,microphoneGranted:false,cameraIntentSequence:0,microphoneIntentSequence:0,cameraRevocationEpoch:0,microphoneRevocationEpoch:0 };
  ws.message({type:"ROOM_MEDIA_SNAPSHOT",roomId:"room",roomGeneration:1,snapshotSequence:1,capabilities:{mediaProtocolVersion:2,hostPlanCode:"pro",maxParticipants:15,maxCameras:4,maxMicrophones:8,capabilityRevision:1,capabilitiesValidUntil:"2026-09-08T20:00:00Z"},participants:[state],closingAt:null});
  expect(client.setMediaIntent("camera",true)).toBe("sent"); const intent=JSON.parse(ws.sent.at(-1)!);
  expect(client.media?.canCapture("camera")).toBe(false);
  const {participantSessionId:_,...mediaState}=state;
  ws.message({type:"MEDIA_INTENT_ACK",roomId:"room",roomGeneration:1,participantSessionId:"session",media:"camera",requestId:intent.requestId,intentSequence:intent.intentSequence,snapshotSequence:2,state:{...mediaState,cameraGranted:true,cameraIntentSequence:1}});
  expect(client.media?.canCapture("camera")).toBe(true);
  const same=client.media; client.connect(options); expect(client.media).toBe(same);
  client.connect({...options,participantSessionId:"replacement"});expect(client.media).not.toBe(same);expect(client.media?.canCapture("camera")).toBe(false);
  client.close();
 });
 it.each(["closed","connecting"] as const)("replays interrupted off once on actual replacement transport after %s and not repeated snapshots", (interruption) => {
  installControlledWebSocket();const c=new RoomClient();const options={roomId:"room",roomToken:"token",participant:roomParticipant,participantSessionId:"session",videoFingerprint:"v",onEvent:vi.fn(),onStatus:vi.fn()};c.connect(options);let ws=ControlledWebSocket.instances.at(-1)!;ws.open();
  const snap={type:"ROOM_MEDIA_SNAPSHOT",roomId:"room",roomGeneration:1,snapshotSequence:1,capabilities:{mediaProtocolVersion:2,hostPlanCode:"pro",maxParticipants:15,maxCameras:4,maxMicrophones:8,capabilityRevision:1,capabilitiesValidUntil:"2026-09-08T20:00:00Z"},participants:[{participantSessionId:"session",cameraGranted:false,microphoneGranted:false,cameraIntentSequence:0,microphoneIntentSequence:0,cameraRevocationEpoch:0,microphoneRevocationEpoch:0}],closingAt:null};
  ws.message({type:"ROOM_SNAPSHOT",roomId:"room",roomGeneration:1,sourceGeneration:1,serverSeq:1,participants:[{...roomParticipant,participantSessionId:"session"}]});
  ws.message(snap);c.setMediaIntent("camera",true);const on=JSON.parse(ws.sent.at(-1)!);snap.snapshotSequence=2;snap.participants[0].cameraGranted=true;snap.participants[0].cameraIntentSequence=on.intentSequence;ws.message(snap);
  c.close();if(interruption==="connecting")c.connect(options);expect(c.setMediaIntent("camera",false)).toBe(interruption==="connecting"?"queued":"dropped");c.connect(options);ws=ControlledWebSocket.instances.at(-1)!;ws.open();ws.message(snap);ws.message(snap);
  const off=ws.sent.filter(x=>x.startsWith("{")).map(x=>JSON.parse(x)).filter(e=>e.type==="SET_MEDIA_INTENT");expect(off).toHaveLength(1);expect(off[0]).toMatchObject({enabled:false,intentSequence:on.intentSequence+1});expect(c.media?.canCapture("camera")).toBe(false);c.close();
 });
 it.each(["explicit", "capture-failure"] as const)("does not resend %s off on the same solo-host transport while its ACK is pending", (release) => {
  installControlledWebSocket();
  const client = new RoomClient();
  const options = {roomId: "room", roomToken: "token", participant: roomParticipant, participantSessionId: "session", videoFingerprint: "v", onEvent: vi.fn(), onStatus: vi.fn()};
  client.connect(options);
  const ws = ControlledWebSocket.instances.at(-1)!; ws.open();
  const local = {participantSessionId: "session", mediaSeatGranted: true, seatRevision: 0, cameraGranted: false, microphoneGranted: false, cameraIntentSequence: 0, microphoneIntentSequence: 0, cameraRevocationEpoch: 0, microphoneRevocationEpoch: 0};
  const snap = {type: "ROOM_MEDIA_SNAPSHOT", roomId: "room", roomGeneration: 1, snapshotSequence: 1, capabilities: {mediaProtocolVersion: 3, hostPlanCode: "pro", maxParticipants: 15, maxCameras: 4, maxMediaSeats: 8, capabilityRevision: 1, capabilitiesValidUntil: "2026-09-15T20:00:00Z"}, participants: [local], closingAt: null};
  ws.message({type: "ROOM_SNAPSHOT", roomId: "room", roomGeneration: 1, sourceGeneration: 1, serverSeq: 1, participants: [{...roomParticipant, participantSessionId: "session"}]});
  ws.message(snap);
  client.setMediaIntent("microphone", true);
  const on = JSON.parse(ws.sent.at(-1)!);
  local.microphoneGranted = true; local.microphoneIntentSequence = on.intentSequence;
  const {participantSessionId: _session, ...granted} = local;
  ws.message({type: "MEDIA_INTENT_ACK", roomId: "room", roomGeneration: 1, participantSessionId: "session", media: "microphone", requestId: on.requestId, intentSequence: on.intentSequence, snapshotSequence: 2, state: granted});
  expect(client.media!.canCapture("microphone")).toBe(true);
  if (release === "capture-failure") expect(client.releaseFailedMedia(client.media!.captureIntent("microphone")!)).toBe(true);
  else expect(client.setMediaIntent("microphone", false)).toBe("sent");
  // The enable's broadcast can arrive after local capture failure sent Off.
  ws.message({...snap, snapshotSequence: 2});
  const off = ws.sent.filter(x => x.startsWith("{")).map(x => JSON.parse(x)).filter(e => e.type === "SET_MEDIA_INTENT" && !e.enabled);
  expect(off).toHaveLength(1);
  expect(client.media!.canCapture("microphone")).toBe(false);
  client.close();
 });
 it("treats update-required HTTP426 as terminal",()=>{expect(isTerminalRoomJoinError(new RoomApiError("Update required","ROOM_UPDATE_REQUIRED",undefined,426))).toBe(true);});
});


describe("Free20 admission errors and repeated producers", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});
	it("preserves426 through background and content bridges without admission handoff", async () => {
		const message =
			"Update AniDachi to use your daily free hosting time. You can still join friends' rooms.";
		vi.stubGlobal(
			"fetch",
			vi.fn(async () =>
				Response.json(
					{ code: "ROOM_UPDATE_REQUIRED", error: "Update required", message },
					{ status: 426 },
				),
			),
		);
		const confirm = vi.fn(),
			issue = vi.fn();
		for (const input of [
			createRoomHttpMessage("access-1", preparedRoomSession),
			connectRoomHttpMessage(
				"room-1",
				"access-1",
				preparedRoomSessionFor("room-1"),
			),
		]) {
			const response = await handleRoomHttpMessage(
				input,
				{},
				{ confirmRoomSession: confirm, issueAuthority: issue },
			);
			expect(response).toMatchObject({
				ok: false,
				code: "ROOM_UPDATE_REQUIRED",
				status: 426,
				error: message + " (426)",
			});
			vi.stubGlobal("chrome", {
				runtime: { sendMessage: vi.fn().mockResolvedValue(response) },
			});
			const error = await createRoom("access-1", preparedRoomSession).catch(
				(error) => error,
			);
			expect(error).toBeInstanceOf(RoomApiError);
			expect(error.status).toBe(426);
			expect(isTerminalRoomJoinError(error)).toBe(true);
		}
		expect(confirm).not.toHaveBeenCalled();
		expect(issue).not.toHaveBeenCalled();
	});

	it("sends capability on every create retry and connect/restore request", async () => {
		const fetchMock = vi.fn(async () =>
			Response.json({
				roomId: "room-1",
				roomToken: "token",
				shareableLink: "http://localhost:3003/room/room-1",
			}),
		);
		vi.stubGlobal("fetch", fetchMock);
		for (let i = 0; i < 2; i++)
			await createWebsiteRoomFromApi("access-1", "session-1", {
				clientRequestId: "same-request",
			});
		for (let i = 0; i < 2; i++)
			await connectWebsiteRoomFromApi("room-1", "access-1", "session-1");
		for (const call of fetchMock.mock.calls as unknown as [
			unknown,
			RequestInit,
		][]) {
			const headers = new Headers(call[1].headers);
			expect(headers.get("x-anidachi-free20-client")).toBe("2");
			expect(headers.get("x-anidachi-media-protocol")).toBe("3");
		}
	});
	it("keeps426 terminal without quota or subscription classification", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () =>
				Response.json(
					{
						code: "ROOM_UPDATE_REQUIRED",
						error: "Update required",
						message:
							"Update AniDachi to use your daily free hosting time. You can still join friends' rooms.",
					},
					{ status: 426 },
				),
			),
		);
		for (const run of [
			() => createWebsiteRoomFromApi("access-1", "session-1"),
			() => connectWebsiteRoomFromApi("room-1", "access-1", "session-1"),
		]) {
			const error = await run().then(
				() => null,
				(error) => error,
			);
			expect(error).toBeInstanceOf(RoomApiError);
			expect(error.status).toBe(426);
			expect(error.code).toBe("ROOM_UPDATE_REQUIRED");
			expect(isQuotaExhaustedError(error)).toBe(false);
			expect(isHostingSubscriptionRequiredError(error)).toBe(false);
			expect(isTerminalRoomJoinError(error)).toBe(true);
		}
	});
});
