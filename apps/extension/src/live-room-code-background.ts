import { extensionAuthSessionKey, getStoredAuthTokens } from "./auth-tokens";
import {
	isCatalogPlayerSender,
	isCatalogRoomSender,
} from "./catalog-room-routes";
import { LIVE_ROOM_CODE } from "./live-room-code";
import {
	PRIME_ROOM_INTERNAL,
	PRIME_ROOM_PAGE,
	samePrimeRoom,
} from "./prime-room-contract";
import { loadRoomSessionForTab } from "./room-session-storage";
import { fetchRoomCodeFromApi } from "./social-client";

// Never put an HTTP wait on the room transport's serialized admission/leave queue.
export function registerLiveRoomCodes() {
	chrome.runtime.onMessage.addListener((message, sender, respond) => {
		if (message?.type !== LIVE_ROOM_CODE || sender.id !== chrome.runtime.id)
			return;
		const issue =
			message.action === "issue" &&
			!sender.tab &&
			sender.url === chrome.runtime.getURL(PRIME_ROOM_PAGE);
		const popup =
			!sender.tab && sender.url === chrome.runtime.getURL("popup.html");
		const player =
			!!sender.documentId &&
			(!sender.documentLifecycle || sender.documentLifecycle === "active") &&
			(isCatalogRoomSender(sender) || isCatalogPlayerSender(sender));
		if (!issue && !(message.action === "read" && (popup || player))) return;
		const tabId = player ? sender.tab?.id : message.tabId;
		if (typeof tabId !== "number" || !Number.isInteger(tabId)) return;

		async function run(id: number) {
			const [auth, record] = await Promise.all([
				getStoredAuthTokens(),
				loadRoomSessionForTab(id),
			]);
			if (
				!auth ||
				!record ||
				record.ownerUserId !== auth.user.id ||
				record.roomId !== message.roomId ||
				record.participantSessionId !== message.participantSessionId
			)
				return null;
			const loginId = auth.authSessionId ?? null;
			if (issue && message.loginId !== loginId) return null;
			const identity = {
				ownerUserId: auth.user.id,
				roomId: record.roomId,
				participantSessionId: record.participantSessionId,
			};
			const code = issue
				? await fetchRoomCodeFromApi(auth.accessToken, identity.roomId)
				: await chrome.runtime.sendMessage({
						type: PRIME_ROOM_INTERNAL,
						action: "read-code",
						tabId: id,
						identity,
						loginId,
						documentId: player ? sender.documentId : undefined,
					});
			const [latest, session] = await Promise.all([
				getStoredAuthTokens(),
				loadRoomSessionForTab(id),
			]);
			return extensionAuthSessionKey(latest) ===
				extensionAuthSessionKey(auth) && samePrimeRoom(identity, session)
				? code
				: null;
		}
		void run(tabId).then(respond, () => respond(null));
		return true;
	});
}
