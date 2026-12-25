import { hashToken } from "./db";
import { deriveRefreshTokenSuccessor, rotateRefreshTokenForChannel } from "./tokens";
import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { POST as websiteLogout } from "../../app/api/auth/logout/route";
import { POST as websiteRefresh } from "../../app/api/auth/refresh/route";
import { POST as extensionLogout } from "../../app/api/extension/auth/logout/route";
import { POST as extensionRefresh } from "../../app/api/extension/auth/refresh/route";
import { GET as extensionWebsiteSession } from "../../app/api/extension/auth/website-session/route";

type RpcCall = {
  name: string;
  body: Record<string, unknown>;
};

async function withMockedRefreshAuthority<T>(
  run: (calls: RpcCall[]) => Promise<T>,
  responses: {
    rotation?: unknown;
    resolution?: unknown;
  } = {},
): Promise<T> {
  const previousUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const previousKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const previousSecret = process.env.ANIDACHI_JWT_SECRET;
  const previousFetch = globalThis.fetch;
  const calls: RpcCall[] = [];
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "local-test-service-role";
  process.env.ANIDACHI_JWT_SECRET = "test-secret-for-anidachi-jwt-bridge";
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    const name = url.pathname.split("/").at(-1) ?? "";
    const body = (await request.json()) as Record<string, unknown>;
    calls.push({ name, body });

    if (name === "rotate_refresh_token_family_v1" || name === "rotate_refresh_token_family_v2") {
      return Response.json(
        Object.hasOwn(responses, "rotation")
          ? responses.rotation
          : [{ rotation_outcome: "invalid", user_id: null, family_id: null }],
      );
    }
    if (name === "resolve_refresh_token_family_v1") {
      return Response.json(responses.resolution ?? null);
    }
    if (name === "revoke_refresh_token_family_v1") {
      return Response.json(true);
    }
    throw new Error(`Unexpected Supabase request: ${request.method} ${url.pathname}`);
  };

  try {
    return await run(calls);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previousUrl;
    if (previousKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousKey;
    if (previousSecret === undefined) delete process.env.ANIDACHI_JWT_SECRET;
    else process.env.ANIDACHI_JWT_SECRET = previousSecret;
  }
}

test("website and extension refresh routes send tokens to only their own channel", async () => {
  await withMockedRefreshAuthority(async (calls) => {
    const websiteResponse = await websiteRefresh(
      new NextRequest("http://localhost/api/auth/refresh", {
        method: "POST",
        headers: { cookie: "anidachi_refresh_token=extension-family-token" },
      }),
    );
    const extensionResponse = await extensionRefresh(
      new NextRequest("http://localhost/api/extension/auth/refresh", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refreshToken: "website-family-token" }),
      }),
    );

    assert.equal(websiteResponse.status, 401);
    assert.equal(extensionResponse.status, 401);
    assert.deepEqual(
      calls.map(({ name, body }) => ({ name, channel: body.p_channel })),
      [
        { name: "rotate_refresh_token_family_v1", channel: "website" },
        { name: "rotate_refresh_token_family_v1", channel: "extension" },
      ],
    );
  });
});

test("refresh routes propagate malformed authority output instead of clearing a session", async () => {
  const malformedResults: unknown[] = [
    null,
    [],
    [
      { rotation_outcome: "invalid", user_id: null, family_id: null },
      { rotation_outcome: "invalid", user_id: null, family_id: null },
    ],
    [{ rotation_outcome: "unknown", user_id: null, family_id: null }],
    [{ rotation_outcome: "rotated", user_id: null, family_id: null }],
  ];

  for (const malformed of malformedResults) {
    await withMockedRefreshAuthority(
      async () => {
        await assert.rejects(
          websiteRefresh(
            new NextRequest("http://localhost/api/auth/refresh", {
              method: "POST",
              headers: { cookie: "anidachi_refresh_token=website-family-token" },
            }),
          ),
          /Malformed refresh token rotation response/,
        );
        await assert.rejects(
          extensionRefresh(
            new NextRequest("http://localhost/api/extension/auth/refresh", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ refreshToken: "extension-family-token" }),
            }),
          ),
          /Malformed refresh token rotation response/,
        );
      },
      { rotation: malformed },
    );
  }
});

test("website-session route propagates malformed refresh resolution output", async () => {
  await withMockedRefreshAuthority(
    async (calls) => {
      await assert.rejects(
        extensionWebsiteSession(
          new NextRequest("http://localhost/api/extension/auth/website-session", {
            headers: { cookie: "anidachi_refresh_token=website-family-token" },
          }),
        ),
        /Malformed refresh token resolution response/,
      );
      assert.deepEqual(calls.map(({ name }) => name), ["resolve_refresh_token_family_v1"]);
    },
    { resolution: [] },
  );
});

test("website and extension logout routes revoke only their own channel", async () => {
  await withMockedRefreshAuthority(async (calls) => {
    const websiteResponse = await websiteLogout(
      new NextRequest("http://localhost/api/auth/logout", {
        method: "POST",
        headers: { cookie: "anidachi_refresh_token=website-family-token" },
      }),
    );
    const extensionResponse = await extensionLogout(
      new NextRequest("http://localhost/api/extension/auth/logout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refreshToken: "extension-family-token" }),
      }),
    );

    assert.equal(websiteResponse.status, 200);
    assert.equal(extensionResponse.status, 200);
    assert.deepEqual(
      calls.map(({ name, body }) => ({ name, channel: body.p_channel })),
      [
        { name: "revoke_refresh_token_family_v1", channel: "website" },
        { name: "revoke_refresh_token_family_v1", channel: "extension" },
      ],
    );
  });
});

test("a retry across keys makes one RPC with hashes and returns only the selected successor", async () => {
  const previous = { ...process.env };
  process.env.ANIDACHI_JWT_SECRET_NEXT = "b".repeat(64);
  process.env.ANIDACHI_JWT_ROTATION = "switch";
  const row = {
    user_id: "70000000-0000-4000-8000-000000000099",
    family_id: "70000000-0000-4000-8000-000000000098",
    rotation_outcome: "reused", use_other: true,
  };
  try {
    for (const channel of ["website", "extension"] as const) {
      await withMockedRefreshAuthority(async (calls) => {
        const original = "synthetic-refresh";
        const before = deriveRefreshTokenSuccessor(original, channel, process.env.ANIDACHI_JWT_SECRET);
        const after = deriveRefreshTokenSuccessor(original, channel);
        assert.notEqual(before, after);
        assert.deepEqual(await rotateRefreshTokenForChannel(original, channel),
          { userId: row.user_id, refreshToken: before });
        assert.deepEqual(calls, [{
          name: "rotate_refresh_token_family_v2",
          body: {
            p_token_hash: hashToken(original), p_channel: channel,
            p_successor_token_hash: hashToken(after), p_other_hash: hashToken(before),
          },
        }]);
      }, { rotation: [row] });
      for (const invalid of [[], [row, row], [{ ...row, use_other: 1 }],
        [{ ...row, rotation_outcome: "rotated" }], [{ ...row, extra: null }]]) {
        await withMockedRefreshAuthority(async (calls) => {
          await assert.rejects(rotateRefreshTokenForChannel("synthetic", channel), /Malformed/);
          assert.equal(calls.length, 1);
        }, { rotation: invalid });
      }
    }
  } finally {
    for (const name of ["ANIDACHI_JWT_SECRET_NEXT", "ANIDACHI_JWT_ROTATION"]) {
      if (previous[name] === undefined) delete process.env[name];
      else process.env[name] = previous[name];
    }
  }
});
