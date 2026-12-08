import { type AccountReadBudget, readAccountRow } from "./account-read";
import { createHash, randomBytes, randomUUID } from "crypto";
import type { RecentPerson } from "@anidachi/protocol";
import { db, getUserById, getUserIdentityById, type RoomRow, type UserRow } from "./db";
import { getPlanEntitlements } from "./plan-entitlements";

const UNIQUE_VIOLATION = "23505";
const HANDLE_PATTERN = /^[a-z0-9_]{3,24}$/;
const ACTIVE_FRIEND_INVITE_LINK_LIMIT = 20;
const FRIEND_INVITE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{24,128}$/;
const FRIEND_INVITE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type FriendshipStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "blocked"
  | "removed";

export type ProfileRow = {
  user_id: string;
  handle: string | null;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

type ProfileDisplayRow = Pick<ProfileRow, "user_id" | "handle" | "display_name" | "avatar_url">;
type UserDisplayRow = Pick<UserRow, "id" | "display_name" | "avatar_url">;
const PROFILE_DISPLAY_COLUMNS = "user_id,handle,display_name,avatar_url";

export type FriendshipRow = {
  id: string;
  requester_user_id: string;
  addressee_user_id: string;
  status: FriendshipStatus;
  blocked_by_user_id: string | null;
  requested_at: string;
  responded_at: string | null;
  updated_at: string;
};

export type RecentPeopleHiddenRow = {
  user_id: string;
  hidden_user_id: string;
  hidden_at: string;
};

type RecentPeopleEvidenceRow = {
  other_user_id: string;
  last_room_id: string;
  last_watched_at: string;
};

export type FriendGroupRow = {
  id: string;
  owner_user_id: string;
  name: string;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type FriendGroupCreateOutcomeRow = {
  outcome: "created" | "existing" | "limit_reached";
  group_id: string | null;
  group_owner_user_id: string | null;
  group_name: string | null;
  group_archived_at: string | null;
  group_created_at: string | null;
  group_updated_at: string | null;
};

export type RoomInviteCreateOutcomeRow = {
  outcome: "created" | "existing";
  invite_id: string | null;
};

export type RoomInviteResponseOutcomeRow = {
  outcome:
    | "accepted"
    | "declined"
    | "already_resolved"
    | "room_ended"
    | "friendship_required"
    | "not_found";
  invite_id: string;
  room_id: string | null;
  recipient_status: InviteRecipientStatus | null;
  responded_at: string | null;
  missed_at: string | null;
};

export type FriendGroupMemberRow = {
  group_id: string;
  friend_user_id: string;
  added_at: string;
};

export type InviteTargetKind = "direct" | "group";
export type InviteRecipientStatus = "pending" | "accepted" | "declined" | "expired";

export type RoomInviteRow = {
  id: string;
  room_id: string;
  sender_user_id: string;
  target_kind: InviteTargetKind;
  target_group_id: string | null;
  message: string | null;
  room_title: string | null;
  source_url: string | null;
  video_fingerprint: string | null;
  created_at: string;
  expires_at: string;
};

export type RoomInviteRecipientRow = {
  invite_id: string;
  recipient_user_id: string;
  status: InviteRecipientStatus;
  created_at: string;
  updated_at: string;
  responded_at: string | null;
};

type SentRoomInviteLifecycleRow = RoomInviteRow & {
  room: Pick<RoomRow, "room_id" | "status" | "ended_at">;
  recipients: RoomInviteRecipientRow[];
};

export type FriendInviteLinkRow = {
  id: string;
  sender_user_id: string;
  token_hash: string;
  created_at: string;
  expires_at: string;
  accepted_at: string | null;
  accepted_by_user_id: string | null;
  revoked_at: string | null;
};

export type PublicProfile = {
  userId: string;
  handle: string | null;
  displayName: string;
  avatarUrl: string | null;
};

export type FriendListItem = {
  friendshipId: string;
  user: PublicProfile;
  status: FriendshipStatus;
  direction: "incoming" | "outgoing" | "mutual" | "blocked-by-me" | "blocked-me";
  requestedAt: string;
  respondedAt: string | null;
  updatedAt: string;
};

export type FriendInviteLink = {
  token: string;
  url: string;
  expiresAt: string;
};

export type FriendInvitePreview = {
  alreadyFriends: boolean;
  token: string;
  sender: PublicProfile;
  createdAt: string;
  expiresAt: string;
};

export type FriendGroup = {
  id: string;
  name: string;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  members: Array<{
    user: PublicProfile;
    addedAt: string;
  }>;
};

export type RoomInvite = {
  id: string;
  roomId: string;
  sender: PublicProfile;
  targetKind: InviteTargetKind;
  targetGroupId: string | null;
  message: string | null;
  roomTitle: string | null;
  sourceUrl: string | null;
  videoFingerprint: string | null;
  createdAt: string;
  expiresAt: string;
  recipients: Array<{
    user: PublicProfile;
    status: InviteRecipientStatus;
    updatedAt: string;
    respondedAt: string | null;
  }>;
};

export function normalizeHandle(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  return HANDLE_PATTERN.test(normalized) ? normalized : null;
}

export function cleanDisplayName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (!cleaned) return null;
  return cleaned.slice(0, 80);
}

export function cleanGroupName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (!cleaned) return null;
  return cleaned.slice(0, 80);
}

export function cleanInviteMessage(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (!cleaned) return null;
  return cleaned.slice(0, 180);
}

export function friendshipPairKey(userA: string, userB: string): [string, string] {
  return userA < userB ? [userA, userB] : [userB, userA];
}

export function isRecentRelationshipEligible(status: FriendshipStatus | undefined): boolean {
  return status === undefined || status === "declined" || status === "removed";
}

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function cleanFriendInviteToken(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const token = value.trim();
  return FRIEND_INVITE_TOKEN_PATTERN.test(token) ? token : null;
}

function assertUuid(value: string, label: string): void {
  if (!isUuid(value)) throw new SocialApiError(400, `Invalid ${label}`);
}

function generateFriendInviteToken(): string {
  return randomBytes(32).toString("base64url");
}

function hashFriendInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function friendInviteExpired(invite: Pick<FriendInviteLinkRow, "expires_at">): boolean {
  return new Date(invite.expires_at).getTime() <= Date.now();
}

export function publicProfileFromRows(
  userId: string,
  profile: ProfileDisplayRow | null | undefined,
  user: Pick<UserRow, "display_name" | "avatar_url"> | null | undefined
): PublicProfile {
  return {
    userId,
    handle: profile?.handle ?? null,
    displayName: profile?.display_name ?? user?.display_name ?? "AniDachi user",
    avatarUrl: profile?.avatar_url ?? user?.avatar_url ?? null,
  };
}

function otherUserId(viewerUserId: string, friendship: FriendshipRow): string {
  return friendship.requester_user_id === viewerUserId
    ? friendship.addressee_user_id
    : friendship.requester_user_id;
}

function directionFor(viewerUserId: string, friendship: FriendshipRow): FriendListItem["direction"] {
  if (friendship.status === "accepted") return "mutual";
  if (friendship.status === "blocked") {
    return friendship.blocked_by_user_id === viewerUserId ? "blocked-by-me" : "blocked-me";
  }
  return friendship.requester_user_id === viewerUserId ? "outgoing" : "incoming";
}

async function getProfilesByUserIds(userIds: string[]): Promise<Map<string, ProfileDisplayRow>> {
  if (userIds.length === 0) return new Map();
  const { data, error } = await db()
    .from("profiles")
    .select(PROFILE_DISPLAY_COLUMNS)
    .in("user_id", Array.from(new Set(userIds)));
  if (error) throw new Error(`Failed to load profiles: ${error.message}`);
  return new Map(((data as ProfileDisplayRow[] | null) ?? []).map((row) => [row.user_id, row]));
}

async function getUsersByIds(userIds: string[]): Promise<Map<string, UserDisplayRow>> {
  if (userIds.length === 0) return new Map();
  const { data, error } = await db()
    .from("users")
    .select("id,display_name,avatar_url")
    .in("id", Array.from(new Set(userIds)));
  if (error) throw new Error(`Failed to load users: ${error.message}`);
  return new Map(((data as UserDisplayRow[] | null) ?? []).map((row) => [row.id, row]));
}

export async function ensureProfileForUser(
  userId: string,
  // Only a user already read by the server in this request, never request-body data.
  loadedUser?: Pick<UserRow, "id" | "display_name" | "avatar_url">,
  budget?: AccountReadBudget,
): Promise<ProfileDisplayRow | null> {
  if (loadedUser && loadedUser.id !== userId) throw new Error("Loaded user ID mismatch");
  const user = loadedUser ?? await getUserIdentityById(userId, budget);
  if (!user) return null;

  const { data: existing, error: readError } = await readAccountRow("profile", user.id, (signal) => {
    const query = db().from("profiles").select(PROFILE_DISPLAY_COLUMNS).eq("user_id", user.id);
    return signal ? query.abortSignal(signal).maybeSingle().retry(false) : query.maybeSingle();
  }, budget);
  if (readError) throw new Error(`Failed to load profile: ${readError.message}`);

  if (existing) {
    const profile = existing as ProfileDisplayRow;
    const updates: Partial<ProfileRow> = {};
    if (!profile.avatar_url && user.avatar_url) updates.avatar_url = user.avatar_url;

    if (Object.keys(updates).length === 0) return profile;

    const { data, error } = await db()
      .from("profiles")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .select(PROFILE_DISPLAY_COLUMNS)
      .single();
    if (error) throw new Error(`Failed to ensure profile: ${error.message}`);
    return data as ProfileDisplayRow;
  }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const { data, error } = await db()
      .from("profiles")
      .insert({
        user_id: user.id,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
      })
      .select(PROFILE_DISPLAY_COLUMNS)
      .single();
    if (!error) return data as ProfileDisplayRow;
    if (error.code !== UNIQUE_VIOLATION) {
      throw new Error(`Failed to ensure profile: ${error.message}`);
    }
    const existingProfile = await ensureProfileForUser(userId, user, budget);
    if (existingProfile) return existingProfile;
  }

  throw new Error("Failed to ensure profile");
}

export async function updateOwnProfile(params: {
  userId: string;
  displayName?: string;
  handle?: string | null;
  avatarUrl?: string | null;
}): Promise<PublicProfile> {
  await ensureProfileForUser(params.userId);

  const profileUpdates: Partial<ProfileRow> = {
    updated_at: new Date().toISOString(),
  };
  const userUpdates: Partial<Pick<UserRow, "display_name" | "avatar_url">> = {};

  if (params.displayName !== undefined) {
    profileUpdates.display_name = params.displayName;
    userUpdates.display_name = params.displayName;
  }
  if (params.handle !== undefined) profileUpdates.handle = params.handle;
  if (params.avatarUrl !== undefined) {
    profileUpdates.avatar_url = params.avatarUrl;
    userUpdates.avatar_url = params.avatarUrl;
  }

  const { data, error } = await db()
    .from("profiles")
    .update(profileUpdates)
    .eq("user_id", params.userId)
    .select()
    .single();
  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      throw new SocialApiError(409, "Handle is already taken");
    }
    throw new Error(`Failed to update profile: ${error.message}`);
  }

  if (Object.keys(userUpdates).length > 0) {
    const { error: userError } = await db()
      .from("users")
      .update(userUpdates)
      .eq("id", params.userId);
    if (userError) throw new Error(`Failed to update user profile: ${userError.message}`);
  }

  return publicProfileFromRows(params.userId, data as ProfileRow, null);
}

async function getFriendshipBetween(
  userA: string,
  userB: string
): Promise<FriendshipRow | null> {
  const { data, error } = await db()
    .from("friendships")
    .select("*")
    .or(
      `and(requester_user_id.eq.${userA},addressee_user_id.eq.${userB}),and(requester_user_id.eq.${userB},addressee_user_id.eq.${userA})`
    )
    .maybeSingle();
  if (error) throw new Error(`Failed to load friendship: ${error.message}`);
  return (data as FriendshipRow | null) ?? null;
}

export class SocialApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export function friendRequestConflictResolution(
  requesterUserId: string,
  friendship: FriendshipRow,
): "return-current" | "accept-reciprocal" | "blocked" {
  if (
    friendship.requester_user_id !== requesterUserId &&
    friendship.addressee_user_id !== requesterUserId
  ) {
    throw new Error("Friendship does not include requester");
  }
  if (friendship.status === "blocked") return "blocked";
  if (
    friendship.status === "pending" &&
    friendship.addressee_user_id === requesterUserId
  ) {
    return "accept-reciprocal";
  }
  return "return-current";
}

export function resolveFriendRequestTransitionReread(
  viewerUserId: string,
  friendship: FriendshipRow | null,
  expectedStatus: "accepted" | "declined",
): FriendshipRow {
  if (!friendship) throw new SocialApiError(404, "Friend request not found");
  if (friendship.addressee_user_id !== viewerUserId) {
    throw new SocialApiError(403, "Only the addressee can respond to this request");
  }
  if (friendship.status !== expectedStatus) {
    throw new SocialApiError(409, "Friend request was already resolved");
  }
  return friendship;
}

export function resolveFriendGroupCreateOutcome(
  result: FriendGroupCreateOutcomeRow | null,
  plan: string,
): FriendGroupRow {
  if (result?.outcome === "limit_reached") {
    throw new SocialApiError(403, `Group limit reached for ${plan}`);
  }
  if (
    !result ||
    (result.outcome !== "created" && result.outcome !== "existing") ||
    !result.group_id ||
    !result.group_owner_user_id ||
    !result.group_name ||
    !result.group_created_at ||
    !result.group_updated_at
  ) {
    throw new Error("Failed to create group: invalid database response");
  }
  return {
    id: result.group_id,
    owner_user_id: result.group_owner_user_id,
    name: result.group_name,
    archived_at: result.group_archived_at,
    created_at: result.group_created_at,
    updated_at: result.group_updated_at,
  };
}

export function resolveRoomInviteCreateOutcome(
  result: RoomInviteCreateOutcomeRow | null,
): { inviteId: string; created: boolean } {
  if (
    !result ||
    (result.outcome !== "created" && result.outcome !== "existing") ||
    !result.invite_id ||
    !isUuid(result.invite_id)
  ) {
    throw new Error("Failed to create invite: invalid database response");
  }
  return {
    inviteId: result.invite_id,
    created: result.outcome === "created",
  };
}

export function resolveRoomInviteResponseOutcome(
  result: RoomInviteResponseOutcomeRow | null,
  action: "accept" | "decline",
  expectedInviteId: string,
): { recipientStatus: "accepted" | "declined" } {
  const invalidResponse = () => {
    throw new Error("Failed to respond to invite: invalid database response");
  };
  if (
    !result ||
    typeof result.invite_id !== "string" ||
    !isUuid(result.invite_id) ||
    result.invite_id !== expectedInviteId ||
    !validNullableTimestamp(result.responded_at) ||
    !validNullableTimestamp(result.missed_at)
  ) {
    return invalidResponse();
  }

  if (result.outcome === "not_found") {
    if (
      result.room_id !== null ||
      result.recipient_status !== null ||
      result.responded_at !== null ||
      result.missed_at !== null
    ) {
      return invalidResponse();
    }
    throw new SocialApiError(404, "Invite not found");
  }
  if (typeof result.room_id !== "string" || result.room_id.trim().length === 0) {
    return invalidResponse();
  }

  if (result.outcome === "accepted") {
    if (
      action !== "accept" ||
      result.recipient_status !== "accepted" ||
      result.responded_at === null ||
      result.missed_at !== null
    ) {
      return invalidResponse();
    }
    return { recipientStatus: "accepted" };
  }
  if (result.outcome === "declined") {
    if (
      action !== "decline" ||
      result.recipient_status !== "declined" ||
      result.responded_at === null ||
      result.missed_at !== null
    ) {
      return invalidResponse();
    }
    return { recipientStatus: "declined" };
  }
  if (result.outcome === "already_resolved") {
    if (
      !["accepted", "declined"].includes(result.recipient_status ?? "") ||
      result.responded_at === null ||
      result.missed_at !== null
    ) {
      return invalidResponse();
    }
    throw new SocialApiError(409, "Invite was already resolved");
  }
  if (result.outcome === "room_ended") {
    if (
      !(
        (result.recipient_status === "expired" &&
          result.responded_at === null &&
          result.missed_at !== null) ||
        (result.recipient_status === "accepted" &&
          result.responded_at !== null &&
          result.missed_at === null)
      )
    ) {
      return invalidResponse();
    }
    throw new SocialApiError(410, "Room has ended");
  }
  if (result.outcome === "friendship_required") {
    if (
      action !== "accept" ||
      !(
        (result.recipient_status === "pending" && result.responded_at === null) ||
        (result.recipient_status === "accepted" && result.responded_at !== null)
      ) ||
      result.missed_at !== null
    ) {
      return invalidResponse();
    }
    throw new SocialApiError(403, "This invite is no longer available");
  }
  return invalidResponse();
}

function validNullableTimestamp(value: unknown): value is string | null {
  return value === null || (typeof value === "string" && Number.isFinite(Date.parse(value)));
}

export function roomInviteRecipientLifecycleStatus(input: {
  recipientStatus: InviteRecipientStatus;
  respondedAt: string | null;
  roomStatus: RoomRow["status"];
}): InviteRecipientStatus {
  if (input.recipientStatus === "accepted" || input.recipientStatus === "declined") {
    return input.recipientStatus;
  }
  if (input.recipientStatus === "expired" && input.respondedAt !== null) {
    return "declined";
  }
  return input.roomStatus === "ended" ? "expired" : "pending";
}

export function roomInviteCreateError(message: string): SocialApiError | null {
  const mappings: Array<[string, number, string]> = [
    ["room_invite_request_id_conflict", 409, "Invite request id is already in use"],
    ["room_invite_rate_limit", 429, "Too many invite requests. Try again shortly"],
    ["room_invite_room_not_found", 404, "Room not found"],
    ["room_invite_host_required", 403, "Only the host can invite people to this room"],
    ["room_invite_room_ended", 409, "Ended rooms cannot receive new invites"],
    ["room_invite_group_not_found", 404, "Group not found"],
    ["room_invite_group_archived", 409, "Archived groups cannot be invited"],
    ["room_invite_recipient_forbidden", 403, "Direct invites can target accepted friends only"],
    ["room_invite_self_recipient", 400, "Cannot invite yourself"],
    ["room_invite_no_recipients", 400, "Invite has no eligible recipients"],
    ["room_invite_already_in_room", 409, "These people are already in this room or joining it"],
    ["room_invite_recipient_limit", 400, "Invite can target at most 100 people"],
    ["room_invite_target_invalid", 400, "Provide either recipientUserIds or groupId"],
    ["room_invite_message_invalid", 400, "Invite message is invalid"],
    ["room_invite_request_invalid", 400, "Invite request is invalid"],
  ];
  const mapping = mappings.find(([code]) => message.includes(code));
  return mapping ? new SocialApiError(mapping[1], mapping[2]) : null;
}

export async function listFriends(viewerUserId: string): Promise<{
  friends: FriendListItem[];
  incomingRequests: FriendListItem[];
  outgoingRequests: FriendListItem[];
  blocked: FriendListItem[];
}> {
  await ensureProfileForUser(viewerUserId);

  const { data, error } = await db()
    .from("friendships")
    .select("*")
    .or(`requester_user_id.eq.${viewerUserId},addressee_user_id.eq.${viewerUserId}`)
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`Failed to list friendships: ${error.message}`);

  const friendships = (data as FriendshipRow[] | null) ?? [];
  const otherIds = friendships.map((friendship) => otherUserId(viewerUserId, friendship));
  const [profiles, users] = await Promise.all([
    getProfilesByUserIds(otherIds),
    getUsersByIds(otherIds),
  ]);

  const toItem = (friendship: FriendshipRow): FriendListItem => {
    const userId = otherUserId(viewerUserId, friendship);
    return {
      friendshipId: friendship.id,
      user: publicProfileFromRows(userId, profiles.get(userId), users.get(userId)),
      status: friendship.status,
      direction: directionFor(viewerUserId, friendship),
      requestedAt: friendship.requested_at,
      respondedAt: friendship.responded_at,
      updatedAt: friendship.updated_at,
    };
  };

  return {
    friends: friendships.filter((row) => row.status === "accepted").map(toItem),
    incomingRequests: friendships
      .filter((row) => row.status === "pending" && row.addressee_user_id === viewerUserId)
      .map(toItem),
    outgoingRequests: friendships
      .filter((row) => row.status === "pending" && row.requester_user_id === viewerUserId)
      .map(toItem),
    blocked: friendships.filter((row) => row.status === "blocked").map(toItem),
  };
}

export async function sendFriendRequest(params: {
  requesterUserId: string;
  addresseeUserId: string;
}): Promise<{ request: FriendListItem; created: boolean }> {
  assertUuid(params.requesterUserId, "requesterUserId");
  assertUuid(params.addresseeUserId, "addresseeUserId");

  if (params.requesterUserId === params.addresseeUserId) {
    throw new SocialApiError(400, "Cannot send a friend request to yourself");
  }

  const [requester, addressee] = await Promise.all([
    ensureProfileForUser(params.requesterUserId),
    ensureProfileForUser(params.addresseeUserId),
  ]);
  if (!requester || !addressee) throw new SocialApiError(404, "User not found");

  const existing = await getFriendshipBetween(
    params.requesterUserId,
    params.addresseeUserId
  );

  if (existing?.status === "blocked") {
    throw new SocialApiError(403, "This relationship is blocked");
  }
  if (existing?.status === "accepted") {
    return {
      request: await itemForFriendship(params.requesterUserId, existing),
      created: false,
    };
  }
  if (
    existing?.status === "pending" &&
    existing.addressee_user_id === params.requesterUserId
  ) {
    return {
      request: await acceptFriendRequest(params.requesterUserId, existing.id),
      created: false,
    };
  }
  if (existing?.status === "pending") {
    return {
      request: await itemForFriendship(params.requesterUserId, existing),
      created: false,
    };
  }

  const now = new Date().toISOString();
  const payload = {
    requester_user_id: params.requesterUserId,
    addressee_user_id: params.addresseeUserId,
    status: "pending" as FriendshipStatus,
    blocked_by_user_id: null,
    requested_at: now,
    responded_at: null,
    updated_at: now,
  };

  const result = existing
    ? await db()
        .from("friendships")
        .update(payload)
        .eq("id", existing.id)
        .in("status", ["declined", "removed"])
        .select()
        .maybeSingle()
    : await db().from("friendships").insert(payload).select().single();
  const { data, error } = result;
  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      const canonical = await getFriendshipBetween(
        params.requesterUserId,
        params.addresseeUserId,
      );
      if (!canonical) {
        throw new Error("Failed to resolve concurrent friend request");
      }
      const resolution = friendRequestConflictResolution(
        params.requesterUserId,
        canonical,
      );
      if (resolution === "blocked") {
        throw new SocialApiError(403, "This relationship is blocked");
      }
      if (resolution === "accept-reciprocal") {
        return {
          request: await acceptFriendRequest(params.requesterUserId, canonical.id),
          created: false,
        };
      }
      return {
        request: await itemForFriendship(params.requesterUserId, canonical),
        created: false,
      };
    }
    throw new Error(`Failed to send friend request: ${error.message}`);
  }
  if (!data && existing) {
    const canonical = await getFriendshipBetween(
      params.requesterUserId,
      params.addresseeUserId,
    );
    if (!canonical) throw new Error("Failed to resolve concurrent friend request");
    const resolution = friendRequestConflictResolution(params.requesterUserId, canonical);
    if (resolution === "blocked") {
      throw new SocialApiError(403, "This relationship is blocked");
    }
    if (resolution === "accept-reciprocal") {
      return {
        request: await acceptFriendRequest(params.requesterUserId, canonical.id),
        created: false,
      };
    }
    return {
      request: await itemForFriendship(params.requesterUserId, canonical),
      created: false,
    };
  }
  return {
    request: await itemForFriendship(params.requesterUserId, data as FriendshipRow),
    created: true,
  };
}

export async function createFriendInviteLink(params: {
  senderUserId: string;
  origin: string;
}): Promise<FriendInviteLink> {
  assertUuid(params.senderUserId, "senderUserId");
  const sender = await ensureProfileForUser(params.senderUserId);
  if (!sender) throw new SocialApiError(404, "User not found");
  await assertActiveFriendInviteLinkLimit(params.senderUserId);

  const expiresAt = new Date(Date.now() + FRIEND_INVITE_TTL_MS).toISOString();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const token = generateFriendInviteToken();
    const { error } = await db().from("friend_invite_links").insert({
      sender_user_id: params.senderUserId,
      token_hash: hashFriendInviteToken(token),
      expires_at: expiresAt,
    });

    if (!error) {
      return {
        token,
        url: new URL(`/friend/invite/${token}`, params.origin).toString(),
        expiresAt,
      };
    }

    if (error.code !== UNIQUE_VIOLATION) {
      throw new Error(`Failed to create friend invite link: ${error.message}`);
    }
  }

  throw new Error("Failed to create a unique friend invite link");
}

async function assertActiveFriendInviteLinkLimit(senderUserId: string): Promise<void> {
  const { count, error } = await db()
    .from("friend_invite_links")
    .select("id", { count: "exact", head: true })
    .eq("sender_user_id", senderUserId)
    .is("accepted_at", null)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString());
  if (error) {
    throw new Error(`Failed to count active friend invite links: ${error.message}`);
  }
  if ((count ?? 0) >= ACTIVE_FRIEND_INVITE_LINK_LIMIT) {
    throw new SocialApiError(429, "Too many active friend invite links");
  }
}

export async function getFriendInvitePreview(tokenValue: string, viewerUserId?: string): Promise<FriendInvitePreview> {
  const token = cleanFriendInviteToken(tokenValue);
  if (!token) throw new SocialApiError(404, "Friend invite not found");

  const invite = await getFriendInviteLinkByToken(token);
  if (!invite || invite.revoked_at) throw new SocialApiError(404, "Friend invite not found");
  if (invite.accepted_at) {
    const friendship = viewerUserId === invite.accepted_by_user_id
      ? await getFriendshipBetween(viewerUserId, invite.sender_user_id) : null;
    if (friendship?.status !== "accepted") throw new SocialApiError(409, "This invite has already been used. Ask for a new link.");
  } else if (friendInviteExpired(invite)) {
    throw new SocialApiError(410, "This invite has expired. Ask for a new link.");
  }

  const user = await getUserIdentityById(invite.sender_user_id);
  if (!user) throw new SocialApiError(404, "Friend invite sender not found");
  const profile = await ensureProfileForUser(invite.sender_user_id, user);

  const relationship = viewerUserId && viewerUserId !== invite.sender_user_id
    ? await getFriendshipBetween(viewerUserId, invite.sender_user_id) : null;
  return {
    alreadyFriends: relationship?.status === "accepted",
    token,
    sender: publicProfileFromRows(invite.sender_user_id, profile, user),
    createdAt: invite.created_at,
    expiresAt: invite.expires_at,
  };
}

export async function acceptFriendInviteLink(params: {
  viewerUserId: string;
  token: string;
}): Promise<FriendListItem> {
  assertUuid(params.viewerUserId, "viewerUserId");
  const token = cleanFriendInviteToken(params.token);
  if (!token) throw new SocialApiError(404, "Friend invite not found");

  const { data, error } = await db().rpc("accept_friend_link_v1", {
    p_token_hash: hashFriendInviteToken(token),
    p_viewer_user_id: params.viewerUserId,
  });
  if (error) throw socialEditorError(error.message);
  const friendship = (Array.isArray(data) ? data[0] : data) as FriendshipRow | null;
  if (!friendship) throw new Error("Friend invite returned no friendship");
  return itemForFriendship(params.viewerUserId, friendship);
}

async function getFriendInviteLinkByToken(token: string): Promise<FriendInviteLinkRow | null> {
  const { data, error } = await db()
    .from("friend_invite_links")
    .select("*")
    .eq("token_hash", hashFriendInviteToken(token))
    .maybeSingle();
  if (error) throw new Error(`Failed to load friend invite link: ${error.message}`);
  return (data as FriendInviteLinkRow | null) ?? null;
}

export async function acceptFriendRequest(
  viewerUserId: string,
  friendshipId: string
): Promise<FriendListItem> {
  assertUuid(viewerUserId, "viewerUserId");
  assertUuid(friendshipId, "requestId");
  const now = new Date().toISOString();
  const { data, error } = await db()
    .from("friendships")
    .update({
      status: "accepted",
      responded_at: now,
      updated_at: now,
    })
    .eq("id", friendshipId)
    .eq("addressee_user_id", viewerUserId)
    .eq("status", "pending")
    .select()
    .maybeSingle();
  if (error) throw new Error(`Failed to accept friend request: ${error.message}`);
  const canonical = data
    ? data as FriendshipRow
    : resolveFriendRequestTransitionReread(
        viewerUserId,
        await getFriendshipById(friendshipId),
        "accepted",
      );
  return itemForFriendship(viewerUserId, canonical);
}

export async function declineFriendRequest(
  viewerUserId: string,
  friendshipId: string
): Promise<FriendListItem> {
  assertUuid(viewerUserId, "viewerUserId");
  assertUuid(friendshipId, "requestId");
  const now = new Date().toISOString();
  const { data, error } = await db()
    .from("friendships")
    .update({
      status: "declined",
      responded_at: now,
      updated_at: now,
    })
    .eq("id", friendshipId)
    .eq("addressee_user_id", viewerUserId)
    .eq("status", "pending")
    .select()
    .maybeSingle();
  if (error) throw new Error(`Failed to decline friend request: ${error.message}`);
  const canonical = data
    ? data as FriendshipRow
    : resolveFriendRequestTransitionReread(
        viewerUserId,
        await getFriendshipById(friendshipId),
        "declined",
      );
  return itemForFriendship(viewerUserId, canonical);
}

export async function removeFriendship(
  viewerUserId: string,
  otherUserIdValue: string
): Promise<void> {
  assertUuid(viewerUserId, "viewerUserId");
  assertUuid(otherUserIdValue, "userId");
  const friendship = await getFriendshipBetween(viewerUserId, otherUserIdValue);
  if (!friendship) return;
  if (
    friendship.requester_user_id !== viewerUserId &&
    friendship.addressee_user_id !== viewerUserId
  ) {
    throw new SocialApiError(403, "Cannot remove this relationship");
  }
  if (friendship.status === "blocked") {
    throw new SocialApiError(409, "Blocked relationships cannot be removed here");
  }

  const { error } = await db()
    .from("friendships")
    .update({
      status: "removed",
      blocked_by_user_id: null,
      responded_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", friendship.id);
  if (error) throw new Error(`Failed to remove friendship: ${error.message}`);
}

export async function blockUser(
  viewerUserId: string,
  blockedUserId: string
): Promise<FriendListItem> {
  assertUuid(viewerUserId, "viewerUserId");
  assertUuid(blockedUserId, "userId");
  if (viewerUserId === blockedUserId) {
    throw new SocialApiError(400, "Cannot block yourself");
  }
  const [viewer, target] = await Promise.all([
    ensureProfileForUser(viewerUserId),
    ensureProfileForUser(blockedUserId),
  ]);
  if (!viewer || !target) throw new SocialApiError(404, "User not found");

  const existing = await getFriendshipBetween(viewerUserId, blockedUserId);
  const now = new Date().toISOString();
  const payload = {
    requester_user_id: viewerUserId,
    addressee_user_id: blockedUserId,
    status: "blocked" as FriendshipStatus,
    blocked_by_user_id: viewerUserId,
    responded_at: now,
    updated_at: now,
  };
  const query = existing
    ? db().from("friendships").update(payload).eq("id", existing.id)
    : db().from("friendships").insert({ ...payload, requested_at: now });

  const { data, error } = await query.select().single();
  if (error) throw new Error(`Failed to block user: ${error.message}`);
  return itemForFriendship(viewerUserId, data as FriendshipRow);
}

export async function hideRecentPerson(
  viewerUserId: string,
  hiddenUserId: string
): Promise<void> {
  assertUuid(viewerUserId, "viewerUserId");
  assertUuid(hiddenUserId, "userId");
  if (viewerUserId === hiddenUserId) {
    throw new SocialApiError(400, "Cannot hide yourself");
  }
  const { error } = await db()
    .from("recent_people_hidden")
    .upsert(
      {
        user_id: viewerUserId,
        hidden_user_id: hiddenUserId,
        hidden_at: new Date().toISOString(),
      },
      { onConflict: "user_id,hidden_user_id" }
    );
  if (error) throw new Error(`Failed to hide recent person: ${error.message}`);
}

export async function listRecentPeople(viewerUserId: string): Promise<RecentPerson[]> {
  assertUuid(viewerUserId, "viewerUserId");
  const [{ data: evidenceRows, error: evidenceError }, hiddenRows, relationships] =
    await Promise.all([
      db().rpc("list_recent_people_evidence_v2", {
        p_viewer_user_id: viewerUserId,
      }),
      listHiddenRecentPeople(viewerUserId),
      listFriendshipsForViewer(viewerUserId),
    ]);
  if (evidenceError) {
    throw new Error(`Failed to load recent people evidence: ${evidenceError.message}`);
  }

  const hidden = new Set(hiddenRows.map((row) => row.hidden_user_id));
  const relationshipByUserId = new Map(
    relationships.map((relationship) => [otherUserId(viewerUserId, relationship), relationship])
  );

  const evidence = ((evidenceRows as RecentPeopleEvidenceRow[] | null) ?? [])
    .map((row) => ({
      userId: row.other_user_id,
      lastRoomId: row.last_room_id,
      lastWatchedAt: row.last_watched_at,
    }))
    .filter((person) => {
      if (hidden.has(person.userId)) return false;
      const relationship = relationshipByUserId.get(person.userId);
      return isRecentRelationshipEligible(relationship?.status);
    });

  const userIds = evidence.map((person) => person.userId);
  if (userIds.length === 0) return [];
  const [profiles, users] = await Promise.all([
    getProfilesByUserIds(userIds),
    getUsersByIds(userIds),
  ]);

  return evidence
    .map((recent) => {
      return {
        user: publicProfileFromRows(
          recent.userId,
          profiles.get(recent.userId),
          users.get(recent.userId),
        ),
        lastWatchedAt: recent.lastWatchedAt,
      } satisfies RecentPerson;
    })
    .slice(0, 50);
}

export async function listFriendGroups(ownerUserId: string): Promise<FriendGroup[]> {
  assertUuid(ownerUserId, "ownerUserId");
  await archiveGroupsOverLimit(ownerUserId);

  const { data: groupsData, error: groupsError } = await db()
    .from("friend_groups")
    .select("*")
    .eq("owner_user_id", ownerUserId)
    .order("archived_at", { ascending: true, nullsFirst: true })
    .order("updated_at", { ascending: false });
  if (groupsError) throw new Error(`Failed to list groups: ${groupsError.message}`);

  const groups = (groupsData as FriendGroupRow[] | null) ?? [];
  if (groups.length === 0) return [];

  const groupIds = groups.map((group) => group.id);
  const { data: memberData, error: memberError } = await db()
    .from("friend_group_members")
    .select("*")
    .in("group_id", groupIds);
  if (memberError) throw new Error(`Failed to list group members: ${memberError.message}`);

  const members = (memberData as FriendGroupMemberRow[] | null) ?? [];
  const memberUserIds = members.map((member) => member.friend_user_id);
  const [profiles, users] = await Promise.all([
    getProfilesByUserIds(memberUserIds),
    getUsersByIds(memberUserIds),
  ]);

  const membersByGroupId = new Map<string, FriendGroup["members"]>();
  for (const member of members) {
    const list = membersByGroupId.get(member.group_id) ?? [];
    list.push({
      user: publicProfileFromRows(
        member.friend_user_id,
        profiles.get(member.friend_user_id),
        users.get(member.friend_user_id)
      ),
      addedAt: member.added_at,
    });
    membersByGroupId.set(member.group_id, list);
  }

  return groups.map((group) => ({
    id: group.id,
    name: group.name,
    archivedAt: group.archived_at,
    createdAt: group.created_at,
    updatedAt: group.updated_at,
    members: (membersByGroupId.get(group.id) ?? []).sort((a, b) =>
      a.user.displayName.localeCompare(b.user.displayName)
    ),
  }));
}

async function friendGroupViewFromRow(group: FriendGroupRow): Promise<FriendGroup> {
  const { data: memberData, error: memberError } = await db()
    .from("friend_group_members")
    .select("*")
    .eq("group_id", group.id);
  if (memberError) throw new Error(`Failed to list group members: ${memberError.message}`);

  const members = (memberData as FriendGroupMemberRow[] | null) ?? [];
  const memberUserIds = members.map((member) => member.friend_user_id);
  const [profiles, users] = await Promise.all([
    getProfilesByUserIds(memberUserIds),
    getUsersByIds(memberUserIds),
  ]);

  return {
    id: group.id,
    name: group.name,
    archivedAt: group.archived_at,
    createdAt: group.created_at,
    updatedAt: group.updated_at,
    members: members
      .map((member) => ({
        user: publicProfileFromRows(
          member.friend_user_id,
          profiles.get(member.friend_user_id),
          users.get(member.friend_user_id)
        ),
        addedAt: member.added_at,
      }))
      .sort((a, b) => a.user.displayName.localeCompare(b.user.displayName)),
  };
}

export async function createFriendGroup(params: {
  ownerUserId: string;
  name: string;
  clientRequestId?: string;
}): Promise<FriendGroup> {
  assertUuid(params.ownerUserId, "ownerUserId");
  const groupId = params.clientRequestId ?? randomUUID();
  assertUuid(groupId, "clientRequestId");
  const user = await getUserById(params.ownerUserId);
  if (!user) throw new SocialApiError(404, "User not found");

  const maxGroups = getPlanEntitlements(user.plan).account.maxOwnedGroups;
  const { data, error } = await db().rpc("create_friend_group_atomic", {
    p_group_id: groupId,
    p_owner_user_id: params.ownerUserId,
    p_name: params.name,
    p_max_groups: maxGroups,
  });
  if (error) {
    if (error.message.includes("friend_group_request_id_conflict")) {
      throw new SocialApiError(409, "Group request id is already in use");
    }
    throw new Error(`Failed to create group: ${error.message}`);
  }

  const result = (Array.isArray(data) ? data[0] : data) as FriendGroupCreateOutcomeRow | null;
  const group = resolveFriendGroupCreateOutcome(result, user.plan);

  return {
    id: group.id,
    name: group.name,
    archivedAt: group.archived_at,
    createdAt: group.created_at,
    updatedAt: group.updated_at,
    members: [],
  };
}

export function socialEditorError(message: string): Error {
  const errors: Record<string, [number, string]> = {
    group_input_invalid: [400, "Check the group name and selected friends."],
    group_not_found: [404, "This group is no longer available."],
    group_archived: [409, "This group is archived and cannot be edited."],
    group_friend_unavailable: [409, "A selected person is no longer your friend. Refresh the list and try again."],
    group_edit_conflict: [409, "This group changed elsewhere. Reopen it to load the latest version."],
    group_request_conflict: [409, "This group was already created. Refresh to see its current version."],
    group_limit_reached: [403, "Your plan's group limit is reached. Delete an unused group or change your plan."],
    friend_link_not_found: [404, "This friend invite is no longer available."],
    friend_link_self: [400, "This is your own friend invite link."],
    friend_link_used: [409, "This invite has already been used. Ask for a new link."],
    friend_link_expired: [410, "This invite has expired. Ask for a new link."],
    friend_link_blocked: [403, "This friend invite cannot be accepted."],
  };
  const entry = Object.entries(errors).find(([key]) => message.includes(key));
  return entry ? new SocialApiError(...entry[1]) : new Error(`Social operation failed: ${message}`);
}

export async function saveFriendGroup(params: {
  ownerUserId: string; groupId: string; name: string; memberIds: string[];
  expectedUpdatedAt: string | null; create: boolean;
}): Promise<FriendGroup> {
  assertUuid(params.ownerUserId, "ownerUserId");
  assertUuid(params.groupId, "groupId");
  params.memberIds.forEach((id) => assertUuid(id, "memberId"));
  const user = await getUserById(params.ownerUserId);
  if (!user) throw new SocialApiError(404, "User not found");
  const { data, error } = await db().rpc("save_friend_group_v1", {
    p_owner_user_id: params.ownerUserId, p_group_id: params.groupId,
    p_name: params.name, p_member_ids: params.memberIds,
    p_expected_updated_at: params.expectedUpdatedAt, p_create: params.create,
    p_max_groups: getPlanEntitlements(user.plan).account.maxOwnedGroups,
  });
  if (error) throw socialEditorError(error.message);
  const group = (Array.isArray(data) ? data[0] : data) as FriendGroupRow | null;
  if (!group) throw new Error("Group save returned no group");
  return friendGroupViewFromRow(group);
}

export async function updateFriendGroup(params: {
  ownerUserId: string;
  groupId: string;
  name: string;
}): Promise<FriendGroup> {
  assertUuid(params.ownerUserId, "ownerUserId");
  assertUuid(params.groupId, "groupId");

  const group = await getOwnedGroup(params.ownerUserId, params.groupId);
  if (!group) throw new SocialApiError(404, "Group not found");
  if (group.archived_at) throw new SocialApiError(409, "Archived groups cannot be edited");

  const { data: updatedData, error } = await db()
    .from("friend_groups")
    .update({
      name: params.name,
      updated_at: new Date().toISOString(),
    })
    .eq("id", params.groupId)
    .eq("owner_user_id", params.ownerUserId)
    .select("*")
    .single();
  if (error) throw new Error(`Failed to update group: ${error.message}`);
  return friendGroupViewFromRow(updatedData as FriendGroupRow);
}

export async function archiveFriendGroup(
  ownerUserId: string,
  groupId: string
): Promise<void> {
  assertUuid(ownerUserId, "ownerUserId");
  assertUuid(groupId, "groupId");
  const { error } = await db()
    .from("friend_groups")
    .update({
      archived_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", groupId)
    .eq("owner_user_id", ownerUserId);
  if (error) throw new Error(`Failed to archive group: ${error.message}`);
}

export async function addFriendGroupMember(params: {
  ownerUserId: string;
  groupId: string;
  friendUserId: string;
}): Promise<FriendGroup> {
  assertUuid(params.ownerUserId, "ownerUserId");
  assertUuid(params.groupId, "groupId");
  assertUuid(params.friendUserId, "userId");
  if (params.ownerUserId === params.friendUserId) {
    throw new SocialApiError(400, "Cannot add yourself to a friend group");
  }

  const [group, friendship] = await Promise.all([
    getOwnedGroup(params.ownerUserId, params.groupId),
    getFriendshipBetween(params.ownerUserId, params.friendUserId),
  ]);
  if (!group) throw new SocialApiError(404, "Group not found");
  if (group.archived_at) throw new SocialApiError(409, "Archived groups cannot be edited");
  if (friendship?.status !== "accepted") {
    throw new SocialApiError(403, "Only accepted friends can be added to a group");
  }

  const { error } = await db()
    .from("friend_group_members")
    .upsert(
      {
        group_id: params.groupId,
        friend_user_id: params.friendUserId,
        added_at: new Date().toISOString(),
      },
      { onConflict: "group_id,friend_user_id" }
    );
  if (error) throw new Error(`Failed to add group member: ${error.message}`);

  return friendGroupViewFromRow(
    await touchFriendGroupUpdatedAt(params.ownerUserId, params.groupId)
  );
}

export async function removeFriendGroupMember(params: {
  ownerUserId: string;
  groupId: string;
  friendUserId: string;
}): Promise<FriendGroup> {
  assertUuid(params.ownerUserId, "ownerUserId");
  assertUuid(params.groupId, "groupId");
  assertUuid(params.friendUserId, "userId");

  const group = await getOwnedGroup(params.ownerUserId, params.groupId);
  if (!group) throw new SocialApiError(404, "Group not found");
  if (group.archived_at) throw new SocialApiError(409, "Archived groups cannot be edited");

  const { error } = await db()
    .from("friend_group_members")
    .delete()
    .eq("group_id", params.groupId)
    .eq("friend_user_id", params.friendUserId);
  if (error) throw new Error(`Failed to remove group member: ${error.message}`);

  return friendGroupViewFromRow(
    await touchFriendGroupUpdatedAt(params.ownerUserId, params.groupId)
  );
}

export async function createRoomInvite(params: {
  senderUserId: string;
  clientActionId: string;
  roomId: string;
  recipientUserIds?: string[];
  groupId?: string;
  message?: string | null;
}): Promise<{ invite: RoomInvite; created: boolean }> {
  assertUuid(params.senderUserId, "senderUserId");
  assertUuid(params.clientActionId, "clientActionId");
  if (!params.roomId.trim()) throw new SocialApiError(400, "Missing roomId");
  params.recipientUserIds?.forEach((recipientUserId) =>
    assertUuid(recipientUserId, "recipientUserId"),
  );
  if (params.groupId) assertUuid(params.groupId, "groupId");

  const { data, error } = await db().rpc("create_room_invite_atomic", {
    p_sender_user_id: params.senderUserId,
    p_client_action_id: params.clientActionId,
    p_room_id: params.roomId.trim(),
    p_direct_recipient_user_ids: params.recipientUserIds ?? null,
    p_group_id: params.groupId ?? null,
    p_message: params.message ?? null,
  });
  if (error) {
    const publicError = roomInviteCreateError(error.message);
    if (publicError) throw publicError;
    throw new Error(`Failed to create invite: ${error.message}`);
  }

  const result = (Array.isArray(data) ? data[0] : data) as RoomInviteCreateOutcomeRow | null;
  const outcome = resolveRoomInviteCreateOutcome(result);
  const [{ data: inviteData, error: inviteError }, { data: recipientsData, error: recipientsError }] =
    await Promise.all([
      db().from("room_invites").select("*").eq("id", outcome.inviteId).single(),
      db().from("room_invite_recipients").select("*").eq("invite_id", outcome.inviteId),
    ]);
  if (inviteError) throw new Error(`Failed to load created invite: ${inviteError.message}`);
  if (recipientsError) {
    throw new Error(`Failed to load created invite recipients: ${recipientsError.message}`);
  }

  return {
    invite: await inviteView(
      inviteData as RoomInviteRow,
      (recipientsData as RoomInviteRecipientRow[] | null) ?? [],
    ),
    created: outcome.created,
  };
}

export async function listRoomInvites(
  viewerUserId: string,
  roomId?: string,
): Promise<{
  inbox: RoomInvite[];
  sent: RoomInvite[];
}> {
  assertUuid(viewerUserId, "viewerUserId");
  if (roomId !== undefined && (!roomId.trim() || roomId.length > 128)) {
    throw new SocialApiError(400, "Invalid roomId");
  }

  let sentQuery = db()
    .from("room_invites")
    .select(
      roomId === undefined
        ? "*,room:rooms!inner(room_id,status,ended_at),recipients:room_invite_recipients(*)"
        : "*,room:rooms!inner(room_id,status,ended_at),recipients:room_invite_recipients!inner(*)",
    )
    .eq("sender_user_id", viewerUserId)
    .order("created_at", { ascending: false })
    .limit(roomId === undefined ? 50 : 1000);
  if (roomId !== undefined) {
    sentQuery = sentQuery.eq("room_id", roomId).is("recipients.superseded_at", null);
  }
  const { data: sentInvitesData, error: sentError } = await sentQuery;
  if (sentError) throw new Error(`Failed to list sent invites: ${sentError.message}`);

  const sent = await Promise.all(
    ((sentInvitesData as SentRoomInviteLifecycleRow[] | null) ?? []).map(
      async ({ room, recipients, ...invite }) => {
        if (
          !room ||
          Array.isArray(room) ||
          room.room_id !== invite.room_id ||
          !["lobby", "live", "ended"].includes(room.status) ||
          !Array.isArray(recipients) ||
          recipients.some((recipient) => recipient.invite_id !== invite.id)
        ) {
          throw new Error("Failed to load sent invite lifecycle");
        }
        const projectedRecipients = recipients.map((recipient) => {
          const status = roomInviteRecipientLifecycleStatus({
            recipientStatus: recipient.status,
            respondedAt: recipient.responded_at,
            roomStatus: room.status,
          });
          return status === recipient.status
            ? recipient
            : {
                ...recipient,
                status,
                updated_at:
                  status === "expired"
                    ? (room.ended_at ?? recipient.updated_at)
                    : recipient.updated_at,
              };
        });
        return inviteView(invite, projectedRecipients);
      },
    ),
  );

  return {
    // Received invitations now live exclusively in the lifecycle-aware account inbox.
    // Keep the empty field until all released clients can drop the legacy response shape.
    inbox: [],
    sent,
  };
}

export async function acceptRoomInvite(
  viewerUserId: string,
  inviteId: string
): Promise<RoomInvite> {
  assertUuid(viewerUserId, "viewerUserId");
  assertUuid(inviteId, "inviteId");
  return respondToRoomInvite(viewerUserId, inviteId, "accept");
}

export async function declineRoomInvite(
  viewerUserId: string,
  inviteId: string
): Promise<RoomInvite> {
  assertUuid(viewerUserId, "viewerUserId");
  assertUuid(inviteId, "inviteId");
  return respondToRoomInvite(viewerUserId, inviteId, "decline");
}

async function respondToRoomInvite(
  viewerUserId: string,
  inviteId: string,
  action: "accept" | "decline",
): Promise<RoomInvite> {
  const { data, error } = await db().rpc("respond_room_invite_v2", {
    p_user_id: viewerUserId,
    p_invite_id: inviteId,
    p_action: action,
    p_now: new Date().toISOString(),
  });
  if (error) {
    throw new Error(`Failed to ${action} invite: ${error.message}`);
  }

  const rows = Array.isArray(data) ? data : [data];
  const row =
    rows.length === 1 && rows[0] && typeof rows[0] === "object"
      ? (rows[0] as RoomInviteResponseOutcomeRow)
      : null;
  const outcome = resolveRoomInviteResponseOutcome(row, action, inviteId);
  const { invite, recipient } = await loadInviteForRecipient(viewerUserId, inviteId);
  if (recipient.status !== outcome.recipientStatus) {
    throw new Error("Failed to respond to invite: inconsistent database state");
  }
  return inviteView(invite, [recipient]);
}

async function loadInviteForRecipient(
  viewerUserId: string,
  inviteId: string
): Promise<{ invite: RoomInviteRow; recipient: RoomInviteRecipientRow }> {
  const { data: recipientData, error: recipientError } = await db()
    .from("room_invite_recipients")
    .select("*")
    .eq("invite_id", inviteId)
    .eq("recipient_user_id", viewerUserId)
    .maybeSingle();
  if (recipientError) throw new Error(`Failed to load invite recipient: ${recipientError.message}`);
  if (!recipientData) throw new SocialApiError(404, "Invite not found");

  const { data: inviteData, error: inviteError } = await db()
    .from("room_invites")
    .select("*")
    .eq("id", inviteId)
    .maybeSingle();
  if (inviteError) throw new Error(`Failed to load invite: ${inviteError.message}`);
  if (!inviteData) throw new SocialApiError(404, "Invite not found");

  return {
    invite: inviteData as RoomInviteRow,
    recipient: recipientData as RoomInviteRecipientRow,
  };
}

async function inviteView(
  invite: RoomInviteRow,
  recipients: RoomInviteRecipientRow[]
): Promise<RoomInvite> {
  const userIds = [
    invite.sender_user_id,
    ...recipients.map((recipient) => recipient.recipient_user_id),
  ];
  const [profiles, users] = await Promise.all([
    getProfilesByUserIds(userIds),
    getUsersByIds(userIds),
  ]);

  return {
    id: invite.id,
    roomId: invite.room_id,
    sender: publicProfileFromRows(
      invite.sender_user_id,
      profiles.get(invite.sender_user_id),
      users.get(invite.sender_user_id)
    ),
    targetKind: invite.target_kind,
    targetGroupId: invite.target_group_id,
    message: invite.message,
    roomTitle: invite.room_title,
    sourceUrl: invite.source_url,
    videoFingerprint: invite.video_fingerprint,
    createdAt: invite.created_at,
    expiresAt: invite.expires_at,
    recipients: recipients.map((recipient) => ({
      user: publicProfileFromRows(
        recipient.recipient_user_id,
        profiles.get(recipient.recipient_user_id),
        users.get(recipient.recipient_user_id)
      ),
      status: recipient.status,
      updatedAt: recipient.updated_at,
      respondedAt: recipient.responded_at,
    })),
  };
}

async function listHiddenRecentPeople(userId: string): Promise<RecentPeopleHiddenRow[]> {
  const { data, error } = await db()
    .from("recent_people_hidden")
    .select("*")
    .eq("user_id", userId);
  if (error) throw new Error(`Failed to load hidden recent people: ${error.message}`);
  return (data as RecentPeopleHiddenRow[] | null) ?? [];
}

async function getOwnedGroup(
  ownerUserId: string,
  groupId: string
): Promise<FriendGroupRow | null> {
  const { data, error } = await db()
    .from("friend_groups")
    .select("*")
    .eq("id", groupId)
    .eq("owner_user_id", ownerUserId)
    .maybeSingle();
  if (error) throw new Error(`Failed to load group: ${error.message}`);
  return (data as FriendGroupRow | null) ?? null;
}

async function touchFriendGroupUpdatedAt(
  ownerUserId: string,
  groupId: string
): Promise<FriendGroupRow> {
  const { data, error } = await db()
    .from("friend_groups")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", groupId)
    .eq("owner_user_id", ownerUserId)
    .select("*")
    .single();
  if (error) throw new Error(`Failed to update group timestamp: ${error.message}`);
  return data as FriendGroupRow;
}

async function archiveGroupsOverLimit(ownerUserId: string): Promise<void> {
  const user = await getUserById(ownerUserId);
  if (!user) return;
  const maxGroups = getPlanEntitlements(user.plan).account.maxOwnedGroups;

  const { data, error } = await db()
    .from("friend_groups")
    .select("*")
    .eq("owner_user_id", ownerUserId)
    .is("archived_at", null)
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`Failed to load active groups: ${error.message}`);

  const activeGroups = (data as FriendGroupRow[] | null) ?? [];
  if (activeGroups.length <= maxGroups) return;

  const groupsToArchive = activeGroups.slice(maxGroups);
  const { error: archiveError } = await db()
    .from("friend_groups")
    .update({
      archived_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .in("id", groupsToArchive.map((group) => group.id));
  if (archiveError) {
    throw new Error(`Failed to archive over-limit groups: ${archiveError.message}`);
  }
}

async function listFriendshipsForViewer(userId: string): Promise<FriendshipRow[]> {
  const { data, error } = await db()
    .from("friendships")
    .select("*")
    .or(`requester_user_id.eq.${userId},addressee_user_id.eq.${userId}`);
  if (error) throw new Error(`Failed to load relationships: ${error.message}`);
  return (data as FriendshipRow[] | null) ?? [];
}

async function getFriendshipById(friendshipId: string): Promise<FriendshipRow | null> {
  const { data, error } = await db()
    .from("friendships")
    .select("*")
    .eq("id", friendshipId)
    .maybeSingle();
  if (error) throw new Error(`Failed to load friendship: ${error.message}`);
  return (data as FriendshipRow | null) ?? null;
}

async function itemForFriendship(
  viewerUserId: string,
  friendship: FriendshipRow
): Promise<FriendListItem> {
  const targetUserId = otherUserId(viewerUserId, friendship);
  const [profiles, users] = await Promise.all([
    getProfilesByUserIds([targetUserId]),
    getUsersByIds([targetUserId]),
  ]);
  return {
    friendshipId: friendship.id,
    user: publicProfileFromRows(
      targetUserId,
      profiles.get(targetUserId),
      users.get(targetUserId)
    ),
    status: friendship.status,
    direction: directionFor(viewerUserId, friendship),
    requestedAt: friendship.requested_at,
    respondedAt: friendship.responded_at,
    updatedAt: friendship.updated_at,
  };
}
