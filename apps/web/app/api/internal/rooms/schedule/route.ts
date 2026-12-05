import type { RoomScheduleResult } from "@anidachi/protocol";
import { claimRecoveryBatch, refreshScheduledPurchases } from "@/lib/anidachi-auth/room-schedule";
import { hasValidInternalServiceAuthorization } from "@/lib/internal-service-auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store, no-transform" };
  if (!hasValidInternalServiceAuthorization(request.headers.get("authorization"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers });
  }

  // Stream each result immediately. A slow purchase delivery must not hold
  // back room probes. Neither job accepts caller-supplied targets.
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (result: RoomScheduleResult) => {
        if (result.job === "recovery" ? !result.batch : !result.ok) {
          console.error("[anidachi/room-schedule] job failed", result.job);
        }
        controller.enqueue(encoder.encode(JSON.stringify(result) + "\n"));
      };
      await Promise.all([
        claimRecoveryBatch().catch(() => null).then(batch => send({ job: "recovery", batch })),
        refreshScheduledPurchases().catch(() => false).then(ok => send({ job: "refresh", ok })),
      ]);
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { ...headers, "Content-Type": "application/x-ndjson" },
  });
}
