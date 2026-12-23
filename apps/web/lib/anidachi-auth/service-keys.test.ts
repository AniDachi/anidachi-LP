import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import test from "node:test";
import { selectServiceKeys } from "@anidachi/protocol";
import { signRoomHistoryAttestation, verifyRoomToken as verifyAtWorker } from "../../../api/src/auth";
import { hasValidInternalAuthorization, internalKeys as workerInternal } from "../../../api/src/internal-auth";
import { hasValidInternalServiceAuthorization } from "../internal-service-auth";
import { signExtensionAccessToken, verifyExtensionAccessToken } from "./extension-session";
import { signAccessToken, signRoomToken, verifyAccessToken, verifyRoomToken } from "./jwt";
import { roomCapabilitiesForPlan } from "./plan-entitlements";
import { internalKeys } from "./service-keys";
import { createTrialAbuseTokens, TRIAL_BROWSER_MAX_AGE } from "./trial-abuse";
import { uninstallRevisions } from "./uninstall-revision";
import { verifyWatchHistoryAuthority } from "./watch-history-authority";

const key = () => randomBytes(32).toString("hex");
const a = key(), b = key(), unrelated = key();
const sub = randomUUID();

test("staging a candidate does not trust it, and invalid transitions fail closed", () => {
  assert.deepEqual(selectServiceKeys(a, b, undefined), { active: a });
  assert.deepEqual(selectServiceKeys(a, b, "prepare"), { active: a, alternate: b });
  assert.deepEqual(selectServiceKeys(a, b, "switch"), { active: b, alternate: a });
  assert.deepEqual(selectServiceKeys(a, b, "next"), { active: b });
  assert.deepEqual(selectServiceKeys(b, b, "next"), { active: b });
  assert.deepEqual(selectServiceKeys(b, undefined, undefined), { active: b });
  for (const phase of ["prepare", "switch", "next", "", "unexpected"]) {
    assert.throws(() => selectServiceKeys(a, undefined, phase));
    assert.throws(() => selectServiceKeys(a, "short", phase));
  }
  assert.throws(() => selectServiceKeys(a, a, "switch"));
  assert.throws(() => selectServiceKeys(undefined, b, "prepare"));
  assert.throws(() => selectServiceKeys(a, b, "unknown"));
});

test("staggered Web and Worker deployments agree without admitting dedicated job credentials", () => {
  const drain = key();
  const base = { ANIDACHI_INTERNAL_API_SECRET: a, ANIDACHI_INTERNAL_API_SECRET_NEXT: b };
  const bearer = (secret: string) => "Bearer " + secret;
  for (const phase of ["prepare", "switch", "next"]) {
    Object.assign(process.env, base, { ANIDACHI_INTERNAL_API_ROTATION: phase });
    for (const peer of ["prepare", "switch", "next"]) {
      const env = { ...base, ANIDACHI_INTERNAL_API_ROTATION: peer };
      const receives = (secret: string) => hasValidInternalAuthorization(bearer(secret), env);
      assert.equal(receives(internalKeys().active), !(phase === "prepare" && peer === "next"));
      assert.equal(hasValidInternalServiceAuthorization(bearer(workerInternal(env).active)),
        !(peer === "prepare" && phase === "next"));
      for (const bad of [unrelated, drain, ""]) {
        assert(!receives(bad));
        assert(!hasValidInternalServiceAuthorization(bearer(bad)));
      }
      assert(!hasValidInternalServiceAuthorization(bearer(a), drain));
      assert(!hasValidInternalServiceAuthorization(bearer(b), ""));
      assert(hasValidInternalServiceAuthorization(bearer(drain), drain));
    }
  }
});

test("website, extension, room and history tokens keep their scopes during rollout and rollback", async () => {
  const room = { roomId: "room-one", participantSessionId: "member", roomGeneration: 2, sourceGeneration: 3 };
  const identity = { sub, email: "account@example.invalid", plan: "plus" } as const;
  const base = { ANIDACHI_JWT_SECRET: a, ANIDACHI_JWT_SECRET_NEXT: b };
  const select = (phase: string) => {
    const env = { ...base, ANIDACHI_JWT_ROTATION: phase };
    Object.assign(process.env, env);
    return env;
  };
  const mint = async (phase: string) => {
    const env = select(phase);
    return {
      access: await signAccessToken(identity),
      extension: await signExtensionAccessToken(identity),
      token: await signRoomToken({ ...room, sub, role: "host", capabilities: roomCapabilitiesForPlan("plus") }),
      receipt: await signRoomHistoryAttestation({ ...room, sub }, env),
    };
  };
  const first = await mint("prepare"), second = await mint("switch");
  const checkHistory = (attestation: string, authenticatedUserId = sub, now?: Date) =>
    verifyWatchHistoryAuthority({ authority: { ...room, attestation }, authenticatedUserId, now });
  for (const phase of ["switch", "prepare"]) {
    const env = select(phase);
    for (const { token, access, extension, receipt } of [first, second]) {
      assert.equal((await verifyAtWorker(token, room.roomId, env))?.sub, sub);
      assert.equal((await verifyRoomToken(token))?.sub, sub);
      assert.equal(await verifyAtWorker(token, "other-room", env), null);
      assert.equal(await verifyAtWorker(access, room.roomId, env), null);
      assert.equal((await verifyAccessToken(access))?.sub, sub);
      assert.equal((await verifyExtensionAccessToken(extension))?.sub, sub);
      assert.equal(await verifyExtensionAccessToken(access), null);
      assert.equal(await verifyAccessToken(extension), null);
      const claims = await checkHistory(receipt);
      assert.equal(claims.exp - claims.iat, 86400);
      await checkHistory(receipt, sub, new Date((claims.exp - 1) * 1000));
      await assert.rejects(checkHistory(receipt, sub, new Date(claims.exp * 1000)));
      await assert.rejects(checkHistory(receipt, randomUUID()));
      await assert.rejects(verifyWatchHistoryAuthority({
        authority: { ...room, attestation: receipt }, authenticatedUserId: sub,
        secret: new TextEncoder().encode(unrelated),
      }));
    }
  }
  const final = select("next");
  assert.equal(await verifyAtWorker(first.token, room.roomId, final), null);
  assert.equal(await verifyAccessToken(first.access), null);
  assert.equal(await verifyExtensionAccessToken(first.extension), null);
  await assert.rejects(checkHistory(first.receipt));
  await checkHistory(second.receipt);
  assert.equal((await verifyAccessToken(second.access))?.sub, sub);
  assert.equal((await verifyExtensionAccessToken(second.extension))?.sub, sub);
  assert.equal((await verifyAtWorker(second.token, room.roomId, final))?.sub, sub);
});

test("only valid browser cookies retain their exact identity and remaining lifetime", () => {
  const origin = "https://example.test";
  let time = Date.now();
  const now = () => time;
  const before = createTrialAbuseTokens(a, origin, now);
  const during = createTrialAbuseTokens({ active: b, alternate: a }, origin, now);
  const after = createTrialAbuseTokens(b, origin, now);
  const cookie = before.issueCookie();
  const marker = before.readCookie(cookie)!;
  const denial = before.issueDenial(marker, sub);
  time += 123000;
  const renewed = during.browserCookie(cookie);
  assert.equal(renewed.maxAge, TRIAL_BROWSER_MAX_AGE - 123);
  assert.equal(cookie.split(".")[0], renewed.cookie.split(".")[0]);
  assert.equal(after.readCookie(renewed.cookie), marker);
  assert.equal(after.readCookie(cookie), null);
  assert(during.isDenied(renewed.cookie, denial, sub));
  assert.equal(during.browserCookie(renewed.cookie).maxAge, undefined);
  for (const invalid of [denial, cookie + "x", createTrialAbuseTokens(a, "https://other.test", now).issueCookie()]) {
    assert.equal(during.readCookie(invalid), null);
    assert.notEqual(after.readCookie(during.browserCookie(invalid).cookie), marker);
  }
  time += renewed.maxAge! * 1000;
  assert.equal(after.readCookie(renewed.cookie), null);
  assert.equal(during.readCookie(cookie), null);
});

test("an offer already reviewed keeps its snapshot binding and original expiry", () => {
  let time = Date.now();
  const now = () => time;
  const first = Buffer.from(a), second = Buffer.from(b);
  const revision = uninstallRevisions(first, now).sign("review");
  const during = uninstallRevisions(second, now, first);
  during.verify(revision, "review");
  assert.throws(() => during.verify(revision, "changed"));
  assert.throws(() => uninstallRevisions(second, now).verify(revision, "review"));
  time = Number(revision.split(".")[0]);
  assert.throws(() => during.verify(revision, "review"));
});
