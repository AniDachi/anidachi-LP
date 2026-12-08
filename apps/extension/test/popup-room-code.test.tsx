import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PopupRoomCode } from "../src/popup-room-code";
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
