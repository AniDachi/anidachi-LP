import { paidHistoryLease } from "./watch-history-personal-fixtures";
import { personalRequest } from "../src/watch-history-outbox";
import { describe, expect, it, vi } from "vitest";
import { createWatchHistoryPageResolver } from "../src/watch-history-catalog";
import { createWatchHistoryController } from "../src/watch-history-controller";
import { subscribeToPopupWatchHistorySnapshot } from "../src/popup-watch-history";
import {
  createWatchHistoryStorage,
  watchHistoryPartitionKey,
  type WatchHistoryStorageRoot,
} from "../src/watch-history-storage";
import {
  createWatchHistoryContentReconnectMessage,
  createListWatchHistoryMessage,
  createWatchHistoryClient,
  authorizeWatchHistorySender,
  bestEffortFlushWatchHistoryBeforeSignOut,
  flushWatchHistoryInBackground,
  handleWatchHistoryAuthSessionChange,
  isWatchHistoryMessage,
  isWatchHistorySenderAllowed,
  parseWatchHistoryBootstrapData,
  reconcileWatchHistoryThenDrain,
  usesStoredWatchHistorySession,
} from "../src/watch-history-client";

const session = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  user: {
    id: "00000000-0000-4000-8000-000000000001",
    email: "alina@example.com",
    displayName: "Alina",
    avatarUrl: null,
    plan: "plus" as const,
  },
};

function progressEvent(id = "00000000-0000-4000-8000-000000000010") {
  return {
    schemaVersion: 3 as const,
    captureProof: paidHistoryLease(),
    clientSequence: Number.parseInt(id.replaceAll("-", "").slice(-8), 16) || 1,
    clientEventId: id,
    clientSessionKey: "content-session-a",
    accountGeneration: 1,
    provider: "crunchyroll" as const,
    titleKey: "crunchyroll:series:title-a",
    itemKind: "series" as const,
    title: "Title A",
    artworkUrl: null,
    episodeKey: "crunchyroll:episode:title-a|season-a|episode-a",
    episodeTitle: "Episode A",
    seasonKey: "crunchyroll:season:title-a|season-a",
    seasonTitle: null,
    seasonNumber: null,
    episodeNumber: null,
    sourceUrl: "https://www.crunchyroll.com/watch/episode-a",
    crunchyrollIdentity: {
      providerSeriesId: "title-a", providerSeasonIdentifier: "title-a|season-a",
      providerEpisodeIdentifier: "title-a|season-a|episode-a", providerContentId: "episode-a", audioLocale: "ja-JP",
    },
    currentTime: 12,
    duration: 120,
    progress: 0.1,
    observedAt: "2026-08-15T10:00:00.000Z",
    kind: "heartbeat" as const,

  };
}

function progressAck(eventId: string, ownerUserId = session.user.id) {
  return {
    meta: { serverTime: "2026-08-15T10:00:01.000Z", schemaVersion: 3, ownerUserId, accountGeneration: 1 },
    schemaVersion: 3,
    acceptedEventId: eventId,
    acceptedAt: "2026-08-15T10:00:01.000Z",
    accountGeneration: 1,
    duplicate: false,
    episode: {
      episodeKey: "episode-a", episodeTitle: "Episode A", seasonKey: null, seasonTitle: null,
      seasonNumber: null, episodeNumber: null, sourceUrl: "https://www.crunchyroll.com/watch/episode-a",
      currentTime: 12, duration: 120, progress: 0.1, completedAt: null,
      lastWatchedAt: "2026-08-15T10:00:01.000Z", sessions: [],
    },
  };
}

function readyPartition(ownerUserId: string, youtubeHistoryEnabled: boolean) {
  return {
    ownerUserId,
    accountGeneration: 1,
    accessLease: paidHistoryLease(ownerUserId),
    cache: null,
    preferences: { youtubeHistoryEnabled },
    preferencesConfirmed: true,
    currentObservation: null,
    capturePaused: false,
    captureMarkersReady: true,
    outbox: { ownerUserId, accountGeneration: 1, entries: [] },
  };
}

describe("watch history v2 client", () => {
  it("resolves only the requested HBO title with extension credentials on the website origin", async () => {
    const owner = session.user.id;
    const id = "1fbc488d-c7b5-4d38-aad4-f60dcbd85d23";
    const message = { type: "ANIDACHI_WATCH_HISTORY_V3", command: "title-poster", expectedOwnerUserId: owner, titleKey: "hbomax:series:" + id } as const;
    const poster = "https://beam-images.warnermediacdn.com/BEAM_LWM_DELIVERABLES/" + id + "/poster.jpeg";
    let artwork = poster;
    const http = vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) => Response.json({ url: artwork }));
    const root: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) } };
    const storage = createWatchHistoryStorage({ item: { getValue: async () => root, setValue: async () => {} }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 });
    const client = createWatchHistoryClient({ storage, getCurrentSession: async () => session, fetch: http });
    expect(await client.handle({ ...message, expectedOwnerUserId: "00000000-0000-4000-8000-000000000097" })).toMatchObject({ ok: false });
    expect(await client.handle({ ...message, titleKey: "hbomax:series:invalid" })).toMatchObject({ ok: false });
    expect(http).not.toHaveBeenCalled();
    expect(await client.handle(message)).toMatchObject({ ok: true, data: poster });
    const [target, init] = http.mock.calls[0]!;
    expect(new URL(String(target)).pathname).toBe("/api/watch-history/poster");
    expect(new URL(String(target)).searchParams.get("format")).toBe("json");
    expect(init).toMatchObject({ credentials: "omit", redirect: "error", headers: { Authorization: "Bearer " + session.accessToken } });
    artwork = poster.replace(id, owner);
    expect(await client.handle(message)).toMatchObject({ ok: false, status: "invalid-response" });
  });
  it.each(["same event", "new work", "signed out", "retry after offline", "stalled request"])("serializes concurrent clients: %s", async scenario => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    const first = progressEvent("00000000-0000-4000-8000-000000000011");
    const second = progressEvent("00000000-0000-4000-8000-000000000012");
    const entry = (event: ReturnType<typeof progressEvent>) => ({ event, request: personalRequest(event)!, key: "latest", slot: "latest" as const, persistedAt: 1 });
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3, activeGenerations: { [owner]: 1 },
      partitions: { [key]: { ...readyPartition(owner, false), outbox: { ownerUserId: owner, accountGeneration: 1, entries: [entry(first)] } } },
    };
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => structuredClone(stored), setValue: async value => { stored = value; } },
      getBytesInUse: async () => 0, quotaBytes: 1_000_000,
    });
    let release!: () => void;
    let currentSession: typeof session | null = session;
    let deadline: AbortController | undefined;
    const timeout = scenario === "stalled request" ? vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
      deadline = new AbortController(); return deadline.signal;
    }) : null;
    const held = new Promise<void>(resolve => { release = resolve; });
    const sent: string[] = [];
    const request = vi.fn(async (_url: unknown, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      sent.push(body.event.clientEventId);
      if (sent.length === 1) {
        if (scenario === "stalled request") return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new DOMException("Timeout", "AbortError")), { once: true });
        });
        await held;
        if (scenario === "retry after offline") return Response.json({}, { status: 503 });
      }
      return Response.json(progressAck(body.event.clientEventId));
    });
    const makeClient = () => createWatchHistoryClient({ storage, getCurrentSession: async () => currentSession, fetch: request });
    const firstDrain = makeClient().flush(session);
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    if (scenario === "new work") await storage.updateRoot(root => ({ ...root, partitions: {
      ...root.partitions, [key]: { ...root.partitions[key]!, outbox: { ownerUserId: owner, accountGeneration: 1, entries: [entry(second)] } },
    } }));
    const nextDrain = makeClient().flush(session);
    if (scenario === "signed out") currentSession = null;
    if (scenario === "stalled request") deadline!.abort();
    release();
    const results = await Promise.all([firstDrain, nextDrain]);
    timeout?.mockRestore();
    if (scenario === "signed out") {
      expect(results).toEqual([{ ok: false, status: "rejected" }, { ok: false, status: "rejected" }]);
      expect(sent).toEqual([first.clientEventId]);
      expect(stored.partitions[key]?.outbox.entries).toHaveLength(1);
      return;
    }
    if (scenario === "retry after offline" || scenario === "stalled request") {
      expect(results).toEqual([{ ok: false, status: "retryable" }, { ok: true, flushed: 1 }]);
      expect(sent).toEqual([first.clientEventId, first.clientEventId]);
      expect(stored.partitions[key]?.outbox.entries).toEqual([]);
      return;
    }
    expect(results.every(result => result.ok)).toBe(true);
    expect(sent).toEqual(scenario === "new work" ? [first.clientEventId, second.clientEventId] : [first.clientEventId]);
    expect(stored.partitions[key]?.outbox.entries).toEqual([]);
  });

  it("does not fetch capture authority when a scheduled drain has no durable work", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 },
      partitions: { [key]: { ...readyPartition(owner, false), accessLease: null } } };
    const request = vi.fn();
    const client = createWatchHistoryClient({ getCurrentSession: async () => session, fetch: request,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async value => { stored = value; } },
        getBytesInUse: async () => 0, quotaBytes: 1_000_000 }) });
    expect(await client.flush(session)).toEqual({ ok: true, flushed: 0 });
    expect(request).not.toHaveBeenCalled();
  });

  it.each([
    ["free", 426, "HISTORY_CLIENT_UPDATE_REQUIRED", "upgrade-required"],
    ["plus", 426, "HISTORY_CLIENT_UPDATE_REQUIRED", "upgrade-required"],
    ["free", 503, "HISTORY_UNAVAILABLE", "retryable"],
    ["plus", 503, "HISTORY_UNAVAILABLE", "retryable"],
  ] as const)("keeps legacy history recreation under server authority: %s / %s", async (plan, httpStatus, code, status) => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    const partition = readyPartition(owner, false);
    if (plan === "free") partition.accessLease.access.state = "plan_required";
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: partition },
    };
    const before = structuredClone(stored);
    const request = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      expect(new URL(String(input)).pathname).toBe("/api/watch-history/v3/rooms");
      expect(init?.method).toBe("POST");
      expect(new Headers(init?.headers).get("x-anidachi-history-owner")).toBe(owner);
      expect(JSON.parse(String(init?.body))).toEqual({ sessionId: "00000000-0000-4000-8000-000000000010" });
      return Response.json({ code }, { status: httpStatus });
    });
    const client = createWatchHistoryClient({
      getCurrentSession: async () => ({ ...session, user: { ...session.user, plan } }),
      storage: createWatchHistoryStorage({
        item: { getValue: async () => structuredClone(stored), setValue: async value => { stored = structuredClone(value); } },
        getBytesInUse: async () => 0, quotaBytes: 1_000_000,
      }),
      fetch: request,
    });

    // Free retains read access. Neither that lease nor a paid login may bypass
    // the retired server entrypoint; an outage is not a subscription refusal.
    expect(await client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3", command: "create-room",
      sessionId: "00000000-0000-4000-8000-000000000010",
    })).toEqual({ ok: false, status });
    expect(request).toHaveBeenCalledTimes(1);
    expect(stored).toEqual(before);
  });

  it.each(["valid", "owner", "generation", "session"] as const)("fences capacity metadata: %s", async (variant) => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let currentSession = session;
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: readyPartition(owner, false) } };
    const other = "00000000-0000-4000-8000-000000000002";
    const client = createWatchHistoryClient({
      getCurrentSession: async () => currentSession,
      storage: createWatchHistoryStorage({ item: { getValue: async () => structuredClone(stored), setValue: async value => { stored = structuredClone(value); } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: async (input) => {
        expect(String(input)).toContain("/api/watch-history/v3/capacity?capacityVersion=4");
        if (variant === "session") currentSession = { ...session, user: { ...session.user, id: other } };
        return Response.json({ capacityVersion: 1, ownerUserId: variant === "owner" ? other : owner,
          accountGeneration: variant === "generation" ? 2 : 1, serverTime: "2026-09-09T00:00:00.000Z",
          providers: { youtube: { used: 100, limit: 100 }, crunchyroll: { used: 200, limit: 200 } } });
      },
    });
    const result = await client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "capacity", expectedOwnerUserId: owner });
    expect(result.ok).toBe(variant === "valid");
    expect(stored.partitions[key]!.cache).toBeNull();
    expect(stored.partitions[key]!.outbox.entries).toEqual([]);
    expect(stored.partitions[key]!.accessLease?.access.state).toBe("allowed");
  });

  it.each(["staging", "production"])("negotiates v5 for %s list, capacity, browse and social options requests", async channel => {
    vi.stubEnv("WXT_EXTENSION_CHANNEL", channel);
    try {
      const owner = session.user.id;
      const key = watchHistoryPartitionKey(owner, 1);
      let root: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: readyPartition(owner, false) } };
      const urls: URL[] = [];
      const client = createWatchHistoryClient({
        getCurrentSession: async () => session,
        storage: createWatchHistoryStorage({ item: { getValue: async () => structuredClone(root), setValue: async value => { root = structuredClone(value); } },
          getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
        fetch: async input => { urls.push(new URL(String(input))); return new Response("offline", { status: 503 }); },
      });
      const common = { type: "ANIDACHI_WATCH_HISTORY_V3" as const, expectedOwnerUserId: owner };
      await client.handle(createListWatchHistoryMessage({ limit: 20 }));
      await client.handle({ ...common, command: "capacity" });
      await client.handle({ ...common, command: "browse", input: { mode: "personal", provider: "hbomax" } });
      await client.handle({ ...common, command: "browse-options", input: { mode: "shared" } });
      expect(urls.map(url => [url.pathname, url.searchParams.get("capacityVersion") ?? url.searchParams.get("providerVersion")])).toEqual([
        ["/api/watch-history/v3", "5"], ["/api/watch-history/v3/capacity", "5"], ["/api/watch-history/v3/browse", "5"],
        ["/api/watch-history/v3/browse/options", "5"],
      ]);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("retries a canonical read retired by a new Free recording epoch", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: readyPartition(owner, false) } };
    let finish!: (response: Response) => void;
    let reads = 0;
    const current = { meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 1, serverTime: "2026-09-09T00:00:00.000Z" }, generatedAt: "2026-09-09T00:00:00.000Z", totalTitleCount: 0, items: [], nextCursor: null };
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => structuredClone(stored), setValue: async value => { stored = structuredClone(value); } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: async () => ++reads === 1 ? new Promise<Response>(resolve => { finish = resolve; }) : Response.json(current),
    });
    const pending = client.handle(createListWatchHistoryMessage({ limit: 100 }));
    await vi.waitFor(() => expect(finish).toBeTypeOf("function"));
    const free = paidHistoryLease(owner); free.access.state = "plan_required"; free.access.accessEpoch++;
    stored.partitions[key]!.accessLease = free;
    finish(Response.json({ ...current, generatedAt: "2026-09-08T00:00:00.000Z" }));
    expect(await pending).toMatchObject({ ok: true, data: current });
    expect(reads).toBe(2);
    expect(stored.partitions[key]!.cache).toEqual(current);
    expect(stored.partitions[key]!.outbox.entries).toEqual([]);
  });

  it("shares concurrent refreshes and releases the flight after a failed request", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) }, activeGenerations: { [owner]: 1 } };
    const replies: Array<(response: Response) => void> = [];
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: async () => new Promise<Response>((resolve) => replies.push(resolve)),
    });
    const first = client.handle(createListWatchHistoryMessage({ limit: 100 }));
    const second = client.handle(createListWatchHistoryMessage({ limit: 100 }));
    await vi.waitFor(() => expect(replies.length).toBeGreaterThan(0));
    const concurrentReads = replies.length;
    replies.forEach((resolve) => resolve(new Response("offline", { status: 503 })));
    expect(await first).toEqual({ ok: false, status: "retryable" });
    expect(await second).toEqual({ ok: false, status: "retryable" });
    expect(concurrentReads).toBe(1);
    const retry = client.handle(createListWatchHistoryMessage({ limit: 100 }));
    await vi.waitFor(() => expect(replies).toHaveLength(2));
    replies[1]!(Response.json({ meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 1, serverTime: "2026-09-05T00:00:00.000Z" }, generatedAt: "2026-09-05T00:00:00.000Z", totalTitleCount: 0, items: [], nextCursor: null }));
    expect((await retry).ok).toBe(true);
  });

  it("preserves a newer same-visit tab registration installed after release succeeds but before wrapper cleanup", async () => {
    vi.resetModules();
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: {
      [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false),
    } };
    let armReplacement: (() => void) | undefined;
    vi.doMock("wxt/utils/storage", () => ({ storage: { defineItem: () => ({
      getValue: async () => {
        if (armReplacement) {
          const replace = armReplacement; armReplacement = undefined;
          // Interleave at the real release current-check's storage read: five
          // microtasks let release succeed before its two wrapper awaits unwind.
          let turns = 5;
          const next = () => { if (--turns === 0) replace(); else queueMicrotask(next); };
          queueMicrotask(next);
        }
        return stored;
      }, setValue: async (value: WatchHistoryStorageRoot) => { stored = value; },
    }) } }));
    vi.doMock("../src/auth-client", () => ({ getCurrentExtensionSession: async () => session }));
    vi.doMock("../src/auth-tokens", () => ({ getStoredAuthTokens: async () => session }));
    vi.stubGlobal("chrome", { runtime: { id: "test-extension", getURL: () => "chrome-extension://test-extension/" },
      tabs: { sendMessage: async () => undefined }, storage: { local: { get: async () => ({ "anidachi.watchHistory.v3": stored }), getBytesInUse: async () => 0, QUOTA_BYTES: 1_000_000 } } });
    let revision = 0;
    const context = { region: "VN", requestedLocale: "fr-FR", audioLocale: null, subtitleLocales: [], observedAt: "2026-09-05T00:00:00.000Z" };
    vi.stubGlobal("fetch", async () => Response.json({ meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 1, serverTime: context.observedAt },
      schemaVersion: 3, accountGeneration: 1, provider: "crunchyroll", titleKey: "crunchyroll:series:SERIES", revision: ++revision,
      refreshRequired: true, availabilityChanged: false, effectiveCatalogState: "partial", projectionRevision: null, acceptedHash: null, acceptedAt: null }));
    try {
      const { handleWatchHistoryHttpMessage: dispatch } = await import("../src/watch-history-client");
      const sender = { id: "test-extension", url: "https://www.crunchyroll.com/watch/RAW", tab: { id: 8 }, frameId: 0 } as chrome.runtime.MessageSender;
      const input = { historyAccess: { accessVersion: 1, accessEpoch: 1 }, schemaVersion: 3, accountGeneration: 1, provider: "crunchyroll", titleKey: "crunchyroll:series:SERIES", providerSeriesId: "SERIES", context };
      const begin = { type: "ANIDACHI_WATCH_HISTORY_V3", command: "catalog-begin", expectedOwnerUserId: owner, pageId: "page:1", input } as const;
      expect((await dispatch(begin, sender)).ok).toBe(true);
      let replacement!: ReturnType<typeof dispatch>;
      armReplacement = () => { replacement = dispatch({ ...begin, input: { ...input, context: { ...context, region: "US" } } }, sender); };
      const released = await dispatch({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "catalog-release", expectedOwnerUserId: owner,
        pageId: "page:1", titleKey: input.titleKey, accountGeneration: 1, revision: 1 }, sender);
      expect(released.ok).toBe(true);
      expect(replacement).toBeDefined();
      expect(await replacement).toMatchObject({ ok: true, data: { revision: 2 } });
      expect((await dispatch({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "catalog-release", expectedOwnerUserId: owner,
        pageId: "page:1", titleKey: input.titleKey, accountGeneration: 1, revision: 2 }, sender)).ok).toBe(true);
    } finally {
      vi.doUnmock("wxt/utils/storage"); vi.doUnmock("../src/auth-client"); vi.doUnmock("../src/auth-tokens"); vi.unstubAllGlobals(); vi.resetModules();
    }
  });
  it("retains unresolved latest and terminal on sign-out and resolves only after same-owner reconciliation", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    const { crunchyrollIdentity, ...base } = progressEvent();
    const events = [base, { ...base, clientEventId: "00000000-0000-4000-8000-000000000012", clientSequence: 18, kind: "ended" as const }]
      .map((event) => ({ ...event, identityPending: { watchId: "episode-a", requestedLocale: "fr-FR" } }));
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: { ...readyPartition(owner, false),
      outbox: { ownerUserId: owner, accountGeneration: 1, entries: events.map((event, i) => ({ event, request: personalRequest(event) ?? undefined, key: "original", slot: i ? "terminal" as const : "latest" as const, persistedAt: 1 })) } } } };
    const storage = createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 });
    let current: typeof session | null = session;
    const posted: unknown[] = [];
    const request: typeof fetch = async (_url, init) => {
      if (String(_url).endsWith("/access")) return Response.json(paidHistoryLease(owner).access);
      if (init?.method === "POST") { const event = JSON.parse(String(init.body)).event; posted.push(event); return Response.json(progressAck(event.clientEventId)); }
      return Response.json({ meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 1, serverTime: base.observedAt }, generatedAt: base.observedAt, totalTitleCount: 0, items: [], nextCursor: null });
    };
    const client = createWatchHistoryClient({ storage, getCurrentSession: async () => current, fetch: request });
    const outage = createWatchHistoryPageResolver({ send: client.handle, command: async () => ({ ok: false } as never) });
    await outage.resolve(events[0]!, owner, { refreshCatalog: false });
    current = null;
    await handleWatchHistoryAuthSessionChange(session, null, { storage, getCurrentSession: async () => current });
    expect(stored.partitions[key]?.outbox.entries.map((entry) => entry.event)).toEqual(events);
    expect((await client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "pending-identities", expectedOwnerUserId: owner })).ok).toBe(false);
    current = { ...session, user: { ...session.user, id: "00000000-0000-4000-8000-000000000099" } };
    expect((await client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "pending-identities", expectedOwnerUserId: owner })).ok).toBe(false);
    expect(posted).toEqual([]);
    current = session;
    await handleWatchHistoryAuthSessionChange(null, session, { storage, getCurrentSession: async () => current, fetch: request });
    const reconnect = createWatchHistoryPageResolver({ send: client.handle, command: async () => ({ ok: true, metadata: { identity: crunchyrollIdentity, episodeNumber: 1,
      artworkUrl: "https://www.crunchyroll.com/series-poster.jpg",
      context: { region: "VN", requestedLocale: "fr-FR", audioLocale: null, subtitleLocales: [], observedAt: base.observedAt } } } as never) });
    for (const event of events) await reconnect.resolve(event, owner, { refreshCatalog: false });
    expect(posted).toHaveLength(2);
    expect(posted).toEqual(expect.arrayContaining(events.map((event) => expect.objectContaining({
      clientEventId: event.clientEventId, artworkUrl: "https://www.crunchyroll.com/series-poster.jpg",
    }))));
    expect(stored.partitions[key]!.outbox.entries).toEqual([]);
  });

  it("keeps cached identity samples on the controller's 60-second cadence and promptly drains offline completion", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: readyPartition(owner, false) } };
    let seconds = 0;
    let online = true;
    let reads = 0;
    let changed: ((changes: Record<string, chrome.storage.StorageChange>, area: chrome.storage.AreaName) => void) | undefined;
    const posted: unknown[] = [];
    const storage = createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => {
      stored = value; changed?.({ "anidachi.watchHistory.v3": { newValue: value } }, "local");
    } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 });
    const client = createWatchHistoryClient({ storage, getCurrentSession: async () => session, fetch: async (_url, init) => {
      if (init?.method !== "POST") { reads++; return Response.json({ meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 1, serverTime: "2026-08-15T10:00:00.000Z" },
        generatedAt: "2026-08-15T10:00:00.000Z", totalTitleCount: 0, items: [], nextCursor: null }); }
      const event = JSON.parse(String(init?.body)).event; posted.push(event);
      return online ? Response.json(progressAck(event.clientEventId)) : new Response("offline", { status: 503 });
    } });
    const unsubscribe = subscribeToPopupWatchHistorySnapshot(owner, () => undefined, { onChanged: { addListener: (listener) => { changed = listener; }, removeListener: () => { changed = undefined; } },
      load: async () => null, refresh: client.handle });
    const { crunchyrollIdentity, ...base } = progressEvent();
    const resolving: Promise<void>[] = [];
    const resolver = createWatchHistoryPageResolver({ send: client.handle, command: async () => ({ ok: true, metadata: { identity: crunchyrollIdentity, episodeNumber: 1,
      context: { region: null, requestedLocale: "fr-FR", audioLocale: null, subtitleLocales: [], observedAt: base.observedAt } } } as never) });
    const controller = createWatchHistoryController({ getObservation: () => ({ ...base, currentTime: seconds, progress: seconds / 120,
      identityPending: { watchId: "episode-a", requestedLocale: "fr-FR" } } as never), getRoomActive: () => false,
      loadPreferences: async () => ({ ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(owner), preferences: { youtubeHistoryEnabled: false } }),
      isPlaying: () => true, isSeeking: () => false, now: () => paidHistoryLease(owner).receivedAt + seconds * 1000,
      observeLocally: (event, expectedOwnerUserId, meaningfulSolo, displayMode, queueForSync, flushNow) => client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "observe-progress", event, expectedOwnerUserId, meaningfulSolo, displayMode, queueForSync, flushNow }) as never,
      onPersisted: (event, expected, options) => { resolving.push(resolver.resolve(event, expected, options)); },
    });
    await controller.start();
    for (seconds = 5; seconds <= 60; seconds += 5) { await controller.observe("heartbeat"); await Promise.all(resolving); }
    expect(posted).toHaveLength(1);
    expect(stored.partitions[key]!.invalidationRevision).toBe(1);
    await vi.waitFor(() => expect(reads).toBe(1));
    await controller.observe("heartbeat"); await Promise.all(resolving);
    expect(posted).toHaveLength(2);
    await vi.waitFor(() => expect(reads).toBe(2));
    online = false; seconds = 70;
    await controller.observe("ended"); await Promise.all(resolving);
    expect(posted).toHaveLength(3);
    expect(stored.partitions[key]!.outbox.entries.some((entry) => entry.slot === "terminal")).toBe(true);
    online = true;
    await client.flush(session);
    expect(posted).toHaveLength(4);
    expect(stored.partitions[key]!.invalidationRevision).toBe(3);
    expect(stored.partitions[key]!.outbox.entries).toEqual([]);
    await vi.waitFor(() => expect(reads).toBe(3));
    unsubscribe();
    resolver.dispose(); await controller.dispose();
  });
  it("resolves the retained latest and terminal slots when discovery outlives coalesced event IDs", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: readyPartition(owner, false) } };
    const posted: ReturnType<typeof progressEvent>[] = [];
    let acknowledge = false;
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: async (_url, init) => {
        const event = JSON.parse(String(init?.body)).event; posted.push(event);
        return acknowledge ? Response.json(progressAck(event.clientEventId)) : new Response("offline", { status: 503 });
      },
    });
    let release!: (value: never) => void;
    const command = vi.fn(async () => new Promise<never>((resolve) => { release = resolve; }));
    const resolver = createWatchHistoryPageResolver({ command, send: client.handle });
    const { crunchyrollIdentity, ...base } = progressEvent();
    const events = [0, 1, 2].map((index) => ({ ...base, clientEventId: `00000000-0000-4000-8000-00000000001${index}`, clientSequence: index + 1,
      observedAt: `2026-08-15T10:00:0${index}.000Z`, kind: index === 2 ? "ended" as const : "heartbeat" as const,
      identityPending: { watchId: "episode-a", requestedLocale: "fr-FR" } }));
    const resolving: Promise<void>[] = [];
    for (const event of events) {
      await client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "observe-progress", expectedOwnerUserId: owner, event,
        meaningfulSolo: true, queueForSync: true, flushNow: true });
      resolving.push(resolver.resolve(event, owner, { refreshCatalog: false }));
    }
    expect(command).toHaveBeenCalledOnce();
    expect(posted).toEqual([]);
    expect(stored.partitions[key]!.outbox.entries.map((entry) => entry.event.clientEventId)).toEqual(events.slice(1).map((event) => event.clientEventId));
    release({ ok: true, metadata: { identity: crunchyrollIdentity, episodeNumber: 13.5,
      context: { region: "VN", requestedLocale: "fr-FR", audioLocale: null, subtitleLocales: [], observedAt: base.observedAt } } } as never);
    await Promise.all(resolving);
    expect(stored.partitions[key]!.outbox.entries).toHaveLength(2);
    expect(stored.partitions[key]!.outbox.entries.every((entry) => !entry.event.identityPending)).toBe(true);
    acknowledge = true;
    await client.flush(session);
    expect(stored.partitions[key]!.outbox.entries).toEqual([]);
    expect(posted.every((event) => event.clientEventId !== events[0]!.clientEventId)).toBe(true);
    for (const original of events.slice(1)) expect(posted).toContainEqual(expect.objectContaining({ clientEventId: original.clientEventId,
      observedAt: original.observedAt, episodeNumber: 13.5 }));
  });
  it("does not dispatch owner A's catalog intent with B's session after the current-job check", async () => {
    const owner = session.user.id;
    let reads = 0;
    const fetchImpl = vi.fn(async () => new Response("{}"));
    const client = createWatchHistoryClient({
      getCurrentSession: async () => ++reads <= 2 ? session : { ...session, user: { ...session.user, id: "00000000-0000-4000-8000-000000000002" } },
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({ item: { getValue: async () => ({ schemaVersion: 3, activeGenerations: { [owner]: 1 },
        partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) } }), setValue: async () => undefined }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
    });
    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "catalog-begin", expectedOwnerUserId: owner, pageId: "a",
      input: { schemaVersion: 3, accountGeneration: 1, provider: "crunchyroll", titleKey: "crunchyroll:series:SERIES", providerSeriesId: "SERIES",
        context: { region: "US", requestedLocale: "en-US", audioLocale: null, subtitleLocales: [], observedAt: "2026-09-05T00:00:00.000Z" } } })).resolves.toMatchObject({ ok: false });
    expect(reads).toBeGreaterThanOrEqual(3);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it("fences a title deletion before an unresolved raw event acquires canonical identity", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    const { crunchyrollIdentity, ...base } = progressEvent();
    const event = { ...base, titleKey: "provisional", identityPending: { watchId: "episode-a", requestedLocale: "en-US" } };
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: {
      [key]: { ...readyPartition(owner, false), outbox: { ownerUserId: owner, accountGeneration: 1,
        entries: [{ event, request: personalRequest(event) ?? undefined, key: "pending", slot: "latest", persistedAt: 1 }] } },
    } };
    const calls: string[] = [];
    const target = { scope: "title", provider: "crunchyroll", titleKey: base.titleKey };
    const mutation = "00000000-0000-4000-8000-000000000015";
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: (async (url) => { calls.push(String(url)); return Response.json({ meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 1, serverTime: "2026-09-05T00:00:00.000Z" }, schemaVersion: 3, accountGeneration: 1, clientMutationId: mutation, target, deletedAt: "2026-09-05T00:00:00.000Z" }); }) as typeof fetch,
    });
    expect((await client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "delete", input: { schemaVersion: 3, accountGeneration: 1, clientMutationId: mutation, target, requestedAt: "2026-09-05T00:00:00.000Z" } })).ok).toBe(true);
    expect((await client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "resolve-identity", expectedOwnerUserId: owner, accountGeneration: 1, clientEventId: event.clientEventId, identity: crunchyrollIdentity, episodeNumber: null })).ok).toBe(false);
    expect(calls).toHaveLength(1);
    expect(stored.partitions[key].outbox.entries).toEqual([]);
  });
  it("invalidates accepted batches once and prevents a pre-completion GET from overwriting the cache", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    const event = progressEvent();
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: {
      [key]: { ...readyPartition(owner, false), outbox: { ownerUserId: owner, accountGeneration: 1,
        entries: [{ event, request: personalRequest(event) ?? undefined, key: "pending", slot: "latest", persistedAt: 1 }] } },
    } };
    let release!: (value: Response) => void;
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: (async (_url, init) => init?.method === "POST" ? Response.json(progressAck(event.clientEventId)) : new Promise<Response>((resolve) => { release = resolve; })) as typeof fetch,
    });
    const reading = client.reconcile(session);
    await vi.waitFor(() => expect(release).toBeTypeOf("function"));
    await client.flush(session);
    expect(stored.partitions[key]).toMatchObject({ invalidationRevision: 1 });
    release(Response.json({ meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 1, serverTime: "2026-09-05T00:00:00.000Z" }, generatedAt: "2026-09-05T00:00:00.000Z", totalTitleCount: 0, items: [], nextCursor: null }));
    expect((await reading).ok).toBe(false);
    expect(stored.partitions[key].cache).toBeNull();
  });
  it("persists pending identity before network and resolves only the original stored event", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [key]: readyPartition(owner, false) } };
    const posted: unknown[] = [];
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: (async (_url, init) => { posted.push(JSON.parse(String(init?.body)).event); return Response.json(progressAck(progressEvent().clientEventId)); }) as typeof fetch,
    });
    const { crunchyrollIdentity, ...event } = progressEvent();
    const pending = { ...event, identityPending: { watchId: "episode-a", requestedLocale: "fr-FR" } };
    expect(await client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "observe-progress", expectedOwnerUserId: owner,
      event: pending, meaningfulSolo: true, queueForSync: true, flushNow: true,
    })).toEqual({ ok: true });
    expect(stored.partitions[key].outbox.entries).toHaveLength(1);
    expect(posted).toEqual([]);
    const resolution = { type: "ANIDACHI_WATCH_HISTORY_V3", command: "resolve-identity", expectedOwnerUserId: owner,
      accountGeneration: 1, clientEventId: event.clientEventId, identity: crunchyrollIdentity,
      episodeNumber: 13.5,
    };
    expect((await client.handle(resolution as never)).ok).toBe(true);
    expect(posted).toHaveLength(1);
    expect(posted[0]).toMatchObject({ ...personalRequest(progressEvent())!.event, crunchyrollIdentity, episodeNumber: 13.5 });
    expect(posted[0]).not.toHaveProperty("identityPending");
    expect((await client.handle(resolution as never)).ok).toBe(false);
    expect(posted).toHaveLength(1);
  });
  it.each(["IDENTITY_CONFLICT", "HISTORY_LIMIT_REACHED", "STALE_OBSERVATION"])("retires %s without blocking the following saved-title event", async code => {
    const owner = session.user.id;
    const first = progressEvent();
    const second = { ...progressEvent("00000000-0000-4000-8000-000000000012"), clientSessionKey: "next" };
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: {
      [watchHistoryPartitionKey(owner, 1)]: { ...readyPartition(owner, false), currentObservation: first,
        outbox: { ownerUserId: owner, accountGeneration: 1, entries: [first, second].map((event, index) => ({
          event, request: personalRequest(event) ?? undefined, key: String(index), slot: "latest" as const, persistedAt: 1,
        })) },
      },
    } };
    const posted: string[] = [];
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: (async (_url, init) => {
        const event = JSON.parse(String(init?.body)).event;
        posted.push(event.clientEventId);
        return event.clientEventId === first.clientEventId
          ? new Response(JSON.stringify({ code, ...(code === "STALE_OBSERVATION" ? { reason: "HISTORY_LIMIT_REACHED" } : {}) }), { status: 409 })
          : Response.json(progressAck(second.clientEventId));
      }) as typeof fetch,
    });
    expect(await client.flush(session)).toEqual({ ok: true, flushed: 2 });
    expect(posted).toEqual([first.clientEventId, second.clientEventId]);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.currentObservation).toBeNull();
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
    expect(await client.flush(session)).toEqual({ ok: true, flushed: 0 });
    expect(posted).toHaveLength(2);
  });

  it("keeps pending YouTube opt-out while canonical list adopts a newer generation", async () => {
    const owner = session.user.id;
    const old = { ...readyPartition(owner, false), preferencesSyncPending: true, preferencesLocalRevision: 8,
      currentObservation: progressEvent(), outbox: { ownerUserId: owner, accountGeneration: 1,
        entries: [{ event: progressEvent(), request: personalRequest(progressEvent()) ?? undefined, key: "old", slot: "terminal" as const, persistedAt: 1 }] } };
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [owner]: 1 }, partitions: { [watchHistoryPartitionKey(owner, 1)]: old } };
    const client = createWatchHistoryClient({ getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({ item: { getValue: async () => stored, setValue: async (value) => { stored = value; } }, getBytesInUse: async () => 0, quotaBytes: 1_000_000 }),
      fetch: (async () => Response.json({ meta: { schemaVersion: 3, ownerUserId: owner, accountGeneration: 2, serverTime: "2026-09-05T00:00:00.000Z" }, generatedAt: "2026-09-05T00:00:00.000Z", totalTitleCount: 0, items: [], nextCursor: null })) as typeof fetch,
    });
    expect((await client.reconcile(session)).ok).toBe(true);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 2)]).toMatchObject({
      preferences: { youtubeHistoryEnabled: false }, preferencesSyncPending: true, preferencesLocalRevision: 8,
      currentObservation: null, outbox: { entries: [] },
    });
    expect(stored.partitions).not.toHaveProperty(watchHistoryPartitionKey(owner, 1));
  });
  it("returns confirmed current-owner cached authority without a network request", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false),
      },
    };
    const fetchImpl = vi.fn();
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap-cache",
      expectedOwnerUserId: owner,
    } as never)).resolves.toEqual({
      ok: true,
      data: {
        ownerUserId: owner,
        accountGeneration: 1,
        preferences: { youtubeHistoryEnabled: false },
        capturePaused: false,
        source: "cache", accessLease: paidHistoryLease(),
      },
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("stores explicit YouTube choice offline without granting capture before canonical consent", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [key]: readyPartition(owner, false) },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => { throw new TypeError("offline"); }) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "update-preferences",
      input: { youtubeHistoryEnabled: true },
    })).resolves.toEqual({ ok: true });
    expect(stored.partitions[key]).toMatchObject({
      preferences: { youtubeHistoryEnabled: true },
      preferencesConfirmed: true,
      preferencesSyncPending: true,
    });

    const youtubeEvent = {
      ...progressEvent(),
      provider: "youtube" as const, crunchyrollIdentity: undefined, youtubeVideoId: "video-a",
      titleKey: "youtube:video:video-a",
      episodeKey: "youtube:video:video-a",
      sourceUrl: "https://www.youtube.com/watch?v=video-a",
    };
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event: youtubeEvent,
      meaningfulSolo: true,
      displayMode: "mine",
    })).resolves.toEqual({ ok: false, status: "access-unavailable" });
    expect(stored.partitions[key]?.currentObservation).toBeNull();
  });

  it("invalidates only YouTube pending capture when local tracking is turned off", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    const youtubeEvent = {
      ...progressEvent(),
      provider: "youtube" as const, crunchyrollIdentity: undefined, youtubeVideoId: "video-a",
      titleKey: "youtube:video:video-a",
      episodeKey: "youtube:video:video-a",
      sourceUrl: "https://www.youtube.com/watch?v=video-a",
    };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [key]: {
          ...readyPartition(owner, true),
          currentObservation: youtubeEvent,
          currentObservationMeaningfulSolo: true,
          currentObservationDisplayMode: "mine",
        },
      },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => { throw new TypeError("offline"); }) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "update-preferences",
      input: { youtubeHistoryEnabled: false },
    })).resolves.toEqual({ ok: true });

    expect(stored.partitions[key]).toMatchObject({
      preferences: { youtubeHistoryEnabled: false },
      currentObservation: null,
      currentObservationMeaningfulSolo: false,
      currentObservationDisplayMode: null,
    });
    expect(stored.partitions[key]?.outbox.entries).toHaveLength(0);
  });

  it("retries a locally pending YouTube preference on bootstrap and clears it after server acknowledgement", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [key]: { ...readyPartition(owner, true), preferencesSyncPending: true },
      },
    };
    const fetchImpl = vi.fn(async (_url: string) => _url.endsWith("/access") ? Response.json(paidHistoryLease(owner).access) : new Response(JSON.stringify({
      meta: {
        serverTime: "2026-08-15T10:00:01.000Z",
        schemaVersion: 3,
        ownerUserId: owner,
        accountGeneration: 1,
      },
      preferences: { youtubeHistoryEnabled: true },
    })));
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    } as never)).resolves.toMatchObject({
      ok: true,
      data: {
        ownerUserId: owner,
        preferences: { youtubeHistoryEnabled: true },
        source: "network", accessLease: expect.any(Object),
      },
    });
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledWith(
      "http://localhost:3003/api/watch-history/v3/preferences",
      expect.objectContaining({ method: "PATCH" }),
    ));
    await vi.waitFor(() => expect(stored.partitions[key]?.preferencesSyncPending).toBe(false));
  });

  it("does not let an older preference read from another popup session overwrite a newer local switch", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [key]: readyPartition(owner, false) },
    };
    let resolveOldRead: ((response: Response) => void) | undefined;
    const preferenceResponse = (youtubeHistoryEnabled: boolean) => new Response(JSON.stringify({
      meta: {
        serverTime: "2026-08-15T10:00:01.000Z",
        schemaVersion: 3,
        ownerUserId: owner,
        accountGeneration: 1,
      },
      preferences: { youtubeHistoryEnabled },
    }));
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      if (_url.endsWith("/access")) return Response.json(paidHistoryLease(owner).access);
      if (init?.method === "PATCH") return preferenceResponse(true);
      return new Promise<Response>((resolve) => {
        resolveOldRead = resolve;
      });
    });
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
      getBytesInUse: async () => 0,
      quotaBytes: 1_000_000,
    });
    const createClient = () => createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage,
    });
    const openingPopup = createClient();

    const oldRead = openingPopup.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "get-preferences",
    });
    await vi.waitFor(() => expect(resolveOldRead).toBeTypeOf("function"));
    const togglingPopup = createClient();
    await expect(togglingPopup.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "update-preferences",
      input: { youtubeHistoryEnabled: true },
    })).resolves.toEqual({ ok: true });
    await vi.waitFor(() => expect(stored.partitions[key]?.preferencesSyncPending).toBe(false));
    expect(stored.partitions[key]?.preferences).toEqual({ youtubeHistoryEnabled: true });
    expect(stored.partitions[key]?.preferencesLocalRevision).toBe(1);
    expect(fetchImpl.mock.calls.map(([, init]) => init?.method ?? "GET"))
      .toEqual(["GET", "PATCH", "GET"]);

    if (!resolveOldRead) throw new Error("Expected the old preference read to be pending");
    resolveOldRead(preferenceResponse(false));
    await expect(oldRead).resolves.toMatchObject({
      ok: true,
      data: { preferences: { youtubeHistoryEnabled: true } },
    });
    expect(stored.partitions[key]?.preferences).toEqual({ youtubeHistoryEnabled: true });

    const reopenedPopup = createClient();
    await expect(reopenedPopup.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap-cache",
      expectedOwnerUserId: owner,
    } as never)).resolves.toMatchObject({
      ok: true,
      data: { preferences: { youtubeHistoryEnabled: true } },
    });
  });

  it("serializes preference writes from separate popup sessions so the last local choice wins", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [key]: {
          ...readyPartition(owner, true),
          preferencesSyncPending: true,
          preferencesLocalRevision: 1,
        },
      },
    };
    let serverPreference = true;
    let releaseOlderWrite: (() => void) | undefined;
    const writes: boolean[] = [];
    const preferenceResponse = (youtubeHistoryEnabled: boolean) => new Response(JSON.stringify({
      meta: {
        serverTime: "2026-08-15T10:00:01.000Z",
        schemaVersion: 3,
        ownerUserId: owner,
        accountGeneration: 1,
      },
      preferences: { youtubeHistoryEnabled },
    }));
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      if (_url.endsWith("/access")) return Response.json({ ...paidHistoryLease(owner).access, youtubeHistoryEnabled: serverPreference });
      if (init?.method !== "PATCH") return preferenceResponse(serverPreference);
      const input = JSON.parse(String(init.body)) as { youtubeHistoryEnabled: boolean };
      writes.push(input.youtubeHistoryEnabled);
      if (writes.length === 1) {
        await new Promise<void>((resolve) => {
          releaseOlderWrite = resolve;
        });
      }
      serverPreference = input.youtubeHistoryEnabled;
      return preferenceResponse(serverPreference);
    });
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
      getBytesInUse: async () => 0,
      quotaBytes: 1_000_000,
    });
    const createClient = () => createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage,
    });

    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "flush",
    })).resolves.toEqual({ ok: true, flushed: 0 });
    await vi.waitFor(() => expect(releaseOlderWrite).toBeTypeOf("function"));

    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "update-preferences",
      input: { youtubeHistoryEnabled: false },
    })).resolves.toEqual({ ok: true });
    await new Promise((resolve) => setTimeout(resolve, 0));

    if (!releaseOlderWrite) throw new Error("Expected the older preference write to be pending");
    releaseOlderWrite();
    await vi.waitFor(() => expect(writes).toEqual([true, false]));
    await vi.waitFor(() => expect(stored.partitions[key]?.preferencesSyncPending).toBe(false));

    expect(serverPreference).toBe(false);
    expect(stored.partitions[key]?.preferences).toEqual({ youtubeHistoryEnabled: false });
    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "get-preferences",
    })).resolves.toMatchObject({
      ok: true,
      data: { preferences: { youtubeHistoryEnabled: false } },
    });
  });

  it.each([
    { localChoice: true, laggingServerChoice: false },
    { localChoice: false, laggingServerChoice: true },
  ])(
    "keeps an explicit local $localChoice choice across popup reopen when the server still says $laggingServerChoice",
    async ({ localChoice, laggingServerChoice }) => {
      const owner = session.user.id;
      const key = watchHistoryPartitionKey(owner, 1);
      let stored: WatchHistoryStorageRoot = {
        schemaVersion: 3,
        activeGenerations: { [owner]: 1 },
        partitions: {
          [key]: {
            ...readyPartition(owner, localChoice),
            preferencesSyncPending: false,
            preferencesLocalRevision: 1,
          },
        },
      };
      const fetchImpl = vi.fn(async (_url: string) => _url.endsWith("/access") ? Response.json({ ...paidHistoryLease(owner).access, youtubeHistoryEnabled: laggingServerChoice }) : new Response(JSON.stringify({
        meta: {
          serverTime: "2026-08-15T10:00:01.000Z",
          schemaVersion: 3,
          ownerUserId: owner,
          accountGeneration: 1,
        },
        preferences: { youtubeHistoryEnabled: laggingServerChoice },
      })));
      const storage = createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      });
      const createClient = () => createWatchHistoryClient({
        getCurrentSession: async () => session,
        fetch: fetchImpl as typeof fetch,
        storage,
      });

      await expect(createClient().handle({
        type: "ANIDACHI_WATCH_HISTORY_V3",
        command: "get-preferences",
      })).resolves.toMatchObject({
        ok: true,
        data: { preferences: { youtubeHistoryEnabled: localChoice } },
      });
      await expect(createClient().handle({
        type: "ANIDACHI_WATCH_HISTORY_V3",
        command: "bootstrap",
        expectedOwnerUserId: owner,
      })).resolves.toMatchObject({
        ok: true,
        data: {
          preferences: { youtubeHistoryEnabled: localChoice },
          source: "network", accessLease: expect.any(Object),
        },
      });
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(stored.partitions[key]?.preferences).toEqual({ youtubeHistoryEnabled: localChoice });
    },
  );

  it("bootstraps from canonical preferences online and same-owner cached preferences only on retryable transport failure", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner,
          accountGeneration: 1,
          accessLease: paidHistoryLease(),
    cache: null,
          preferences: { youtubeHistoryEnabled: false },
          preferencesConfirmed: false,
          currentObservation: null,
          capturePaused: false,
          captureMarkersReady: true,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [] },
        },
      },
    };
    let online = true;
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => {
        if (!online) throw new TypeError("offline");
        return new Response(JSON.stringify(paidHistoryLease(owner).access));
      }) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    } as never)).resolves.toEqual({
      ok: true,
      data: {
        ownerUserId: owner,
        accountGeneration: 1,
        preferences: { youtubeHistoryEnabled: true },
        capturePaused: false,
        source: "network", accessLease: expect.any(Object),
      },
    });

    online = false;
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    } as never)).resolves.toEqual({
      ok: true,
      data: {
        ownerUserId: owner,
        accountGeneration: 1,
        preferences: { youtubeHistoryEnabled: true },
        capturePaused: false,
        source: "cache", accessLease: null,
      },
    });
  });

  it("rejects a deferred A bootstrap after B becomes current", async () => {
    const ownerA = session.user.id;
    const ownerB = "00000000-0000-4000-8000-000000000109";
    const sessionB = {
      ...session,
      accessToken: "access-token-b",
      refreshToken: "refresh-token-b",
      user: { ...session.user, id: ownerB },
    };
    let currentSession: typeof session | typeof sessionB = session;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [ownerA]: 1, [ownerB]: 1 },
      partitions: {
        [watchHistoryPartitionKey(ownerA, 1)]: readyPartition(ownerA, false),
        [watchHistoryPartitionKey(ownerB, 1)]: readyPartition(ownerB, false),
      },
    };
    let resolveNetwork: ((response: Response) => void) | null = null;
    const fetchImpl = vi.fn(() => new Promise<Response>((resolve) => { resolveNetwork = resolve; }));
    const client = createWatchHistoryClient({
      getCurrentSession: async () => currentSession,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    const bootstrapping = client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: ownerA,
    } as never);
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledOnce());
    currentSession = sessionB;
    (resolveNetwork as unknown as (response: Response) => void)(new Response(JSON.stringify({
      meta: {
        serverTime: "2026-08-15T10:00:00.000Z",
        schemaVersion: 3,
        ownerUserId: ownerA,
        accountGeneration: 1,
      },
      preferences: { youtubeHistoryEnabled: true },
    })));

    await expect(bootstrapping).resolves.toEqual({ ok: false, status: "rejected" });
    expect(stored.partitions[watchHistoryPartitionKey(ownerB, 1)]?.preferences)
      .toEqual({ youtubeHistoryEnabled: false });
  });

  it("rejects bootstrap when the same owner refresh token changes during canonical storage", async () => {
    const owner = session.user.id;
    const refreshedSession = { ...session, refreshToken: "rotated-refresh-token" };
    let currentSession = session;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => currentSession,
      fetch: vi.fn(async () => new Response(JSON.stringify(paidHistoryLease(owner).access))) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => stored,
          setValue: async (value) => {
            stored = value;
            currentSession = refreshedSession;
          },
        },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    } as never)).resolves.toEqual({ ok: false, status: "rejected" });
  });

  it("rechecks the session immediately before returning cached bootstrap data", async () => {
    const owner = session.user.id;
    const sessionB = {
      ...session,
      accessToken: "access-token-b",
      refreshToken: "refresh-token-b",
      user: { ...session.user, id: "00000000-0000-4000-8000-000000000110" },
    };
    let reads = 0;
    const client = createWatchHistoryClient({
      getCurrentSession: async () => {
        reads += 1;
        return reads <= 2 ? session : sessionB;
      },
      fetch: vi.fn(async () => { throw new TypeError("offline"); }) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => ({
            schemaVersion: 3,
            activeGenerations: { [owner]: 1 },
            partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, true) },
          }),
          setValue: async () => undefined,
        },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    } as never)).resolves.toEqual({ ok: false, status: "rejected" });
  });

  it("does not clear a persisted storage pause merely because canonical preferences were written", async () => {
    const owner = "00000000-0000-4000-8000-000000000096";
    const isolatedSession = { ...session, user: { ...session.user, id: owner } };
    const partitionKey = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [partitionKey]: {
          ownerUserId: owner,
          accountGeneration: 1,
          accessLease: paidHistoryLease(),
    cache: null,
          preferences: { youtubeHistoryEnabled: false },
          preferencesConfirmed: true,
          currentObservation: null,
          capturePaused: true,
          captureMarkersReady: true,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [] },
        },
      },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => isolatedSession,
      fetch: vi.fn(async () => new Response(JSON.stringify(paidHistoryLease(owner).access))) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    } as never)).resolves.toMatchObject({
      ok: true,
      data: { capturePaused: true, preferences: { youtubeHistoryEnabled: true } },
    });
    expect(stored.partitions[partitionKey]?.capturePaused).toBe(true);
  });

  it("fails closed instead of bootstrapping across owners, stale generations, missing preferences, or invalid canonical responses", async () => {
    const owner = session.user.id;
    const otherSession = {
      ...session,
      refreshToken: "other-refresh",
      user: { ...session.user, id: "00000000-0000-4000-8000-000000000099" },
    };
    const partition = {
      ownerUserId: owner,
      accountGeneration: 1,
      accessLease: paidHistoryLease(),
    cache: null,
      preferences: { youtubeHistoryEnabled: false },
      currentObservation: null,
      capturePaused: false,
      outbox: { ownerUserId: owner, accountGeneration: 1, entries: [] },
    };
    const bootstrap = {
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    } as never;
    const makeClient = (
      currentSession: typeof session,
      stored: WatchHistoryStorageRoot,
      fetchImpl: typeof fetch,
    ) => createWatchHistoryClient({
      getCurrentSession: async () => currentSession,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async () => undefined },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(makeClient(otherSession, {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: partition },
    }, vi.fn(async () => { throw new TypeError("offline"); }) as typeof fetch).handle(bootstrap))
      .resolves.toEqual({ ok: false, status: "rejected" });

    await expect(makeClient(session, {
      schemaVersion: 3,
      activeGenerations: { [owner]: 2 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: partition },
    }, vi.fn(async () => { throw new TypeError("offline"); }) as typeof fetch).handle(bootstrap))
      .resolves.toEqual({ ok: false, status: "retryable" });

    await expect(makeClient(session, {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: { ...partition, preferences: null } },
    }, vi.fn(async () => { throw new TypeError("offline"); }) as typeof fetch).handle(bootstrap))
      .resolves.toEqual({ ok: false, status: "retryable" });

    await expect(makeClient(session, {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: partition },
    }, vi.fn(async () => new Response(JSON.stringify({ preferences: { youtubeHistoryEnabled: true } }))) as typeof fetch)
      .handle(bootstrap)).resolves.toEqual({ ok: false, status: "invalid-response" });

    await expect(makeClient(session, {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: partition },
    }, vi.fn(async () => new Response(JSON.stringify({ code: "UPGRADE_REQUIRED" }), { status: 426 })) as typeof fetch)
      .handle(bootstrap)).resolves.toEqual({ ok: false, status: "upgrade-required" });
  });

  it("strictly validates bootstrap commands and background results", () => {
    expect(isWatchHistoryMessage({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "bootstrap" })).toBe(false);
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: session.user.id,
    })).toBe(true);
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap-cache",
      expectedOwnerUserId: session.user.id,
    })).toBe(true);
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap-cache",
      expectedOwnerUserId: session.user.id,
      extra: true,
    })).toBe(false);
    expect(isWatchHistoryMessage({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "bootstrap", ownerUserId: session.user.id })).toBe(false);
    expect(parseWatchHistoryBootstrapData({
      ownerUserId: session.user.id,
      accountGeneration: 1,
      preferences: { youtubeHistoryEnabled: false },
      capturePaused: true,
      source: "cache", accessLease: paidHistoryLease(),
    })).toEqual({
      ownerUserId: session.user.id,
      accountGeneration: 1,
      preferences: { youtubeHistoryEnabled: false },
      capturePaused: true,
      source: "cache", accessLease: paidHistoryLease(),
    });
    expect(parseWatchHistoryBootstrapData({
      ownerUserId: session.user.id,
      accountGeneration: 1,
      preferences: { youtubeHistoryEnabled: false },
      capturePaused: true,
      source: "cache", accessLease: paidHistoryLease(),
      accessToken: "caller-token",
    })).toBeNull();
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: session.user.id,
      event: progressEvent(),
      meaningfulSolo: true,
      queueForSync: true,
      flushNow: false,
    })).toBe(true);
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: session.user.id,
      event: progressEvent(),
      meaningfulSolo: "yes",
    })).toBe(false);
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: session.user.id,
      event: progressEvent(),
      queueForSync: "yes",
    })).toBe(false);
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      event: progressEvent(),
    })).toBe(false);
  });

  it("rejects an A-owned capture after sign-out and a same-generation B sign-in", async () => {
    const ownerA = session.user.id;
    const ownerB = "00000000-0000-4000-8000-000000000097";
    const sessionB = {
      ...session,
      accessToken: "access-token-b",
      refreshToken: "refresh-token-b",
      user: { ...session.user, id: ownerB },
    };
    let currentSession: typeof session | null = session;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [ownerA]: 1, [ownerB]: 1 },
      partitions: {
        [watchHistoryPartitionKey(ownerA, 1)]: readyPartition(ownerA, true),
        [watchHistoryPartitionKey(ownerB, 1)]: readyPartition(ownerB, true),
      },
    };
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify(
      progressAck("00000000-0000-4000-8000-000000000098", ownerB),
    )));
    const client = createWatchHistoryClient({
      getCurrentSession: async () => currentSession,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });
    const staleAEvent = {
      ...progressEvent("00000000-0000-4000-8000-000000000098"),
    };

    currentSession = null;
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: ownerA,
      event: staleAEvent,
    } as never)).resolves.toEqual({ ok: false, status: "unauthenticated" });
    currentSession = sessionB;
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "enqueue-progress",
      expectedOwnerUserId: ownerA,
      event: staleAEvent,
    } as never)).resolves.toEqual({ ok: false, status: "rejected" });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(stored.partitions[watchHistoryPartitionKey(ownerB, 1)]).toMatchObject({
      currentObservation: null,
      outbox: { entries: [] },
    });
  });

  it("enforces confirmed YouTube opt-out in background for local observation and enqueue", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const fetchImpl = vi.fn();
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });
    const youtubeEvent = {
      ...progressEvent(),
      provider: "youtube" as const, crunchyrollIdentity: undefined, youtubeVideoId: "video-a",
      sourceUrl: "https://www.youtube.com/watch?v=video-a",
      titleKey: "youtube:video:video-a",
      episodeKey: "youtube:video:video-a",
    };

    for (const command of ["observe-progress", "enqueue-progress"] as const) {
      await expect(client.handle({
        type: "ANIDACHI_WATCH_HISTORY_V3",
        command,
        expectedOwnerUserId: owner,
        event: youtubeEvent,
      } as never)).resolves.toEqual({ ok: false, status: "rejected" });
    }
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({
      currentObservation: null,
      outbox: { entries: [] },
    });
  });

  it("keeps credentials and account ownership in the background and maps retryable transport failure", async () => {
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, activeGenerations: { [session.user.id]: 1 }, partitions: { [watchHistoryPartitionKey(session.user.id, 1)]: readyPartition(session.user.id, false) } };
    const fetchImpl = vi.fn(async () => new Response("offline", { status: 503 }));
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => stored,
          setValue: async (value) => {
            stored = value;
          },
        },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    const message = createListWatchHistoryMessage({ limit: 20 });
    expect(message).not.toHaveProperty("accessToken");
    expect(message).not.toHaveProperty("ownerUserId");
    await expect(client.handle(message)).resolves.toEqual({ ok: false, status: "retryable" });
    expect(fetchImpl).toHaveBeenCalledWith(
      "http://localhost:3003/api/watch-history/v3?providerVersion=4&limit=20",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer access-token", "x-anidachi-history-owner": session.user.id }),
      }),
    );
  });

  it("rejects caller-supplied access tokens before the background bridge runs", () => {
    expect(
      isWatchHistoryMessage({
        type: "ANIDACHI_WATCH_HISTORY_V3",
        command: "list",
        accessToken: "attacker-token",
      }),
    ).toBe(false);
  });

  it("persists a solo crash-recovery observation without creating outbox work or making an HTTP request", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const fetchImpl = vi.fn();
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });
    const event = { ...progressEvent() };

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event,
      meaningfulSolo: true,
      displayMode: "mine",
    }))
      .resolves.toEqual({ ok: true });

    const partition = stored.partitions[watchHistoryPartitionKey(owner, 1)];
    expect(partition).toMatchObject({
      preferencesConfirmed: true,
      capturePaused: false,
      captureMarkersReady: true,
    });
    expect(partition.currentObservation?.clientEventId).toBe(event.clientEventId);
    expect(partition.currentObservationMeaningfulSolo).toBe(true);
    expect(partition.currentObservationDisplayMode).toBe("mine");
    expect(partition.outbox.entries).toEqual([]);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("atomically stores the visible meaningful observation and coalesced outbox without an HTTP request", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const writes: WatchHistoryStorageRoot[] = [];
    const fetchImpl = vi.fn();
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => stored,
          setValue: async (value) => {
            stored = value;
            writes.push(value);
          },
        },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });
    const event = { ...progressEvent() };

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event,
      meaningfulSolo: true,
      displayMode: "mine",
      queueForSync: true,
      flushNow: false,
    })).resolves.toEqual({ ok: true });

    const partition = stored.partitions[watchHistoryPartitionKey(owner, 1)];
    expect(writes).toHaveLength(1);
    expect(partition.currentObservation?.clientEventId).toBe(event.clientEventId);
    expect(partition.outbox.entries).toEqual([
      expect.objectContaining({
        event: expect.objectContaining({ clientEventId: event.clientEventId }),
        slot: "latest",
      }),
    ]);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("stores the guest own-player crash observation without room authority", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const fetchImpl = vi.fn();
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event: progressEvent(),
      meaningfulSolo: true,
      displayMode: "together",
    })).resolves.toEqual({ ok: true });

    const partition = stored.partitions[watchHistoryPartitionKey(owner, 1)];
    expect(partition.currentObservation).not.toHaveProperty("sharedRoom");
    expect(partition.currentObservationMeaningfulSolo).toBe(true);
    expect(partition.currentObservationDisplayMode).toBe("together");
    expect(partition.outbox.entries).toEqual([]);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("replaces the local meaningful marker with the exact latest observation", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn() as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    let captureSequence = 0;
    for (const meaningfulSolo of [true, false]) {
      await expect(client.handle({
        type: "ANIDACHI_WATCH_HISTORY_V3",
        command: "observe-progress",
        expectedOwnerUserId: owner,
        event: { ...progressEvent(crypto.randomUUID()), clientSequence: ++captureSequence },
        meaningfulSolo,
      })).resolves.toEqual({ ok: true });
    }

    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({
      currentObservationMeaningfulSolo: false,
      outbox: { entries: [] },
    });
  });

  it("strictly validates internal reconnect commands and list bounds", () => {
    expect(isWatchHistoryMessage(createWatchHistoryContentReconnectMessage())).toBe(true);
    expect(isWatchHistoryMessage({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "list", limit: 0 })).toBe(false);
    expect(isWatchHistoryMessage({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "list", limit: 101 })).toBe(false);
    expect(isWatchHistoryMessage({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush", extra: true })).toBe(false);
    expect(isWatchHistoryMessage({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: session.user.id,
      event: progressEvent(),
      displayMode: "somewhere",
    })).toBe(false);
    expect(isWatchHistoryMessage({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "create-room", sessionId: "x".repeat(129) })).toBe(false);
  });

  it("keeps preference reads and writes on the background-owned local session path", () => {
    expect(usesStoredWatchHistorySession("get-preferences")).toBe(true);
    expect(usesStoredWatchHistorySession("update-preferences")).toBe(true);
    expect(usesStoredWatchHistorySession("bootstrap")).toBe(true);
    expect(usesStoredWatchHistorySession("list")).toBe(false);
    expect(usesStoredWatchHistorySession("delete")).toBe(false);
  });

  it("drains one bounded active outbox through the dedicated content reconnect command", async () => {
    const owner = session.user.id;
    const event = progressEvent("00000000-0000-4000-8000-000000000005");
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: null, preferences: null, currentObservation: event,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [{ event, request: personalRequest(event) ?? undefined, key: "reconnect", slot: "latest", persistedAt: 1 }] },
        },
      },
    };
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify(progressAck(event.clientEventId))));
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0, quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle(createWatchHistoryContentReconnectMessage())).resolves.toEqual({ ok: true, flushed: 1 });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.currentObservationMeaningfulSolo)
      .toBe(false);
  });

  it("retains an acknowledged active observation until canonical cache catches up", async () => {
    const owner = session.user.id;
    const event = { ...progressEvent() };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => new Response(JSON.stringify(progressAck(event.clientEventId)))) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event,
      meaningfulSolo: true,
      displayMode: "mine",
    })).resolves.toEqual({ ok: true });
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "enqueue-progress",
      expectedOwnerUserId: owner,
      event,
    })).resolves.toEqual({ ok: true, flushed: 1 });

    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({
      currentObservation: { clientEventId: event.clientEventId },
      currentObservationMeaningfulSolo: false,
      currentObservationDisplayMode: "mine",
      outbox: { entries: [] },
    });
  });

  it("retains an acknowledged final observation until canonical cache catches up", async () => {
    const owner = session.user.id;
    const event = { ...progressEvent(), kind: "pagehide" as const };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => new Response(JSON.stringify(progressAck(event.clientEventId)))) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event,
      meaningfulSolo: true,
      displayMode: null,
    })).resolves.toEqual({ ok: true });
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "enqueue-progress",
      expectedOwnerUserId: owner,
      event,
    })).resolves.toEqual({ ok: true, flushed: 1 });

    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({
      currentObservation: {
        clientEventId: event.clientEventId,
        currentTime: event.currentTime,
        kind: "pagehide",
      },
      currentObservationMeaningfulSolo: false,
      currentObservationDisplayMode: "mine",
      outbox: { entries: [] },
    });
  });

  it("drains pending progress before returning a refreshed canonical snapshot", async () => {
    const owner = session.user.id;
    const event = {
      ...progressEvent("00000000-0000-4000-8000-000000000098"),
      kind: "pagehide" as const,
    };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ...readyPartition(owner, false),
          currentObservation: event,
          currentObservationMeaningfulSolo: true,
          currentObservationDisplayMode: null,
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event, request: personalRequest(event) ?? undefined, key: "final", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    let accepted = false;
    const requestOrder: string[] = [];
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async (input, init) => {
        if (String(input).endsWith("/progress")) {
          requestOrder.push("progress");
          accepted = true;
          return new Response(JSON.stringify(progressAck(event.clientEventId)));
        }
        requestOrder.push("list");
        return new Response(JSON.stringify({
          meta: {
            serverTime: "2026-08-15T10:01:00.000Z",
            schemaVersion: 3,
            ownerUserId: owner,
            accountGeneration: 1,
          },
          generatedAt: accepted
            ? "2026-08-15T10:01:00.000Z"
            : "2026-08-15T10:00:00.000Z",
          totalTitleCount: 0,
          items: [],
          nextCursor: null,
        }), { status: init?.method === "POST" ? 500 : 200 });
      }) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    const response = await client.handle(createListWatchHistoryMessage());

    expect(response).toMatchObject({
      ok: true,
      flushed: 1,
      data: { generatedAt: "2026-08-15T10:01:00.000Z" },
    });
    expect(requestOrder).toEqual(["progress", "list"]);
  });

  it("accepts only the compact canonical title snapshot without requesting detail pages", async () => {
    const owner = session.user.id;
    const key = watchHistoryPartitionKey(owner, 1);
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [key]: readyPartition(owner, false) },
    };
    const episodes = Array.from({ length: 8 }, (_, index) => ({
      episodeKey: `episode-${index}`,
      episodeTitle: `Episode ${index}`,
      seasonKey: "season-one",
      seasonTitle: "Season One",
      seasonNumber: 1,
      episodeNumber: index + 1,
      sourceUrl: `https://www.crunchyroll.com/watch/episode-${index}`,
      currentTime: 60,
      duration: 1_200,
      progress: 0.05,
      completedAt: null,
      lastWatchedAt: "2026-08-15T10:01:00.000Z",
      sessions: [],
    }));
    const compact = {
      meta: {
        serverTime: "2026-08-15T10:01:00.000Z",
        schemaVersion: 3,
        ownerUserId: owner,
        accountGeneration: 1,
      },
      generatedAt: "2026-08-15T10:01:00.000Z",
      totalTitleCount: 1,
      items: [{
        provider: "crunchyroll",
        titleKey: "title-a",
        observedEpisodeCount: 2_000,
        completedEpisodeCount: 100,
        episodePage: { complete: false, nextCursor: "episode_cursor" },
        itemKind: "series",
        title: "Title A",
        sourceUrl: episodes[0]!.sourceUrl,
        artworkUrl: null,
        catalogState: "unavailable",
        aggregate: { completedEpisodes: 100, availableEpisodes: null, progress: null },
        seasons: [{
          seasonKey: "season-one",
          seasonTitle: "Season One",
          seasonNumber: 1,
          order: 0,
          aggregate: { completedEpisodes: 0, availableEpisodes: null, progress: null },
          episodes,
          nextEpisode: null,
        }],
        sessions: [],
        latestActivity: {
          episodeKey: episodes[0]!.episodeKey,
          currentTime: 60,
          duration: 1_200,
          progress: 0.05,
          completedAt: null,
          lastWatchedAt: "2026-08-15T10:01:00.000Z",
        },
        lastWatchedAt: "2026-08-15T10:01:00.000Z",
      }],
      nextCursor: null,
    };
    const requests: string[] = [];
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async (input) => {
        requests.push(String(input));
        return new Response(JSON.stringify(compact));
      }) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => stored,
          setValue: async (value) => { stored = value; },
        },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle(createListWatchHistoryMessage())).resolves.toMatchObject({
      ok: true,
      data: { items: [{ observedEpisodeCount: 2_000 }] },
    });
    expect(requests).toHaveLength(1);
    expect(requests[0]).toContain("/api/watch-history/v3");
    expect(requests[0]).not.toContain("title-episodes");
    expect(stored.partitions[key]?.cache).toMatchObject({
      items: [{ episodePage: { complete: false, nextCursor: "episode_cursor" } }],
    });
  });

  it("negative-acknowledges a stale older latest after accepting the terminal and continues the drain", async () => {
    const owner = session.user.id;
    const terminal = {
      ...progressEvent("00000000-0000-4000-8000-000000000101"),
      kind: "ended" as const,
      observedAt: "2026-08-15T10:02:00.000Z",
    };
    const staleLatest = {
      ...progressEvent("00000000-0000-4000-8000-000000000102"),
      observedAt: "2026-08-15T10:01:00.000Z",
    };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ...readyPartition(owner, true),
          currentObservation: staleLatest,
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [
              { event: terminal, request: personalRequest(terminal) ?? undefined, key: "session:terminal", slot: "terminal", persistedAt: 2 },
              { event: staleLatest, request: personalRequest(staleLatest) ?? undefined, key: "session:latest", slot: "latest", persistedAt: 1 },
            ],
          },
        },
      },
    };
    let requestCount = 0;
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => {
        requestCount += 1;
        return requestCount === 1
          ? new Response(JSON.stringify(progressAck(terminal.clientEventId)))
          : new Response(JSON.stringify({ code: "STALE_OBSERVATION" }), { status: 409 });
      }) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" }))
      .resolves.toEqual({ ok: true, flushed: 2 });
    expect(requestCount).toBe(2);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({
      currentObservation: null,
      outbox: { entries: [] },
    });
  });

  it("negative-acknowledges exactly one event rejected by a cross-device deletion fence", async () => {
    const owner = session.user.id;
    const deleted = {
      ...progressEvent("00000000-0000-4000-8000-000000000103"),
    };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ...readyPartition(owner, true),
          currentObservation: deleted,
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event: deleted, request: personalRequest(deleted) ?? undefined, key: "deleted", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => new Response(
        JSON.stringify({ code: "DELETED_HISTORY" }),
        { status: 409 },
      )) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" }))
      .resolves.toEqual({ ok: true, flushed: 1 });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({
      currentObservation: null,
      outbox: { entries: [] },
    });
  });

  it.each([
    [401, { code: "UNAUTHORIZED" }, "retryable"],
    [503, { code: "HISTORY_UNAVAILABLE" }, "retryable"],
    [200, { acceptedEventId: "malformed" }, "invalid-response"],
  ] as const)("retains pending work after non-consumable HTTP %s", async (status, body, expectedStatus) => {
    const owner = session.user.id;
    const pending = { ...progressEvent() };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ...readyPartition(owner, true),
          currentObservation: pending,
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event: pending, request: personalRequest(pending) ?? undefined, key: "pending", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => new Response(JSON.stringify(body), { status })) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" }))
      .resolves.toEqual({ ok: false, status: expectedStatus });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries)
      .toHaveLength(1);
  });

  it("retains a personal envelope after an unexpected non-consumable server rejection", async () => {
    const owner = session.user.id;
    const pending = progressEvent("00000000-0000-4000-8000-000000000104");
    const { captureProof: _proof, clientSequence: _sequence, ...localObservation } = pending;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ...readyPartition(owner, false),
          currentObservation: localObservation,
          currentObservationMeaningfulSolo: false,
          currentObservationDisplayMode: "together",
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event: pending, request: personalRequest(pending) ?? undefined, key: "shared", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => new Response(
        JSON.stringify({ code: "INVALID_AUTHORITY" }),
        { status: 403 },
      )) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" }))
      .resolves.toEqual({ ok: false, status: "invalid-room-authority" });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({
      currentObservationMeaningfulSolo: false,
      currentObservationDisplayMode: "together",
      outbox: { entries: [{ request: personalRequest(pending) }] },
    });
  });

  it("refreshes a stale access token once and acknowledges the same idempotent event", async () => {
    const owner = session.user.id;
    const pending = { ...progressEvent() };
    const refreshedSession = {
      ...session,
      accessToken: "fresh-access-token",
      refreshToken: "rotated-refresh-token",
    };
    let currentSession = session;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ...readyPartition(owner, false),
          currentObservation: pending,
          currentObservationMeaningfulSolo: true,
          currentObservationDisplayMode: "mine",
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event: pending, request: personalRequest(pending) ?? undefined, key: "pending", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    const authorizations: string[] = [];
    const fetchImpl = vi.fn(async (_input, init) => {
      const authorization = new Headers(init?.headers).get("Authorization") ?? "";
      authorizations.push(authorization);
      return authorization === "Bearer access-token"
        ? new Response(JSON.stringify({ code: "UNAUTHORIZED" }), { status: 401 })
        : new Response(JSON.stringify(progressAck(pending.clientEventId)));
    });
    const client = createWatchHistoryClient({
      getCurrentSession: async () => currentSession,
      getRequestSession: async () => {
        currentSession = refreshedSession;
        return refreshedSession;
      },
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" }))
      .resolves.toEqual({ ok: true, flushed: 1 });
    expect(authorizations).toEqual(["Bearer access-token", "Bearer fresh-access-token"]);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
  });

  it("consumes a permanent rejection after refreshing a rotated session", async () => {
    const owner = session.user.id;
    const pending = { ...progressEvent() };
    const refreshedSession = {
      ...session,
      accessToken: "fresh-access-token",
      refreshToken: "rotated-refresh-token",
    };
    let currentSession = session;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ...readyPartition(owner, false),
          currentObservation: pending,
          currentObservationMeaningfulSolo: true,
          currentObservationDisplayMode: "mine",
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event: pending, request: personalRequest(pending) ?? undefined, key: "pending", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    const fetchImpl = vi.fn(async (_input, init) => {
      const authorization = new Headers(init?.headers).get("Authorization") ?? "";
      return authorization === "Bearer access-token"
        ? new Response(JSON.stringify({ code: "UNAUTHORIZED" }), { status: 401 })
        : new Response(JSON.stringify({ code: "STALE_OBSERVATION" }), { status: 409 });
    });
    const client = createWatchHistoryClient({
      getCurrentSession: async () => currentSession,
      getRequestSession: async () => {
        currentSession = refreshedSession;
        return refreshedSession;
      },
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" }))
      .resolves.toEqual({ ok: true, flushed: 1 });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
  });

  it("keeps personal eligibility only in pending work and binds acknowledgements to its exact event", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: { [watchHistoryPartitionKey(owner, 1)]: readyPartition(owner, false) },
    };
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
      getBytesInUse: async () => 0,
      quotaBytes: 1_000_000,
    });
    const event = progressEvent();
    let ackBody = progressAck(event.clientEventId, "00000000-0000-4000-8000-000000000002");
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: async () => new Response(JSON.stringify(ackBody)),
      storage,
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "enqueue-progress",
      expectedOwnerUserId: owner,
      event,
    })).resolves.toEqual({ ok: false, status: "invalid-response" });
    const partition = stored.partitions[watchHistoryPartitionKey(owner, 1)];
    expect(partition.currentObservation).not.toHaveProperty("sharedRoom");
    expect(partition.outbox.entries[0]?.event).not.toHaveProperty("sharedRoom");
    expect(partition.outbox.entries[0]?.request).toEqual(personalRequest(event));
    expect(partition.outbox.entries).toHaveLength(1);
    ackBody = progressAck("00000000-0000-4000-8000-000000000099");
    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" })).resolves.toEqual({ ok: false, status: "invalid-response" });
    expect(partition.outbox.entries).toHaveLength(1);
  });

  it("returns a stable local error for unconfirmed old-owner discard", async () => {
    let stored: WatchHistoryStorageRoot = { schemaVersion: 3, partitions: {}, activeGenerations: {} };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3", command: "discard-old-owner", ownerUserId: "other-owner", confirmed: false,
    })).resolves.toEqual({ ok: false, status: "invalid-request" });
  });

  it("validates and handles aggregate old-owner discard without exposing owner identifiers", async () => {
    const oldOwner = "00000000-0000-4000-8000-000000000099";
    const currentKey = watchHistoryPartitionKey(session.user.id, 1);
    const oldKey = watchHistoryPartitionKey(oldOwner, 1);
    let stored = {
      schemaVersion: 3 as const,
      activeGenerations: { [session.user.id]: 1, [oldOwner]: 1 },
      partitions: {
        [currentKey]: readyPartition(session.user.id, false),
        [oldKey]: {
          ...readyPartition(oldOwner, false),
          outbox: {
            ownerUserId: oldOwner,
            accountGeneration: 1,
            entries: [{ event: progressEvent(), request: personalRequest(progressEvent()) ?? undefined, key: "old", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    } as WatchHistoryStorageRoot;
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });
    const command = {
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "discard-old-owner-work",
      confirmed: true,
    } as const;

    expect(isWatchHistoryMessage(command)).toBe(true);
    expect(isWatchHistoryMessage({ ...command, ownerUserId: oldOwner })).toBe(false);
    await expect(client.handle(command)).resolves.toEqual({ ok: true });
    expect(stored.partitions[currentKey]?.outbox.entries).toEqual([]);
    expect(stored.partitions[oldKey]?.outbox.entries).toEqual([]);
  });

  it("reclaims acknowledged pending work once before rejecting a quota-limited capture", async () => {
    const owner = session.user.id;
    const oldEvent = { ...progressEvent("00000000-0000-4000-8000-000000000020"), kind: "ended" as const };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: null, preferences: { youtubeHistoryEnabled: false }, currentObservation: null,
          preferencesConfirmed: false, capturePaused: false, captureMarkersReady: true,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [{ event: oldEvent, request: personalRequest(oldEvent) ?? undefined, key: "old", slot: "terminal", persistedAt: 1 }] },
        },
      },
    };
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      const sent = JSON.parse(String(init?.body)).event as { clientEventId: string };
      return new Response(JSON.stringify(progressAck(sent.clientEventId)));
    });
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => stored,
          setValue: async (value) => {
            const entries = Object.values(value.partitions).flatMap((partition) => partition.outbox.entries);
            if (entries.length > 1) throw new Error("quota");
            stored = value;
          },
        },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3", command: "enqueue-progress", expectedOwnerUserId: owner,
      event: progressEvent("00000000-0000-4000-8000-000000000021"),
    })).resolves.toMatchObject({ ok: true, flushed: 1 });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
  });

  it("keeps an existing terminal when the one quota recovery retry still cannot persist a new capture", async () => {
    const owner = session.user.id;
    const terminal = { ...progressEvent("00000000-0000-4000-8000-000000000022"), kind: "ended" as const };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3, activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: null, preferences: { youtubeHistoryEnabled: false }, currentObservation: null,
          preferencesConfirmed: true, capturePaused: false, captureMarkersReady: true,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [{ event: terminal, request: personalRequest(terminal) ?? undefined, key: "terminal", slot: "terminal", persistedAt: 1 }] },
        },
      },
    };
    let writes = 0;
    const fetchImpl = vi.fn(async () => new Response("offline", { status: 503 }));
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => stored,
          setValue: async (value) => {
            writes += 1;
            const active = value.partitions[watchHistoryPartitionKey(owner, 1)];
            if (Object.values(value.partitions).flatMap((partition) => partition.outbox.entries).length > 1) {
              throw new Error("quota");
            }
            if (!active?.capturePaused && active?.currentObservation?.clientEventId === "00000000-0000-4000-8000-000000000023") {
              throw new Error("quota");
            }
            stored = value;
          },
        },
        getBytesInUse: async () => 0, quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3", command: "enqueue-progress", expectedOwnerUserId: owner,
      event: progressEvent("00000000-0000-4000-8000-000000000023"),
    })).resolves.toEqual({ ok: false, status: "storage-full", capturePausedPersisted: true });
    expect(writes).toBe(3);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toHaveLength(1);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries[0]?.event.clientEventId).toBe(terminal.clientEventId);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.capturePaused).toBe(true);

    const writesAfterPause = writes;
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3", command: "observe-progress",
      expectedOwnerUserId: owner,
      event: { ...progressEvent("00000000-0000-4000-8000-000000000024") },
    })).resolves.toEqual({ ok: false, status: "storage-full", capturePausedPersisted: true });
    expect(writes).toBe(writesAfterPause);
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    const recreated = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { writes += 1; stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });
    await expect(recreated.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3", command: "observe-progress",
      expectedOwnerUserId: owner,
      event: { ...progressEvent("00000000-0000-4000-8000-000000000025") },
    })).resolves.toEqual({ ok: false, status: "storage-full", capturePausedPersisted: true });
    expect(writes).toBe(writesAfterPause);
    await expect(recreated.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "bootstrap",
      expectedOwnerUserId: owner,
    })).resolves.toEqual({
      ok: true,
      data: {
        ownerUserId: owner,
        accountGeneration: 1,
        preferences: { youtubeHistoryEnabled: false },
        capturePaused: true,
        source: "cache", accessLease: null,
      },
    });
  });

  it("does not claim a durable pause when a new-root marker write fails and keeps recreated clients fail-closed without repeat work", async () => {
    const owner = "00000000-0000-4000-8000-000000000090";
    const isolatedSession = { ...session, user: { ...session.user, id: owner } };
    const terminal = {
      ...progressEvent("00000000-0000-4000-8000-000000000091"),
      captureProof: paidHistoryLease(owner),
      kind: "ended" as const,
    };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner,
          accountGeneration: 1,
          accessLease: paidHistoryLease(owner),
    cache: null,
          preferences: { youtubeHistoryEnabled: false },
          preferencesConfirmed: true,
          currentObservation: null,
          capturePaused: false,
          captureMarkersReady: true,
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event: terminal, request: personalRequest(terminal) ?? undefined, key: "terminal", slot: "terminal", persistedAt: 1 }],
          },
        },
      },
    };
    let writes = 0;
    const fetchImpl = vi.fn(async () => new Response("offline", { status: 503 }));
    const storage = createWatchHistoryStorage({
      item: {
        getValue: async () => stored,
        setValue: async () => {
          writes += 1;
          throw new Error("total storage I/O failure");
        },
      },
      getBytesInUse: async () => 0,
      quotaBytes: 1_000_000,
    });
    const createClient = () => createWatchHistoryClient({
      getCurrentSession: async () => isolatedSession,
      fetch: fetchImpl as typeof fetch,
      storage,
    });

    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "enqueue-progress",
      expectedOwnerUserId: owner,
      event: { ...progressEvent("00000000-0000-4000-8000-000000000092"), accountGeneration: 1, captureProof: paidHistoryLease(owner) },
    })).resolves.toEqual({
      ok: false,
      status: "storage-full",
      capturePausedPersisted: false,
    });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.capturePaused).toBe(false);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries[0]?.event.clientEventId)
      .toBe(terminal.clientEventId);
    const writesAfterFailure = writes;
    const requestsAfterFailure = fetchImpl.mock.calls.length;

    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event: {
        ...progressEvent("00000000-0000-4000-8000-000000000093"), captureProof: paidHistoryLease(owner),
        accountGeneration: 1,
        },
    })).resolves.toEqual({
      ok: false,
      status: "storage-full",
      capturePausedPersisted: false,
    });
    expect(writes).toBe(writesAfterFailure);
    expect(fetchImpl).toHaveBeenCalledTimes(requestsAfterFailure);
  });

  it("keeps a legacy root fail-closed across failed migration and recreation until explicit recovery writes normalized markers", async () => {
    const owner = "00000000-0000-4000-8000-000000000094";
    const isolatedSession = { ...session, user: { ...session.user, id: owner } };
    const partitionKey = watchHistoryPartitionKey(owner, 1);
    let stored = {
      schemaVersion: 3 as const,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [partitionKey]: {
          ownerUserId: owner,
          accountGeneration: 1,
          accessLease: paidHistoryLease(owner),
    cache: null,
          preferences: { youtubeHistoryEnabled: false },
          currentObservation: null,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [] },
        },
      },
    } as WatchHistoryStorageRoot;
    let failWrites = true;
    let writes = 0;
    const fetchImpl = vi.fn();
    const storage = createWatchHistoryStorage({
      item: {
        getValue: async () => stored,
        setValue: async (value) => {
          writes += 1;
          if (failWrites) throw new Error("quota");
          stored = value;
        },
      },
      getBytesInUse: async () => 0,
      quotaBytes: 1_000_000,
    });
    const createClient = () => createWatchHistoryClient({
      getCurrentSession: async () => isolatedSession,
      fetch: fetchImpl as typeof fetch,
      storage,
    });

    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "recover-storage",
    })).resolves.toEqual({
      ok: false,
      status: "storage-full",
      capturePausedPersisted: false,
    });
    const writesAfterMigrationFailure = writes;
    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "observe-progress",
      expectedOwnerUserId: owner,
      event: { ...progressEvent(), accountGeneration: 1, captureProof: paidHistoryLease(owner) },
    })).resolves.toEqual({
      ok: false,
      status: "storage-full",
      capturePausedPersisted: false,
    });
    expect(writes).toBe(writesAfterMigrationFailure);
    expect(fetchImpl).not.toHaveBeenCalled();

    failWrites = false;
    await expect(createClient().handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "recover-storage",
    })).resolves.toEqual({
      ok: true,
      data: { capturePaused: false, capturePausedPersisted: false },
    });
    expect(stored.partitions[partitionKey]).toMatchObject({
      capturePaused: false,
      captureMarkersReady: true,
      preferencesConfirmed: false,
    });
  });

  it("keeps an offline enqueue durable without pausing capture and clears a pause only through explicit recovery", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner,
          accountGeneration: 1,
          accessLease: paidHistoryLease(),
    cache: null,
          preferences: { youtubeHistoryEnabled: false },
          preferencesConfirmed: false,
          currentObservation: null,
          capturePaused: false,
          captureMarkersReady: true,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [] },
        },
      },
    };
    let online = false;
    const fetchImpl = vi.fn(async (_url: string, init?: RequestInit) => {
      if (!online) throw new TypeError("offline");
      const sent = JSON.parse(String(init?.body)).event as { clientEventId: string };
      return new Response(JSON.stringify(progressAck(sent.clientEventId)));
    });
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
      getBytesInUse: async () => 0,
      quotaBytes: 1_000_000,
    });
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage,
    });
    const event = { ...progressEvent("00000000-0000-4000-8000-000000000080") };

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "enqueue-progress",
      expectedOwnerUserId: owner,
      event,
    }))
      .resolves.toEqual({ ok: false, status: "retryable" });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries)
      .toHaveLength(1);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.capturePaused).toBe(false);

    stored.partitions[watchHistoryPartitionKey(owner, 1)]!.capturePaused = true;
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "recover-storage",
    } as never)).resolves.toEqual({
      ok: true,
      data: { capturePaused: false, capturePausedPersisted: false },
    });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.capturePaused).toBe(false);

    online = true;
    const recoveredEvent = {
      ...progressEvent("00000000-0000-4000-8000-000000000081"),
    };
    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3",
      command: "enqueue-progress",
      expectedOwnerUserId: owner,
      event: recoveredEvent,
    })).resolves.toEqual({ ok: true, flushed: 1 });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
  });

  it("clears a persisted storage pause when a successful flush removes pending work", async () => {
    const owner = session.user.id;
    const event = { ...progressEvent("00000000-0000-4000-8000-000000000082") };
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner,
          accountGeneration: 1,
          accessLease: paidHistoryLease(),
    cache: null,
          preferences: { youtubeHistoryEnabled: false },
          currentObservation: event,
          capturePaused: true,
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event, request: personalRequest(event) ?? undefined, key: "paused", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: vi.fn(async () => new Response(JSON.stringify(progressAck(event.clientEventId)))) as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" }))
      .resolves.toEqual({ ok: true, flushed: 1 });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.capturePaused).toBe(false);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
  });

  it("bounds the pre-sign-out flush and refuses old-owner work after the stored session switches", async () => {
    const owner = session.user.id;
    const event = { ...progressEvent("00000000-0000-4000-8000-000000000083") };
    const stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner,
          accountGeneration: 1,
          accessLease: paidHistoryLease(),
    cache: null,
          preferences: { youtubeHistoryEnabled: false },
          currentObservation: event,
          capturePaused: false,
          outbox: {
            ownerUserId: owner,
            accountGeneration: 1,
            entries: [{ event, request: personalRequest(event) ?? undefined, key: "sign-out", slot: "latest", persistedAt: 1 }],
          },
        },
      },
    };
    const switched = {
      ...session,
      refreshToken: "new-refresh",
      user: { ...session.user, id: "00000000-0000-4000-8000-000000000084" },
    };
    const fetchImpl = vi.fn(() => new Promise<Response>(() => undefined));
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async () => undefined },
      getBytesInUse: async () => 0,
      quotaBytes: 1_000_000,
    });

    await bestEffortFlushWatchHistoryBeforeSignOut(session, {
      getCurrentSession: async () => switched,
      fetch: fetchImpl as typeof fetch,
      storage,
      timeoutMs: 0,
    });
    expect(fetchImpl).not.toHaveBeenCalled();

    await bestEffortFlushWatchHistoryBeforeSignOut(session, {
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage,
      timeoutMs: 0,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("advances deletion generation without leaving old-generation work to flush", async () => {
    const owner = session.user.id;
    const event = progressEvent("00000000-0000-4000-8000-000000000030");
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3,
      activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: null, preferences: null, currentObservation: event,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [{ event, request: personalRequest(event) ?? undefined, key: "old", slot: "latest", persistedAt: 1 }] },
        },
      },
    };
    const deletionAck = {
      meta: { serverTime: "2026-08-15T10:00:02.000Z", schemaVersion: 3, ownerUserId: owner, accountGeneration: 2 },
      schemaVersion: 3, clientMutationId: "00000000-0000-4000-8000-000000000031", accountGeneration: 2,
      target: { scope: "all" }, deletedAt: "2026-08-15T10:00:02.000Z",
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: async () => new Response(JSON.stringify(deletionAck)),
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0, quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle({
      type: "ANIDACHI_WATCH_HISTORY_V3", command: "delete", input: {
        schemaVersion: 3, clientMutationId: deletionAck.clientMutationId, accountGeneration: 1,
        target: { scope: "all" }, requestedAt: "2026-08-15T10:00:00.000Z",
      },
    })).resolves.toMatchObject({ ok: true });
    expect(stored.activeGenerations?.[owner]).toBe(2);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toBeUndefined();
    expect(stored.partitions[watchHistoryPartitionKey(owner, 2)]?.outbox.entries).toEqual([]);
  });

  it("awaits one bounded drain even when background cache reconciliation fails", async () => {
    const owner = session.user.id;
    const event = progressEvent("00000000-0000-4000-8000-000000000040");
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3, activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: null, preferences: null, currentObservation: event,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [{ event, request: personalRequest(event) ?? undefined, key: "background", slot: "latest", persistedAt: 1 }] },
        },
      },
    };
    let resolveDrain: (() => void) | undefined;
    const drain = new Promise<void>((resolve) => { resolveDrain = resolve; });
    const fetchImpl = vi.fn(async (url: string) => {
      if (new URL(url).pathname.endsWith("/api/watch-history/v3")) return new Response("offline", { status: 503 });
      await drain;
      return new Response(JSON.stringify(progressAck(event.clientEventId)));
    });
    const trigger = flushWatchHistoryInBackground({
      getCurrentSession: async () => session,
      fetch: fetchImpl as typeof fetch,
      storage: createWatchHistoryStorage({
        item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
        getBytesInUse: async () => 0, quotaBytes: 1_000_000,
      }),
    });

    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledTimes(2));
    let settled = false;
    void trigger.then(() => { settled = true; });
    await Promise.resolve();
    expect(settled).toBe(false);
    resolveDrain?.();
    await expect(trigger).resolves.toBeUndefined();
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toEqual([]);
  });

  it("runs the startup/install drain once when separate session reconciliation fails", async () => {
    let drains = 0;
    await expect(reconcileWatchHistoryThenDrain(
      async () => { throw new Error("website unavailable"); },
      async () => { drains += 1; },
    )).resolves.toBeUndefined();
    expect(drains).toBe(1);
  });

  it.each([false, true])("clears only rebuildable switched-owner state and leaves its pending work dormant (identityPending=%s)", async (pending) => {
    const oldOwner = session.user.id;
    const nextSession = { ...session, refreshToken: "next-refresh", user: { ...session.user, id: "00000000-0000-4000-8000-000000000050" } };
    const resolved = progressEvent("00000000-0000-4000-8000-000000000051");
    const { crunchyrollIdentity: _identity, ...raw } = resolved;
    const event = pending ? { ...raw, identityPending: { watchId: "episode-a", requestedLocale: "fr-FR" } } : resolved;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3, activeGenerations: { [oldOwner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(oldOwner, 1)]: {
          ownerUserId: oldOwner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: {} as never, preferences: { youtubeHistoryEnabled: true }, currentObservation: event,
          outbox: { ownerUserId: oldOwner, accountGeneration: 1, entries: [{ event, request: personalRequest(event) ?? undefined, key: "old-owner", slot: "latest", persistedAt: 1 }] },
        },
      },
    };
    const fetchImpl = vi.fn(async () => new Response("offline", { status: 503 }));
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
      getBytesInUse: async () => 0, quotaBytes: 1_000_000,
    });

    await handleWatchHistoryAuthSessionChange(session, nextSession, {
      getCurrentSession: async () => nextSession,
      fetch: fetchImpl as typeof fetch,
      storage,
    });
    const oldPartition = stored.partitions[watchHistoryPartitionKey(oldOwner, 1)];
    expect(oldPartition).toMatchObject({ cache: null, preferences: null, currentObservation: null });
    expect(oldPartition.outbox.entries).toHaveLength(1);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith(expect.stringContaining("/api/watch-history/v3"), expect.anything());
  });

  it.each([false, true])("clears rebuildable state on sign-out and reconciles canonical generation before same-owner draining (identityPending=%s)", async (pending) => {
    const owner = session.user.id;
    const resolved = progressEvent("00000000-0000-4000-8000-000000000060");
    const { crunchyrollIdentity: _identity, ...raw } = resolved;
    const event = pending ? { ...raw, identityPending: { watchId: "episode-a", requestedLocale: "fr-FR" } } : resolved;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3, activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: {} as never, preferences: { youtubeHistoryEnabled: true }, currentObservation: event,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [{ event, request: personalRequest(event) ?? undefined, key: "old", slot: "latest", persistedAt: 1 }] },
        },
      },
    };
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
      getBytesInUse: async () => 0, quotaBytes: 1_000_000,
    });
    await handleWatchHistoryAuthSessionChange(session, null, { storage, getCurrentSession: async () => null });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toMatchObject({ cache: null, preferences: null, currentObservation: null });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toHaveLength(1);

    const canonical = {
      meta: { serverTime: "2026-08-15T10:01:00.000Z", schemaVersion: 3, ownerUserId: owner, accountGeneration: 2 },
      generatedAt: "2026-08-15T10:01:00.000Z", totalTitleCount: 0, items: [], nextCursor: null,
    };
    const fetchImpl = vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith("/access") ? paidHistoryLease(owner, Date.now(), 2).access : canonical)));
    await handleWatchHistoryAuthSessionChange(session, session, {
      storage, getCurrentSession: async () => session, fetch: fetchImpl as typeof fetch,
    });
    expect(stored.activeGenerations?.[owner]).toBe(2);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toBeUndefined();
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("does not drain dormant same-owner work when auth canonical reconciliation fails", async () => {
    const owner = session.user.id;
    const event = progressEvent("00000000-0000-4000-8000-000000000070");
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3, activeGenerations: { [owner]: 1 },
      partitions: {
        [watchHistoryPartitionKey(owner, 1)]: {
          ownerUserId: owner, accountGeneration: 1, accessLease: paidHistoryLease(), cache: null, preferences: null, currentObservation: null,
          outbox: { ownerUserId: owner, accountGeneration: 1, entries: [{ event, request: personalRequest(event) ?? undefined, key: "dormant", slot: "latest", persistedAt: 1 }] },
        },
      },
    };
    const fetchImpl = vi.fn(async () => new Response("offline", { status: 503 }));
    const storage = createWatchHistoryStorage({
      item: { getValue: async () => stored, setValue: async (value) => { stored = value; } },
      getBytesInUse: async () => 0, quotaBytes: 1_000_000,
    });

    await expect(handleWatchHistoryAuthSessionChange(session, session, {
      storage, getCurrentSession: async () => session, fetch: fetchImpl as typeof fetch,
    })).resolves.toEqual({ ok: false, status: "retryable" });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]?.outbox.entries).toHaveLength(1);
    expect(stored.activeGenerations?.[owner]).toBe(1);
  });

  it("rejects a stale canonical response without replacing the newer local partition", async () => {
    const owner = session.user.id;
    let stored: WatchHistoryStorageRoot = {
      schemaVersion: 3 as const,
      partitions: {
        [watchHistoryPartitionKey(owner, 2)]: {
          ownerUserId: owner,
          accountGeneration: 2,
          accessLease: paidHistoryLease(),
    cache: null,
          preferences: null,
          currentObservation: null,
          outbox: { ownerUserId: owner, accountGeneration: 2, entries: [] },
        },
      },
    };
    const client = createWatchHistoryClient({
      getCurrentSession: async () => session,
      fetch: async () =>
        new Response(
          JSON.stringify({
            meta: {
              serverTime: "2026-08-15T10:00:00.000Z",
              schemaVersion: 3,
              ownerUserId: owner,
              accountGeneration: 1,
            },
            generatedAt: "2026-08-15T10:00:00.000Z",
            totalTitleCount: 0,
            items: [],
            nextCursor: null,
          }),
        ),
      storage: createWatchHistoryStorage({
        item: {
          getValue: async () => stored,
          setValue: async (value) => {
            stored = value;
          },
        },
        getBytesInUse: async () => 0,
        quotaBytes: 1_000_000,
      }),
    });

    await expect(client.handle(createListWatchHistoryMessage())).resolves.toEqual({
      ok: false,
      status: "generation-mismatch",
    });
    expect(stored.partitions[watchHistoryPartitionKey(owner, 1)]).toBeUndefined();
  });
});

// Existing history scenarios assume this browser's owner has opted in.
// Consent transitions and fail-closed behavior have separate integration tests.
vi.mock("../src/history-recording-choice", async (importOriginal) => ({
  ...await importOriginal<typeof import("../src/history-recording-choice")>(),
  isHistoryRecordingEnabled: async () => true,
}));


it("trusts Netflix history messages only from this extension's top-level Netflix document", () => {
  vi.stubGlobal("chrome", { runtime: { id: "test-extension", getURL: () => "chrome-extension://test-extension/" } });
  try {
    const message = { type: "ANIDACHI_WATCH_HISTORY_V3", command: "bootstrap-cache", expectedOwnerUserId: session.user.id } as const;
    const sender = { id: "test-extension", url: "https://www.netflix.com/watch/30", tab: { id: 8 }, frameId: 0 } as chrome.runtime.MessageSender;
    expect(isWatchHistorySenderAllowed(message, sender)).toBe(true);
    for (const url of ["https://www.netflix.com.evil/watch/30", "https://user@www.netflix.com/watch/30", "https://www.netflix.com:8443/browse", "http://www.netflix.com/watch/30"]) expect(isWatchHistorySenderAllowed(message, { ...sender, url })).toBe(false);
    expect(isWatchHistorySenderAllowed(message, { ...sender, frameId: 1 })).toBe(false);
    expect(isWatchHistorySenderAllowed(message, { ...sender, id: "foreign-extension" })).toBe(false);
    expect(isWatchHistorySenderAllowed(message, { ...sender, tab: undefined })).toBe(false);
    expect(isWatchHistorySenderAllowed({ ...message, command: "list" }, sender)).toBe(false);
  } finally { vi.unstubAllGlobals(); }
});

it.each(["https://www.netflix.com/browse", "https://www.netflix.com/browse?jbv=14546747"])(
  "keeps Netflix history available after SPA navigation from %s",
  (documentUrl) => {
    vi.stubGlobal("chrome", { runtime: { id: "test-extension", getURL: () => "chrome-extension://test-extension/" } });
    try {
      const message = { type: "ANIDACHI_WATCH_HISTORY_V3", command: "bootstrap-cache", expectedOwnerUserId: session.user.id } as const;
      // The document may still be identified by its original /browse URL after
      // opening either a movie or a series. The adapter validates the live route.
      const sender = { id: "test-extension", url: documentUrl, tab: { id: 8, url: "https://www.netflix.com/watch/14546747?trackId=123" }, frameId: 0 } as chrome.runtime.MessageSender;
      expect(isWatchHistorySenderAllowed(message, sender)).toBe(true);
      expect(isWatchHistorySenderAllowed(message, { ...sender, tab: { ...sender.tab!, url: undefined } })).toBe(true);
      expect(isWatchHistorySenderAllowed(message, {
        ...sender, tab: { ...sender.tab!, url: "https://www.netflix.com/watch/80077368" },
      })).toBe(true);
    } finally { vi.unstubAllGlobals(); }
  },
);

it("allows Netflix's final history write and catalog cleanup after returning to browse", () => {
  vi.stubGlobal("chrome", { runtime: { id: "test-extension", getURL: () => "chrome-extension://test-extension/" } });
  try {
    const sender = { id: "test-extension", url: "https://www.netflix.com/watch/14546747", tab: { id: 8, url: "https://www.netflix.com/browse" }, frameId: 0 } as chrome.runtime.MessageSender;
    const { crunchyrollIdentity, ...base } = progressEvent();
    const event = {
      ...base, provider: "netflix", itemKind: "movie", title: "Movie", titleKey: "netflix:movie:14546747",
      episodeKey: "netflix:movie:14546747", episodeTitle: null, seasonKey: null,
      sourceUrl: "https://www.netflix.com/watch/14546747",
      netflixIdentity: { kind: "movie", providerMovieId: "14546747" }, kind: "source_change",
    } as const;
    // These messages finish the previous player session; requiring the tab to
    // still be on /watch would discard the final progress and catalog release.
    const messages = [
      { type: "ANIDACHI_WATCH_HISTORY_V3", command: "observe-progress", expectedOwnerUserId: session.user.id, event, queueForSync: true, flushNow: true },
      { type: "ANIDACHI_WATCH_HISTORY_V3", command: "catalog-release", expectedOwnerUserId: session.user.id, pageId: "page:netflix", accountGeneration: 1, titleKey: "netflix:series:80057281", revision: 1 },
      { type: "ANIDACHI_WATCH_HISTORY_V3", command: "flush" },
    ] as const;
    for (const message of messages) {
      expect(isWatchHistorySenderAllowed(message, sender)).toBe(true);
      expect(isWatchHistorySenderAllowed(message, { ...sender, url: "https://www.netflix.com/browse" })).toBe(true);
    }
  } finally { vi.unstubAllGlobals(); }
});

it("finishes history after the Prime player returns to browse using only the browser-session receipt", async () => {
  const stored: Record<string, unknown> = {};
  vi.stubGlobal("chrome", { runtime: { id: "test-extension", getURL: () => "chrome-extension://test-extension/" },
    storage: { session: { get: async (key: string) => ({ [key]: stored[key] }), set: async (v: object) => Object.assign(stored, v) } } });
  try {
    const origin = "https://www.primevideo.com", id = "A".repeat(26), sourceUrl = origin + "/detail/" + id;
    const sender = { id: "test-extension", frameId: 0, documentId: "prime-fixture", origin,
      url: origin + "/region/na/storefront", tab: { id: 208, url: sourceUrl } } as chrome.runtime.MessageSender;
    const returned = { ...sender, tab: { ...sender.tab!, url: sender.url } };
    const bootstrap = { type: "ANIDACHI_WATCH_HISTORY_V3", command: "bootstrap-cache", expectedOwnerUserId: session.user.id } as const;
    const { crunchyrollIdentity, ...base } = progressEvent();
    const event = { ...base, provider: "primevideo", sourceUrl, titleKey: "primevideo:movie:" + id, episodeKey: "primevideo:movie:" + id,
      itemKind: "movie", seasonKey: null, episodeTitle: "Movie", primevideoIdentity: { kind: "movie", providerMovieId: id }, kind: "source_change" };
    const final = { ...bootstrap, command: "observe-progress", event } as const;
    expect(await authorizeWatchHistorySender(final, returned)).toBe(false);
    expect(await authorizeWatchHistorySender(bootstrap, sender)).toBe(true);
    expect(await authorizeWatchHistorySender(final, returned)).toBe(true);
    expect(await authorizeWatchHistorySender(final, { ...returned, documentId: "new-document" })).toBe(false);
    expect(await authorizeWatchHistorySender({ ...final, event: { ...event, kind: "heartbeat" } }, returned)).toBe(false);
    expect(await authorizeWatchHistorySender(bootstrap, returned)).toBe(false);
    expect(await authorizeWatchHistorySender({ ...bootstrap, command: "catalog-release", accountGeneration: 1, revision: 1, titleKey: event.titleKey, pageId: "previous" }, returned)).toBe(true);
  } finally { vi.unstubAllGlobals(); }
});

it("accepts Prime history only from a valid official-detail document boundary", () => {
  vi.stubGlobal("chrome", { runtime: { id: "test-extension", getURL: () => "chrome-extension://test-extension/" } });
  try {
    const source = `https://www.primevideo.com/detail/${"A".repeat(26)}`;
    const message = { type: "ANIDACHI_WATCH_HISTORY_V3", command: "bootstrap-cache", expectedOwnerUserId: session.user.id } as const;
    const sender = { id: "test-extension", url: source, tab: { id: 8 }, frameId: 0 } as chrome.runtime.MessageSender;
    const fromCatalog = { ...sender, url: "https://www.primevideo.com/region/na/storefront", tab: { ...sender.tab!, url: source } };
    expect(isWatchHistorySenderAllowed(message, fromCatalog)).toBe(true);
    expect(isWatchHistorySenderAllowed(message, { ...fromCatalog, origin: "https://www.amazon.com" })).toBe(false);
    expect(isWatchHistorySenderAllowed({ ...message, command: "list" }, fromCatalog)).toBe(false);
    expect(isWatchHistorySenderAllowed(message, sender)).toBe(true);
    expect(isWatchHistorySenderAllowed(message, { ...sender, url: `${source}?autoplay=1#local` })).toBe(true);
    for (const url of [
      source.replace("www.primevideo.com", "www.primevideo.com.evil"),
      source.replace("www.primevideo.com", "user@www.primevideo.com"),
      source.replace("www.primevideo.com", "www.primevideo.com:443"),
      source.replace("www.primevideo.com", "www.primevideo.com:8443"),
      source.replace("https:", "http:"), source.replace("/detail/", "/watch/"),
      source.toLowerCase(), `${source}/extra`, source.slice(0, -1),
      source.replace("www.primevideo.com", "www.amazon.com"),
      source.replace("/detail/", "/x/../detail/"),
    ]) expect(isWatchHistorySenderAllowed(message, { ...sender, url }), url).toBe(false);
    expect(isWatchHistorySenderAllowed(message, { ...sender, frameId: 1 })).toBe(false);
    expect(isWatchHistorySenderAllowed(message, { ...sender, id: "foreign-extension" })).toBe(false);
    expect(isWatchHistorySenderAllowed(message, { ...sender, tab: undefined })).toBe(false);
    expect(isWatchHistorySenderAllowed({ ...message, command: "list" }, sender)).toBe(false);
  } finally { vi.unstubAllGlobals(); }
});

it.each(["https://primevideo.com/detail/0GS9E1N0I97ENRMJPEH38ZYO1J", "https://synthetic-2.edge3.primevideo.com/region/na/detail/0GS9E1N0I97ENRMJPEH38ZYO1J", "https://synthetic-2.edge3.amazon.co.uk/gp/video/detail/B0FX33MPNX", "https://www.primevideo.com/region/na/detail/0GS9E1N0I97ENRMJPEH38ZYO1J", "https://www.amazon.com/gp/video/detail/B0FX33MPNX", "https://www.amazon.de/Hunting-Season/dp/B0FX33MPNX/ref=x"])("allows a scoped Prime history sender from %s", url => {
 vi.stubGlobal("chrome", {runtime:{id:"test-extension",getURL:()=>"chrome-extension://test-extension/"}});
 try {
  const message = {type:"ANIDACHI_WATCH_HISTORY_V3",command:"bootstrap-cache",expectedOwnerUserId:session.user.id} as const;
  const sender = {id:"test-extension",url,tab:{id:8},frameId:0} as chrome.runtime.MessageSender;
  expect(isWatchHistorySenderAllowed(message,sender)).toBe(true);
  expect(isWatchHistorySenderAllowed(message, {...sender, id: "foreign-extension"})).toBe(false);
  expect(isWatchHistorySenderAllowed(message, {...sender, frameId: 1})).toBe(false);
  expect(isWatchHistorySenderAllowed(message, {...sender, tab: undefined})).toBe(false);
  expect(isWatchHistorySenderAllowed(message, {...sender, url: url.replace(new URL(url).hostname, `${new URL(url).hostname}.evil`)})).toBe(false);
  expect(isWatchHistorySenderAllowed(message,{...sender,url:"https://www.amazon.com/product-reviews/B0FX33MPNX"})).toBe(false);
 } finally {vi.unstubAllGlobals();}
});
