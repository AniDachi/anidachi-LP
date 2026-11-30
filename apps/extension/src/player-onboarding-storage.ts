export const PLAYER_INTRODUCTION_KEY = "anidachi.playerIntroductionSeen.v3";
export const PLAYER_INTRODUCTION_MESSAGE = "ANIDACHI_PLAYER_INTRODUCTION";
export const POPUP_HOST_INTRODUCTION_MESSAGE = "ANIDACHI_POPUP_HOST_INTRODUCTION";
const hostSeenKey = "anidachi.popupHostIntroductionSeen.v1";
const pendingHostKey = "anidachi.pendingPopupHostIntroduction";

type HostRequest = { action: "remember" | "claim"; tabId: number; roomId: string; owner: string };

interface IntroductionStorage {
	get(key: string): Promise<Record<string, unknown>>;
	set(values: Record<string, unknown>): Promise<void>;
}

/** Background owns the claim, so two tabs cannot both show the first-run tour.
 * Consumed at display, including an interrupted tour: never surprise the viewer
 * with another automatic pause on their next video. No account data is stored.
 */
export function createIntroductionClaim(area: IntroductionStorage, session?: IntroductionStorage) {
	let queue: Promise<unknown> = Promise.resolve();
	return (host?: HostRequest): Promise<boolean> => {
		const result = queue
			.then(async () => {
				if (host) {
					if (!session || (await area.get(hostSeenKey))[hostSeenKey] === true) return false;
					const { tabId, roomId, owner } = host;
					if (host.action === "remember") {
						await session.set({ [pendingHostKey]: { tabId, roomId, owner } });
						return true;
					}
					const pending = (await session.get(pendingHostKey))[pendingHostKey] as HostRequest | undefined;
					if (pending?.tabId !== tabId || pending.roomId !== roomId || pending.owner !== owner) return false;
					await area.set({ [hostSeenKey]: true, [PLAYER_INTRODUCTION_KEY]: true });
					await session.set({ [pendingHostKey]: null });
					return true;
				}
				if (
					(await area.get(PLAYER_INTRODUCTION_KEY))[PLAYER_INTRODUCTION_KEY] ===
					true
				)
					return false;
				await area.set({ [PLAYER_INTRODUCTION_KEY]: true });
				return true;
			})
			.catch(() => false);
		queue = result;
		return result;
	};
}
