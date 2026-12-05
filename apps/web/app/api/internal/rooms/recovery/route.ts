import { RoomRecoveryBatchSchema, RoomRecoveryCandidateSchema, RoomRecoveryReceiptSchema } from "@anidachi/protocol";
import { db } from "@/lib/anidachi-auth/db";
import { hasValidInternalServiceAuthorization } from "@/lib/internal-service-auth";

const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request: Request) {
  if (!hasValidInternalServiceAuthorization(request.headers.get("authorization"))) {
    return reply({ error: "Unauthorized" }, 401);
  }
  const body: unknown = await request.json().catch(() => null);
  try {
    if (body === "claim") {
      const { data, error } = await db().rpc("claim_room_recovery_batch_v1")
        .abortSignal(AbortSignal.timeout(3000));
      if (error) throw error;
      return reply(RoomRecoveryBatchSchema.parse(data));
    }
    const candidate = RoomRecoveryCandidateSchema.safeParse(body);
    if (!candidate.success || candidate.data.role !== "host") return reply({ error: "Invalid recovery request" }, 400);
    const c = candidate.data;
    const { data, error } = await db().rpc("finish_empty_room_v1", {
      p_user_id: c.userId, p_room_id: c.roomId,
      p_participant_session_id: c.participantSessionId, p_claimed_at: c.claimedAt, p_probe_at: c.probeAt,
    }).abortSignal(AbortSignal.timeout(3000));
    if (error) throw error;
    return reply(RoomRecoveryReceiptSchema.parse({ outcome: data }));
  } catch {
    return reply({ error: "ROOM_RECOVERY_UNAVAILABLE" }, 503);
  }
}
