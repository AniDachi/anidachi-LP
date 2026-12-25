import { internalKeys } from "./internal-auth";
import {
  RoomRecoveryBatchSchema, RoomRecoveryReceiptSchema, type RoomRecoveryCandidate,
} from "@anidachi/protocol";
import { fetchAndReadJsonWithBoundedTimeout } from "./internal-web-client";
import type { Env } from "./index";
import { canonicalWebOrigin } from "./scheduled-outbox-drain";

export const RECOVERY_PATH = "/internal/reconcile-participant";
export const ABSENT_KEY = "host_absent_v1";
export const PENDING_KEY = "empty_room_finalize_pending_v1";

async function requestWeb(env: Partial<Env>, payload: "claim" | RoomRecoveryCandidate): Promise<unknown> {
  const { response, body } = await fetchAndReadJsonWithBoundedTimeout(fetch, new URL("/api/internal/rooms/recovery", canonicalWebOrigin(env)), {
    method: "POST", redirect: "manual",
    headers: { Authorization: "Bearer " + internalKeys(env).active, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }, 6000, 65536);
  if (response.status !== 200) throw new Error("Room recovery unavailable");
  return body;
}

export async function finishEmptyRoom(env: Env, candidate: RoomRecoveryCandidate) {
  return RoomRecoveryReceiptSchema.parse(await requestWeb(env, candidate)).outcome;
}

// One bounded SQL batch per tick. Probe named Durable Objects directly,
// without exposing a public Worker endpoint or calling Web per live room.
export async function recoverRooms(env: Partial<Env>): Promise<void> {
  return probeRecoveryBatch(env, RoomRecoveryBatchSchema.parse(await requestWeb(env, "claim")));
}

export async function probeRecoveryBatch(env: Partial<Env>, batch: RoomRecoveryCandidate[]): Promise<void> {
  const rooms = env.ROOMS;
  if (!rooms) throw new Error("Missing room namespace");
  const results = await Promise.allSettled(batch.map(async candidate => {
    const stub = rooms.get(rooms.idFromName(candidate.roomId));
    const response = await stub.fetch("https://room.internal" + RECOVERY_PATH, {
      method: "POST",
      headers: { Authorization: "Bearer " + internalKeys(env).active, "Content-Type": "application/json" },
      body: JSON.stringify(candidate),
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error("Room recovery probe failed");
  }));
  const failures = results.filter(result => result.status === "rejected").length;
  if (failures) throw new Error("Room recovery failed for " + failures + " candidate(s)");
}
