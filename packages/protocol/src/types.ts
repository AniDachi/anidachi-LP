import { HboMaxHistoryIdentitySchema, hboMaxFingerprint, hboMaxSourceUrl } from "./hbomax-identity";
import { DisneyPlusHistoryIdentitySchema, disneyPlusFingerprint, disneyPlusSourceUrl } from "./disneyplus-identity";
import { PrimeNavigationSchema, primeNavigationMatches } from "./prime-video-navigation";
import { z } from "zod";
import { HostingTimeEventSchema, LegacyHostingTimeEventSchema } from "./hosting-time";
import {
	MediaIntentSchema,
	HostMediaRevokeSchema,
	SetMediaSeatSchema,
	MediaIntentAckSchema,
	MediaIntentErrorSchema,
	RoomMediaSnapshotSchema,
	MediaSeatResultSchema,
} from "./room-media";
import {
  MAX_DISPLAY_NAME_CHARS,
  MAX_ICE_CANDIDATE_BYTES,
  MAX_PARTICIPANT_ID_CHARS,
  MAX_ROOM_ID_CHARS,
  MAX_SDP_BYTES,
  MAX_SESSION_ID_CHARS,
  MAX_REACTION_EMOJI_CHARS,
  MAX_URL_CHARS,
  MAX_VIDEO_FINGERPRINT_CHARS,
  MAX_WATCH_TITLE_CHARS,
} from "./limits";
import { hasHboMaxHostname, hasDisneyPlusHostname, hasPrimeVideoHostname, hasNetflixHostname, RoomSourceDescriptorSchema } from "./source-url";

const RoomIdSchema = z.string().min(1).max(MAX_ROOM_ID_CHARS);
const ParticipantIdSchema = z.string().min(1).max(MAX_PARTICIPANT_ID_CHARS);
const SessionIdSchema = z.string().min(1).max(MAX_SESSION_ID_CHARS);
const VideoFingerprintSchema = z
	.string()
	.min(1)
	.max(MAX_VIDEO_FINGERPRINT_CHARS);
const UrlSchema = z.string().max(MAX_URL_CHARS).url();
const textEncoder = new TextEncoder();

export const MAX_ROOM_HISTORY_ATTESTATION_CHARS = 4_096;
export const ROOM_HISTORY_OFFLINE_GRACE_SECONDS = 86_400;

export const RoomHistoryAttestationClaimsSchema = z
  .strictObject({
    typ: z.literal("room_history"),
    iss: z.literal("anidachi-worker"),
    aud: z.literal("anidachi-web-history"),
    sub: ParticipantIdSchema,
    roomId: RoomIdSchema,
    participantSessionId: SessionIdSchema,
    roomGeneration: z.number().int().positive(),
    sourceGeneration: z.number().int().positive(),
    iat: z.number().int().nonnegative(),
    exp: z.number().int().positive(),
    jti: z.string().uuid(),
  })
  .refine(
    (claims) => claims.exp === claims.iat + ROOM_HISTORY_OFFLINE_GRACE_SECONDS,
		{
			path: ["exp"],
			message: "Room history authority must use the canonical grace window",
		},
  );

export const RoomHistoryAuthoritySchema = z.strictObject({
  roomId: RoomIdSchema,
  participantSessionId: SessionIdSchema,
  roomGeneration: z.number().int().positive(),
  sourceGeneration: z.number().int().positive(),
  attestation: z
    .string()
    .min(1)
    .max(MAX_ROOM_HISTORY_ATTESTATION_CHARS)
    .regex(/^\S+$/, "Room history authority cannot contain whitespace"),
});

export const VoiceModeSchema = z.enum(["push-to-talk", "open-mic"]);

function boundedUtf8String(maxBytes: number) {
  return z
    .string()
    .min(1)
    .max(maxBytes)
    .refine((value) => textEncoder.encode(value).byteLength <= maxBytes, {
      message: `String exceeds ${maxBytes} UTF-8 bytes`,
    });
}

export const ParticipantSchema = z.object({
  id: ParticipantIdSchema,
	participantSessionId: SessionIdSchema.optional(),
	connected: z.boolean().optional(),
  displayName: z.string().min(1).max(MAX_DISPLAY_NAME_CHARS),
  avatarUrl: UrlSchema.optional(),
  role: z.enum(["host", "viewer"]),
  mediaSeat: z.enum(["none", "joined", "requested"]).default("none"),
  mediaSeatSource: z.enum(["auto", "host"]).optional(),
  cameraEnabled: z.boolean(),
  syncStatus: z.enum(["synced", "behind", "buffering", "unknown"]),
  lastSeenAt: z.number().int().nonnegative(),
});

const CanonicalPlanCodeSchema = z.enum(["free", "plus", "pro"]);
const LegacyPlanCodeSchema = z.enum(["watcher", "nakama", "junkie"]);

// Legacy v1 active wire contract. Do not reinterpret maxMediaSeats as microphone
// grants; standalone room-media.ts v2 contracts are adopted with Worker/consumer cutover.
export const RoomCapabilitiesSchema = z.object({
	hostPlanCode: z
		.union([CanonicalPlanCodeSchema, LegacyPlanCodeSchema])
		.transform((value) => {
    if (value === "watcher") return "free";
    if (value === "nakama") return "plus";
    if (value === "junkie") return "pro";
    return value;
  }),
  maxParticipants: z.number().int().min(1).max(50),
  maxMediaSeats: z.number().int().min(0).max(16),
  canNameRoom: z.boolean(),
  canSendPushInvites: z.boolean(),
});

export const PlaybackStateSchema = z.object({
  videoFingerprint: VideoFingerprintSchema,
  /** Player visit for catalog rooms, including reopening the same title. Wire name retained for existing clients. */
  primePlayerVisit: z.uuid().optional(),
  /** Distinguishes a paused player from a host browsing the Netflix catalog. */
  hostSurface: z.enum(["player", "catalog"]).optional(),
  sourceUrl: UrlSchema.optional(),
  playing: z.boolean(),
  hostTime: z.number().nonnegative(),
  updatedAt: z.number().int().nonnegative(),
  playbackRate: z.number().positive(),
});

export const WatchSourceProviderSchema = z.enum([
	"crunchyroll",
	"youtube",
	"generic",
	"netflix",
	"primevideo",
  "disneyplus",
  "hbomax",
]);

export const WatchSourceDescriptorSchema = z.object({
  provider: WatchSourceProviderSchema,
  // Stable series identifier of the current episode. Prime uses its verified season-one anchor.
  episodeSeriesId: z.string().regex(/^[A-Za-z0-9_-]{1,190}$/).optional(),
  hbomaxIdentity: HboMaxHistoryIdentitySchema.optional(),
  disneyplusIdentity: DisneyPlusHistoryIdentitySchema.optional(),
  primeNavigation: PrimeNavigationSchema.optional(),
  sourceUrl: UrlSchema,
  canonicalUrl: UrlSchema,
  videoFingerprint: VideoFingerprintSchema,
  title: z.string().min(1).max(MAX_WATCH_TITLE_CHARS),
  seriesTitle: z.string().min(1).max(MAX_WATCH_TITLE_CHARS).optional(),
  episodeTitle: z.string().min(1).max(MAX_WATCH_TITLE_CHARS).optional(),
  seasonNumber: z.number().int().min(0).max(1000).optional(),
  episodeNumber: z.number().int().nonnegative().optional(),
  duration: z.number().nonnegative().optional(),
  posterUrl: UrlSchema.optional(),
}).superRefine((source, context) => {
  if (source.episodeSeriesId && !["crunchyroll", "netflix", "primevideo"].includes(source.provider)) {
    context.addIssue({ code: "custom", message: "Unexpected episode series identifier", path: ["episodeSeriesId"] });
  }
  if (source.hbomaxIdentity) {
    const identity = source.hbomaxIdentity;
    const playId = identity.kind === "movie" ? identity.providerPlaybackId : identity.providerEpisodeIdentifier;
    if (source.provider !== "hbomax" || source.sourceUrl !== hboMaxSourceUrl(playId) ||
      source.videoFingerprint !== hboMaxFingerprint(playId)) {
      context.addIssue({ code: "custom", message: "HBO Max identity must match the active playback", path: ["hbomaxIdentity"] });
    }
  }
  if (source.disneyplusIdentity) {
    const identity = source.disneyplusIdentity;
    const playId = identity.kind === "movie" ? identity.providerMovieId : identity.providerEpisodeIdentifier;
    if (source.provider !== "disneyplus" || source.sourceUrl !== disneyPlusSourceUrl(playId) ||
      source.videoFingerprint !== disneyPlusFingerprint(playId)) {
      context.addIssue({ code: "custom", message: "Disney+ identity must match the active playback", path: ["disneyplusIdentity"] });
    }
  }
  if (!primeNavigationMatches(source.primeNavigation,source.sourceUrl,source.provider)) context.addIssue({code:"custom",message:"Prime navigation source mismatch"});
  const hasHboSource = hasHboMaxHostname(source.sourceUrl) ||
    hasHboMaxHostname(source.canonicalUrl) || source.videoFingerprint.startsWith("hbomax|");
  const hasDisneySource = hasDisneyPlusHostname(source.sourceUrl) ||
    hasDisneyPlusHostname(source.canonicalUrl) || source.videoFingerprint.startsWith("disneyplus|");
  const hasNetflixSource = hasNetflixHostname(source.sourceUrl) ||
    hasNetflixHostname(source.canonicalUrl) || source.videoFingerprint.startsWith("netflix|");
  const hasPrimeSource = hasPrimeVideoHostname(source.sourceUrl) ||
    hasPrimeVideoHostname(source.canonicalUrl) || source.videoFingerprint.startsWith("primevideo|");
  if ((source.provider === "disneyplus" || hasDisneySource || source.provider === "hbomax" || hasHboSource || source.provider === "netflix" || hasNetflixSource || source.provider === "primevideo" || hasPrimeSource) && !RoomSourceDescriptorSchema.safeParse({
    provider: source.provider, sourceUrl: source.sourceUrl,
    canonicalUrl: source.canonicalUrl, videoFingerprint: source.videoFingerprint,
  }).success) context.addIssue({ code: "custom", message: "Invalid provider room source", path: ["sourceUrl"] });
});

export const RoomSourcePersistenceCallbackSchema = z.strictObject({
  roomId: RoomIdSchema,
  sourceGeneration: z.number().int().positive(),
  source: RoomSourceDescriptorSchema,
});

export const RoomSourcePersistenceAcknowledgementSchema = z.strictObject({
  ok: z.literal(true),
  outcome: z.enum(["persisted", "stale"]),
  sourceGeneration: z.number().int().positive(),
});

// This receipt settles only the attempted delivery. It makes no claim that
// the video was saved and cannot acknowledge room finalization or usage.
export const EndedRoomSourceReceiptSchema = z.strictObject({
  ok: z.literal(true),
  outcome: z.literal("room_ended"),
  roomId: RoomIdSchema,
  sourceGeneration: z.number().int().positive(),
  endedAt: z.iso.datetime({ offset: true }),
});
export type EndedRoomSourceReceipt = z.infer<typeof EndedRoomSourceReceiptSchema>;

export const ReactionEventSchema = z
  .object({
    id: SessionIdSchema,
    userId: ParticipantIdSchema,
    roomId: RoomIdSchema,
    emoji: z.string().min(1).max(MAX_REACTION_EMOJI_CHARS).optional(),
    effect: z.enum(["atomic-fire"]).optional(),
    text: z.string().min(1).max(140).optional(),
    videoTime: z.number().nonnegative(),
    createdAt: z.number().int().nonnegative(),
  })
  .refine((reaction) => reaction.emoji || reaction.text, {
    message: "Reaction requires emoji or text",
  });

const RoomScopedSchema = z.object({
  roomId: RoomIdSchema,
});

export const RoomEndReasonSchema = z.enum([
  "host_ended",
  "host_disconnected",
  "empty_timeout",
  "quota_exhausted",
	"capability_expired",
	"accounting_unavailable",
]);

const UtcDaySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
		return (
			Number.isFinite(parsed.getTime()) &&
			parsed.toISOString().startsWith(value)
		);
  }, "Invalid UTC day");

/** Worker-owned remaining budget for a frozen Free v2 room at measuredAt.
 * An absent budget is unknown, never permission for client-side termination. */
export const RoomQuotaSnapshotSchema = z.strictObject({
  day: UtcDaySchema,
  remainingSeconds: z.number().int().min(0).max(1800),
  metering: z.boolean(),
  measuredAt: z.number().int().nonnegative(),
});
export type RoomQuotaSnapshot = z.infer<typeof RoomQuotaSnapshotSchema>;

export const RoomUsageSummarySchema = z
	.object({
  day: UtcDaySchema,
		seconds: z
			.number()
			.int()
			.min(0)
			.max(24 * 60 * 60),
	})
	.strict();

export const P2PSessionDescriptionSchema = z.object({
  type: z.enum(["offer", "answer"]),
  sdp: boundedUtf8String(MAX_SDP_BYTES),
});

export const P2PIceCandidateSchema = z.object({
  candidate: boundedUtf8String(MAX_ICE_CANDIDATE_BYTES),
  sdpMid: SessionIdSchema.nullable().optional(),
  sdpMLineIndex: z.number().int().nullable().optional(),
  usernameFragment: SessionIdSchema.nullable().optional(),
});

export const P2PSignalSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("offer"),
    sdp: P2PSessionDescriptionSchema.extend({ type: z.literal("offer") }),
  }),
  z.object({
    kind: z.literal("answer"),
    sdp: P2PSessionDescriptionSchema.extend({ type: z.literal("answer") }),
  }),
  z.object({
    kind: z.literal("ice"),
    candidate: P2PIceCandidateSchema,
  }),
  z.object({
    // Push to talk is active for the lifetime of this publication signal.
    // Open-mic speaking activity is still measured from WebRTC audio levels.
    kind: z.literal("voice-start"),
    voiceMode: VoiceModeSchema.optional(),
  }),
  z.object({
    // The sender no longer expects to publish microphone audio.
    kind: z.literal("voice-stop"),
  }),
  z.object({
    kind: z.literal("renegotiate"),
  }),
  z.object({
    kind: z.literal("restart-ice"),
  }),
  z.object({
    kind: z.literal("bye"),
  }),
]);

const ClientP2PSignalEnvelopeSchema = RoomScopedSchema.extend({
  type: z.literal("P2P_SIGNAL"),
  clientSignalId: SessionIdSchema,
  fromUserId: ParticipantIdSchema,
  // Compatibility bridge: clients may send their current generation hints, but
  // the Worker owns the authoritative values and rewrites them on relay.
  roomGeneration: z.number().int().nonnegative().optional(),
  senderConnectionId: SessionIdSchema,
  senderMediaSessionId: SessionIdSchema.optional(),
  sourceGeneration: z.number().int().nonnegative().optional(),
  toUserId: ParticipantIdSchema,
  signal: P2PSignalSchema,
});

const ServerP2PSignalEnvelopeSchema = ClientP2PSignalEnvelopeSchema.extend({
  roomGeneration: z.number().int().nonnegative(),
  serverReceivedAt: z.number().int().nonnegative(),
  serverSeq: z.number().int().nonnegative(),
  sourceGeneration: z.number().int().nonnegative(),
});

export const ClientEventSchema = z
	.discriminatedUnion("type", [
		MediaIntentSchema,
		HostMediaRevokeSchema,
		SetMediaSeatSchema,
  RoomScopedSchema.extend({
    type: z.literal("PING"),
    sentAt: z.number().int().nonnegative(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("HOSTING_TIME_REQUEST"),
    requestId: z.uuid(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("JOIN"),
    participant: ParticipantSchema,
    videoFingerprint: VideoFingerprintSchema,
    lastSeenP2PServerSeq: z.number().int().nonnegative().optional(),
    // Bound into the Web-issued token before admission. The Worker requires
    // this exact tab session on every initial JOIN and reconnect.
    participantSessionId: SessionIdSchema,
    hostingTimeVersion: z.literal(1).optional(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("HOST_STATE"),
    syncGuests: z.literal(true).optional(),
    state: PlaybackStateSchema,
    source: WatchSourceDescriptorSchema.optional(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("PLAY"),
    byUserId: ParticipantIdSchema,
    at: z.number().nonnegative(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("PAUSE"),
    byUserId: ParticipantIdSchema,
    at: z.number().nonnegative(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("SEEK"),
    byUserId: ParticipantIdSchema,
    to: z.number().nonnegative(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("REACTION"),
    reaction: ReactionEventSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("CAMERA_ON"),
    userId: ParticipantIdSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("CAMERA_OFF"),
    userId: ParticipantIdSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("MEDIA_JOIN_REQUEST"),
    userId: ParticipantIdSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("MEDIA_JOIN_CANCEL"),
    userId: ParticipantIdSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("MEDIA_SEAT_LEAVE"),
    userId: ParticipantIdSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("MEDIA_SEAT_GRANT"),
    targetUserId: ParticipantIdSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("MEDIA_SEAT_REVOKE"),
    targetUserId: ParticipantIdSchema,
  }),
  ClientP2PSignalEnvelopeSchema,
	])
	.superRefine((event, context) => {
  if (event.type === "REACTION" && event.reaction.roomId !== event.roomId) {
    context.addIssue({
      code: "custom",
      message: "Reaction room must match event room",
      path: ["reaction", "roomId"],
    });
  }
});

export const ServerEventSchema = z.discriminatedUnion("type", [
	HostingTimeEventSchema,
	LegacyHostingTimeEventSchema,
	MediaSeatResultSchema,
	MediaIntentAckSchema,
	MediaIntentErrorSchema,
	RoomMediaSnapshotSchema,
  RoomScopedSchema.extend({
    type: z.literal("ROOM_ENDED"),
    endedAt: z.number().int().nonnegative(),
    reason: RoomEndReasonSchema,
    // Additive display context; old clients keep the existing terminal reason.
    hostingCutover: z.literal(true).optional(),
  }).refine(event => !event.hostingCutover || event.reason === "capability_expired", {
    path: ["hostingCutover"], message: "Hosting cutover requires capability expiry",
  }),
  RoomScopedSchema.extend({
    type: z.literal("PONG"),
    sentAt: z.number().int().nonnegative(),
    serverTime: z.number().int().nonnegative(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("ROOM_SNAPSHOT"),
    roomGeneration: z.number().int().nonnegative(),
    serverSeq: z.number().int().nonnegative(),
    sourceGeneration: z.number().int().nonnegative(),
    participants: z.array(ParticipantSchema),
    p2pResyncRequired: z.boolean().optional(),
    roomUsage: RoomUsageSummarySchema.optional(),
    quota: RoomQuotaSnapshotSchema.optional(),
    capabilities: RoomCapabilitiesSchema.optional(),
    hostState: PlaybackStateSchema.optional(),
    source: WatchSourceDescriptorSchema.optional(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("SOURCE_CHANGED"),
    roomGeneration: z.number().int().nonnegative(),
    sourceGeneration: z.number().int().nonnegative(),
    serverSeq: z.number().int().nonnegative(),
    serverReceivedAt: z.number().int().nonnegative(),
    source: WatchSourceDescriptorSchema,
    previousSource: WatchSourceDescriptorSchema.optional(),
    hostState: PlaybackStateSchema,
  }),
  RoomHistoryAuthoritySchema.extend({
    type: z.literal("ROOM_HISTORY_AUTHORITY"),
  }),
  z.object({
    type: z.literal("PARTICIPANT_JOINED"),
    participant: ParticipantSchema,
  }),
  z.object({
    type: z.literal("PARTICIPANT_LEFT"),
    participant: ParticipantSchema,
  }),
  z.object({
    type: z.literal("HOST_STATE"),
    syncGuests: z.literal(true).optional(),
    state: PlaybackStateSchema,
  }),
  RoomScopedSchema.extend({
    type: z.literal("PLAY"),
    byUserId: ParticipantIdSchema,
    at: z.number().nonnegative(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("PAUSE"),
    byUserId: ParticipantIdSchema,
    at: z.number().nonnegative(),
  }),
  RoomScopedSchema.extend({
    type: z.literal("SEEK"),
    byUserId: ParticipantIdSchema,
    to: z.number().nonnegative(),
  }),
  z.object({
    type: z.literal("REACTION"),
    reaction: ReactionEventSchema,
  }),
  z.object({
    type: z.literal("ERROR"),
    code: z.string().min(1),
    message: z.string().min(1),
  }),
  ServerP2PSignalEnvelopeSchema,
]);

export type Participant = z.infer<typeof ParticipantSchema>;
export type RoomCapabilities = z.infer<typeof RoomCapabilitiesSchema>;
export type PlaybackState = z.infer<typeof PlaybackStateSchema>;
export type WatchSourceDescriptor = z.infer<typeof WatchSourceDescriptorSchema>;
export type RoomSourceDescriptor = z.infer<typeof RoomSourceDescriptorSchema>;
export type RoomSourcePersistenceCallback = z.infer<
	typeof RoomSourcePersistenceCallbackSchema
>;
export type RoomSourcePersistenceAcknowledgement = z.infer<
	typeof RoomSourcePersistenceAcknowledgementSchema
>;
export type ReactionEvent = z.infer<typeof ReactionEventSchema>;
export type P2PSessionDescription = z.infer<typeof P2PSessionDescriptionSchema>;
export type P2PIceCandidate = z.infer<typeof P2PIceCandidateSchema>;
export type P2PSignal = z.infer<typeof P2PSignalSchema>;
export type VoiceMode = z.infer<typeof VoiceModeSchema>;
export type RoomHistoryAuthority = z.infer<typeof RoomHistoryAuthoritySchema>;
export type RoomHistoryAttestationClaims = z.infer<
	typeof RoomHistoryAttestationClaimsSchema
>;
export type ClientEvent = z.infer<typeof ClientEventSchema>;
export type ServerEvent = z.infer<typeof ServerEventSchema>;
export type RoomEndReason = z.infer<typeof RoomEndReasonSchema>;
export type RoomUsageSummary = z.infer<typeof RoomUsageSummarySchema>;
export type RoomEndedEvent = Extract<ServerEvent, { type: "ROOM_ENDED" }>;

export function parseClientEvent(value: unknown): ClientEvent {
  return ClientEventSchema.parse(value);
}

export function parseServerEvent(value: unknown): ServerEvent {
  return ServerEventSchema.parse(value);
}
