import { internalKeys } from "./internal-auth";
import { RoomScheduleResultSchema } from "@anidachi/protocol";
import type { Env } from "./index";
import { probeRecoveryBatch, recoverRooms } from "./room-recovery";
import { canonicalWebOrigin, drainScheduledOutbox } from "./scheduled-outbox-drain";

const MAX_BYTES = 65_536;
const TIMEOUT_MS = 40_000;

// A Worker can deploy before Web, or Web can roll back independently. Only
// retry via the old routes on a missing endpoint, never on an ambiguous result.
async function runLegacy(env: Partial<Env>) {
  const results = await Promise.allSettled([
    recoverRooms(env),
    drainScheduledOutbox(env, "free20_refresh"),
  ]);
  if (results.some(result => result.status === "rejected")) {
    throw new Error("Legacy room schedule failed");
  }
}

export async function runRoomSchedule(env: Partial<Env>): Promise<void> {
  const url = canonicalWebOrigin(env) + "/api/internal/rooms/schedule";
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let probes: Promise<boolean> | undefined;
  let refresh: boolean | undefined;
  let invalid = false;

  function receive(line: string) {
    try {
      const result = RoomScheduleResultSchema.parse(JSON.parse(line));
      if (result.job === "refresh") {
        if (refresh !== undefined) invalid = true;
        else refresh = result.ok;
      } else if (probes) {
        invalid = true;
      } else {
        // Start immediately and retain the promise even if the stream fails.
        probes = result.batch
          ? probeRecoveryBatch(env, result.batch).then(() => true, () => false)
          : Promise.resolve(false);
      }
    } catch {
      invalid = true;
    }
  }

  async function readResults() {
    const response = await fetch(url, {
      method: "POST", redirect: "manual", signal: controller.signal,
      headers: { Authorization: "Bearer " + internalKeys(env).active },
    });
    if (controller.signal.aborted) return;
    reader = response.body?.getReader();
    if (response.status === 404) return "legacy";
    if (response.status !== 200 || !reader ||
        response.headers.get("content-type")?.split(";")[0] !== "application/x-ndjson") {
      throw new Error("Invalid room schedule response");
    }
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let bytes = 0;
    let pending = "";
    while (true) {
      const chunk = await reader.read();
      if (controller.signal.aborted) return;
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > MAX_BYTES) throw new Error("Oversized room schedule response");
      pending += decoder.decode(chunk.value, { stream: true });
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) receive(line);
    }
    if (pending + decoder.decode()) invalid = true;
  }

  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Room schedule timeout")), TIMEOUT_MS);
    });
    if (await Promise.race([readResults(), timeout]) === "legacy") {
      console.warn("[anidachi/room-schedule] using legacy routes");
      return runLegacy(env);
    }
  } catch {
    invalid = true;
  } finally {
    clearTimeout(timer);
    controller.abort();
    if (reader) void reader.cancel().catch(() => undefined);
  }

  const recovery = await probes;
  if (invalid || !recovery || !refresh) {
    console.error("[anidachi/room-schedule] failed", {
      invalid, recovery: recovery ?? "missing", refresh: refresh ?? "missing",
    });
    throw new Error("Room schedule failed");
  }
}
