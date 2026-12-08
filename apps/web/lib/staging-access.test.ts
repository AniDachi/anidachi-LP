import assert from "node:assert/strict";
import test from "node:test";
import {
  buildStagingAccessCookieValue,
  canBypassStagingGate,
  getStagingAccessConfig,
  isValidStagingAccessCookie,
  passwordMatchesStagingGate,
  sanitizeStagingAccessNextPath,
  sha256Hex,
} from "./staging-access";

test("room quota only bypasses staging for authenticated GET", () => {
  const pathname = "/api/me/room-quota";
  assert.equal(canBypassStagingGate({ pathname, method: "GET", authorization: "Bearer token" }), true);
  assert.equal(canBypassStagingGate({ pathname, method: "GET" }), false);
  assert.equal(canBypassStagingGate({ pathname, method: "POST", authorization: "Bearer token" }), false);
});

for (const { pathname, method } of [
  { pathname: "/api/me/hosting-status", method: "GET" },
  { pathname: "/api/me/hosting-warning/claim", method: "POST" },
]) {
  test(`${method} ${pathname} reaches route authentication with an extension bearer`, () => {
    assert.equal(canBypassStagingGate({ pathname, method, authorization: "Bearer token" }), true);
  });

  test(`${method} ${pathname} keeps the staging gate without a bearer`, () => {
    for (const authorization of [undefined, null, "", "Basic token", "bearer token"]) {
      assert.equal(canBypassStagingGate({ pathname, method, authorization }), false);
    }
  });

  test(`${pathname} does not broaden the bearer bypass to other methods or paths`, () => {
    for (const otherMethod of ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]) {
      if (otherMethod === method) continue;
      assert.equal(canBypassStagingGate({ pathname, method: otherMethod, authorization: "Bearer token" }), false);
    }
    for (const otherPath of [`${pathname}/extra`, `${pathname}-other`]) {
      assert.equal(canBypassStagingGate({ pathname: otherPath, method, authorization: "Bearer token" }), false);
    }
  });
}

test("capacity metadata only bypasses staging for authenticated GET", () => {
  const pathname = "/api/watch-history/v3/capacity";
  assert.equal(canBypassStagingGate({ pathname, method: "GET", authorization: "Bearer token" }), true);
  assert.equal(canBypassStagingGate({ pathname, method: "GET" }), false);
  assert.equal(canBypassStagingGate({ pathname, method: "POST", authorization: "Bearer token" }), false);
  assert.equal(canBypassStagingGate({ pathname: `${pathname}/extra`, method: "GET", authorization: "Bearer token" }), false);
});

test("staging gate is disabled unless explicitly enabled", async () => {
  assert.deepEqual(await getStagingAccessConfig({ VERCEL_ENV: "preview" }), {
    enabled: false,
  });
});

test("staging gate is disabled on production even when env is configured", async () => {
  const passwordHash = await sha256Hex("secret");
  assert.deepEqual(
    await getStagingAccessConfig({
      ANIDACHI_STAGING_GATE_ENABLED: "true",
      ANIDACHI_STAGING_GATE_PASSWORD_SHA256: passwordHash,
      VERCEL_ENV: "production",
    }),
    { enabled: false },
  );
});

test("staging gate accepts hashed password config and remembers with signed cookie", async () => {
  const passwordHash = await sha256Hex("stage-password");
  const config = await getStagingAccessConfig({
    ANIDACHI_STAGING_GATE_ENABLED: "true",
    ANIDACHI_STAGING_GATE_PASSWORD_SHA256: passwordHash,
    ANIDACHI_STAGING_GATE_COOKIE_SECRET: "cookie-secret",
    VERCEL_ENV: "preview",
  });

  assert.equal(config.enabled, true);
  if (!config.enabled) throw new Error("expected enabled config");

  assert.equal(await passwordMatchesStagingGate("stage-password", config), true);
  assert.equal(await passwordMatchesStagingGate("wrong", config), false);

  const cookie = await buildStagingAccessCookieValue(config);
  assert.equal(await isValidStagingAccessCookie(cookie, config), true);
  assert.equal(await isValidStagingAccessCookie("v1.invalid", config), false);
});

test("staging gate bypasses extension token endpoints and allowed bearer API calls", () => {
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/extension/auth/exchange",
      method: "POST",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/stripe/webhook",
      method: "POST",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/stripe/webhook",
      method: "GET",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/auth/refresh",
      method: "GET",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/auth/refresh",
      method: "POST",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/rooms",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/me",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/me/profile",
      method: "PATCH",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/friends",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/friends/requests",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/friends/requests/request_1/accept",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/friends/request_1",
      method: "DELETE",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/users/user_1/block",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/recent-people",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/recent-people/user_1/hide",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/groups",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/groups",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/groups/group_1",
      method: "PATCH",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/groups/group_1/members",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/groups/group_1/members/user_1",
      method: "DELETE",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/invites",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/invites",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/invites/invite_1/accept",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/invites/invite_1/decline",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/account/room-history",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({ pathname: "/api/account/room-history", method: "GET" }),
    false,
  );
  assert.equal(
    canBypassStagingGate({ pathname: "/api/account/room-history", method: "POST", authorization: "Bearer token" }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/account/inbox",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/account/inbox/seen",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/account/inbox/seen",
      method: "GET",
      authorization: "Bearer token",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/devices/push-subscription",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/devices/device_1/push-subscription",
      method: "DELETE",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/devices/device_1/push-subscription",
      method: "POST",
      authorization: "Bearer token",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/watch-library",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/watch-library",
      method: "DELETE",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/watch-library/rooms",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/rooms/room_123",
      method: "GET",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/rooms/room_123/connect",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
	assert.equal(
		canBypassStagingGate({
			pathname: "/api/rooms/room_123/depart",
			method: "POST",
			authorization: "Bearer token",
		}),
		true,
	);
	assert.equal(
		canBypassStagingGate({
			pathname: "/api/rooms/active-session/depart",
			method: "POST",
			authorization: "Bearer token",
		}),
		true,
	);
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/rooms/room_123/end",
      method: "POST",
      authorization: "Bearer token",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/internal/rooms/room_123/ended",
      method: "POST",
      authorization: "Bearer internal-secret",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/internal/rooms/room_123/ended",
      method: "GET",
      authorization: "Bearer internal-secret",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/internal/rooms/room_123/source",
      method: "POST",
      authorization: "Bearer internal-secret",
    }),
    true,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/internal/rooms/room_123/source",
      method: "GET",
      authorization: "Bearer internal-secret",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/internal/rooms/room_123/source",
      method: "POST",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/internal/rooms/room_123/ended",
      method: "POST",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/rooms/room_123/end",
      method: "POST",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/rooms",
      method: "POST",
    }),
    false,
  );
  assert.equal(
    canBypassStagingGate({
      pathname: "/api/openclaw/health",
      method: "GET",
      authorization: "Bearer token",
    }),
    false,
  );
});

test("staging gate lets bearer-authenticated internal POST callbacks reach route authorization", () => {
  for (const pathname of [
    "/api/internal/rooms/room-1/ended",
    "/api/internal/rooms/room-1/source",
    "/api/internal/rooms/room-1/participants/user-1/departed",
    "/api/internal/future/nested/callback",
  ]) {
    assert.equal(
      canBypassStagingGate({
        pathname,
        method: "POST",
        authorization: "Bearer service-token",
      }),
      true,
      `POST ${pathname} with a bearer must reach route authorization`,
    );
    assert.equal(
      canBypassStagingGate({ pathname, method: "POST" }),
      false,
      `POST ${pathname} without a bearer must remain password-gated`,
    );
    assert.equal(
      canBypassStagingGate({
        pathname,
        method: "GET",
        authorization: "Bearer service-token",
      }),
      false,
      `GET ${pathname} must remain password-gated`,
    );
  }

  for (const pathname of ["/api/internal", "/api/internal-malicious/callback"]) {
    assert.equal(
      canBypassStagingGate({
        pathname,
        method: "POST",
        authorization: "Bearer service-token",
      }),
      false,
      `${pathname} must not match the internal callback namespace`,
    );
  }
});

test("staging gate routes extension access checks to the account verifier without a website gate cookie", () => {
  for (const pathname of ["/api/watch-history/v3/access", "/api/me/entitlements"]) {
    assert.equal(
      canBypassStagingGate({ pathname, method: "GET", authorization: "Bearer token" }),
      true,
      `${pathname} must reach its own bearer verifier`,
    );
    for (const authorization of [undefined, "Basic token"]) {
      assert.equal(canBypassStagingGate({ pathname, method: "GET", authorization }), false);
    }
    for (const method of ["POST", "PATCH", "DELETE", "PUT"]) {
      assert.equal(canBypassStagingGate({ pathname, method, authorization: "Bearer token" }), false);
    }
    for (const neighbor of [`${pathname}/extra`, `${pathname}-extra`]) {
      assert.equal(canBypassStagingGate({ pathname: neighbor, method: "GET", authorization: "Bearer token" }), false);
    }
  }
});

test("staging gate lets an extension bearer reach only the supported Watch History v3 methods", () => {
  const allowedRequests = [
    ["/api/watch-history/v3", "GET"],
    ["/api/watch-history/poster", "GET"],
    ["/api/watch-history/v3/browse", "GET"],
    ["/api/watch-history/v3/browse/title-episodes", "GET"],
    ["/api/watch-history/v3/browse/sessions", "GET"],
    ["/api/watch-history/v3/browse/options", "GET"],
    ["/api/watch-history/v3/browse/catalog", "GET"],
    ["/api/watch-history/v3/progress", "POST"],
    ["/api/watch-history/v3/preferences", "GET"],
    ["/api/watch-history/v3/preferences", "PATCH"],
    ["/api/watch-history/v3/delete", "POST"],
    ["/api/watch-history/v3/rooms", "POST"],
    ["/api/watch-history/v3/title-episodes", "GET"],
    ["/api/watch-history/v3/disney-portraits", "GET"],
    ["/api/watch-history/v3/disney-portraits", "POST"],
    ["/api/watch-history/v3/catalog/attempt", "POST"],
    ["/api/watch-history/v3/catalog", "POST"],
  ] as const;

  for (const [pathname, method] of allowedRequests) {
    assert.equal(
      canBypassStagingGate({
        pathname,
        method,
        authorization: "Bearer token",
      }),
      true,
      `${method} ${pathname} must reach the route bearer verifier`,
    );
    assert.equal(
      canBypassStagingGate({ pathname, method }),
      false,
      `${method} ${pathname} must remain password-gated without a bearer`,
    );
  }

  for (const [pathname, method] of [
    ["/api/watch-history/v3", "POST"],
    ["/api/watch-history/poster", "POST"],
    ["/api/watch-history/v3/browse", "POST"],
    ["/api/watch-history/v3/browse/title-episodes", "POST"],
    ["/api/watch-history/v3/browse/sessions", "POST"],
    ["/api/watch-history/v3/browse/options", "POST"],
    ["/api/watch-history/v3/browse/catalog", "POST"],
    ["/api/watch-history/v3/browse/catalog/extra", "GET"],
    ["/api/watch-history/v3/browse/extra", "GET"],
    ["/api/watch-history/v3/progress", "GET"],
    ["/api/watch-history/v3/preferences", "POST"],
    ["/api/watch-history/v3/delete", "DELETE"],
    ["/api/watch-history/v3/rooms", "GET"],
    ["/api/watch-history/v3/title-episodes", "POST"],
    ["/api/watch-history/v3/disney-portraits", "DELETE"],
    ["/api/watch-history/v3/disney-portraits/extra", "POST"],
    ["/api/watch-history/v3/catalog/attempt", "GET"],
    ["/api/watch-history/v3/catalog", "GET"],
    ["/api/watch-history/v3/catalog/extra", "POST"],
  ] as const) {
    assert.equal(
      canBypassStagingGate({
        pathname,
        method,
        authorization: "Bearer token",
      }),
      false,
      `${method} ${pathname} is not a supported Watch History v3 route`,
    );
  }
});

test("staging gate keeps only the exact terminal Watch History v2 methods reachable", () => {
  const allowedRequests = [
    ["/api/watch-history/v2", "GET"],
    ["/api/watch-history/v2/progress", "POST"],
    ["/api/watch-history/v2/preferences", "GET"],
    ["/api/watch-history/v2/preferences", "PATCH"],
    ["/api/watch-history/v2/delete", "POST"],
    ["/api/watch-history/v2/rooms", "POST"],
    ["/api/watch-history/v2/title-episodes", "GET"],
  ] as const;
  for (const [pathname, method] of allowedRequests) {
    assert.equal(canBypassStagingGate({ pathname, method, authorization: "Bearer token" }), true);
    assert.equal(canBypassStagingGate({ pathname, method }), false);
  }
  for (const [pathname, method] of [
    ["/api/watch-history/v2", "POST"],
    ["/api/watch-history/v2/progress", "GET"],
    ["/api/watch-history/v2/title-episodes", "POST"],
    ["/api/watch-history/v2/catalog", "POST"],
  ] as const) {
    assert.equal(canBypassStagingGate({ pathname, method, authorization: "Bearer token" }), false);
  }
});

test("staging gate keeps extension auth return targets inside the app", () => {
  assert.equal(
    sanitizeStagingAccessNextPath(
      "/extension/connect?redirect_uri=https%3A%2F%2Fabc.chromiumapp.org%2Fauth&state=s1",
    ),
    "/extension/connect?redirect_uri=https%3A%2F%2Fabc.chromiumapp.org%2Fauth&state=s1",
  );
  assert.equal(sanitizeStagingAccessNextPath("/room/abc"), "/room/abc");
  assert.equal(sanitizeStagingAccessNextPath("https://evil.example"), "/");
  assert.equal(sanitizeStagingAccessNextPath("//evil.example"), "/");
  assert.equal(sanitizeStagingAccessNextPath("/__anidachi/staging-access"), "/");
});

test("Free20 enrollment staging exception is exactly authenticated POST",()=>{
 assert.equal(canBypassStagingGate({pathname:"/api/me/free20-context",method:"POST",authorization:"Bearer token"}),true);
 for(const input of [{pathname:"/api/me/free20-context",method:"GET",authorization:"Bearer token"},{pathname:"/api/me/free20-context/extra",method:"POST",authorization:"Bearer token"},{pathname:"/api/me/free20-context",method:"POST"}])assert.equal(canBypassStagingGate(input),false);
});

test("only bearer-protected issuance can bypass staging, never code entry or resolution", () => {
  const authorization = "Bearer token";
  const pathname = "/api/rooms/example/code";
  assert.equal(canBypassStagingGate({ pathname, method:"POST", authorization }), true);
  assert.equal(canBypassStagingGate({ pathname, method:"POST" }), false);
  assert.equal(canBypassStagingGate({ pathname, method:"GET", authorization }), false);
  assert.equal(canBypassStagingGate({ pathname:"/api/room-code", method:"POST", authorization }), false);
  assert.equal(canBypassStagingGate({ pathname:"/room-code", method:"GET", authorization }), false);
});
