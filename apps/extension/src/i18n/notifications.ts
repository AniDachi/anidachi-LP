import { de } from "./de/notifications";
import { es } from "./es/notifications";
import { it } from "./it/notifications";
import { ko } from "./ko/notifications";
import { fr } from "./fr/notifications";
import { ptBR } from "./pt-BR/notifications";
import { defineMessages } from "./locale";

const en = {
	invitations: (count: number) => `${count} watch invitations`,
	requests: (count: number) => `${count} friend requests`,
	newInvites: (count: number) => `${count} new invitations`,
	viewAll: "Open AniDachi to view them.",
	friendRequest: (name: string) => `${name} sent you a friend request`,
	respond: "Open AniDachi to respond.",
	missed: (name: string) => `You missed a watch invitation from ${name}`,
	view: "Open AniDachi to view it.",
	group: (name: string) => `${name} invited you to watch with a group`,
	together: (name: string) => `${name} invited you to watch together`,
	viewInvitation: "Open AniDachi to view the invitation.",
	readFailed: "Could not read notification settings",
	updateFailed: "Could not update notification settings",
	settingsFailed: "Notification settings failed",
	enableFailed: "Failed to enable notifications",
	disableFailed: "Failed to disable notifications",
};

export const notificationsText = defineMessages(en, { de, es, fr, it, ko, "pt-BR": ptBR });
