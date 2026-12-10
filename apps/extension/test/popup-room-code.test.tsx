import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PopupRoomCode } from "../src/popup-room-code";
import { PopupRooms } from "../src/popup-rooms";
import { popupStyles } from "../src/popup-styles";
import { WEB_HTTP_BASE } from "../src/constants";

const host = document.createElement("div");
let root: ReturnType<typeof createRoot>;
const create = vi.fn();
const request = vi.fn();
beforeEach(async () => {
	vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
	vi.stubGlobal("chrome", { tabs: { create } });
	vi.stubGlobal("fetch", request);
	vi.spyOn(window, "close").mockImplementation(() => {});
	document.body.append(host);
	root = createRoot(host);
	await act(async () => root.render(<PopupRoomCode />));
});
afterEach(async () => {
	await act(async () => root.unmount());
	host.remove();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});
async function enter(value: string) {
	const field = host.querySelector("input")!;
	await act(async () => {
		Object.getOwnPropertyDescriptor(
			HTMLInputElement.prototype,
			"value",
		)!.set!.call(field, value);
		field.dispatchEvent(new Event("input", { bubbles: true }));
	});
}
const submit = () =>
	act(async () => {
		host.querySelector("button")!.click();
	});
it("keeps the transparent code input in a layer below the platform picker", async () => {
	const style = document.createElement("style");
	style.textContent = popupStyles;
	document.head.append(style);
	try {
		const sendMessage = vi.fn().mockResolvedValue({ here: "netflix", room: null });
		vi.stubGlobal("chrome", { runtime: { sendMessage } });
		await act(async () =>
			root.render(<PopupRooms owner="owner" onSignIn={vi.fn()} />),
		);
		await click(".rooms-trigger");
		const picker = host.querySelector('.rooms-picker[data-open="true"]')!;
		const ticket = host.querySelector("input")!.closest(".room-code-ticket")!;
		expect(Number(getComputedStyle(picker).zIndex)).toBeGreaterThan(0);
		expect(getComputedStyle(ticket).getPropertyValue("isolation")).toBe("isolate");
	} finally {
		style.remove();
	}
});

it("accepts grouped paste with leading zero and opens only the site's ordinary invite", async () => {
	request.mockResolvedValueOnce(
		Response.json({ roomId: "test", lobby: "netflix" }),
	);
	expect(host.querySelectorAll(".room-code-cell")).toHaveLength(6);
	await enter("001 234");
	await submit();
	expect(request.mock.calls[0][1].body).toBe('{"code":"001234"}');
	expect(create).toHaveBeenCalledWith({
		url: new URL("/room/test?lobby=netflix", WEB_HTTP_BASE).href,
	});
	expect(window.close).toHaveBeenCalled();
});
it("rejects malformed and overlong paste without opening a tab", async () => {
	for (const value of ["123", "12a3456", "1234567"]) {
		await enter(value);
		await submit();
	}
	expect(request).not.toHaveBeenCalled();
	expect(create).not.toHaveBeenCalled();
});
it.each([
	404, 429, 503,
])("leaves the popup open for retry on %s", async (status) => {
	request.mockResolvedValueOnce(new Response(null, { status }));
	await enter("123456");
	await submit();
	expect(host.querySelector("[role=alert]")).not.toBeNull();
	expect(create).not.toHaveBeenCalled();
	expect(window.close).not.toHaveBeenCalled();
});

it("hides the prompt on focus and accepts a full pasted replacement", async () => {
	const field = host.querySelector("input")!;
	expect(host.textContent).toContain("Enter room code");
	await act(async () => field.focus());
	expect(host.textContent).not.toContain("Enter room code");
	expect(host.querySelector("[data-current=true] i")).not.toBeNull();
	await enter("78");
	await act(async () => {
		const event = new Event("paste", { bubbles: true, cancelable: true });
		Object.defineProperty(event, "clipboardData", {
			value: { getData: () => "001-234" },
		});
		field.dispatchEvent(event);
	});
	expect(field.value).toBe("001234");
	expect(host.querySelector("button")!.disabled).toBe(false);
});

const room = {
	roomId: "live",
	participantSessionId: "session",
	tabId: 7,
	provider: "youtube",
	here: true,
	invite: "https://example.test/room/live?lobby=youtube",
};
async function showRoom(
	here: boolean,
	load: () => Promise<unknown>,
	code: string | null = null,
) {
	const writeText = vi.fn().mockResolvedValue(undefined);
	vi.stubGlobal("navigator", { clipboard: { writeText } });
	const sendMessage = vi.fn(async (msg) => {
		if (msg.action === "state")
			return { here: null, room: { ...room, here, code } };
		if (msg.action === "open") return { ok: true };
		if (msg.type === "ANIDACHI_LIVE_ROOM_CODE" && msg.action === "read")
			return load();
		throw new Error("Unexpected request");
	});
	vi.stubGlobal("chrome", { runtime: { sendMessage } });
	await act(async () =>
		root.render(<PopupRooms owner="owner" onSignIn={vi.fn()} />),
	);
	return { writeText, sendMessage };
}
const click = (selector: string) =>
	act(async () => host.querySelector<HTMLButtonElement>(selector)!.click());

it("shows only the active room, copies the raw code and preserves the full invite", async () => {
	const load = vi.fn();
	const { writeText, sendMessage } = await showRoom(true, load, "001234");
	expect(load).not.toHaveBeenCalled();
	expect(host.querySelector("input")).toBeNull();
	expect(host.querySelector(".rooms-return")).toBeNull();
	expect(host.querySelector(".room-code-copy")?.textContent).toBe("001 234");
	await click(".room-code-copy");
	expect(writeText).toHaveBeenLastCalledWith("001234");
	expect(host.textContent).toContain("Room code copied");
	await click(".room-link-copy");
	expect(writeText).toHaveBeenLastCalledWith(room.invite);
	expect(sendMessage).toHaveBeenCalledTimes(1);
	writeText.mockRejectedValueOnce(new Error("denied"));
	await click(".room-code-copy");
	expect(host.textContent).toContain("Could not copy");
	expect(host.textContent).not.toContain("Room code copied");
});

it("keeps copying the link and returning to another tab available if code loading fails", async () => {
	const load = vi
		.fn()
		.mockResolvedValueOnce("bad")
		.mockResolvedValueOnce("000023");
	const { writeText, sendMessage } = await showRoom(false, load);
	expect(host.querySelector(".room-code-copy")).toBeNull();
	await click(".room-link-copy");
	expect(writeText).toHaveBeenCalledWith(room.invite);
	await click(".room-code-retry");
	expect(host.querySelector(".room-code-copy")?.textContent).toBe("000 023");
	await click(".rooms-return");
	expect(sendMessage).toHaveBeenLastCalledWith(
		expect.objectContaining({ action: "open", owner: "owner" }),
	);
	expect(window.close).toHaveBeenCalled();
});

it("ignores a late code response after a login changes", async () => {
	let resolve!: (value: unknown) => void;
	const pending = new Promise<unknown>((done) => {
		resolve = done;
	});
	const { writeText } = await showRoom(true, () => pending);
	await click(".room-link-copy");
	expect(writeText).toHaveBeenCalledWith(room.invite);
	await act(async () =>
		root.render(
			<PopupRooms key="signed-out" owner={null} onSignIn={vi.fn()} />,
		),
	);
	await act(async () => resolve("999999"));
	expect(host.querySelector("input")).not.toBeNull();
	expect(host.querySelector(".room-code-copy")).toBeNull();
});
