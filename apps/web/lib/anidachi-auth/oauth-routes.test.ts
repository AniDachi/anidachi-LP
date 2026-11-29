import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import { handleOAuthCallback } from "./handle-oauth-callback";
import {
  buildDiscordAuthUrl,
  exchangeDiscordCode,
} from "./oauth/discord";
import { buildGoogleAuthUrl, exchangeGoogleCode } from "./oauth/google";
import {
  handleDiscordOAuthStart,
  handleGoogleOAuthStart,
} from "./oauth-start";
import {
  oauthCorrelationCookieName,
  type OAuthLoginTransactionStart,
} from "./oauth-transaction";

const originalFetch = globalThis.fetch;
const originalConsoleError = console.error;
const originalEnv = {
  ANIDACHI_GOOGLE_CLIENT_ID: process.env.ANIDACHI_GOOGLE_CLIENT_ID,
  ANIDACHI_GOOGLE_CLIENT_SECRET: process.env.ANIDACHI_GOOGLE_CLIENT_SECRET,
  DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
  DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET,
};

afterEach(() => {
  globalThis.fetch = originalFetch;
  console.error = originalConsoleError;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("browser OAuth routes", () => {
  it("starts Google and Discord with S256 and independent transaction cookies", async () => {
    process.env.ANIDACHI_GOOGLE_CLIENT_ID = "google-client";
    process.env.ANIDACHI_GOOGLE_CLIENT_SECRET = "google-secret";
    process.env.DISCORD_CLIENT_ID = "discord-client";
    process.env.DISCORD_CLIENT_SECRET = "discord-secret";
    const starts = [
      fixedStart(secret(1), secret(2), secret(3)),
      fixedStart(secret(4), secret(5), secret(6)),
    ];

    const google = await handleGoogleOAuthStart(
      new NextRequest(
        "https://staging.anidachi.app/api/auth/google?returnTo=%2Faccount%2Fwatch-library",
      ),
      { createTransaction: async () => starts[0] },
    );
    const discord = await handleDiscordOAuthStart(
      new NextRequest(
        "https://staging.anidachi.app/api/auth/discord?returnTo=%2Faccount",
      ),
      { createTransaction: async () => starts[1] },
    );

    const googleUrl = new URL(google.headers.get("location") ?? "");
    const discordUrl = new URL(discord.headers.get("location") ?? "");
    assert.equal(googleUrl.searchParams.get("state"), starts[0].state);
    assert.equal(googleUrl.searchParams.get("code_challenge"), starts[0].codeChallenge);
    assert.equal(googleUrl.searchParams.get("code_challenge_method"), "S256");
    assert.equal(discordUrl.searchParams.get("state"), starts[1].state);
    assert.equal(discordUrl.searchParams.get("code_challenge"), starts[1].codeChallenge);
    assert.equal(discordUrl.searchParams.get("code_challenge_method"), "S256");

    assert.equal(
      google.cookies.get(starts[0].correlationCookieName)?.value,
      starts[0].correlationSecret,
    );
    assert.equal(
      discord.cookies.get(starts[1].correlationCookieName)?.value,
      starts[1].correlationSecret,
    );
    assert.notEqual(starts[0].correlationCookieName, starts[1].correlationCookieName);
    const googleSetCookie = google.headers.get("set-cookie") ?? "";
    assert.match(googleSetCookie, /HttpOnly/i);
    assert.match(googleSetCookie, /Path=\/api\/auth\/callback\/google/i);
    assert.match(googleSetCookie, /SameSite=lax/i);
    assert.match(googleSetCookie, /Max-Age=600/i);
  });

  it("keeps OAuth start failures generic for unauthenticated callers", async () => {
    console.error = () => {};
    const response = await handleGoogleOAuthStart(
      new NextRequest("https://staging.anidachi.app/api/auth/google"),
      {
        createTransaction: async () => {
          throw new Error("internal postgres detail");
        },
      },
    );

    assert.equal(
      response.headers.get("location"),
      "https://staging.anidachi.app/login?error=oauth_failed",
    );
    assert.ok(!(await response.text()).includes("internal postgres detail"));
  });

  it("consumes the exact transaction before exchange and clears only its cookie", async () => {
    const state = secret(7);
    const correlationSecret = secret(8);
    const cookieName = oauthCorrelationCookieName(state);
    const calls: string[] = [];
    const response = await handleOAuthCallback({
      provider: "google",
      request: callbackRequest("google", state, correlationSecret, "code-1"),
      exchangeFn: async (code, origin, codeVerifier) => {
        calls.push(`exchange:${code}:${origin}:${codeVerifier}`);
        return profile("google-user");
      },
      dependencies: {
        consumeTransaction: async (input) => {
          calls.push(`consume:${input.provider}:${input.state}`);
          return { returnTo: "/account/watch-library", codeVerifier: "V".repeat(43) };
        },
        upsertUser: async () => {
          calls.push("upsert");
          return { id: "user-1" } as never;
        },
        issueTokenPair: async () => {
          calls.push("tokens");
          return { accessToken: "access", refreshToken: "refresh" };
        },
        setAuthCookies: () => {
          calls.push("cookies");
        },
      },
    });

    assert.deepEqual(calls, [
      `consume:google:${state}`,
      `exchange:code-1:https://staging.anidachi.app:${"V".repeat(43)}`,
      "upsert",
      "tokens",
      "cookies",
    ]);
    assert.equal(
      response.headers.get("location"),
      "https://staging.anidachi.app/account/watch-library",
    );
    assert.equal(response.cookies.get(cookieName)?.value, "");
    assert.match(response.headers.get("set-cookie") ?? "", /Max-Age=0/i);
  });

  it("keeps the chosen checkout after a provider cancellation for either provider", async () => {
    for (const provider of ["google", "discord"] as const) {
      const state = secret(15);
      const request = callbackRequest(provider, state, secret(16), "unused");
      request.nextUrl.searchParams.set("error", "access_denied");
      const response = await handleOAuthCallback({
        provider, request,
        exchangeFn: async () => { throw new Error("must not exchange canceled login"); },
        dependencies: {
          consumeTransaction: async () => ({
            returnTo: "/checkout?plan=pro&billing=monthly", codeVerifier: "V".repeat(43),
          }),
        },
      });
      const redirect = new URL(response.headers.get("location")!);
      assert.equal(redirect.pathname, "/login");
      assert.equal(redirect.searchParams.get("next"), "/checkout?plan=pro&billing=monthly");
      assert.equal(redirect.searchParams.get("error"), "oauth_failed");
      assert.equal(response.cookies.get(oauthCorrelationCookieName(state))?.value, "");
    }
  });

  it("preserves a valid checkout on OAuth start failure, never a foreign return URL", async () => {
    console.error = () => {};
    for (const returnTo of ["/checkout?plan=plus&billing=yearly", "https://evil.example/checkout?plan=plus&billing=yearly"]) {
      const response = await handleGoogleOAuthStart(new NextRequest(
        `https://staging.anidachi.app/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`,
      ), { createTransaction: async () => { throw new Error("unavailable"); } });
      const redirect = new URL(response.headers.get("location")!);
      assert.equal(redirect.origin, "https://staging.anidachi.app");
      assert.equal(redirect.searchParams.get("next"), returnTo.startsWith("/") ? returnTo : null);
    }
  });

  it("preserves uninstall Plus/Pro through success, cancellation and start failure for both providers", async () => {
    for (const provider of ["google", "discord"] as const) {
      for (const plan of ["plus", "pro"]) {
        const returnTo = `/uninstall?plan=${plan}`;
        const state = secret(17);
        for (const canceled of [false, true]) {
          const request = callbackRequest(provider, state, secret(18), "code");
          if (canceled) request.nextUrl.searchParams.set("error", "access_denied");
          const response = await handleOAuthCallback({
            provider, request, exchangeFn: async () => profile(`${provider}-user`),
            dependencies: {
              consumeTransaction: async () => ({ returnTo, codeVerifier: "V".repeat(43) }),
              upsertUser: async () => ({ id: "user-1" }) as never,
              issueTokenPair: async () => ({ accessToken: "access", refreshToken: "refresh" }),
              setAuthCookies: () => {},
            },
          });
          const redirect = new URL(response.headers.get("location")!);
          assert.equal(redirect.origin, "https://staging.anidachi.app");
          assert.equal(canceled ? redirect.searchParams.get("next") : redirect.pathname + redirect.search, returnTo);
        }
        console.error = () => {};
        const start = provider === "google" ? handleGoogleOAuthStart : handleDiscordOAuthStart;
        const failed = await start(new NextRequest(`https://staging.anidachi.app/api/auth/${provider}?returnTo=${encodeURIComponent(returnTo)}`), {
          createTransaction: async () => { throw new Error("unavailable"); },
        });
        assert.equal(new URL(failed.headers.get("location")!).searchParams.get("next"), returnTo);
      }
    }
  });

  it("rejects cross-provider swaps and callback replays before exchange", async () => {
    const state = secret(9);
    const correlationSecret = secret(10);
    let exchanges = 0;
    const exchangeFn = async () => {
      exchanges += 1;
      return profile("google-user");
    };
    let used = false;
    const consumeTransaction = async (input: { provider: "discord" | "google" }) => {
      if (used || input.provider !== "google") return null;
      used = true;
      return { returnTo: "/account", codeVerifier: "V".repeat(43) };
    };

    const swapped = await handleOAuthCallback({
      provider: "discord",
      request: callbackRequest("discord", state, correlationSecret, "code-2"),
      exchangeFn,
      dependencies: {
        consumeTransaction,
      },
    });
    await handleOAuthCallback({
      provider: "google",
      request: callbackRequest("google", state, correlationSecret, "code-3"),
      exchangeFn,
      dependencies: {
        consumeTransaction,
        upsertUser: async () => ({ id: "user-1" }) as never,
        issueTokenPair: async () => ({
          accessToken: "access",
          refreshToken: "refresh",
        }),
        setAuthCookies: () => {},
      },
    });
    const replayed = await handleOAuthCallback({
      provider: "google",
      request: callbackRequest("google", state, correlationSecret, "code-4"),
      exchangeFn,
      dependencies: {
        consumeTransaction,
      },
    });

    assert.equal(exchanges, 1);
    assert.equal(
      swapped.headers.get("location"),
      "https://staging.anidachi.app/login?error=invalid_state",
    );
    assert.equal(
      replayed.headers.get("location"),
      "https://staging.anidachi.app/login?error=invalid_state",
    );
  });

  it("consumes and clears a valid transaction when the provider callback fails", async () => {
    const state = secret(11);
    const correlationSecret = secret(12);
    let consumed = 0;
    const request = new NextRequest(
      `https://staging.anidachi.app/api/auth/callback/google?error=access_denied&state=${state}`,
      {
        headers: {
          cookie: `${oauthCorrelationCookieName(state)}=${correlationSecret}`,
        },
      },
    );
    const response = await handleOAuthCallback({
      provider: "google",
      request,
      exchangeFn: async () => profile("never"),
      dependencies: {
        consumeTransaction: async () => {
          consumed += 1;
          return { returnTo: "/account", codeVerifier: "M".repeat(43) };
        },
      },
    });

    assert.equal(consumed, 1);
    assert.equal(
      response.headers.get("location"),
      "https://staging.anidachi.app/login?error=oauth_failed",
    );
    assert.equal(
      response.cookies.get(oauthCorrelationCookieName(state))?.value,
      "",
    );
  });

  it("clears only the attempted transaction cookie when durable consume fails", async () => {
    const state = secret(13);
    const correlationSecret = secret(14);
    const cookieName = oauthCorrelationCookieName(state);
    const response = await handleOAuthCallback({
      provider: "google",
      request: callbackRequest("google", state, correlationSecret, "code-4"),
      exchangeFn: async () => profile("never"),
      dependencies: {
        consumeTransaction: async () => {
          throw new Error("database unavailable");
        },
      },
    });

    assert.equal(
      response.headers.get("location"),
      "https://staging.anidachi.app/login?error=oauth_failed",
    );
    assert.equal(response.cookies.get(cookieName)?.value, "");
    assert.match(response.headers.get("set-cookie") ?? "", /Max-Age=0/i);
  });

  it("sends the derived verifier in both provider token exchanges", async () => {
    process.env.ANIDACHI_GOOGLE_CLIENT_ID = "google-client";
    process.env.ANIDACHI_GOOGLE_CLIENT_SECRET = "google-secret";
    process.env.DISCORD_CLIENT_ID = "discord-client";
    process.env.DISCORD_CLIENT_SECRET = "discord-secret";
    const bodies: URLSearchParams[] = [];
    globalThis.fetch = async (_input, init) => {
      bodies.push(new URLSearchParams(String(init?.body ?? "")));
      if (bodies.length === 1 || bodies.length === 3) {
        return Response.json({ access_token: "provider-access" });
      }
      return Response.json({
        sub: "google-user",
        id: "discord-user",
        email: "user@example.test",
        verified: true,
        name: "User",
        username: "User",
      });
    };

    await exchangeGoogleCode(
      "google-code",
      "https://staging.anidachi.app",
      "google-verifier",
    );
    await exchangeDiscordCode(
      "discord-code",
      "https://staging.anidachi.app",
      "discord-verifier",
    );

    assert.equal(bodies[0].get("code_verifier"), "google-verifier");
    assert.equal(bodies[2].get("code_verifier"), "discord-verifier");
  });

  it("provider URL builders require the S256 challenge", () => {
    process.env.ANIDACHI_GOOGLE_CLIENT_ID = "google-client";
    process.env.ANIDACHI_GOOGLE_CLIENT_SECRET = "google-secret";
    process.env.DISCORD_CLIENT_ID = "discord-client";
    process.env.DISCORD_CLIENT_SECRET = "discord-secret";
    const google = new URL(
      buildGoogleAuthUrl("state", "https://staging.anidachi.app", "challenge"),
    );
    const discord = new URL(
      buildDiscordAuthUrl("state", "https://staging.anidachi.app", "challenge"),
    );

    for (const url of [google, discord]) {
      assert.equal(url.searchParams.get("code_challenge"), "challenge");
      assert.equal(url.searchParams.get("code_challenge_method"), "S256");
    }
  });
});

function fixedStart(
  state: string,
  correlationSecret: string,
  codeChallenge: string,
): OAuthLoginTransactionStart {
  return {
    state,
    correlationSecret,
    correlationCookieName: oauthCorrelationCookieName(state),
    codeChallenge,
    codeChallengeMethod: "S256",
  };
}

function callbackRequest(
  provider: "discord" | "google",
  state: string,
  correlationSecret: string,
  code: string,
): NextRequest {
  return new NextRequest(
    `https://staging.anidachi.app/api/auth/callback/${provider}?code=${code}&state=${state}`,
    {
      headers: {
        cookie: `${oauthCorrelationCookieName(state)}=${correlationSecret}`,
      },
    },
  );
}

function profile(providerId: string) {
  return {
    providerId,
    email: "user@example.test",
    displayName: "User",
    avatarUrl: null,
  };
}

function secret(byte: number): string {
  return Buffer.alloc(32, byte).toString("base64url");
}


it("checkout session recovery clears a stale access cookie before sign-in when refresh is missing", async () => {
  const { GET } = await import("../../app/api/auth/refresh/route");
  const { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } = await import("./cookies");
  const next = "/checkout?plan=pro&billing=yearly";
  const response = await GET(new NextRequest(
    `https://staging.anidachi.app/api/auth/refresh?next=${encodeURIComponent(next)}`,
    { headers: { cookie: `${ACCESS_TOKEN_COOKIE}=stale-session` } },
  ));
  assert.equal(response.status, 303);
  const redirect = new URL(response.headers.get("location")!);
  assert.equal(redirect.pathname, "/login");
  assert.equal(redirect.searchParams.get("next"), next);
  for (const cookie of [ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE]) {
    assert.equal(response.cookies.get(cookie)?.value, "");
    assert.equal(response.cookies.get(cookie)?.maxAge, 0);
  }
});

it("verified provider email is recorded for the signed-in account; missing proof does not become verified",async()=>{
 for(const verified of [true,false,undefined]){
  const seen:string[]=[];
  const response=await handleOAuthCallback({provider:"google",request:callbackRequest("google",secret(21),secret(22),"code"),
   exchangeFn:async()=>({...profile("google-user"),emailVerified:verified}),
   dependencies:{consumeTransaction:async()=>({returnTo:"/account",codeVerifier:"V".repeat(43)}),upsertUser:async()=>({id:"user-1",email:profile("google-user").email}) as never,
    recordVerifiedEmail:async(userId,email)=>{seen.push(userId+":"+email);},issueTokenPair:async()=>({accessToken:"access",refreshToken:"refresh"}),setAuthCookies:()=>{}}});
  assert.equal(response.headers.get("location"),"https://staging.anidachi.app/account");assert.equal(seen.length,verified?1:0);
  if(verified)assert.equal(seen[0],"user-1:"+profile("google-user").email);
 }
});
it("verification-record outage cannot block an existing account login",async()=>{
 const response=await handleOAuthCallback({provider:"google",request:callbackRequest("google",secret(23),secret(24),"code"),
  exchangeFn:async()=>({...profile("google-user"),emailVerified:true}),dependencies:{consumeTransaction:async()=>({returnTo:"/account",codeVerifier:"V".repeat(43)}),
   upsertUser:async()=>({id:"user-1"}) as never,recordVerifiedEmail:async()=>{throw Error("unavailable");},issueTokenPair:async()=>({accessToken:"access",refreshToken:"refresh"}),setAuthCookies:()=>{}}});
 assert.equal(response.headers.get("location"),"https://staging.anidachi.app/account");
});
it("Google email proof is copied only from the provider boolean",async()=>{
 process.env.ANIDACHI_GOOGLE_CLIENT_ID="google-client";process.env.ANIDACHI_GOOGLE_CLIENT_SECRET="google-secret";
 for(const verified of [true,false,undefined,"true"]){
  let call=0;globalThis.fetch=async()=>new Response(JSON.stringify(++call===1?{access_token:"fixture-token"}:{sub:"google-user",email:"fixture@example.test",email_verified:verified}));
  const p=await exchangeGoogleCode("fixture-code","https://staging.anidachi.app","V".repeat(43));assert.equal(p.emailVerified,verified===true);
 }
});

function firstTouchCallbackRequest(state: string, correlationSecret: string, firstTouch: string | null): NextRequest {
  const cookies = [`${oauthCorrelationCookieName(state)}=${correlationSecret}`];
  if (firstTouch !== null) cookies.push(`anidachi_first_touch=${firstTouch}`);
  return new NextRequest(
    `https://staging.anidachi.app/api/auth/callback/google?code=code&state=${state}`,
    { headers: { cookie: cookies.join("; ") } },
  );
}

const fixtureFirstTouch = encodeURIComponent(
  JSON.stringify({ p: "/netflix-watch-party", r: "www.google.com", u: "utm_source=chatgpt.com" }),
);

it("a new account saves where it came from once, with provider and sign-in flow", async () => {
  const saved: unknown[] = [];
  let cookiesSet = 0;
  const response = await handleOAuthCallback({
    provider: "google",
    request: firstTouchCallbackRequest(secret(31), secret(32), fixtureFirstTouch),
    exchangeFn: async () => profile("google-user"),
    dependencies: {
      consumeTransaction: async () => ({ returnTo: "/friend/invite/opaque", codeVerifier: "V".repeat(43) }),
      upsertUser: async () => ({ id: "new-user", created_at: new Date().toISOString() }) as never,
      recordFirstTouch: async (row) => { saved.push(row); },
      issueTokenPair: async () => ({ accessToken: "access", refreshToken: "refresh" }),
      setAuthCookies: () => { cookiesSet++; },
    },
  });
  assert.equal(response.headers.get("location"), "https://staging.anidachi.app/friend/invite/opaque");
  assert.equal(cookiesSet, 1);
  assert.deepEqual(saved, [{
    userId: "new-user",
    provider: "google",
    flow: "friend_invite",
    firstTouch: {
      first_landing_path: "/netflix-watch-party",
      first_referrer_host: "www.google.com",
      first_utm: "utm_source=chatgpt.com",
    },
  }]);
});

it("a new account without a marketing visit still saves its flow with no landing page", async () => {
  const saved: unknown[] = [];
  await handleOAuthCallback({
    provider: "google",
    request: firstTouchCallbackRequest(secret(33), secret(34), null),
    exchangeFn: async () => profile("google-user"),
    dependencies: {
      consumeTransaction: async () => ({ returnTo: "/extension/connect?handoff=opaque", codeVerifier: "V".repeat(43) }),
      upsertUser: async () => ({ id: "new-user", created_at: new Date().toISOString() }) as never,
      recordFirstTouch: async (row) => { saved.push(row); },
      issueTokenPair: async () => ({ accessToken: "access", refreshToken: "refresh" }),
      setAuthCookies: () => {},
    },
  });
  assert.deepEqual(saved, [{ userId: "new-user", provider: "google", flow: "extension", firstTouch: {} }]);
});

it("an existing account sign-in never writes a first touch", async () => {
  let calls = 0;
  await handleOAuthCallback({
    provider: "google",
    request: firstTouchCallbackRequest(secret(35), secret(36), fixtureFirstTouch),
    exchangeFn: async () => profile("google-user"),
    dependencies: {
      consumeTransaction: async () => ({ returnTo: "/account", codeVerifier: "V".repeat(43) }),
      upsertUser: async () => ({ id: "old-user", created_at: "2026-01-01T00:00:00.000Z" }) as never,
      recordFirstTouch: async () => { calls++; },
      issueTokenPair: async () => ({ accessToken: "access", refreshToken: "refresh" }),
      setAuthCookies: () => {},
    },
  });
  assert.equal(calls, 0);
});

it("a first-touch outage cannot block a new account sign-in", async () => {
  let cookiesSet = 0;
  const response = await handleOAuthCallback({
    provider: "google",
    request: firstTouchCallbackRequest(secret(37), secret(38), fixtureFirstTouch),
    exchangeFn: async () => profile("google-user"),
    dependencies: {
      consumeTransaction: async () => ({ returnTo: "/account", codeVerifier: "V".repeat(43) }),
      upsertUser: async () => ({ id: "new-user", created_at: new Date().toISOString() }) as never,
      recordFirstTouch: async () => { throw new Error("unavailable"); },
      issueTokenPair: async () => ({ accessToken: "access", refreshToken: "refresh" }),
      setAuthCookies: () => { cookiesSet++; },
    },
  });
  assert.equal(response.headers.get("location"), "https://staging.anidachi.app/account");
  assert.equal(cookiesSet, 1);
});

it("a first-touch save that never finishes or throws at once cannot delay a new sign-in, for Google and Discord", async () => {
  const stalls = [
    async () => new Promise<void>(() => {}),
    (() => { throw new Error("sync failure"); }) as never,
  ];
  for (const provider of ["google", "discord"] as const) {
    for (const recordFirstTouch of stalls) {
      let cookiesSet = 0;
      const state = secret(provider === "google" ? 41 : 42);
      const response = await Promise.race([
        handleOAuthCallback({
          provider,
          request: new NextRequest(
            `https://staging.anidachi.app/api/auth/callback/${provider}?code=code&state=${state}`,
            { headers: { cookie: `${oauthCorrelationCookieName(state)}=${secret(43)}; anidachi_first_touch=${fixtureFirstTouch}` } },
          ),
          exchangeFn: async () => profile(`${provider}-user`),
          dependencies: {
            consumeTransaction: async () => ({ returnTo: "/extension/connect?handoff=opaque", codeVerifier: "V".repeat(43) }),
            upsertUser: async () => ({ id: "new-user", created_at: new Date().toISOString() }) as never,
            recordFirstTouch,
            issueTokenPair: async () => ({ accessToken: "access", refreshToken: "refresh" }),
            setAuthCookies: () => { cookiesSet++; },
          },
        }),
        new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), 500)),
      ]);
      assert.notEqual(response, "timeout");
      assert.equal((response as Response).headers.get("location"), "https://staging.anidachi.app/extension/connect?handoff=opaque");
      assert.equal(cookiesSet, 1);
    }
  }
});
