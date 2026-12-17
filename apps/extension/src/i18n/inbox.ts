import { de } from "./de/inbox";
import { es } from "./es/inbox";
import { it } from "./it/inbox";
import { ko } from "./ko/inbox";
import { fr } from "./fr/inbox";
import { ptBR } from "./pt-BR/inbox";
import { defineMessages } from "./locale";

const en = {
	inbox: "Inbox",
	invitations: "Invitations",
	refresh: "Refresh inbox",
	intro: "Your invitations, in one place",
	signInHelp: "Sign in to view friend requests and room invites.",
	signIn: "Sign in",
	loadFailed: "Could not load invitations",
	retryHelp: "Please try again.",
	loading: "Loading inbox",
	loadingInvitations: "Loading invitations…",
	refreshFailed: "Couldn’t refresh invitations.",
	retry: "Retry",
	caughtUp: "You’re all caught up",
	empty: "No saved invitations",
	emptyHelp: "Room invites and friend requests will appear here.",
	requests: "Friend requests",
	roomInvites: "Room invites",
	missed: "Missed",
	website: "View on website ",
	wantsFriend: "Wants to be friends",
	acceptFrom: (name: string) => `Accept friend request from ${name}`,
	accepting: "Accepting…",
	accept: "Accept",
	declineFrom: (name: string) => `Decline friend request from ${name}`,
	ended: "Room ended",
	returnToRoom: "Return to this room",
	invited: "Invited you to watch",
	together: "Watch together",
	returnRoom: "Return to room",
	joinFrom: (name: string) => `Join room invite from ${name}`,
	joining: "Joining…",
	returnLabel: "Return",
	join: "Join room",
	declineInviteFrom: (name: string) => `Decline room invite from ${name}`,
	declining: "Declining…",
	decline: "Decline",
	now: "now",
	minutesAgo: (count: number) => `${count}m ago`,
	hoursAgo: (count: number) => `${count}h ago`,
};

export const inboxText = defineMessages(en, { de, es, fr, it, ko, "pt-BR": ptBR });
