import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { RoomScheduleResultSchema } from "@anidachi/protocol";
import { POST } from "../app/api/internal/rooms/schedule/route";

const original = { ...process.env };
const originalFetch = globalThis.fetch;
const calls: string[] = [];
const request = (token = "test") => new Request("https://web.example/api/internal/rooms/schedule", {
  method: "POST", headers: { authorization: "Bearer " + token },
});
const claim = "claim_room_recovery_batch_v1";
const refresh = "claim_free20_room_refresh_v1";
let serve: (job: string) => Promise<Response>;

beforeEach(() => {
  Object.assign(process.env, {
    ANIDACHI_INTERNAL_API_SECRET: "test", ANIDACHI_FREE20_ACCOUNTING_ENABLED: "true",
    NEXT_PUBLIC_SUPABASE_URL: "https://database.example", SUPABASE_SERVICE_ROLE_KEY: "test",
  });
  calls.length = 0;
  serve = async () => Response.json([]);
  globalThis.fetch = async url => {
    const job = new URL(String(url)).pathname.split("/").pop()!;
    calls.push(job);
    return serve(job);
  };
});
afterEach(() => {
  process.env = { ...original };
  globalThis.fetch = originalFetch;
});
async function results() {
  const response = await POST(request());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control")!, /private, no-store/);
  assert.equal(response.headers.get("content-type"), "application/x-ndjson");
  return (await response.text()).trim().split("\n").map(line =>
    RoomScheduleResultSchema.parse(JSON.parse(line))).sort((a,b) => a.job.localeCompare(b.job));
}
test("rejects unauthorized requests before either database call", async () => {
  assert.equal((await POST(request("wrong"))).status, 401);
  delete process.env.ANIDACHI_INTERNAL_API_SECRET;
  assert.equal((await POST(request())).status, 401);
  assert.deepEqual(calls, []);
});
test("idle tick claims each queue exactly once", async () => {
  assert.deepEqual(await results(), [{ job: "recovery", batch: [] }, { job: "refresh", ok: true }]);
  assert.deepEqual(calls.sort(), [refresh, claim]);
});
test("disabled Web accounting leaves room recovery running", async () => {
  process.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED = "false";
  assert.deepEqual(await results(), [{ job: "recovery", batch: [] }, { job: "refresh", ok: false }]);
  assert.deepEqual(calls, [claim]);
});
for (const failed of [claim, refresh]) {
  test("isolates and sanitizes failure of " + failed, async () => {
    serve = async job => job === failed
      ? Response.json({ message: "private diagnostics" }, { status: 400 }) : Response.json([]);
    assert.deepEqual(await results(), [
      { job: "recovery", batch: failed === claim ? null : [] },
      { job: "refresh", ok: failed !== refresh },
    ]);
    assert.deepEqual(calls.sort(), [refresh, claim]);
  });
  test("streams the other result while " + failed + " is still running", async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    serve = async job => {
      if (job === failed) await gate;
      return Response.json([]);
    };
    const reader = (await POST(request())).body!.getReader();
    try {
      const line = new TextDecoder().decode((await reader.read()).value);
      assert.deepEqual(JSON.parse(line), failed === claim ?
        { job: "refresh", ok: true } : { job: "recovery", batch: [] });
    } finally {
      release();
    }
    assert.equal((await reader.read()).done, false);
    assert.equal((await reader.read()).done, true);
  });
}
