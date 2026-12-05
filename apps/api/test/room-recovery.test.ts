import { afterEach, expect, it, vi } from "vitest";
import worker, { type Env } from "../src/index";
import { recoverRooms } from "../src/room-recovery";

const candidate = {
  roomId: "one", role: "host", userId: "11111111-1111-4111-8111-111111111111",
  participantSessionId: "first", claimedAt: "2026-12-01T12:00:00.123456+00:00",
  probeAt: "2026-12-01T12:02:00.000001+00:00",
};
function setup(data: unknown) {
  const web = vi.fn(async () => Response.json(data));
  vi.stubGlobal("fetch", web);
  const probe = vi.fn(async (id: string) => new Response(null, {status: id === "bad" ? 503 : 204}));
  const env = {
    ANIDACHI_ENV: "staging", ANIDACHI_WEB_INTERNAL_BASE_URL: "https://staging.anidachi.app",
    ANIDACHI_INTERNAL_API_SECRET: "test", ANIDACHI_ROOM_RECOVERY_ENABLED: "true",
    ROOMS: { idFromName: (id: string) => id, get: (id: string) => ({
      fetch: (_: string, init: RequestInit) => {
        expect(JSON.parse(String(init.body)).roomId).toBe(id);
        expect(new Headers(init.headers).get("authorization")).toBe("Bearer test");
        return probe(id);
      },
    }) },
  } as unknown as Env;
  return { web, probe, env };
}
afterEach(() => vi.unstubAllGlobals());
it("runs independently of Free billing and skips maintenance", async () => {
  const { env, web, probe } = setup([candidate]);
  const tick = () => worker.scheduled({cron:"*/2 * * * *"} as ScheduledController, env, {} as ExecutionContext);
  env.ANIDACHI_MAINTENANCE_MODE = "closed";
  await tick();
  expect(web).not.toHaveBeenCalled();
  delete env.ANIDACHI_MAINTENANCE_MODE;
  await tick();
  expect(probe).toHaveBeenCalledWith("one");
});
it("keeps failures isolated and visible", async () => {
  const { env, probe } = setup([{...candidate,roomId:"bad"},candidate]);
  await expect(recoverRooms(env)).rejects.toThrow("1 candidate");
  expect(probe).toHaveBeenCalledWith("one");
});
it("rejects oversized, malformed or misrouted batches before touching rooms", async () => {
  for (const data of [Array(21).fill(candidate), [candidate, {}]]) {
    const {env, probe} = setup(data);
    await expect(recoverRooms(env)).rejects.toThrow();
    expect(probe).not.toHaveBeenCalled();
  }
  const {env, web} = setup([]);
  env.ANIDACHI_WEB_INTERNAL_BASE_URL = "https://wrong.invalid";
  await expect(recoverRooms(env)).rejects.toThrow();
  expect(web).not.toHaveBeenCalled();
});

const tick = (env: Env) => worker.scheduled(
  { cron: "*/2 * * * *" } as ScheduledController, env, {} as ExecutionContext,
);
const recovery = { job: "recovery", batch: [candidate] };
const refresh = { job: "refresh", ok: true };
const lines = (...results: unknown[]) => results.map(result => JSON.stringify(result) + "\n").join("");
const stream = (body: BodyInit) => new Response(body, {
  headers: { "Content-Type": "application/x-ndjson" },
});
function combined(response: Response) {
  const { env, probe } = setup([]);
  env.ANIDACHI_FREE20_ACCOUNTING_ENABLED = "true";
  const http = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal("fetch", http);
  return { env, probe, http };
}
it("uses one authenticated request with both jobs enabled and accepts either order", async () => {
  for (const body of [lines(recovery, refresh), lines(refresh, recovery)]) {
    const { env, probe, http } = combined(stream(body));
    await tick(env);
    expect(http).toHaveBeenCalledExactlyOnceWith("https://staging.anidachi.app/api/internal/rooms/schedule",
      expect.objectContaining({ method: "POST", redirect: "manual", headers: { Authorization: "Bearer test" } }));
    expect(probe).toHaveBeenCalledExactlyOnceWith("one");
  }
});
it("probes immediately across split chunks, even if purchase delivery later fails", async () => {
  let writer!: ReadableStreamDefaultController<Uint8Array>;
  const { env, probe } = combined(stream(new ReadableStream({ start(c) { writer = c; } })));
  const running = expect(tick(env)).rejects.toThrow("Room schedule failed");
  const bytes = new TextEncoder().encode(lines(recovery));
  writer.enqueue(bytes.slice(0, 12));
  writer.enqueue(bytes.slice(12));
  await vi.waitFor(() => expect(probe).toHaveBeenCalledOnce());
  writer.enqueue(new TextEncoder().encode(lines({ job: "refresh", ok: false })));
  writer.close();
  await running;
});
it("reports a failed probe even after a successful refresh", async () => {
  const { env, probe } = combined(stream(lines(refresh, { job: "recovery", batch: [{ ...candidate, roomId: "bad" }, candidate] })));
  await expect(tick(env)).rejects.toThrow();
  expect(probe).toHaveBeenCalledTimes(2);
});
it("distinguishes idle success from failed, missing, oversized or malformed claims", async () => {
  await tick(combined(stream(lines(refresh, { job: "recovery", batch: [] }))).env);
  for (const body of [lines(refresh), lines(refresh, { job: "recovery", batch: null }),
    lines(refresh, { job: "recovery", batch: Array(21).fill(candidate) }),
    lines(refresh, { ...recovery, extra: true }), "x".repeat(65537), "not-json\n"]) {
    const { env, probe, http } = combined(stream(body));
    await expect(tick(env)).rejects.toThrow();
    expect(probe).not.toHaveBeenCalled();
    expect(http).toHaveBeenCalledOnce();
  }
});
it("never double probes or repeats a claim on ambiguous responses", async () => {
  for (const body of [lines(recovery, recovery, refresh), lines(refresh, refresh, recovery),
    lines(recovery), "invalid\n" + lines(recovery), lines(recovery, refresh).trimEnd()]) {
    const { env, probe, http } = combined(stream(body));
    await expect(tick(env)).rejects.toThrow();
    expect(probe).toHaveBeenCalledOnce();
    expect(http).toHaveBeenCalledOnce();
  }
});
it("bounds a stalled response without discarding already started probes", async () => {
  vi.useFakeTimers();
  try {
    const { env, probe, http } = combined(stream(new ReadableStream({ start(c) {
      c.enqueue(new TextEncoder().encode(lines(recovery)));
    } })));
    const running = expect(tick(env)).rejects.toThrow("Room schedule failed");
    await vi.advanceTimersByTimeAsync(40001);
    await running;
    expect(probe).toHaveBeenCalledOnce();
    expect(http.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  } finally { vi.useRealTimers(); }
});
it("supports mixed deployments only on a missing route", async () => {
  const { env, probe, http } = combined(new Response(null, { status: 404 }));
  http.mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json([candidate])).mockResolvedValueOnce(Response.json({ ok: true }));
  await tick(env);
  expect(http.mock.calls.map(([url]) => new URL(String(url)).pathname)).toEqual([
    "/api/internal/rooms/schedule", "/api/internal/rooms/recovery", "/api/internal/rooms/free20-refresh/drain",
  ]);
  expect(probe).toHaveBeenCalledOnce();
  for (const status of [302, 401, 503]) {
    const attempt = combined(new Response(null, { status }));
    await expect(tick(attempt.env)).rejects.toThrow();
    expect(attempt.http).toHaveBeenCalledOnce();
  }
});
