import { RoomRecoveryBatchSchema } from "@anidachi/protocol";
import { db } from "./db";
import { drainFree20PurchaseDelivery } from "./free20-purchase-delivery";

export async function claimRecoveryBatch() {
  const { data, error } = await db().rpc("claim_room_recovery_batch_v1")
    .abortSignal(AbortSignal.timeout(3000));
  if (error) throw error;
  return RoomRecoveryBatchSchema.parse(data);
}

export async function refreshScheduledPurchases(): Promise<boolean> {
  if (process.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED !== "true") return false;
  const summary = await drainFree20PurchaseDelivery();
  return !summary.errors && !summary.pending;
}
