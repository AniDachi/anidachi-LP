import { createHmac } from "node:crypto";
import { signAccessToken } from "./jwt";
import { jwtKeys } from "./service-keys";
import {
  createRefreshTokenFamily,
  generateRefreshToken,
  getUserById,
  revokeAllRefreshTokenFamiliesForUser,
  revokeRefreshTokenFamily,
  rotateRefreshTokenFamily,
  type RefreshChannel,
} from "./db";

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

const REFRESH_SUCCESSOR_DOMAIN = "anidachi-refresh-successor-v1";

export function deriveRefreshTokenSuccessor(
  predecessor: string,
  channel: RefreshChannel,
  key = jwtKeys().active,
): string {
  return createHmac("sha256", key)
    .update(REFRESH_SUCCESSOR_DOMAIN)
    .update("\0")
    .update(channel)
    .update("\0")
    .update(predecessor)
    .digest("base64url");
}

export async function issueRefreshTokenFamily(
  userId: string,
  channel: RefreshChannel,
): Promise<string> {
  const refreshToken = generateRefreshToken();
  await createRefreshTokenFamily(userId, refreshToken, channel);
  return refreshToken;
}

export async function rotateRefreshTokenForChannel(
  refreshToken: string,
  channel: RefreshChannel,
): Promise<{ userId: string; refreshToken: string } | null> {
  const keys = jwtKeys();
  const successor = deriveRefreshTokenSuccessor(refreshToken, channel, keys.active);
  const alternate = keys.alternate
    ? deriveRefreshTokenSuccessor(refreshToken, channel, keys.alternate)
    : undefined;
  const rotation = await rotateRefreshTokenFamily(refreshToken, successor, channel, alternate);
  if (
    (rotation.rotation_outcome !== "rotated" && rotation.rotation_outcome !== "reused") ||
    !rotation.user_id
  ) {
    return null;
  }
  const selected = rotation.use_other ? alternate : successor;
  if (!selected) throw new Error("Missing refresh successor");
  return { userId: rotation.user_id, refreshToken: selected };
}

async function signAccessTokenForUser(userId: string): Promise<string | null> {
  const user = await getUserById(userId);
  if (!user) return null;

  return signAccessToken({
    sub: userId,
    email: user.email,
    plan: user.plan,
  });
}

export async function issueTokenPair(userId: string): Promise<TokenPair> {
  const user = await getUserById(userId);
  if (!user) throw new Error(`User ${userId} not found`);

  const accessToken = await signAccessToken({
    sub: userId,
    email: user.email,
    plan: user.plan,
  });

  const refreshToken = await issueRefreshTokenFamily(userId, "website");

  return { accessToken, refreshToken };
}

/** Atomically rotates a website refresh family and issues a fresh access token. */
export async function refreshTokenPair(
  refreshToken: string,
  channel: "website",
): Promise<TokenPair | null> {
  const rotation = await rotateRefreshTokenForChannel(refreshToken, channel);
  if (!rotation) return null;

  const accessToken = await signAccessTokenForUser(rotation.userId);
  if (!accessToken) return null;

  return { accessToken, refreshToken: rotation.refreshToken };
}

/** Validates the incoming refresh token and issues a new access token. */
export async function refreshAccessToken(
  refreshToken: string
): Promise<string | null> {
  return (await refreshTokenPair(refreshToken, "website"))?.accessToken ?? null;
}

export async function revokeRefreshToken(
  token: string,
  channel: RefreshChannel,
): Promise<void> {
  await revokeRefreshTokenFamily(token, channel);
}

export async function revokeAllSessionsForUser(userId: string): Promise<void> {
  await revokeAllRefreshTokenFamiliesForUser(userId);
}
