import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import type { Pool } from "pg";
import { getUserIdentityById } from "./db";
import { accountReadBudget, AccountReadUnavailable } from "./account-read";
import test from "node:test";
import { NextRequest } from "next/server";
import { GET } from "../../app/api/me/route";
import { signExtensionAccessToken } from "./extension-session";
import { ensureProfileForUser, getFriendInvitePreview, listFriends } from "./social";
import { getAccountIdentity } from "./account-identity";

const user = {
  id: "11111111-1111-4111-8111-111111111111", email: "test@example.test",
  display_name: "Alex", avatar_url: "https://example.test/avatar.png", plan: "plus" as const,
  discord_id: null, google_id: null, created_at: "2026-10-14T00:00:00.000Z",
};
const profile = {
  user_id: user.id, display_name: "Custom name", avatar_url: user.avatar_url,
  handle: "alex", created_at: user.created_at, updated_at: user.created_at,
};
const friendId = "22222222-2222-4222-8222-222222222222";

type Call = { table: string; method: string; body: Record<string, unknown> | null; select: string | null };
async function database<T>(run: (calls: Call[]) => Promise<T>, options: {
  missingUser?: boolean; missingProfile?: boolean; missingAvatar?: boolean; insertRace?: boolean;
  errorTable?: "users" | "profiles";
  errorStatus?: number;
  friendProfileMissing?: boolean;
} = {}) {
  const prior = { url: process.env.NEXT_PUBLIC_SUPABASE_URL, expiry: process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY, secret: process.env.ANIDACHI_JWT_SECRET, fetch: globalThis.fetch };
  delete process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "local-test-key";
  process.env.ANIDACHI_JWT_SECRET = "local-test-jwt-secret";
  const calls: Call[] = [];
  let profileReads = 0;
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    const table = url.pathname.split("/").at(-1)!;
    const body = request.method === "GET" ? null : await request.json();
    const select = url.searchParams.get("select");
    calls.push({ table, method: request.method, body, select });
    if (options.errorTable === table) return Response.json({ message: "database unavailable" }, { status: options.errorStatus ?? 400 });
    const project = (row: Record<string, unknown> | null) => {
      if (!row || !select || select === "*") return row;
      return Object.fromEntries(select.split(",").map(key => [key, row[key]]));
    };
    if (table === "users" && request.method === "GET") {
      if (url.searchParams.get("id") === `in.(${friendId})`) {
        return Response.json([project({ ...user, id: friendId, display_name: "Friend fallback" })]);
      }
      assert.equal(url.searchParams.get("id"), `eq.${user.id}`);
      return Response.json(project(options.missingUser ? null : user));
    }
    if (table === "profiles" && request.method === "GET") {
      if (url.searchParams.get("user_id") === `in.(${friendId})`) {
        return Response.json(options.friendProfileMissing ? [] : [project({ ...profile, user_id: friendId })]);
      }
      assert.equal(url.searchParams.get("user_id"), `eq.${user.id}`);
      profileReads += 1;
      return Response.json(project(options.missingProfile && (!options.insertRace || profileReads === 1)
        ? null : { ...profile, avatar_url: options.missingAvatar ? null : profile.avatar_url }));
    }
    if (table === "profiles" && request.method === "POST") {
      if (options.insertRace) return Response.json({ code: "23505", message: "duplicate" }, { status: 409 });
      return Response.json(project({ ...profile, ...body }));
    }
    if (table === "profiles" && request.method === "PATCH") return Response.json(project({ ...profile, ...body }));
    if (table === "friend_invite_links") return Response.json({
      sender_user_id: user.id, revoked_at: null, accepted_at: null,
      created_at: user.created_at, expires_at: "2099-01-01T00:00:00.000Z",
    });
    if (table === "friendships") return Response.json([{
      id: "friendship", requester_user_id: user.id, addressee_user_id: friendId,
      status: "accepted", blocked_by_user_id: null, requested_at: user.created_at,
      responded_at: user.created_at, updated_at: user.created_at,
    }]);
    throw new Error(`Unexpected database request ${request.method} ${url.pathname}`);
  };
  try { return await run(calls); } finally {
    globalThis.fetch = prior.fetch;
    for (const [key, value] of Object.entries({ NEXT_PUBLIC_SUPABASE_URL: prior.url,
      SUPABASE_SERVICE_ROLE_KEY: prior.key, ANIDACHI_DB_TOKEN_EXPIRES_AT: prior.expiry, ANIDACHI_JWT_SECRET: prior.secret })) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
}
async function account() {
  const token = await signExtensionAccessToken({ sub: user.id, email: user.email, plan: user.plan });
  return GET(new NextRequest("https://staging.anidachi.app/api/me", {
    headers: { authorization: `Bearer ${token}` },
  }));
}

test("account response uses one user read and preserves custom public profile", async () => {
  await database(async (calls) => {
    const response = await account();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      user: { id: user.id, email: user.email, displayName: "Alex", avatarUrl: user.avatar_url, plan: "plus" },
      profile: { userId: user.id, displayName: "Custom name", avatarUrl: user.avatar_url, handle: "alex" },
    });
    assert.equal(calls.filter(call => call.table === "users").length, 1);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].select, "id,email,display_name,avatar_url,plan,site_locale");
    assert.equal(calls[1].select, "user_id,handle,display_name,avatar_url");
  });
});

test("repeated account reads leave no recurring service-client timers", async (t) => {
  await database(async (calls) => {
    const intervals = t.mock.method(globalThis, "setInterval");
    for (let i = 0; i < 3; i++) {
      assert.equal((await account()).status, 200);
    }
    assert.equal(calls.length, 6);
    assert.equal(intervals.mock.callCount(), 0);
  });
});

test("an expired rotating database token keeps the same account session retryable", async () => {
  await database(async (calls) => {
    const token = await signExtensionAccessToken({ sub: user.id, email: user.email, plan: user.plan });
    const request = () => GET(new NextRequest("https://staging.anidachi.app/api/me", {
      headers: { authorization: `Bearer ${token}` },
    }));
    assert.equal((await request()).status, 200);
    process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT = String(Math.floor(Date.now() / 1000));
    // Cover the interval before the poll removes the token as well as the gap afterwards.
    for (const retired of [false, true]) {
      if (retired) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      const response = await request();
      assert.equal(response.status, 503);
      assert.equal(response.headers.get("retry-after"), "1");
      assert.equal(response.headers.get("cache-control"), "private, no-store");
      assert.equal(response.headers.get("set-cookie"), null);
      assert.deepEqual(await response.json(), { error: "Account temporarily unavailable" });
    }
    assert.equal(calls.length, 2);
    process.env.SUPABASE_SERVICE_ROLE_KEY = "new-local-test-key";
    process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT = String(Math.floor(Date.now() / 1000) + 3600);
    const response = await request();
    assert.equal(response.status, 200);
    assert.equal((await response.json()).user.id, user.id);
    assert.equal(calls.length, 4);
  });
});

test("a missing static key or URL is still a configuration error", async () => {
  await database(async (calls) => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    for (const expiry of [undefined, "bad", "", "0", "-1", "1.5", "9999999999"]) {
      if (expiry === undefined) delete process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT;
      else process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT = expiry;
      await assert.rejects(account(), /Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY/);
    }
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT = "1700000000";
    await assert.rejects(account(), /Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY/);
    assert.deepEqual(calls, []);
  });
});

test("a token retired between user and profile reads does not trigger a repair", async () => {
  await database(async (calls) => {
    const fetchUser = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
      const result = await fetchUser(input, init);
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT = "1700000000";
      return result;
    };
    assert.equal((await account()).status, 503);
    assert.deepEqual(calls.map(c => [c.table, c.method]), [["users", "GET"]]);
  });
});

test("missing authenticated user does not create a profile", async () => {
  await database(async (calls) => {
    const response = await account();
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: "User not found" });
    assert.equal(calls.length, 1);
  }, { missingUser: true });
});

for (const scenario of ["missingProfile", "missingAvatar", "insertRace"] as const) {
  test(`account keeps ${scenario} repair without rereading its user`, async () => {
    await database(async (calls) => {
      const response = await account();
      assert.equal(response.status, 200);
      const payload = await response.json();
      assert.equal(payload.profile.userId, user.id);
      assert.equal(payload.profile.avatarUrl, user.avatar_url);
      assert.equal(calls.filter(call => call.table === "users").length, 1);
      const write = calls.find(call => call.method !== "GET");
      assert.ok(write);
      if (scenario === "missingAvatar") assert.equal(write.body?.avatar_url, user.avatar_url);
      else assert.equal(write.body?.user_id, user.id);
    }, scenario === "insertRace" ? { missingProfile: true, insertRace: true } : { [scenario]: true });
  });
}

test("profile ensure still verifies a user when no loaded snapshot is supplied", async () => {
  await database(async (calls) => {
    assert.deepEqual(await ensureProfileForUser(user.id), {
      user_id: profile.user_id, handle: profile.handle,
      display_name: profile.display_name, avatar_url: profile.avatar_url,
    });
    assert.equal(calls.filter(call => call.table === "users").length, 1);
  });
});

test("account render reuses its user read and preserves the public profile", async () => {
  await database(async (calls) => {
    const result = await getAccountIdentity(user.id);
    assert.equal(result.user?.email, user.email);
    assert.equal(result.profile?.display_name, profile.display_name);
    assert.equal(calls.filter(call => call.table === "users").length, 1);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].select, "id,email,display_name,avatar_url,plan,site_locale");
  });
});

test("missing account render owner does not load or create a profile", async () => {
  await database(async (calls) => {
    assert.deepEqual(await getAccountIdentity(user.id), { user: null, profile: null });
    assert.equal(calls.length, 1);
  }, { missingUser: true });
});

for (const errorTable of ["users", "profiles"] as const) {
  test(`identity database ${errorTable} errors stay retryable failures`, async () => {
    await database(async () => {
      await assert.rejects(account(), /Account HTTP read failed/);
      await assert.rejects(getAccountIdentity(user.id), /database unavailable/);
    }, { errorTable });
  });
}

test("friend invite preview reuses its sender read", async () => {
  await database(async (calls) => {
    const result = await getFriendInvitePreview("A".repeat(32));
    assert.deepEqual(result.sender, {
      userId: user.id, handle: profile.handle,
      displayName: profile.display_name, avatarUrl: profile.avatar_url,
    });
    assert.equal(calls.filter(call => call.table === "users").length, 1);
    assert.equal(calls.length, 3);
  });
});

for (const friendProfileMissing of [false, true]) {
  test(`social display projection preserves names and avatar fallback (missing profile: ${friendProfileMissing})`, async () => {
    await database(async (calls) => {
      const result = await listFriends(user.id);
      assert.deepEqual(result.friends[0].user, {
        userId: friendId, handle: friendProfileMissing ? null : profile.handle,
        displayName: friendProfileMissing ? "Friend fallback" : profile.display_name,
        avatarUrl: user.avatar_url,
      });
      const reads = calls.filter(call => call.table === "users" || call.table === "profiles");
      assert.equal(reads.length, 4);
      assert.equal(reads[2].select, "user_id,handle,display_name,avatar_url");
      assert.equal(reads[3].select, "id,display_name,avatar_url");
    }, { friendProfileMissing });
  });
}

test("profile ensure rejects a loaded snapshot belonging to another user", async () => {
  await database(async (calls) => {
    await assert.rejects(ensureProfileForUser(user.id, { ...user, id: "other-user" }), /user.*mismatch/i);
    assert.equal(calls.length, 0);
  });
});

async function withPool(
  steps: Array<Error | "identity" | "profile" | null | { queryError: Error }>,
  run: () => Promise<void>,
) {
  const runtime = globalThis as typeof globalThis & { anidachiWebPool?: Pool };
  const previous = runtime.anidachiWebPool;
  const env = {
    VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "staging",
    NEXT_PUBLIC_SUPABASE_URL: "https://cyppqpprkygjloyfvvvj.supabase.co",
    ANIDACHI_WEB_POOL_ENABLED: "1", ANIDACHI_WEB_POOL_PASSWORD: "fixture",
  };
  const prior = Object.keys(env).map(key => [key, process.env[key]] as const);
  Object.assign(process.env, env);
  runtime.anidachiWebPool = {
    async connect() {
      assert.ok(steps.length, "unexpected checkout");
      const step = steps.shift()!;
      if (step instanceof Error) throw step;
      return Object.assign(new EventEmitter(), {
        async query(sql: string, args: unknown[]) {
          assert.deepEqual(args, [user.id]);
          if (step && typeof step === "object") throw step.queryError;
          if (step) assert.match(sql, new RegExp(step + "_by_id"));
          return { rows: [{ value: step === "identity" ? user : step === "profile" ? profile : null }] };
        },
        release() {},
      });
    },
  } as unknown as Pool;
  try {
    await run();
    assert.equal(steps.length, 0);
  } finally {
    runtime.anidachiWebPool = previous;
    for (const [key, value] of prior) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
}

const timeout = new Error("Connection terminated due to connection timeout");
const reset = Object.assign(new Error("sensitive detail"), { code: "ECONNRESET" });

test("a transient checkout or query can recover without HTTP or disclosing details", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  await database(async calls => withPool([timeout, "identity", { queryError: reset }, "profile"], async () => {
    const response = await account();
    assert.equal(response.status, 200);
    assert.equal((await response.json()).profile.displayName, profile.display_name);
    assert.deepEqual(calls, []);
    const logs = JSON.stringify(warn.mock.calls.map(call => call.arguments));
    assert.match(logs, /connect_timeout/);
    assert.match(logs, /ECONNRESET/);
    assert.doesNotMatch(logs, /sensitive detail|example.test|11111111|fixture/);
  }));
});

test("two failures use the same HTTP owner and columns for this request only", async () => {
  await database(async calls => withPool([timeout, reset, "identity", "profile"], async () => {
    const fallback = await account();
    const normal = await account();
    assert.equal(fallback.status, 200);
    assert.deepEqual(await fallback.json(), await normal.json());
    assert.deepEqual(calls.map(c => c.select), [
      "id,email,display_name,avatar_url,plan,site_locale", "user_id,handle,display_name,avatar_url",
    ]);
  }));
});

test("profile-only fallback repairs a missing profile once", async () => {
  await database(async calls => withPool(["identity", timeout, reset], async () => {
    assert.equal((await account()).status, 200);
    assert.deepEqual(calls.map(c => [c.table, c.method]), [["profiles", "GET"], ["profiles", "POST"]]);
  }), { missingProfile: true });
});

test("temporary failure on both transports gives a private 503 without SDK replays", async () => {
  for (const table of ["users", "profiles"] as const) {
    await database(async calls => withPool(table === "users" ? [timeout, reset] : ["identity", reset, timeout], async () => {
      const response = await account();
      assert.equal(response.status, 503);
      assert.match(response.headers.get("cache-control")!, /no-store/);
      assert.equal(response.headers.get("retry-after"), "1");
      assert.deepEqual(await response.json(), { error: "Account temporarily unavailable" });
      assert.equal(calls.length, 1);
    }), { errorTable: table, errorStatus: 503 });
  }
});

test("a missing owner stays missing on either transport", async () => {
  await database(async calls => {
    await withPool([null], async () => { assert.equal((await account()).status, 404); });
    assert.deepEqual(calls, []);
    await withPool([timeout, reset], async () => { assert.equal((await account()).status, 404); });
    assert.equal(calls.length, 1);
  }, { missingUser: true });
});

test("permissions, TLS, schema and unknown errors never switch transports", async () => {
  await database(async calls => {
    for (const code of ["42501", "28P01", "CERT_HAS_EXPIRED", "42883", "unknown"]) {
      await withPool([Object.assign(new Error("private"), { code })], async () => {
        await assert.rejects(account(), /Database unavailable/);
      });
    }
    assert.deepEqual(calls, []);
  });
});

test("other identity callers keep a single attempt", async () => {
  await database(async calls => withPool([timeout], async () => {
    await assert.rejects(getUserIdentityById(user.id), /Database unavailable/);
    assert.deepEqual(calls, []);
  }));
});

test("the HTTP reserve is shared and an expired budget never starts another read", async () => {
  await database(async calls => withPool([], async () => {
    const budget = accountReadBudget();
    budget.deadline = Date.now() + 2000;
    assert.equal((await getUserIdentityById(user.id, budget))?.id, user.id);
    budget.deadline = Date.now() - 1;
    await assert.rejects(getUserIdentityById(user.id, budget), AccountReadUnavailable);
    assert.equal(calls.length, 1);
  }));
});

test("a dropped HTTP connection after pool failure returns 503", async () => {
  await database(async () => withPool([reset, timeout], async () => {
    let requests = 0;
    globalThis.fetch = async () => { requests++; throw new TypeError("fetch failed"); };
    assert.equal((await account()).status, 503);
    assert.equal(requests, 1);
  }));
});

test("a failed profile repair is never replayed or reported as a temporary read outage", async () => {
  await database(async () => withPool(["identity", null], async () => {
    const methods: string[] = [];
    globalThis.fetch = async (url, init) => {
      methods.push(new Request(url, init).method);
      return Response.json({ message: "write failed" }, { status: 503 });
    };
    await assert.rejects(account(), /Failed to ensure profile/);
    assert.deepEqual(methods, ["POST"]);
  }));
});
