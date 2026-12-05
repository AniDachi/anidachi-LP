import {
  createExecutionContext, createScheduledController, reset, runInDurableObject,
} from "cloudflare:test";
import { env } from "cloudflare:workers";
import { afterEach, expect, it, vi } from "vitest";
import worker, { type Env } from "../../src/index";
import { ABSENT_KEY } from "../../src/room-recovery";

afterEach(async () => {
  vi.unstubAllGlobals();
  await reset();
});

it("records the first missing-host observation in a real Durable Object even if refresh fails", async () => {
  const rooms = (env as unknown as Env).ROOMS;
  const roomId = "scheduled-recovery";
  const candidate = {
    roomId, role: "host", userId: "11111111-1111-4111-8111-111111111111",
    participantSessionId: "first", claimedAt: "2026-12-01T12:00:00.123456+00:00",
    probeAt: new Date().toISOString(),
  };
  const http = vi.fn(async () => new Response(new ReadableStream({
    start(controller) {
      for (const job of [{ job: "refresh", ok: false }, { job: "recovery", batch: [candidate] }]) {
        controller.enqueue(new TextEncoder().encode(JSON.stringify(job) + "\n"));
      }
      controller.close();
    },
  }), { headers: { "Content-Type": "application/x-ndjson" } }));
  vi.stubGlobal("fetch", http);
  await expect(worker.scheduled(createScheduledController({ cron: "*/2 * * * *" }), {
    ANIDACHI_ENV: "local", ANIDACHI_WEB_INTERNAL_BASE_URL: "http://127.0.0.1:3003",
    ANIDACHI_INTERNAL_API_SECRET: "anidachi-runtime-internal-secret",
    ANIDACHI_FREE20_ACCOUNTING_ENABLED: "true", ANIDACHI_ROOM_RECOVERY_ENABLED: "true",
    ROOMS: rooms,
  }, createExecutionContext())).rejects.toThrow("Room schedule failed");
  expect(http).toHaveBeenCalledOnce();
  const stub = rooms.get(rooms.idFromName(roomId));
  await runInDurableObject(stub, async (_, state) => {
    expect(await state.storage.get(ABSENT_KEY)).toMatchObject({
      identity: JSON.stringify([candidate.userId, candidate.participantSessionId, candidate.claimedAt]),
    });
  });
});
