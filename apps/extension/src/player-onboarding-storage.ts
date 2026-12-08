export const PLAYER_INTRODUCTION_KEY = "anidachi.playerIntroductionSeen.v3";
export const PLAYER_INTRODUCTION_MESSAGE = "ANIDACHI_PLAYER_INTRODUCTION";
export const POPUP_HOST_INTRODUCTION_MESSAGE = "ANIDACHI_POPUP_HOST_INTRODUCTION";
const hostSeenKey = "anidachi.popupHostIntroductionSeen.v1";
const pendingHostKey = "anidachi.pendingPopupHostIntroduction";

const hostSteps = ["invite", "return", "chat", "camera", "settings"] as const;
type HostStep = typeof hostSteps[number];
export function isHostStep(value: unknown): value is HostStep {
	return hostSteps.some(step => step === value);
}
type HostRoom = { tabId: number; roomId: string; owner: string };
type HostRequest = HostRoom & {
	action: "remember" | "claim" | "progress" | "finish";
	step?: unknown;
};

interface IntroductionStorage {
	get(key: string): Promise<Record<string, unknown>>;
	set(values: Record<string, unknown>): Promise<void>;
}

/** Solo playback is claimed once per installation. A popup host may continue
 * the same tour across navigation. Only session storage holds its room and step.
 */
export function createIntroductionClaim(area: IntroductionStorage, session?: IntroductionStorage) {
	let queue: Promise<unknown> = Promise.resolve();
	return (host?: HostRequest): Promise<boolean | HostStep> => {
		const result = queue
			.then(async () => {
				if (host) {
					if (!session) return false;
					const { tabId, roomId, owner } = host;
					if (host.action === "remember") {
						if ((await area.get(hostSeenKey))[hostSeenKey] === true) return false;
						await session.set({ [pendingHostKey]: { tabId, roomId, owner } });
						return true;
					}
					const pending = (await session.get(pendingHostKey))[pendingHostKey] as (HostRoom & { step?: HostStep }) | undefined;
					if (pending?.tabId !== tabId || pending.roomId !== roomId || pending.owner !== owner) return false;
					if (host.action === "claim") {
						if (isHostStep(pending.step)) return pending.step;
						if ((await area.get(hostSeenKey))[hostSeenKey] === true) return false;
						return "invite" as const;
					}
					if (host.action === "finish") {
						await area.set({ [hostSeenKey]: true, [PLAYER_INTRODUCTION_KEY]: true });
						await session.set({ [pendingHostKey]: null });
						return true;
					}
					if (host.action !== "progress" || !isHostStep(host.step)) return false;
					// Only consume the first run once the surface actually rendered.
					if (!isHostStep(pending.step)) {
						await area.set({ [hostSeenKey]: true, [PLAYER_INTRODUCTION_KEY]: true });
					} else if (hostSteps.indexOf(host.step) <= hostSteps.indexOf(pending.step)) return false;
					await session.set({ [pendingHostKey]: { tabId, roomId, owner, step: host.step } });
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
