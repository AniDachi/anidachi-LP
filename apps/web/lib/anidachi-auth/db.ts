import { poolEnabled, poolQuery } from "./web-pool";
import { type AccountReadBudget, readAccountRow } from "./account-read";
import type { PrimeMarketplace, RoomLobbyProvider } from "@anidachi/protocol";
import { type Free20AbuseContext, Free20ContextError } from "./free20-abuse";
import { buildFree20ContextTransfer, transferFree20RoomContext } from "./free20-abuse-transfer";
import { RoomUpdateRequiredError } from "./room-update-required";
import type {
  ActiveRoomConflictResponse,
  ActiveRoomRole,
  RoomSourcePersistenceAcknowledgement,
  RoomSourcePersistenceCallback,
  RoomSourceProvider,
  RoomUsageSummary,
} from "@anidachi/protocol";
import { createClient } from "@supabase/supabase-js";
import {
  parseActiveRoomClaimRpcResult,
  parseActiveRoomCreateRpcResult,
	parseActiveRoomAssignmentRow,
  parseActiveRoomReleaseRpcResult,
  parseHostLobbyEndRpcResult,
	type ActiveRoomAssignment,
} from "./active-room-session";
import type { PlanCode, RoomCapabilities } from "./plan-entitlements";
import type {
	StripeTrialSnapshot,
	SubscriptionTrialRecord,
} from "./stripe-trial-state";
import {
  type PersistedRoomSourceProof,
  parseRoomSourcePersistenceRpcResult,
  roomSourceCreationColumns,
  roomSourcePersistenceErrorFromDatabase,
  roomSourcePersistenceRpcArguments,
} from "./room-source";

const UNIQUE_VIOLATION = "23505";

export function databaseResultOrThrow<T>(
  operation: string,
  result: { data: T | null; error: { message: string } | null },
): T | null {
  if (result.error) {
    throw new Error(`Failed to ${operation}: ${result.error.message}`);
  }
  return result.data;
}

export class DatabaseTokenExpired extends Error {}

function getSupabaseServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  // Only the rotating server credential has a deadline. The supervisor removes
  // the key on expiry and keeps its deadline until a replacement is verified.
  const expiresAt = Number(process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT);
  if (url && Number.isSafeInteger(expiresAt) && expiresAt > 0 && expiresAt <= Math.floor(Date.now() / 1000)) {
    throw new DatabaseTokenExpired("Database service token expired");
  }
  if (!url || !key) {
    throw new Error(
			"Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  return createClient(url, key, {
    // The host rotates this service token. A per-client refresh interval
    // would keep the client and its request context alive after the query.
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function db() {
  return getSupabaseServiceClient();
}

// ---------- Typed row shapes ----------

export type UserRow = {
  id: string;
  email: string;
  discord_id: string | null;
  google_id: string | null;
  display_name: string;
  avatar_url: string | null;
  plan: PlanCode;
  created_at: string;
};

// Display/session reads do not need OAuth provider IDs or creation timestamps.
export type UserIdentityRow = Pick<UserRow, "id" | "email" | "display_name" | "avatar_url" | "plan"> & { site_locale?: string | null };

export async function getUserIdentityById(userId: string, budget?: AccountReadBudget): Promise<UserIdentityRow | null> {
  const result = await readAccountRow("identity", userId, (signal) => {
    const query = db().from("users").select("id,email,display_name,avatar_url,plan,site_locale").eq("id", userId);
    return signal ? query.abortSignal(signal).maybeSingle().retry(false) : query.maybeSingle();
  }, budget);
  return databaseResultOrThrow("load user", {
    data: (result.data as UserIdentityRow | null) ?? null,
    error: result.error,
  });
}

type ProfileSyncRow = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
};

export type BillingCustomerRow = {
  user_id: string;
  stripe_customer_id: string;
  created_at: string;
  updated_at: string;
};

export type SubscriptionRow = {
  id: string;
  user_id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string;
  stripe_price_id: string;
  plan_code: PlanCode;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};

export type RoomRow = {
  lobby_provider?: RoomLobbyProvider | null;
  lobby_marketplace?: PrimeMarketplace | null;
	hosting_time_mode?: "daily_free20" | null;
	free20_abuse_protected?: boolean;
	media_lease?: unknown;
	media_closing_at?: string | null;
  id: string;
  room_id: string;
  host_user_id: string;
  show_id: string | null;
  episode_id: string | null;
  source_provider: RoomSourceProvider | null;
  prime_navigation?: import("@anidachi/protocol").PrimeNavigation|null;
  source_url: string | null;
  video_fingerprint: string | null;
  source_generation: number | null;
  title: string | null;
  status: "lobby" | "live" | "ended";
  created_at: string;
  client_request_id: string | null;
  last_active_at: string;
  ended_at: string | null;
  host_connected_at: string | null;
  host_plan_code: PlanCode;
  max_participants: number;
  max_media_seats: number;
  can_name_room: boolean;
  can_send_push_invites: boolean;
};

export type RoomMemberRow = {
  room_id: string;
  user_id: string;
  joined_at: string;
};

// ---------- User helpers ----------

/**
 * Saves where a new account came from, once. A later call for the same user is
 * ignored, so a retry or a second sign-in cannot overwrite the first touch.
 */
export async function recordUserFirstTouch(params: {
  userId: string;
  provider: "google" | "discord" | "email";
  flow: string;
  // Same shape as FirstTouch in analytics-server-events.ts. Declared here so
  // db.ts never imports that module: extension tests compile this file, and
  // the extension cannot resolve the web-only "@/" imports it pulls in.
  firstTouch: {
    first_landing_path?: string;
    first_referrer_host?: string;
    first_utm?: string;
  };
}): Promise<void> {
  const { error } = await db()
    .from("user_first_touch")
    .upsert(
      {
        user_id: params.userId,
        provider: params.provider,
        flow: params.flow,
        landing_path: params.firstTouch.first_landing_path ?? null,
        referrer_host: params.firstTouch.first_referrer_host ?? null,
        utm: params.firstTouch.first_utm ?? null,
      },
      { onConflict: "user_id", ignoreDuplicates: true },
    )
    .abortSignal(AbortSignal.timeout(2000));
  if (error) throw new Error(`Failed to record first touch: ${error.message}`);
}

export async function upsertUser(params: {
  email: string;
  display_name: string;
  avatar_url?: string | null;
  discord_id?: string | null;
  google_id?: string | null;
  emailVerified?: boolean;
}, retryOnConflict = true): Promise<UserRow> {
  const client = db();
  const email = params.email.trim().toLowerCase();
  const emailPattern = email.replace(/[\\%_]/g, "\\$&");

  // Email and OAuth share one case-insensitive identity. Never interpret a DB
  // read failure as a missing user, or create a second case variant.
  const { data: existing, error: readError } = await client
    .from("users")
    .select("*")
    .ilike("email", emailPattern)
    .maybeSingle();
  if (readError) throw new Error("Unable to resolve sign-in account");

  if (existing) {
    const sameProvider = Boolean(
      (params.google_id && existing.google_id === params.google_id) ||
      (params.discord_id && existing.discord_id === params.discord_id)
    );
    if (!sameProvider && params.emailVerified !== true) throw new Error("Verified email required to link sign-in");
    if ((params.google_id && existing.google_id && existing.google_id !== params.google_id) ||
      (params.discord_id && existing.discord_id && existing.discord_id !== params.discord_id)) throw new Error("Sign-in identity conflict");
    const updates: Partial<UserRow> = {
      display_name: params.display_name,
      avatar_url: params.avatar_url ?? existing.avatar_url,
    };
    if (params.discord_id) updates.discord_id = params.discord_id;
    if (params.google_id) updates.google_id = params.google_id;

    const { data, error } = await client
      .from("users")
      .update(updates)
      .eq("id", existing.id)
      .select()
      .single();
    if (error) throw new Error(`Failed to update user: ${error.message}`);
    await syncProfileFromUserRow(data as UserRow);
    return data as UserRow;
  }

  const { data, error } = await client
    .from("users")
    .insert({
      email,
      display_name: params.display_name,
      avatar_url: params.avatar_url ?? null,
      discord_id: params.discord_id ?? null,
      google_id: params.google_id ?? null,
    })
    .select()
    .single();
  // A simultaneous email/OAuth verification may have created the same account.
  if (error?.code === UNIQUE_VIOLATION && retryOnConflict) return upsertUser(params, false);
  if (error) throw new Error("Failed to create sign-in account");
  await syncProfileFromUserRow(data as UserRow);
  return data as UserRow;
}

async function syncProfileFromUserRow(user: UserRow): Promise<void> {
  const client = db();
  const { data: existing, error: readError } = await client
    .from("profiles")
    .select("user_id, display_name, avatar_url")
    .eq("user_id", user.id)
    .maybeSingle();
	if (readError)
		throw new Error(`Failed to load profile: ${readError.message}`);

  if (existing) {
    const profile = existing as ProfileSyncRow;
    const updates: Partial<ProfileSyncRow> & { updated_at?: string } = {};
		if (!profile.avatar_url && user.avatar_url)
			updates.avatar_url = user.avatar_url;

    if (Object.keys(updates).length > 0) {
      updates.updated_at = new Date().toISOString();
			const { error } = await client
				.from("profiles")
				.update(updates)
				.eq("user_id", user.id);
      if (error) throw new Error(`Failed to sync profile: ${error.message}`);
    }
    return;
  }

  const { error } = await client.from("profiles").insert({
    user_id: user.id,
    display_name: user.display_name,
    avatar_url: user.avatar_url,
  });
  if (!error || error.code === UNIQUE_VIOLATION) return;

  throw new Error(`Failed to sync profile: ${error.message}`);
}

export async function getUserById(userId: string): Promise<UserRow | null> {
  const result = await db()
    .from("users")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  return databaseResultOrThrow("load user", {
    data: (result.data as UserRow | null) ?? null,
    error: result.error,
  });
}

// ---------- Refresh token helpers ----------

import { createHash, randomBytes } from "crypto";

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateRefreshToken(): string {
  return randomBytes(48).toString("hex");
}

export type RefreshChannel = "website" | "extension";

export type RefreshRotationOutcome =
	| "rotated"
	| "reused"
	| "replayed"
	| "invalid";

export type RefreshRotationRow = {
  rotation_outcome: RefreshRotationOutcome;
  user_id: string | null;
  family_id: string | null;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

function isNullableUuid(value: unknown): value is string | null {
  return value === null || isUuid(value);
}

function isRefreshRotationOutcome(
	value: unknown,
): value is RefreshRotationOutcome {
	return (
		value === "rotated" ||
		value === "reused" ||
		value === "replayed" ||
		value === "invalid"
	);
}

export function parseRefreshTokenResolutionResult(
	value: unknown,
): string | null {
  if (value === null) return null;
  if (!isUuid(value)) {
    throw new Error("Malformed refresh token resolution response");
  }
  return value;
}

export function parseRefreshTokenRotationResult(
	value: unknown,
): RefreshRotationRow {
  if (!Array.isArray(value) || value.length !== 1) {
    throw new Error("Malformed refresh token rotation response");
  }

  const row = value[0];
  if (
    typeof row !== "object" ||
    row === null ||
    Array.isArray(row) ||
    Object.keys(row).sort().join(",") !== "family_id,rotation_outcome,user_id"
  ) {
    throw new Error("Malformed refresh token rotation response");
  }

	const {
		rotation_outcome: outcome,
		user_id: userId,
		family_id: familyId,
	} = row as Record<string, unknown>;
  if (
    !isRefreshRotationOutcome(outcome) ||
    !isNullableUuid(userId) ||
    !isNullableUuid(familyId)
  ) {
    throw new Error("Malformed refresh token rotation response");
  }

  const coherent =
		((outcome === "rotated" || outcome === "reused") &&
			userId !== null &&
			familyId !== null) ||
    (outcome === "replayed" && userId === null && familyId !== null) ||
    (outcome === "invalid" && userId === null);
  if (!coherent) {
    throw new Error("Malformed refresh token rotation response");
  }

  return {
    rotation_outcome: outcome,
    user_id: userId,
    family_id: familyId,
  };
}

export async function createRefreshTokenFamily(
  userId: string,
  token: string,
  channel: RefreshChannel,
  deviceId: string | null = null,
): Promise<void> {
  const result = await db().rpc("create_refresh_token_family_v1", {
    p_user_id: userId,
    p_channel: channel,
    p_token_hash: hashToken(token),
    p_device_id: deviceId,
  });
  databaseResultOrThrow("create refresh token family", result);
}

export async function resolveRefreshTokenFamily(
  token: string,
  channel: RefreshChannel,
): Promise<string | null> {
  const result = await db().rpc("resolve_refresh_token_family_v1", {
    p_token_hash: hashToken(token),
    p_channel: channel,
  });
  const resolved = databaseResultOrThrow(
    "resolve refresh token family",
    result as { data: unknown; error: { message: string } | null },
  );
  return parseRefreshTokenResolutionResult(resolved);
}

export async function rotateRefreshTokenFamily(
  token: string,
  successorToken: string,
  channel: RefreshChannel,
  alternateSuccessor?: string,
): Promise<RefreshRotationRow & { use_other?: boolean }> {
  const args = {
    p_token_hash: hashToken(token),
    p_successor_token_hash: hashToken(successorToken),
    p_channel: channel,
  };
  // A second RPC after an ambiguous response can revoke a valid family.
  const result = alternateSuccessor === undefined
    ? await db().rpc("rotate_refresh_token_family_v1", args)
    : await db().rpc("rotate_refresh_token_family_v2", {
        ...args, p_other_hash: hashToken(alternateSuccessor),
      });
  const rows = databaseResultOrThrow(
    "rotate refresh token family",
    result as { data: unknown; error: { message: string } | null },
  );
  if (alternateSuccessor === undefined) return parseRefreshTokenRotationResult(rows);
  if (!Array.isArray(rows) || rows.length !== 1 || !rows[0] || typeof rows[0] !== "object")
    throw new Error("Malformed refresh token rotation response");
  const { use_other, ...fields } = rows[0] as Record<string, unknown>;
  const rotation = parseRefreshTokenRotationResult([fields]);
  if (typeof use_other !== "boolean" || (use_other && rotation.rotation_outcome !== "reused"))
    throw new Error("Malformed refresh token rotation response");
  return { ...rotation, use_other };
}

export async function revokeRefreshTokenFamily(
  token: string,
  channel: RefreshChannel,
): Promise<void> {
  const result = await db().rpc("revoke_refresh_token_family_v1", {
    p_token_hash: hashToken(token),
    p_channel: channel,
  });
  databaseResultOrThrow("revoke refresh token family", result);
}

export async function revokeAllRefreshTokenFamiliesForUser(
	userId: string,
): Promise<void> {
  const result = await db().rpc("revoke_refresh_token_families_for_user_v1", {
    p_user_id: userId,
  });
  databaseResultOrThrow("revoke user refresh token families", result);
}

// ---------- Billing helpers ----------

export async function getBillingCustomerByUserId(
	userId: string,
): Promise<BillingCustomerRow | null> {
  const { data } = await db()
    .from("billing_customers")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return (data as BillingCustomerRow | null) ?? null;
}

export async function getUserIdByStripeCustomerId(
  stripeCustomerId: string,
): Promise<string | null> {
  const { data, error } = await db()
    .from("billing_customers")
    .select("user_id")
    .eq("stripe_customer_id", stripeCustomerId)
    .abortSignal(AbortSignal.timeout(10_000))
    .maybeSingle();
  if (error) throw new Error("Billing customer ownership unavailable");
  return (data?.user_id as string | undefined) ?? null;
}

export async function upsertBillingCustomer(params: {
  userId: string;
  stripeCustomerId: string;
}): Promise<void> {
  const { error } = await db().from("billing_customers").upsert(
    {
      user_id: params.userId,
      stripe_customer_id: params.stripeCustomerId,
      updated_at: new Date().toISOString(),
    },
		{ onConflict: "user_id" },
  );
	if (error)
		throw new Error(`Failed to upsert billing customer: ${error.message}`);
}

export async function beginStripeEventProcessing(params: {
  eventId: string;
  eventType: string;
}): Promise<boolean> {
  const { error } = await db().from("stripe_events").insert({
    event_id: params.eventId,
    event_type: params.eventType,
  });
  if (!error) return true;

  if (error.code === UNIQUE_VIOLATION) {
    const { data, error: readError } = await db()
      .from("stripe_events")
      .select("processed_at")
      .eq("event_id", params.eventId)
      .maybeSingle();
    if (readError) {
      throw new Error(`Failed to read Stripe event: ${readError.message}`);
    }
    return !data?.processed_at;
  }

  throw new Error(`Failed to record Stripe event: ${error.message}`);
}

export async function markStripeEventProcessed(eventId: string): Promise<void> {
  const { error } = await db()
    .from("stripe_events")
    .update({
      processed_at: new Date().toISOString(),
      last_error: null,
    })
    .eq("event_id", eventId);
	if (error)
		throw new Error(`Failed to mark Stripe event processed: ${error.message}`);
}

export async function markStripeEventFailed(
  eventId: string,
	errorMessage: string,
): Promise<void> {
  const { error } = await db()
    .from("stripe_events")
    .update({
      last_error: errorMessage.slice(0, 2000),
    })
    .eq("event_id", eventId);
	if (error)
		throw new Error(`Failed to mark Stripe event failed: ${error.message}`);
}

// Billing refreshes must use the fenced transaction below. Do not mutate the
// subscription/user mirrors separately: access epochs share their commit boundary.
export async function resolveWatchHistoryAccess(
	userId: string,
): Promise<unknown> {
	const { data, error } = poolEnabled() ? await poolQuery("access", [userId]) : await db()
		.rpc("resolve_watch_history_access_v1", { p_user_id: userId })
		.abortSignal(AbortSignal.timeout(10_000));
  if (error || !data) throw new Error("History access authority unavailable");
  return data;
}
export type StripeRefreshLease = { fence: number; token: string };
export type StripeSubscriptionCommit = {
	userId: string;
	stripeCustomerId: string;
	stripeSubscriptionId: string;
	stripePriceId: string;
	planCode: PlanCode;
	status: string;
	currentPeriodEnd: string | null;
	cancelAtPeriodEnd: boolean;
	trial?: StripeTrialSnapshot | null;
};
export async function getSubscriptionTrial(
	subscriptionId: string,
): Promise<SubscriptionTrialRecord | null> {
	const { data, error } = await db()
		.from("account_subscription_trials")
		.select("user_id,stripe_subscription_id,trial_started_at,trial_ends_at,first_invoice_id,first_payment_state,first_paid_at,trial_mode,trial_activation_id,stripe_schedule_id,renewal_operation_id,first_cash_invoice_id,first_cash_paid_at,first_cash_amount_paid")
		.eq("stripe_subscription_id", subscriptionId)
		.abortSignal(AbortSignal.timeout(10_000))
		.maybeSingle();
	if (error) throw new Error("Trial ledger unavailable");
	return data as SubscriptionTrialRecord | null;
}
export async function getCardlessTrialActivation(activationId: string): Promise<import("./stripe-trial-state").CardlessTrialActivationRecord | null> {
	const { data, error } = await db().from("subscription_trial_activations")
		.select("id,user_id,state,stripe_customer_id,stripe_schedule_id,stripe_subscription_id,trial_started_at,trial_ends_at,plan_code,price_id")
		.eq("id", activationId).abortSignal(AbortSignal.timeout(10_000)).maybeSingle();
	if (error) throw new Error("Trial activation unavailable");
	return data;
}
export async function recordCardlessTrialCreated(userId: string, activationId: string, proof: import("./cardless-trial").TrialCreatedProof): Promise<import("./stripe-trial-state").CardlessTrialActivationRecord> {
  const { data, error } = await db().rpc("record_cardless_trial_created_v1", {
    p_user_id:userId,p_activation_id:activationId,p_customer_id:proof.customerId,p_schedule_id:proof.scheduleId,p_subscription_id:proof.subscriptionId,p_price_id:proof.priceId,p_trial_start:proof.trialStartedAt,p_trial_end:proof.trialEndsAt,
  }).abortSignal(AbortSignal.timeout(10000));
  if (error || !data) throw new Error("Trial activation recovery unavailable");
  return data;
}
export async function beginStripeSubscriptionRefresh(
	subscriptionId: string,
): Promise<StripeRefreshLease | null> {
	const { data, error } = await db()
		.rpc("begin_stripe_subscription_refresh_v1", {
			p_subscription_id: subscriptionId,
		})
		.abortSignal(AbortSignal.timeout(10_000));
  if (error) throw new Error("Stripe refresh authority unavailable");
  if (!data) return null;
	if (
		!Number.isSafeInteger(data.fence) ||
		data.fence < 1 ||
		typeof data.token !== "string"
	)
		throw new Error("Invalid Stripe fence");
  return data as StripeRefreshLease;
}
export async function releaseStripeSubscriptionRefresh(
	subscriptionId: string,
	lease: StripeRefreshLease,
): Promise<void> {
	const { error } = await db()
		.rpc("release_stripe_subscription_refresh_v1", {
			p_subscription_id: subscriptionId,
			p_fence: lease.fence,
			p_token: lease.token,
		})
		.abortSignal(AbortSignal.timeout(10_000));
  if (error) throw new Error("Stripe refresh release unavailable");
}
export async function commitStripeSubscriptionRefresh(
	params: StripeSubscriptionCommit,
	lease: StripeRefreshLease,
): Promise<PlanCode> {
	const rpc = process.env.ANIDACHI_FREE20_ACCOUNTING_ENABLED === "true"
		? "commit_stripe_subscription_refresh_v4"
		: params.trial?.trialMode === "cardless"
			? "commit_stripe_subscription_refresh_v3"
			: "commit_stripe_subscription_refresh_v2";
	const { data, error } = await db()
		.rpc(rpc, {
			p_subscription_id: params.stripeSubscriptionId,
			p_fence: lease.fence,
			p_token: lease.token,
			p_user_id: params.userId,
			p_customer_id: params.stripeCustomerId,
			p_price_id: params.stripePriceId,
			p_plan_code: params.planCode,
			p_status: params.status,
			p_period_end: params.currentPeriodEnd,
			p_cancel_at_period_end: params.cancelAtPeriodEnd,
			p_trial: params.trial ?? null,
		})
		.abortSignal(AbortSignal.timeout(10_000));
	if (error || !data || !["free", "plus", "pro"].includes(data.planCode))
		throw new Error("Stripe refresh commit unavailable or stale");
  return data.planCode as PlanCode;
}
export async function getSubscriptionOwner(
	subscriptionId: string,
): Promise<string | null> {
	const { data, error } = await db()
		.from("subscriptions")
		.select("user_id")
		.eq("stripe_subscription_id", subscriptionId)
		.abortSignal(AbortSignal.timeout(10_000))
		.maybeSingle();
  if (error) throw new Error("Subscription ownership unavailable");
  return data?.user_id ?? null;
}
export async function listSubscriptionsForUser(
	userId: string,
): Promise<SubscriptionRow[]> {
	const { data, error } = await db()
		.from("subscriptions")
		.select("*")
		.eq("user_id", userId);
  if (error) throw new Error(`Failed to list subscriptions: ${error.message}`);
  return (data as SubscriptionRow[] | null) ?? [];
}

// ---------- Room helpers ----------

type ActiveRoomSummary = ActiveRoomConflictResponse["activeRoom"];

export type ActiveRoomCreateResult =
  | {
      outcome: "claimed" | "reused";
      room: RoomRow;
    }
  | { outcome: "conflict"; activeRoom: ActiveRoomSummary };

export type ActiveRoomClaimResult =
  | { outcome: "claimed" | "reused" }
  | { outcome: "conflict"; activeRoom: ActiveRoomSummary };

export async function createRoomWithActiveSession(params: {
	lobbyProvider?: RoomLobbyProvider;
	lobbyMarketplace?: PrimeMarketplace;
	hostUserId: string;
	participantSessionId: string;
	capabilities: RoomCapabilities;
	mediaProtocolVersion?: number;
	free20ClientVersion?: 1 | 2 | null;
	free20Context?: Free20AbuseContext | null;
	showId?: string;
	episodeId?: string;
	sourceProvider?: unknown;
	sourceUrl?: unknown;
 primeNavigation?:unknown;
	videoFingerprint?: unknown;
	title?: string;
	clientRequestId?: string;
}): Promise<ActiveRoomCreateResult> {
	const sourceColumns = roomSourceCreationColumns({
		sourceProvider: params.sourceProvider,
		sourceUrl: params.sourceUrl,
  primeNavigation:params.primeNavigation,
		videoFingerprint: params.videoFingerprint,
	});
	const abuseEnabled = process.env.ANIDACHI_FREE20_ABUSE_ENABLED === "true";
	const admit = () =>
		db().rpc(
			sourceColumns.prime_navigation ? "create_room_with_prime_navigation_v1" : abuseEnabled ? "create_room_with_active_session_v5" : "create_room_with_active_session_v4",
			{
                ...(sourceColumns.prime_navigation ? {p_prime_navigation:sourceColumns.prime_navigation,p_abuse_enabled:abuseEnabled} : {}),
                ...((abuseEnabled || sourceColumns.prime_navigation) ? {p_free20_browser_hash:params.free20Context?.browser??null,p_free20_installation_hash:params.free20Context?.installation??null} : {}),
				p_media_protocol_version: params.mediaProtocolVersion ?? 1,
				p_free20_client_version: params.free20ClientVersion ?? null,
				p_host_user_id: params.hostUserId,
				p_participant_session_id: params.participantSessionId,
				p_show_id: params.showId ?? null,
				p_episode_id: params.episodeId ?? null,
				p_source_provider: sourceColumns.source_provider,
				p_source_url: sourceColumns.source_url,
				p_video_fingerprint: sourceColumns.video_fingerprint,
				p_source_generation: sourceColumns.source_generation,
				p_title: params.title ?? null,
				p_client_request_id: params.clientRequestId ?? null,
				p_host_plan_code: params.capabilities.hostPlanCode,
				p_max_participants: params.capabilities.maxParticipants,
				p_max_media_seats: params.capabilities.maxMediaSeats,
				p_can_name_room: params.capabilities.canNameRoom,
				p_can_send_push_invites: params.capabilities.canSendPushInvites,
			},
		);
	const admitRoom = params.lobbyProvider
		? () => db().rpc("create_catalog_room_v2", {
			p_lobby_marketplace: params.lobbyMarketplace ?? null,
			p_lobby_provider: params.lobbyProvider,
			p_host_user_id: params.hostUserId,
			p_participant_session_id: params.participantSessionId,
			p_title: params.title ?? null,
			p_client_request_id: params.clientRequestId ?? null,
			p_host_plan_code: params.capabilities.hostPlanCode,
			p_max_participants: params.capabilities.maxParticipants,
			p_max_media_seats: params.capabilities.maxMediaSeats,
			p_can_name_room: params.capabilities.canNameRoom,
			p_can_send_push_invites: params.capabilities.canSendPushInvites,
			p_media_protocol_version: params.mediaProtocolVersion ?? 1,
			p_free20_client_version: params.free20ClientVersion ?? null,
			p_abuse_enabled: abuseEnabled,
			p_free20_browser_hash: params.free20Context?.browser ?? null,
			p_free20_installation_hash: params.free20Context?.installation ?? null,
		})
		: admit;
	let result = await admitRoom();
	if (
		abuseEnabled &&
		result.error?.message.includes("FREE20_CONTEXT_ATTACH_REQUIRED")
	) {
		if (!params.free20Context || !params.clientRequestId)
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		const original = await getActiveRoomByClientRequestId(
			params.hostUserId,
			params.clientRequestId,
		);
		if (
			!original ||
			original.host_user_id !== params.hostUserId ||
			original.status === "ended" ||
			original.free20_abuse_protected !== true
		)
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		await transferFree20RoomContext(
			buildFree20ContextTransfer(
				params.hostUserId,
				original.room_id,
				params.free20Context,
			),
		);
		result = await admitRoom(); // Exactly one admission retry after durable applied receipt.
	}
	if (result.error) {
		if (result.error.message.includes("FREE20_CONTEXT_BUSY"))
			throw new Free20ContextError("FREE20_CONTEXT_BUSY");
		if (
			result.error.message.includes("FREE20_CONTEXT_REQUIRED") ||
			result.error.message.includes("FREE20_CONTEXT_INVALID")
		)
			throw new Free20ContextError();
		if (result.error.message.includes("FREE20_CONTEXT_ATTACH_REQUIRED"))
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		if (result.error.message.includes("QUOTA_EXHAUSTED"))
			throw new Error("QUOTA_EXHAUSTED");
		if (result.error.message.includes("HOST_SUBSCRIPTION_REQUIRED"))
			throw new Error("HOST_SUBSCRIPTION_REQUIRED");
		if (
			result.error.message.includes("ROOM_AUTHORITY_UNAVAILABLE") ||
			result.error.message.includes("HISTORY_ACCESS_UNAVAILABLE") ||
			["55P03", "57014"].includes(result.error.code)
		)
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		if (result.error.message.includes("ROOM_UPDATE_REQUIRED_FREE20"))
			throw new RoomUpdateRequiredError(true);
		if (result.error.message.includes("ROOM_UPDATE_REQUIRED"))
			throw new Error("ROOM_UPDATE_REQUIRED");
		if (abuseEnabled) throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		throw new Error(`Failed to create active room: ${result.error.message}`);
	}
	const parsed = parseActiveRoomCreateRpcResult(result.data);
	if (parsed.outcome === "conflict") return parsed;
	return {
		outcome: parsed.outcome,
		room: parsed.roomRecord as RoomRow,
	};
}

export async function claimActiveRoomSession(params: {
	userId: string;
	roomId: string;
	role: ActiveRoomRole;
	participantSessionId: string;
	mediaProtocolVersion?: number;
	free20ClientVersion?: 1 | 2 | null;
	free20Context?: Free20AbuseContext | null;
}): Promise<ActiveRoomClaimResult> {
	const abuseEnabled = process.env.ANIDACHI_FREE20_ABUSE_ENABLED === "true";
	const admit = () =>
		db().rpc(
			abuseEnabled
				? "claim_active_room_session_v5"
				: "claim_active_room_session_v4",
			{
				...(abuseEnabled
					? {
							p_free20_browser_hash: params.free20Context?.browser ?? null,
							p_free20_installation_hash:
								params.free20Context?.installation ?? null,
						}
					: {}),
				p_media_protocol_version: params.mediaProtocolVersion ?? 1,
				p_free20_client_version: params.free20ClientVersion ?? null,
				p_user_id: params.userId,
				p_room_id: params.roomId,
				p_role: params.role,
				p_participant_session_id: params.participantSessionId,
			},
		);
	let result = await admit();
	if (
		abuseEnabled &&
		result.error?.message.includes("FREE20_CONTEXT_ATTACH_REQUIRED")
	) {
		if (!params.free20Context || params.role !== "host")
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		const original = await getRoomById(params.roomId);
		if (
			!original ||
			original.host_user_id !== params.userId ||
			original.status === "ended" ||
			original.free20_abuse_protected !== true
		)
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		await transferFree20RoomContext(
			buildFree20ContextTransfer(
				params.userId,
				original.room_id,
				params.free20Context,
			),
		);
		result = await admit();
	}
	if (result.error) {
		if (result.error.message.includes("FREE20_CONTEXT_BUSY"))
			throw new Free20ContextError("FREE20_CONTEXT_BUSY");
		if (
			result.error.message.includes("FREE20_CONTEXT_REQUIRED") ||
			result.error.message.includes("FREE20_CONTEXT_INVALID")
		)
			throw new Free20ContextError();
		if (result.error.message.includes("FREE20_CONTEXT_ATTACH_REQUIRED"))
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		if (result.error.message.includes("QUOTA_EXHAUSTED"))
			throw new Error("QUOTA_EXHAUSTED");
		if (result.error.message.includes("HOST_SUBSCRIPTION_REQUIRED"))
			throw new Error("HOST_SUBSCRIPTION_REQUIRED");
		if (
			result.error.message.includes("ROOM_AUTHORITY_UNAVAILABLE") ||
			result.error.message.includes("HISTORY_ACCESS_UNAVAILABLE") ||
			["55P03", "57014"].includes(result.error.code)
		)
			throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		if (result.error.message.includes("ROOM_UPDATE_REQUIRED_FREE20"))
			throw new RoomUpdateRequiredError(true);
		if (result.error.message.includes("ROOM_UPDATE_REQUIRED"))
			throw new Error("ROOM_UPDATE_REQUIRED");
		if (abuseEnabled) throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
		throw new Error(`Failed to claim active room: ${result.error.message}`);
	}
	return parseActiveRoomClaimRpcResult(result.data);
}

export async function releaseActiveRoomSession(params: {
  userId: string;
  roomId: string;
  participantSessionId: string;
}): Promise<{ outcome: "released" | "stale" }> {
  const result = await db().rpc("release_active_room_session_v1", {
    p_user_id: params.userId,
    p_room_id: params.roomId,
    p_participant_session_id: params.participantSessionId,
  });
  if (result.error) {
    throw new Error(`Failed to release active room: ${result.error.message}`);
  }
  return parseActiveRoomReleaseRpcResult(result.data);
}

export async function getActiveRoomSessionAssignment(
	userId: string,
): Promise<ActiveRoomAssignment | null> {
	const result = await db()
		.from("active_room_sessions")
		.select("user_id,room_id,role,participant_session_id")
		.eq("user_id", userId)
		.maybeSingle();
	if (result.error) {
		throw new Error(`Failed to read active room: ${result.error.message}`);
	}
	return parseActiveRoomAssignmentRow(result.data);
}

export async function endHostLobbyForActiveSession(params: {
  userId: string;
  roomId: string;
  participantSessionId: string;
  endedAt: string;
}): Promise<{ outcome: "room_ended" | "stale" }> {
  const result = await db().rpc("end_host_lobby_for_active_session_v1", {
    p_user_id: params.userId,
    p_room_id: params.roomId,
    p_participant_session_id: params.participantSessionId,
    p_ended_at: params.endedAt,
  });
  if (result.error) {
    throw new Error(`Failed to end active host lobby: ${result.error.message}`);
  }
  return parseHostLobbyEndRpcResult(result.data);
}

/**
 * Creates a room. When `clientRequestId` is provided the create is idempotent:
 * retrying (double click, network retry) returns the existing non-ended room
 * instead of creating a duplicate, enforced by the partial unique index
 * `uniq_rooms_host_client_request`.
 */
export async function createRoom(params: {
  hostUserId: string;
  capabilities: RoomCapabilities;
  showId?: string;
  episodeId?: string;
  sourceProvider?: unknown;
  sourceUrl?: unknown;
 primeNavigation?:unknown;
  videoFingerprint?: unknown;
  title?: string;
  clientRequestId?: string;
}): Promise<{ room: RoomRow; reused: boolean }> {
  const sourceColumns = roomSourceCreationColumns({
    sourceProvider: params.sourceProvider,
    sourceUrl: params.sourceUrl,
  primeNavigation:params.primeNavigation,
    videoFingerprint: params.videoFingerprint,
  });
  const { data, error } = await db()
    .from("rooms")
    .insert({
      host_user_id: params.hostUserId,
      show_id: params.showId ?? null,
      episode_id: params.episodeId ?? null,
      ...sourceColumns,
      title: params.title ?? null,
      client_request_id: params.clientRequestId ?? null,
      host_plan_code: params.capabilities.hostPlanCode,
      max_participants: params.capabilities.maxParticipants,
      max_media_seats: params.capabilities.maxMediaSeats,
      can_name_room: params.capabilities.canNameRoom,
      can_send_push_invites: params.capabilities.canSendPushInvites,
    })
    .select()
    .single();

  if (!error) return { room: data as RoomRow, reused: false };

  if (error.code === UNIQUE_VIOLATION && params.clientRequestId) {
    const existing = await getActiveRoomByClientRequestId(
      params.hostUserId,
			params.clientRequestId,
    );
    if (existing) return { room: existing, reused: true };
  }

  throw new Error(`Failed to create room: ${error.message}`);
}

export async function persistRoomSource(
  callback: RoomSourcePersistenceCallback,
): Promise<RoomSourcePersistenceAcknowledgement> {
  const result = await db().rpc(
    callback.source.primeNavigation ? "persist_room_source_v2" : "persist_room_source_v1",
    roomSourcePersistenceRpcArguments(callback),
  );
  if (result.error) {
    throw roomSourcePersistenceErrorFromDatabase(result.error);
  }
  return parseRoomSourcePersistenceRpcResult(
    result.data,
    callback.sourceGeneration,
  );
}

export async function getPersistedRoomSourceProof(
  roomId: string,
): Promise<PersistedRoomSourceProof | null> {
  const result = await db().from("rooms")
    .select("room_id,status,ended_at,source_provider,source_url,video_fingerprint,source_generation,prime_navigation")
    .eq("room_id", roomId)
    .maybeSingle();
  if (result.error) throw new Error("Unable to read persisted room source");
  return result.data;
}

export function roomCapabilitiesFromRoom(room: RoomRow): RoomCapabilities {
  return {
    hostPlanCode: room.host_plan_code,
    maxParticipants: room.max_participants,
    maxMediaSeats: room.max_media_seats,
    canNameRoom: room.can_name_room,
    canSendPushInvites: room.can_send_push_invites,
  };
}

export async function getActiveRoomByClientRequestId(
  hostUserId: string,
	clientRequestId: string,
): Promise<RoomRow | null> {
  const { data } = await db()
    .from("rooms")
    .select("*")
    .eq("host_user_id", hostUserId)
    .eq("client_request_id", clientRequestId)
    .neq("status", "ended")
    .maybeSingle();
  return (data as RoomRow | null) ?? null;
}

export async function updateRoom(
  roomId: string,
  fields: Partial<
		Pick<
			RoomRow,
			"status" | "last_active_at" | "ended_at" | "host_connected_at"
  >
	>,
): Promise<boolean> {
	// A delayed connect/join must not revive or touch a finalized room.
	// Filter and mutation run in the same PostgreSQL statement.
	const { data, error } = await db()
		.from("rooms")
		.update(fields)
		.eq("room_id", roomId)
		.neq("status", "ended")
		.select("room_id")
		.maybeSingle();
  if (error) throw new Error(`Failed to update room: ${error.message}`);
	return data !== null;
}

export async function finalizeRoomUsage(
  roomId: string,
  endedAt: string,
  usage?: RoomUsageSummary,
): Promise<{ alreadyEnded: boolean; finalizedAt: string }> {
  const { data, error } = await db().rpc("finalize_room_usage", {
    p_room_id: roomId,
    p_ended_at: endedAt,
    p_usage_day: usage?.day ?? null,
    p_usage_seconds: usage?.seconds ?? null,
  });
  if (error) throw new Error(`Failed to finalize room usage: ${error.message}`);

  const row = Array.isArray(data) ? data[0] : null;
  if (
    !row ||
    typeof row.already_ended !== "boolean" ||
    typeof row.finalized_at !== "string"
  ) {
    throw new Error("Failed to finalize room usage: invalid database response");
  }
  return {
    alreadyEnded: row.already_ended,
    finalizedAt: row.finalized_at,
  };
}

export async function getRoomById(roomId: string): Promise<RoomRow | null> {
  const { data } = await db()
    .from("rooms")
    .select("*")
    .eq("room_id", roomId)
    .maybeSingle();
  return (data as RoomRow | null) ?? null;
}

// ---------- Usage metering helpers (PD2 daily host quota) ----------

export async function getUsageSecondsForDay(
  userId: string,
	day: string,
): Promise<number> {
  const { data, error } = await db()
    .from("usage_daily")
    .select("host_seconds")
    .eq("user_id", userId)
    .eq("day", day)
    .maybeSingle();
  if (error) throw new Error(`Failed to read room usage: ${error.message}`);
  return (data?.host_seconds as number | undefined) ?? 0;
}

export async function addRoomMember(
  roomId: string,
	userId: string,
): Promise<void> {
  const { error } = await db()
    .from("room_members")
		.upsert(
			{ room_id: roomId, user_id: userId },
			{ onConflict: "room_id,user_id" },
		);
  if (error) throw new Error(`Failed to add room member: ${error.message}`);
}

export async function isRoomMember(
  roomId: string,
	userId: string,
): Promise<boolean> {
  const { data } = await db()
    .from("room_members")
    .select("user_id")
    .eq("room_id", roomId)
    .eq("user_id", userId)
    .maybeSingle();
  return data !== null;
}

export async function getRoomMemberCount(roomId: string): Promise<number> {
  const { count } = await db()
    .from("room_members")
    .select("user_id", { count: "exact", head: true })
    .eq("room_id", roomId);
  return count ?? 0;
}

export async function listRoomMembers(
	roomId: string,
): Promise<RoomMemberRow[]> {
  const { data, error } = await db()
    .from("room_members")
    .select("room_id,user_id,joined_at")
    .eq("room_id", roomId)
    .order("joined_at", { ascending: true });
  if (error) throw new Error(`Failed to list room members: ${error.message}`);
  return (data as RoomMemberRow[] | null) ?? [];
}

export async function getPersonalHistoryPolicyActive(): Promise<boolean> {
	const { data, error } = await db()
		.from("personal_history_policy")
		.select("active")
		.eq("singleton", true)
		.abortSignal(AbortSignal.timeout(10_000))
		.single();
	if (error || typeof data?.active !== "boolean")
		throw new Error("Room policy unavailable");
	return data.active;
}
export async function renewRoomMediaLease(roomId: string): Promise<unknown> {
	const { data, error } = await db()
		.rpc("renew_room_media_lease_v3", { p_room_id: roomId })
		.abortSignal(AbortSignal.timeout(10_000));
	if (error) throw new Error("Room capability unavailable");
	return data;
}
export async function commitRoomUsageDay(
	roomId: string,
	usage: { day: string; seconds: number },
): Promise<{ day: string; seconds: number }> {
	const { data, error } = await db()
		.rpc("commit_room_usage_day_v1", {
			p_room_id: roomId,
			p_day: usage.day,
			p_cumulative_seconds: usage.seconds,
		})
		.abortSignal(AbortSignal.timeout(10_000));
	if (
		error ||
		data?.day !== usage.day ||
		!Number.isInteger(data?.seconds) ||
		data.seconds < usage.seconds
	)
		throw new Error("Room usage acknowledgement unavailable");
	return data;
}

/** Effective committed total of this room's account and every bound marker scope.
 * This read remains active for protected rooms even when new admission is off. */
export async function readFree20RoomUsage(roomId: string, day: string): Promise<number> {
 const {data,error}=await db().rpc("read_free20_room_usage_v1",{p_room_id:roomId,p_day:day}).abortSignal(AbortSignal.timeout(2000));
 if(error || !Number.isSafeInteger(data) || data<0)throw new Error("ROOM_AUTHORITY_UNAVAILABLE");
 return data;
}
