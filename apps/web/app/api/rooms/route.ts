import { resolveFree20RequestContext } from "@/lib/anidachi-auth/free20-abuse-context";
import { emitServerEvent } from "@/lib/analytics-server-events";
import { Free20ContextError, type Free20AbuseContext } from "@/lib/anidachi-auth/free20-abuse";
import { FREE20_CLIENT_HEADER, parseFree20ClientVersion } from "@anidachi/protocol";
import { roomUpdateRequiredBody } from "@/lib/anidachi-auth/room-update-required";
import { type NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/anidachi-auth/session";
import {
  createRoomWithActiveSession,
  getUserById,
	roomCapabilitiesFromRoom,
	getPersonalHistoryPolicyActive,
} from "@/lib/anidachi-auth/db";
import { activeRoomConflictResponse } from "@/lib/anidachi-auth/active-room-session";
import { getExtensionSessionFromAuthorization } from "@/lib/anidachi-auth/extension-session";
import { signRoomToken } from "@/lib/anidachi-auth/jwt";
import { reserveHostRoomCode } from "@/lib/anidachi-auth/room-code";
import { resolveAccountEntitlements } from "@/lib/anidachi-auth/account-entitlements";
import { clientMediaProtocolVersion } from "@/lib/anidachi-auth/room-media-negotiation";
import { roomMediaLease } from "@/lib/anidachi-auth/room-capability";
import { roomCapabilitiesForPlan } from "@/lib/anidachi-auth/plan-entitlements";
import { handleRoomCreateRequestBody, isReportableRoomCreateFailure, roomCreateAttemptProvider } from "@/lib/anidachi-auth/room-create";
import {
  getHostQuotaView,
  quotaExhaustedResponseBody,
  quotaSummaryForResponse,
} from "@/lib/anidachi-auth/room-usage";
import { canStartHostSession, hostRoomTokenTtlSeconds } from "@/lib/room-quota";
import { hostingDeniedResponse } from "@/lib/anidachi-auth/hosting-denial";
import { readFree20HostingAdmission, readFree20BoundRoomAdmission, type Free20HostingAdmission } from "@/lib/anidachi-auth/free20-admission";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const cookieSession = await getSession();
  const extensionSession = cookieSession
    ? null
		: await getExtensionSessionFromAuthorization(
				request.headers.get("authorization"),
			);
	const session =
		cookieSession ??
		(extensionSession
    ? {
        userId: extensionSession.sub,
        email: extensionSession.email,
        plan: extensionSession.plan,
      }
    : null);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const free20ClientVersion = parseFree20ClientVersion(request.headers.get(FREE20_CLIENT_HEADER));
  const mediaProtocolVersion = clientMediaProtocolVersion(request.headers.get("x-anidachi-media-protocol"));
  const user = await getUserById(session.userId);
	let hostPlan: string | undefined;
	let free20Access: Free20HostingAdmission | null = null;
	let free20Context: Free20AbuseContext | null = null;
	// Read once so every rejection below can say which platform was attempted.
	const rawBody = await request.text().catch(() => null);
	const attemptProvider = roomCreateAttemptProvider(rawBody);
	const failed = (body: { code?: string }, status: number) => {
		if (isReportableRoomCreateFailure(body.code)) emitServerEvent({
			eventType: "room_create_failed",
			userId: session.userId,
			properties: {
				code: body.code ?? `HTTP_${status}`,
				status,
				provider: attemptProvider,
				host_plan: hostPlan ?? null,
			},
		});
		return NextResponse.json(body, { status });
	};
	try {
		free20Context = resolveFree20RequestContext(request, session.userId);
		const access = await resolveAccountEntitlements(session.userId, new Date());
		free20Access = await readFree20HostingAdmission(session.userId, free20Context);
		if (access.hosting?.canHost === false && !free20Access)
			return failed(
				hostingDeniedResponse(new URL("/pricing", request.nextUrl.origin).toString()),
				403,
			);
		hostPlan = free20Access?.planCode ?? access.policy.planCode;
		if (mediaProtocolVersion === null)
			return failed(roomUpdateRequiredBody(), 426);
		if (
			(await getPersonalHistoryPolicyActive()) &&
			mediaProtocolVersion === 1
		)
			return failed(roomUpdateRequiredBody(), 426);
	} catch (error) {
		if (error instanceof Free20ContextError)
			return failed(
				{ code: error.code },
				error.code === "FREE20_CONTEXT_BUSY" ? 409 : 428,
			);
		return failed({ code: "ROOM_AUTHORITY_UNAVAILABLE" }, 503);
	}
  const capabilities = roomCapabilitiesForPlan(hostPlan);

  // PD2: free plans get a daily host-minutes quota instead of a room-count limit.
  const now = new Date();
  const quota = free20Access?.quota ?? await getHostQuotaView(session.userId, hostPlan, now);
  // Unsupported Free20 candidates must reach the locked target lookup in SQL:
  // a same-request replay may target a marked room, even after a paid upgrade.
  if (free20Access?.quota.limitSeconds === 1800 && free20ClientVersion === 1)
    return failed(roomUpdateRequiredBody(true), 426);
  if (!canStartHostSession(quota) && !(free20Access && free20ClientVersion === null)) {
		return failed(quotaExhaustedResponseBody(quota), 403);
  }

  const creation = await handleRoomCreateRequestBody({
		pricingUrl: new URL("/pricing", request.nextUrl.origin).toString(),
    readBody: () =>
      rawBody === null ? Promise.reject(new Error("Unreadable body")) : Promise.resolve(rawBody),
    create: async (input) => {
      const { participantSessionId, ...roomInput } = input;
      return {
        admission: await createRoomWithActiveSession({
          hostUserId: session.userId,
					mediaProtocolVersion,
          free20ClientVersion,
          free20Context,
          participantSessionId,
          capabilities,
          ...roomInput,
        }),
        participantSessionId,
      };
    },
  });
  if (!creation.ok) {
    if (creation.body.code === "QUOTA_EXHAUSTED")
      return failed(quotaExhaustedResponseBody(quota), 403);
    return failed(creation.body, creation.status);
  }
  const { admission, participantSessionId } = creation.value;
  if (admission.outcome === "conflict") {
		return failed(activeRoomConflictResponse(admission.activeRoom), 409);
  }
  const { room } = admission;
  const roomCode = reserveHostRoomCode(room.room_id, session.userId, participantSessionId);
  const reused = admission.outcome === "reused";
  if (!reused) {
    emitServerEvent({
      eventType: "room_created",
      userId: session.userId,
      insertSeed: `room_created:${room.room_id}`,
      properties: {
        host_plan: room.host_plan_code,
        hosting_time_mode: room.hosting_time_mode,
        source_provider: room.source_provider ?? null,
      },
    });
  }
	let roomTime: Free20HostingAdmission | null = null;
	if (room.hosting_time_mode === "daily_free20") {
		try {
			roomTime = await readFree20BoundRoomAdmission(room.room_id);
			if (!roomTime) throw new Error("Missing Free20 authority");
		} catch { return failed({ code: "ROOM_AUTHORITY_UNAVAILABLE" }, 503); }
		if (!canStartHostSession(roomTime.quota))
			return failed(quotaExhaustedResponseBody(roomTime.quota), 403);
	}
	const frozenQuota = roomTime?.quota ?? await getHostQuotaView(
		session.userId,
		room.host_plan_code,
		new Date(),
	);
  const roomToken = await signRoomToken(
    {
      sub: session.userId,
      roomId: room.room_id,
      role: "host",
      participantSessionId,
			capabilities: roomCapabilitiesFromRoom(room),
			mediaLease: roomMediaLease(room),
			hostUserId: room.host_user_id,
      displayName: user?.display_name ?? session.email,
      avatarUrl: user?.avatar_url ?? null,
    },
		hostRoomTokenTtlSeconds(frozenQuota),
  );

  const origin = request.nextUrl.origin;
  return NextResponse.json({
    roomId: room.room_id,
    roomCode: await roomCode,
    roomToken,
    shareableLink: `${origin}/room/${room.room_id}`,
    reused,
		capabilities: roomCapabilitiesFromRoom(room),
		mediaCapabilities: roomMediaLease(room)?.capabilities,
		quota: quotaSummaryForResponse(roomTime?.planCode ?? room.host_plan_code, frozenQuota),
  }, { headers: { "Cache-Control": "private, no-store" } });
}
