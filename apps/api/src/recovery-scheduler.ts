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
	// Emails run beside room work, so neither can delay or hide a failure of the other.
	const results = await Promise.allSettled([
		runRoomRecovery(env),
		env.ANIDACHI_CAMPAIGN_EMAILS_ENABLED === "true"
			? drainScheduledOutbox(env, "campaign_emails")
			: undefined,
	]);
	const failed = results.find((result) => result.status === "rejected");
	if (failed) throw failed.reason;
};

async function runRoomRecovery(env: RecoveryEnv): Promise<void> {
	const refresh = env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true";
	const recovery = env.ANIDACHI_ROOM_RECOVERY_ENABLED === "true";
	if (refresh && recovery) return runRoomSchedule(env);
	if (refresh) return drainScheduledOutbox(env, "free20_refresh");
	if (recovery) return recoverRooms(env);
}
