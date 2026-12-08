import { z } from "zod";
import { RoomLobbyProviderSchema } from "./room-session";

export const RoomCodeSchema = z.string().regex(/^[0-9]{6}$/);
export const RoomCodeResponseSchema = z.object({ code: RoomCodeSchema });
export const RoomCodeDestinationSchema = z.object({
	roomId: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
	lobby: RoomLobbyProviderSchema.nullable(),
});

export function roomCodeDigits(value: string): string | null {
	const digits = value.replace(/[\s-]/g, "");
	return /^[0-9]{0,6}$/.test(digits) ? digits : null;
}

// Only construct a same-site invitation path. Resolution never returns a token.
export function roomCodeInvitePath(value: unknown): string {
	const { roomId, lobby } = RoomCodeDestinationSchema.parse(value);
	return `/room/${roomId}${lobby ? `?lobby=${encodeURIComponent(lobby)}` : ""}`;
}
