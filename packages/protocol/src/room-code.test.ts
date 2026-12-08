import { describe, expect, it } from "vitest";
import {
	RoomCodeSchema,
	roomCodeDigits,
	roomCodeInvitePath,
} from "./room-code";

describe("room code invitations", () => {
	it("keeps leading zeros, allows typing and grouped paste, never truncates", () => {
		expect(roomCodeDigits(" 001 020 ")).toBe("001020");
		expect(roomCodeDigits("001-020")).toBe("001020");
		expect(roomCodeDigits("001")).toBe("001");
		expect(RoomCodeSchema.safeParse("001").success).toBe(false);
		expect(roomCodeDigits("0010200")).toBeNull();
		expect(roomCodeDigits("abc123456")).toBeNull();
		expect(RoomCodeSchema.safeParse(123456).success).toBe(false);
	});
	it("only returns the normal invitation path, preserving the lobby", () => {
		expect(roomCodeInvitePath({ roomId: "a-b", lobby: null })).toBe(
			"/room/a-b",
		);
		expect(roomCodeInvitePath({ roomId: "a-b", lobby: "primevideo" })).toBe(
			"/room/a-b?lobby=primevideo",
		);
		expect(() =>
			roomCodeInvitePath({ roomId: "../login", lobby: null }),
		).toThrow();
		expect(() =>
			roomCodeInvitePath({ roomId: "a", lobby: "//example.org" }),
		).toThrow();
	});
});
