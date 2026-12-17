import { de } from "./de/errors";
import { es } from "./es/errors";
import { it } from "./it/errors";
import { ko } from "./ko/errors";
import { fr } from "./fr/errors";
import { ptBR } from "./pt-BR/errors";
import { defineMessages } from "./locale";

const en = {
	signInAgain: "Sign in again and try again.",
	updated: "Anidachi was updated. Reload this page to reconnect the extension.",
	loadFriends: "Failed to load friends",
	loadGroups: "Failed to load groups",
	recentPeople: "Failed to load recent people",
	loadInvites: "Failed to load invites",
	createInvite: "Failed to create invite",
	createGroup: "Failed to create group",
	updateGroup: "Failed to update group",
	archiveGroup: "Failed to archive group",
	addMember: "Failed to add group member",
	removeMember: "Failed to remove group member",
	acceptInvite: "Failed to accept invite",
	declineInvite: "Failed to decline invite",
	sendRequest: "Failed to send friend request",
	acceptRequest: "Failed to accept friend request",
	declineRequest: "Failed to decline friend request",
	social: "Social request failed",
	roomCode: "Room code unavailable",
	reloadAccount: "Reload this account before saving.",
	checkGroup: "Check the group name and selected friends.",
	saveGroup: "Could not save group",
	createLink: "Could not create invitation link",
	removeFriend: "Could not remove friend",
	inviteTimeout: "Invitation request timed out. Try again.",
	access: "Hosting access unavailable",
	accountChanged: "Your account changed. Please try again.",
	relay: "Media relay is temporarily unavailable.",
	verification: "Browser verification is unavailable. Allow AniDachi cookies and try again.",
	diagnostics: "Failed to save diagnostics",
	downloads: "Chrome downloads permission is unavailable",
	authUnavailable: "Anidachi authentication is temporarily unavailable. Try again.",
	identityUnavailable: "Chrome Identity API is unavailable",
	cancelled: "Extension auth flow was cancelled",
	authFailed: "Extension auth failed",
	signInFailed: "Sign in did not return a session",
	accountData: "Account data is temporarily unavailable. Try again.",
	loadInbox: "Failed to load inbox",
	updateInbox: "Failed to update inbox",
	inbox: "Inbox request failed",
	hostingTime: "Hosting time unavailable",
};

export const errorsText = defineMessages(en, { de, es, fr, it, ko, "pt-BR": ptBR });
