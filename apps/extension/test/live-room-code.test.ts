import { afterEach, expect, it, vi } from "vitest";
import { LIVE_ROOM_CODE } from "../src/live-room-code";
import { registerLiveRoomCodes } from "../src/live-room-code-background";
import { registerPrimeRoomOffscreen } from "../src/prime-room-offscreen";
import {
	PRIME_ROOM_INTERNAL,
	PRIME_ROOM_PORT,
} from "../src/prime-room-contract";

const fake = vi.hoisted(() => ({
	fetch: vi.fn(),
	auth: vi.fn(),
	record: vi.fn(),
	connect: vi.fn(),
}));
vi.mock("../src/social-client", () => ({ fetchRoomCodeFromApi: fake.fetch }));
vi.mock("../src/auth-tokens", () => ({
	getStoredAuthTokens: fake.auth,
	extensionAuthSessionKey: (auth: { authSessionId: string } | null) =>
		auth?.authSessionId ?? null,
}));
vi.mock("../src/room-session-storage", () => ({
	loadRoomSessionForTab: fake.record,
}));
vi.mock("../src/room-client", () => ({
	RoomClient: class {
		connect = fake.connect;
		close() {}
	},
	ROOM_SESSION_TAKEN_OVER_CLOSE_CODE: 4002,
}));
vi.mock("../src/prime-room-media", () => ({
	createPrimeRoomMedia: () => ({
		onAttach() {},
		onDetach() {},
		onStatus() {},
		onTransportReady() {},
		close() {},
	}),
}));

afterEach(() => {
	vi.unstubAllGlobals();
	vi.resetAllMocks();
});
const url = (file: string) => "chrome-extension://ext/" + file;
const worker = { id: "ext", url: url("background.js") };
const offscreen = {
	id: "ext",
	url: url("prime-room.html"),
	documentId: "offscreen",
};
const popup = { id: "ext", url: url("popup.html") };
const player = {
	id: "ext",
	url: "https://www.youtube.com/",
	tab: { id: 9, url: "https://www.youtube.com/" },
	frameId: 0,
	documentId: "page",
};
const identity = {
	roomId: "room",
	ownerUserId: "owner",
	participantSessionId: "member",
};
const auth = {
	authSessionId: "login",
	user: { id: "owner" },
	accessToken: "token",
};
const read = {
	type: LIVE_ROOM_CODE,
	action: "read",
	tabId: 9,
	roomId: "room",
	participantSessionId: "member",
};
const state = {
	type: PRIME_ROOM_INTERNAL,
	action: "popup-room",
	owner: "owner",
	loginId: "login",
};

async function setup(roomCode?: string) {
	fake.auth.mockResolvedValue(auth);
	fake.record.mockResolvedValue(identity);
	const listeners: Function[] = [];
	let attach!: Function, command!: Function;
	function send(message: Record<string, unknown>, sender: object) {
		return new Promise<any>((resolve) => {
			for (const listener of listeners)
				if (listener(message, sender, resolve) === true) return;
			resolve(undefined);
		});
	}
	vi.stubGlobal("location", { href: offscreen.url });
	vi.stubGlobal("chrome", {
		runtime: {
			id: "ext",
			getURL: url,
			onMessage: { addListener: (f: Function) => listeners.push(f) },
			onConnect: {
				addListener: (f: Function) => {
					attach = f;
				},
			},
			sendMessage: (message: Record<string, unknown>) =>
				send(message, message.type === LIVE_ROOM_CODE ? offscreen : worker),
		},
	});
	registerLiveRoomCodes();
	registerPrimeRoomOffscreen();
	await send(
		{
			type: PRIME_ROOM_INTERNAL,
			action: "authorize",
			tabId: 9,
			provider: "youtube",
			identity,
			documentId: "page",
			loginId: "login",
			ticket: "ticket",
			attempt: "attempt",
			resumeOnly: false,
		},
		worker,
	);
	attach({
		name: PRIME_ROOM_PORT,
		sender: player,
		onDisconnect: { addListener() {} },
		onMessage: {
			addListener: (f: Function) => {
				command = f;
			},
		},
		postMessage() {},
		disconnect() {},
	});
	command({
		kind: "connect",
		ticket: "ticket",
		options: {
			roomCode,
			roomId: "room",
			participantSessionId: "member",
			participant: { id: "owner" },
			roomToken: "ticket",
		},
	});
	const transport = fake.connect.mock.calls[0]![0];
	transport.onStatus("connected");
	return {
		send,
		command,
		ready: () =>
			transport.onTransportReady({ senderConnectionId: "connection" }),
	};
}

it("shares the creation code on first admission without sending it to the socket or requesting it again", async () => {
	const { send, ready, command } = await setup("000012");
	expect(fake.connect.mock.calls[0]![0]).not.toHaveProperty("roomCode");
	expect(await send(state, worker)).toBeNull();
	expect(await send(read, player)).toBeNull();
	ready();
	for (let n = 0; n < 10; n++)
		expect((await send(state, worker)).code).toBe("000012");
	expect(await send(read, player)).toBe("000012");
	expect(await send(read, popup)).toBe("000012");
	expect(fake.fetch).not.toHaveBeenCalled();
	command({ kind: "close" });
	expect(await send(read, popup)).toBeNull();
});

it("falls back to live issuance for malformed creation codes", async () => {
	fake.fetch.mockResolvedValue("111222");
	const { send, ready } = await setup("12345");
	ready();
	expect(await send(read, player)).toBe("111222");
	expect(fake.fetch).toHaveBeenCalledTimes(1);
});

it("warms on admission and shares one in-flight request across popup and player, including leading zeros", async () => {
	let done!: (code: string) => void;
	fake.fetch.mockReturnValue(
		new Promise<string>((resolve) => {
			done = resolve;
		}),
	);
	const { send, ready, command } = await setup();
	expect(await send(state, worker)).toBeNull();
	expect(fake.fetch).not.toHaveBeenCalled();
	ready();
	await vi.waitFor(() =>
		expect(fake.fetch).toHaveBeenCalledWith("token", "room"),
	);
	expect((await send(state, worker)).code).toBeNull();
	const a = send(read, popup),
		b = send(read, player);
	done("000012");
	expect(await Promise.all([a, b])).toEqual(["000012", "000012"]);
	for (let n = 0; n < 10; n++)
		expect((await send(state, worker)).code).toBe("000012");
	expect(await send(read, player)).toBe("000012");
	expect(fake.fetch).toHaveBeenCalledTimes(1);
	command({ kind: "close" });
	expect(await send(state, worker)).toBeNull();
	expect(await send(read, popup)).toBeNull();
});

it("never serves another login, participant, room, tab or detached document", async () => {
	fake.fetch.mockResolvedValue("123456");
	const { send, ready } = await setup();
	ready();
	expect(await send(read, popup)).toBe("123456");
	expect(await send({ ...state, owner: "other" }, worker)).toBeNull();
	expect(await send({ ...state, loginId: "new" }, worker)).toBeNull();
	expect(
		await send({ ...read, participantSessionId: "other" }, popup),
	).toBeNull();
	expect(await send({ ...read, roomId: "other" }, popup)).toBeNull();
	expect(await send({ ...read, tabId: 8 }, popup)).toBeNull();
	expect(await send(read, { ...player, documentId: "old" })).toBeNull();
	expect(
		await send(read, { ...player, documentLifecycle: "cached" }),
	).toBeUndefined();
	expect(
		await send({ ...read, action: "issue", loginId: "login" }, player),
	).toBeUndefined();
	expect(await send(state, player)).toBeUndefined();
	fake.auth.mockResolvedValue({ ...auth, authSessionId: "new" });
	expect(await send(read, popup)).toBeNull();
	expect(fake.fetch).toHaveBeenCalledTimes(1);
});

it("drops late responses when the room closes", async () => {
	let done!: (code: string) => void;
	fake.fetch.mockReturnValue(
		new Promise<string>((resolve) => {
			done = resolve;
		}),
	);
	const { send, ready, command } = await setup();
	ready();
	const pending = send(read, popup);
	await vi.waitFor(() => expect(fake.fetch).toHaveBeenCalledTimes(1));
	command({ kind: "close" });
	done("000012");
	expect(await pending).toBeNull();
});

it("does not cache failures and retries on demand without polling", async () => {
	fake.fetch
		.mockRejectedValueOnce(new Error("offline"))
		.mockResolvedValueOnce("broken")
		.mockResolvedValue("654321");
	const { send, ready } = await setup();
	ready();
	await vi.waitFor(() => expect(fake.fetch).toHaveBeenCalledTimes(1));
	expect(await send(read, popup)).toBeNull();
	expect(await send(read, player)).toBe("654321");
	expect((await send(state, worker)).code).toBe("654321");
	expect(fake.fetch).toHaveBeenCalledTimes(3);
});
