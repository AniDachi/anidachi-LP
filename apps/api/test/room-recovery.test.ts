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
