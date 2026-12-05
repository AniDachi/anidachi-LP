import { parseMaintenanceMode } from "@anidachi/protocol";
import { recoverRooms } from "./room-recovery";
import type { Env } from "./index";
import { scheduled as recoverNotifications } from "./notification-scheduler";
import { drainScheduledOutbox } from "./scheduled-outbox-drain";

export const FREE20_RECOVERY_CRON = "*/2 * * * *";
type RecoveryEnv = Partial<Env>;

export const scheduled: ExportedHandlerScheduledHandler<RecoveryEnv> = async (
	event,
	env,
	ctx,
) => {
	if (event.cron === "* * * * *") {
		await recoverNotifications(event, env, ctx);
		return;
	}
	if (event.cron !== FREE20_RECOVERY_CRON) return;
	if (parseMaintenanceMode(env.ANIDACHI_MAINTENANCE_MODE) === "closed") return;
	// Independent work. A failed delivery must not suppress recovery (or vice versa).
	const results = await Promise.allSettled([
		env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true" && drainScheduledOutbox(env, "free20_refresh"),
		env.ANIDACHI_ROOM_RECOVERY_ENABLED === "true" && recoverRooms(env),
	]);
	for (const result of results) if (result.status === "rejected") throw result.reason;
};
