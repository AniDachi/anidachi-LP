import { de } from "./de/tour";
import { es } from "./es/tour";
import { it } from "./it/tour";
import { ko } from "./ko/tour";
import { fr } from "./fr/tour";
import { ptBR } from "./pt-BR/tour";
import { defineMessages } from "./locale";

const en = {
	freeMinutes: (minutes: number) => `Free includes ${minutes} host minutes per UTC day.`,
	sharedTime: "Free hosting time is shared across rooms each UTC day.",
	back: " Back to video",
	open: "Open AniDachi controls",
	start: "Start here!",
	createHint: "Click to create",
	inviteHint: "Invite a friend here",
	either: "Click either to continue",
	tryHere: "Try it here",
	explore: "Explore the settings",
	close: "Close tour",
	title: "AniDachi guided tour",
	exploreTabs: "Explore the tabs",
	ready: "Your room is ready.",
	introduction: "Let’s take a quick tour and invite your first friend.",
	share: "Share your room",
	shareHelp: "Copy your room code or invite link and send it to a friend.",
	invite: "Invite friends",
	inviteHelp: "Invite someone directly from your AniDachi friends list.",
	mediaStates: "Camera and microphone states",
	reactions: "Reactions",
	reactionsHelp: "Pick emojis for quick reactions.",
	layout: "Layout",
	layoutHelp: "Arrange chat and cameras.",
	interfaceHelp: "Show or auto-hide controls.",
	room: "Room",
	roomHelp: "Choose your mic & camera defaults.",
	finish: "Let’s watch",
	remaining: (allowance: string, minutes: number) => `${allowance}\n${minutes} minutes remaining; up to 4 people.`,
	exhausted: "Today’s hosting time is used. Resets at 00:00 UTC.\nJoin friends free, or upgrade for no daily host limit.",
	activeRoom: "You’re already in a room.\nReturn to it before creating another.",
	checkAccess: "Check your current hosting access.\nYour friends join free.",
	included: "Your plan includes room creation.\nYour friends join free.",
	trial: "Try Plus free for 3 days. No card required.\nYour friends join free.",
	loading: "Loading plan options",
	retry: "Try again",
	tryFree: "Try 3 days free",
	signIn: "Sign in",
	plans: "View plans",
	hideHelp: "How to hide the AniDachi capsule",
	hideCapsule: "You can hide the capsule",
	settings: "Settings",
	interface: "Interface",
	autoHide: "Auto hide",
	step: (current: number, total: number) => `Step ${current} of ${total}`,
	skip: "Skip tour",
	you: "You",
	practiceControls: "AniDachi practice controls",
	practice: "Practice mode",
	inviteFriends: "Invite your friends",
	copied: "Invite copied",
	copy: "Copy invite",
};

export const tourText = defineMessages(en, { de, es, fr, it, ko, "pt-BR": ptBR });
