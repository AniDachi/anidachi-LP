import { RoomCodeSchema } from "@anidachi/protocol";

export const LIVE_ROOM_CODE = "ANIDACHI_LIVE_ROOM_CODE";

// One instance belongs to one live transport. No storage, timers or polling.
// A popup closing must not cancel a request the next popup or player can use.
export function createLiveRoomCode(
	load: () => Promise<unknown>,
	current: () => boolean,
	initialCode?: string,
) {
	let digits: string | null = RoomCodeSchema.safeParse(initialCode).data ?? null;
	let pending: Promise<string | null> | null = null;
	return {
		peek: () => (current() ? digits : null),
		read(): Promise<string | null> {
			if (!current()) return Promise.resolve(null);
			if (digits) return Promise.resolve(digits);
			pending ??= load()
				.then((value) => {
					if (!current()) return null;
					digits = RoomCodeSchema.parse(value);
					return digits;
				})
				.catch(() => null)
				.finally(() => {
					pending = null;
				});
			return pending;
		},
	};
}

export async function readLiveRoomCode(
	roomId: string,
	participantSessionId: string,
	tabId?: number,
) {
	const code = await chrome.runtime.sendMessage({
		type: LIVE_ROOM_CODE,
		action: "read",
		roomId,
		participantSessionId,
		tabId,
	});
	return RoomCodeSchema.parse(code);
}
