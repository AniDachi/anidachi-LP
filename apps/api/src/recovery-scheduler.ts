import { parseMaintenanceMode } from "@anidachi/protocol";
import { runRoomSchedule } from "./room-schedule";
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
	const refresh = env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true";
	const recovery = env.ANIDACHI_ROOM_RECOVERY_ENABLED === "true";
	if (refresh && recovery) return runRoomSchedule(env);
	if (refresh) return drainScheduledOutbox(env, "free20_refresh");
	if (recovery) return recoverRooms(env);
};
