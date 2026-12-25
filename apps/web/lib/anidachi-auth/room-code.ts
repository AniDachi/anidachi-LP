import { limitIdentity } from "./limit-identity";
import {
	RoomCodeDestinationSchema,
	RoomCodeSchema,
	RoomCodeResponseSchema,
} from "@anidachi/protocol";
import { db } from "./db";
import { emailRequestIp } from "./email-login";
import { getExtensionSessionFromAuthorization } from "./extension-session";

function json(body: unknown, status = 200) {
	return Response.json(body, {
		status,
		headers: { "Cache-Control": "private, no-store" },
	});
}
const unavailable = () => json({ error: "unavailable" }, 503);

// Share one budget across IPv6 privacy addresses on the same /64.
export function roomCodeNetwork(ip: string) {
	if (!ip.includes(":")) return ip;
	const address = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
	const [head, tail] = address.split("::");
	const a = head ? head.split(":") : [];
	const b = tail ? tail.split(":") : [];
	const parts = [...a, ...Array(8 - a.length - b.length).fill("0"), ...b];
	if (parts.slice(0, 6).join(":") === "0:0:0:0:0:ffff") {
		return parts
			.slice(6)
			.flatMap((part) => {
				const n = parseInt(part, 16);
				return [n >> 8, n & 255];
			})
			.join(".");
	}
	return parts.slice(0, 4).join(":");
}

// Run alongside the remaining creation work. If reservation fails, admission
// still succeeds and the extension can use the existing live member endpoint.
export async function reserveHostRoomCode(
	roomId: string,
	userId: string,
	participantSessionId: string,
) {
	try {
		const { data, error } = await db()
			.rpc("reserve_host_room_code_v1", {
				p_room_id: roomId,
				p_user_id: userId,
				p_participant_session_id: participantSessionId,
			})
			.abortSignal(AbortSignal.timeout(1500));
		return error ? undefined : RoomCodeSchema.safeParse(data).data;
	} catch {
		return undefined;
	}
}

export async function issueRoomCode(request: Request, roomId: string) {
	try {
		const session = await getExtensionSessionFromAuthorization(
			request.headers.get("authorization"),
		);
		if (!session) return json({ error: "unauthorized" }, 401);
		const { data, error } = await db()
			.rpc("issue_room_code_v1", {
				p_user_id: session.sub,
				p_room_id: roomId,
			})
			.abortSignal(AbortSignal.timeout(4000));
		if (error) return unavailable();
		if (data === null) return json({ error: "not_found" }, 404);
		return json(RoomCodeResponseSchema.parse({ code: data }));
	} catch {
		return unavailable();
	}
}

export async function resolveRoomCode(request: Request) {
	if (
		request.headers.get("content-type")?.split(";")[0].trim() !==
			"application/json" ||
		Number(request.headers.get("content-length")) > 128
	)
		return json({ error: "invalid" }, 400);
	const input = RoomCodeResponseSchema.strict().safeParse(
		await request.json().catch(() => null),
	);
	if (!input.success) return json({ error: "invalid" }, 400);
	try {
		const network = limitIdentity(
			"room-code-v1:" + roomCodeNetwork(emailRequestIp(request.headers)),
		);
		const { data, error } = await db()
			.rpc(network.previous ? "resolve_room_code_v2" : "resolve_room_code_v1", {
				p_code: input.data.code,
				p_network: network.current,
				...(network.previous ? { p_previous_network: network.previous } : {}),
			})
			.abortSignal(AbortSignal.timeout(4000));
		if (error) return unavailable();
		if (!data) return json({ error: "not_found" }, 404);
		if (data.limited === true) return json({ error: "limited" }, 429);
		return json(RoomCodeDestinationSchema.parse(data));
	} catch {
		return unavailable();
	}
}
