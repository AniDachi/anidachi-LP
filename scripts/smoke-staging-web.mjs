#!/usr/bin/env node

const STAGING_ACCESS_PATH = "/__anidachi/staging-access";

const baseUrl = normalizeBaseUrl(
  process.env.STAGING_WEB_HTTP_BASE ?? "https://staging.anidachi.app",
);
const accessCode = process.env.STAGING_ACCESS_CODE;

if (!accessCode) {
  throw new Error("STAGING_ACCESS_CODE is required");
}

function normalizeBaseUrl(value) {
  return value.replace(/\/+$/, "");
}

function url(pathname) {
  return new URL(pathname, baseUrl).toString();
}

function assertStatus(response, expected, label) {
  if (response.status !== expected) {
    throw new Error(`${label}: expected ${expected}, got ${response.status}`);
  }
}

async function assertTextIncludes(response, expected, label) {
  const text = await response.text();
  if (!text.includes(expected)) {
    throw new Error(`${label}: expected response text to include ${expected}`);
  }
  return text;
}

function assertHeaderIncludes(response, name, expected, label) {
  const actual = response.headers.get(name) ?? "";
  if (!actual.toLowerCase().includes(expected.toLowerCase())) {
    throw new Error(`${label}: expected ${name} to include ${expected}, got ${actual}`);
  }
}

function getSetCookies(response) {
  if (typeof response.headers.getSetCookie === "function") {
    return response.headers.getSetCookie();
  }
  const header = response.headers.get("set-cookie");
  return header ? [header] : [];
}

function extractCookie(response, cookieName) {
  for (const header of getSetCookies(response)) {
    const [cookiePair] = header.split(";");
    if (cookiePair?.startsWith(`${cookieName}=`)) {
      return cookiePair;
    }
  }
  return null;
}

function formBody(values) {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    body.set(key, value);
  }
  return body;
}

// Node's fetch has no overall time limit, so one stalled staging response used to hold the
// whole acceptance job until GitHub cancelled it. Each request now gets a limit and one retry.
const REQUEST_TIMEOUT_MS = 30_000;
const REQUEST_ATTEMPTS = 2;

async function fetchManual(pathname, init = {}) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fetch(url(pathname), {
        redirect: "manual",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        ...init,
      });
    } catch (error) {
      const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
      if (!timedOut) throw error;
      if (attempt >= REQUEST_ATTEMPTS) {
        throw new Error(`${pathname}: no response within ${REQUEST_TIMEOUT_MS / 1000} s (${attempt} attempts)`);
      }
      console.warn(`${pathname}: no response within ${REQUEST_TIMEOUT_MS / 1000} s, retrying`);
    }
  }
}

async function verifySubscriptionPrices(stagingCookie) {
  for (const [currency, monthly, yearly] of [
    ["usd", [499, 799], [4990, 7990]],
    ["eur", [499, 799], [4990, 7990]],
    ["brl", [2900, 4900], [29000, 49000]],
  ]) {
    const path = "/api/billing/offer?previewCurrency=" + currency;
    const response = await fetchManual(path, { headers: { cookie: stagingCookie } });
    assertStatus(response, 200, path);
    const offer = await response.json();
    for (const [period, prices, expected] of [
      ["monthly", offer.prices, monthly],
      ["yearly", offer.yearlyPrices, yearly],
    ]) {
      for (const [i, plan] of ["plus", "pro"].entries()) {
        const price = prices?.[plan];
        if (price?.currency !== currency || price.unitAmount !== expected[i] || price.billingPeriod !== period)
          throw new Error("Incorrect staging Stripe offer for " + [currency, plan, period].join(" "));
      }
    }
    console.log("Verified monthly and yearly Stripe offers in " + currency);
  }
}

async function verifyRoomCodeEntry(stagingCookie) {
  const headers = { cookie: stagingCookie };
  for (const [home, locale] of [["/", "en"], ["/de", "de"], ["/es", "es"], ["/fr", "fr"], ["/it", "it"], ["/ko", "ko"], ["/pt-br", "pt-BR"]]) {
    const path = locale === "en" ? "/room-code" : "/room-code?lang=" + locale;
    const landing = await fetchManual(home, { headers });
    assertStatus(landing, 200, home);
    await assertTextIncludes(landing, `href="${path}"`, home);
    const form = await fetchManual(path, { headers });
    assertStatus(form, 200, path);
    assertHeaderIncludes(form, "x-robots-tag", "noindex", path);
    const html = await assertTextIncludes(form, 'id="room-digits"', path);
    if (home !== "/") {
      if (!getSetCookies(form).some(cookie => cookie.includes("ani_visit_language=" + locale))) {
        throw new Error(path + " did not remember the visitor language");
      }
      if (!html.includes('lang="' + locale + '"')) throw new Error(path + " has no localized form");
    }
  }

  // Never guess a real room code or spend the shared lookup budget in CI.
  const invalid = { method: "POST", body: JSON.stringify({ code: "short" }) };
  const json = { "content-type": "application/json" };
  const gated = await fetchManual("/api/room-code", { ...invalid, headers: json });
  assertStatus(gated, 401, "Room code lookup without staging access");
  const lookup = await fetchManual("/api/room-code", { ...invalid, headers: { ...json, ...headers } });
  assertStatus(lookup, 400, "Invalid room code");
  assertHeaderIncludes(lookup, "cache-control", "no-store", "Room code lookup");
  // Reach the handler on both hosts. The staging proxy rejects single-word placeholders at the gate.
  const issue = await fetchManual("/api/rooms/smoke/code", {
    method: "POST", headers: { authorization: "Bearer invalid.invalid.invalid" },
  });
  assertStatus(issue, 401, "Issue room code with invalid extension session");
  await assertTextIncludes(issue, "unauthorized", "Room code session check");
  console.log("Room code pages, staging gate and invalid input checks passed.");
}

async function verifyPlatformCopy(stagingCookie) {
  const platforms = ["Crunchyroll", "Netflix", "YouTube", "Disney+", "HBO Max", "Prime Video", "Hulu"];
  const headers = { cookie: stagingCookie };
  for (const path of ["/watch-party-app", "/extension", "/de/erweiterung", "/es/extension", "/fr/extension", "/it/estensione", "/ko/extension"]) {
    const page = await fetchManual(path, { headers });
    assertStatus(page, 200, path);
    const body = await page.text();
    const schemas = [...body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map(match => JSON.parse(match[1]));
    const answers = schemas.filter(schema => schema["@type"] === "FAQPage")
      .flatMap(schema => schema.mainEntity.map(question => question.acceptedAnswer.text));
    // Korean copy uses Hangul names and leaves out HBO Max and Hulu, which aren't sold there.
    const expected = path.startsWith("/ko/") ? ["크런치롤", "넷플릭스", "유튜브", "디즈니+", "Prime Video"] : platforms;
    if (!answers.some(answer => expected.every(name => answer.includes(name)))) {
      throw new Error(`${path}: missing supported service in the published FAQ`);
    }
  }
  for (const [path, allowance] of [
    ["/pricing", "Free includes 30 minutes a day"],
    ["/pt-br/planos", "Planos e preços do AniDachi"],
    ["/it/prezzi", "Free include 30 minuti al giorno"],
    ["/ko/pricing", "Free에서는 하루 30분"],
    ["/fr/tarifs", "Free inclut 30 minutes par jour"],
    ["/es/precios", "Free incluye 30 minutos al día"],
    ["/de/preise", "Mit Free hast du 30 Minuten am Tag"],
  ]) {
    const page = await fetchManual(path, { headers });
    assertStatus(page, 200, path);
    const html = await assertTextIncludes(page, allowance, path);
    // The shared HTML holds the translated plans. Regional amounts only mount
    // after hydration and the private offer read.
    const headings = {
      "/pricing": "Watch together. Choose your plan.",
      "/pt-br/planos": "Assista com amigos. Escolha seu plano.",
      "/it/prezzi": "Scegli il tuo piano",
      "/ko/pricing": "같이 볼 요금제를 선택하세요.",
      "/fr/tarifs": "Choisis ta formule",
      "/es/precios": "Ve videos con tus amigos. Elige tu plan.",
      "/de/preise": "Gemeinsam schauen. Tarif wählen.",
    };
    if (!html.includes(headings[path]) || !html.includes("pricing-plans__grid"))
      throw new Error(path + ": missing localized pricing section");
    for (const plan of ["free", "plus", "pro"])
      if (!html.includes(`id="pricing-${plan}-title"`))
        throw new Error(path + ": missing " + plan + " plan in the HTML");
    if (html.match(/<h1[ >]/g)?.length !== 1)
      throw new Error(path + ": expected exactly one H1 in the HTML");
    // The FAQ names every region, so its prices are right for any visitor.
    const faq = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map(match => JSON.parse(match[1])).find(schema => schema["@type"] === "FAQPage");
    if (!faq?.mainEntity.some(({ acceptedAnswer: { text } }) =>
      /4[.,]99/.test(text) && /7[.,]99/.test(text) && text.includes("€") && /29[.,]00/.test(text) && /49[.,]00/.test(text)))
      throw new Error(path + ": missing regional prices in the pricing FAQ");
    // Shared HTML must not pin a visitor to the language's old currency.
    if (/class="pricing-plans__amount">[^<]*\d/.test(html))
      throw new Error(path + ": regional price leaked into cached HTML");
    if (path === "/de/preise" && /20 Min(?:uten|\.) (?:pro|am) Tag/i.test(html)) {
      throw new Error(path + ": outdated daily allowance in the German pricing table");
    }
  }
  // The English plan picker hydrates from the selected query string. The home
  // page also publishes the monthly prices as server-rendered structured data.
  const home = await fetchManual("/", { headers });
  assertStatus(home, 200, "staging home");
  const homeHtml = await home.text();
  const app = [...homeHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1])).find(schema => schema["@type"] === "SoftwareApplication");
  for (const [currency, plus, pro] of [
    ["USD", "4.99", "7.99"], ["EUR", "4.99", "7.99"], ["BRL", "29.00", "49.00"],
  ]) {
    for (const [name, price] of [["AniDachi Plus", plus], ["AniDachi Pro", pro]]) {
      const offer = app?.offers?.find(item => item.name === name && item.priceCurrency === currency);
      const regions = currency === "USD" ? offer?.ineligibleRegion : offer?.eligibleRegion;
      const count = { USD: 22, EUR: 21, BRL: 1 }[currency];
      if (offer?.price !== price || regions?.length !== count ||
          regions.includes("BR") !== (currency !== "EUR") || regions.includes("DE") !== (currency !== "BRL"))
        throw new Error("Incorrect regional monthly price for " + name + " " + currency);
    }
  }
  const llms = await fetchManual("/llms.txt", { headers });
  assertStatus(llms, 404, "staging llms.txt indexing guard");
  console.log("Seven supported streaming services verified on staging in English, German, Spanish, French, Italian and Korean");
}

async function main() {
  const stagingExtensionId = "ndkfphbchhfephdodcpehdcoclojagje";
  const extensionNext = `/extension/connect?${new URLSearchParams({
    client_id: stagingExtensionId,
    redirect_uri: `https://${stagingExtensionId}.chromiumapp.org/auth`,
    state: "s".repeat(43),
    code_challenge: "c".repeat(43),
    code_challenge_method: "S256",
  })}`;

  const gate = await fetchManual("/");
  assertStatus(gate, 200, "GET / without cookie");
  assertHeaderIncludes(gate, "x-robots-tag", "noindex", "GET / without cookie");
  await assertTextIncludes(gate, 'name="password"', "GET / without cookie");

  const rejected = await fetchManual(STAGING_ACCESS_PATH, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", origin: new URL(baseUrl).origin },
    body: formBody({ password: "wrong-password", next: "/" }),
  });
  assertStatus(rejected, 200, "POST staging access with wrong password");
  await assertTextIncludes(
    rejected,
    "Wrong password. Try again.",
    "POST staging access with wrong password",
  );
  if (extractCookie(rejected, "anidachi_staging_access")) {
    throw new Error("POST staging access with wrong password: unexpected access cookie");
  }

  const accepted = await fetchManual(STAGING_ACCESS_PATH, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", origin: new URL(baseUrl).origin },
    body: formBody({ password: accessCode, next: extensionNext }),
  });
  assertStatus(accepted, 303, "POST staging access with correct password");
  const stagingCookie = extractCookie(accepted, "anidachi_staging_access");
  if (!stagingCookie) {
    throw new Error("POST staging access with correct password: missing access cookie");
  }
  const acceptedLocation = accepted.headers.get("location") ?? "";
  if (!acceptedLocation.includes("/extension/connect")) {
    throw new Error(
      `POST staging access with correct password: expected redirect to /extension/connect, got ${acceptedLocation}`,
    );
  }

  await verifyPlatformCopy(stagingCookie);
  await verifyRoomCodeEntry(stagingCookie);
  await verifySubscriptionPrices(stagingCookie);

  const connect = await fetchManual(extensionNext, {
    headers: { cookie: stagingCookie },
  });
  if (connect.status < 300 || connect.status > 399) {
    throw new Error(
      `GET /extension/connect with cookie: expected redirect, got ${connect.status}`,
    );
  }
  const connectLocation = connect.headers.get("location") ?? "";
  if (!connectLocation.includes("/login?next=")) {
    throw new Error(
      `GET /extension/connect with cookie: expected redirect to /login?next=..., got ${connectLocation}`,
    );
  }

  const login = await fetchManual(connectLocation, {
    headers: { cookie: stagingCookie },
  });
  assertStatus(login, 200, "GET /login with cookie");
  const loginText = await login.text();
  for (const expected of [
    "Continue with Discord",
    "Continue with Google",
    "/api/auth/discord?returnTo=",
    "/api/auth/google?returnTo=",
    "%2Fextension%2Fconnect",
  ]) {
    if (!loginText.includes(expected)) {
      throw new Error(`GET /login with cookie: expected response text to include ${expected}`);
    }
  }

  for (const [view, action] of [
    ["install", "Install extension"], ["login", "Sign in to join"], ["join", "Join room"],
  ]) {
    const ticket = await fetchManual(`/dev/room-invite?view=${view}&platform=netflix`, {
      headers: { cookie: stagingCookie },
    });
    assertStatus(ticket, 200, `Invite ticket ${view}`);
    assertHeaderIncludes(ticket, "x-robots-tag", "noindex", `Invite ticket ${view}`);
    const html = await ticket.text();
    const homeLink = html.match(/<footer[^>]*><a ([^>]+)>AniDachi<\/a><\/footer>/)?.[1] ?? "";
    if (!homeLink.includes('href="/"') || !homeLink.includes('target="_blank"')) {
      throw new Error(`Invite ticket ${view}: expected homepage link in a new tab`);
    }
    for (const expected of ["Staging preview", "The Queen’s Gambit", "Invited by", "Doubled Pawns", action]) {
      if (!html.includes(expected)) throw new Error(`Invite ticket ${view}: missing ${expected}`);
    }
  }
  const invitePath = "/room/00000000-0000-4000-8000-000000000000";
  const loginPath = "/login?next=" + encodeURIComponent(invitePath);
  const guestInvite = await fetchManual(invitePath, { headers: { cookie: stagingCookie } });
  assertStatus(guestInvite, 307, "Guest invitation");
  if (new URL(guestInvite.headers.get("location"), baseUrl).href !== url(loginPath)) {
    throw new Error("Guest invitation lost its return path");
  }
  const inviteLogin = await fetchManual(loginPath, {
    headers: { cookie: stagingCookie },
  });
  assertStatus(inviteLogin, 200, "Guest invitation sign-in");
  await assertTextIncludes(inviteLogin, 'aria-label="Room invitation"', "Guest invitation sign-in");
  console.log("Invitation ticket smoke passed: install, sign in, join and guest invite route");

  // A guest must keep the chosen plan/period across the protected page and login.
  // Read-only: never start OAuth or create a Stripe session in this smoke.
  for (const [plan, billing] of [["plus", "yearly"], ["pro", "monthly"]]) {
    const checkoutPath = `/checkout?plan=${plan}&billing=${billing}`;
    const checkout = await fetchManual(checkoutPath, {
      headers: { cookie: stagingCookie },
    });
    assertStatus(checkout, 307, `GET ${checkoutPath}`);
    const destination = new URL(checkout.headers.get("location") ?? "", baseUrl);
    if (destination.origin !== new URL(baseUrl).origin ||
        destination.pathname !== "/login" ||
        destination.searchParams.get("next") !== checkoutPath) {
      throw new Error(`GET ${checkoutPath}: expected login with the exact selection`);
    }
    const selectedLogin = await fetchManual(destination.href, {
      headers: { cookie: stagingCookie },
    });
    assertStatus(selectedLogin, 200, `GET login for ${plan} ${billing}`);
    assertHeaderIncludes(selectedLogin, "x-robots-tag", "noindex", "Checkout login");
    const selectedText = await selectedLogin.text();
    const label = plan === "plus" ? "Plus" : "Pro";
    for (const expected of [
      `Sign in to continue with ${label}`,
      `Your ${billing} plan is selected.`,
      `/api/auth/google?returnTo=${encodeURIComponent(checkoutPath)}`,
      `/api/auth/discord?returnTo=${encodeURIComponent(checkoutPath)}`,
    ]) {
      if (!selectedText.includes(expected)) {
        throw new Error(`Checkout login: missing ${expected}`);
      }
    }
  }
  console.log("Guest checkout selection smoke passed: Plus yearly, Pro monthly");

  // Report count availability separately: an existing data outage must not be
  // mistaken for a checkout regression or replaced with an invented total.
  const community = await fetchManual("/api/community-stats", {
    headers: { cookie: stagingCookie },
  });
  const communityData = await community.json();
  if (community.ok && Number.isSafeInteger(communityData.count) && communityData.count > 0) {
    console.log(`Community count available: ${communityData.count}`);
  } else {
    console.warn(`Community count unavailable (HTTP ${community.status}); counter remains hidden`);
  }

  // All locales publish the steps as HowTo data, even when the examples hydrate later.
  for (const [path, toolbar, capsule, friends, join, back] of [
    ["/extension", "From the Chrome extension", "From the AniDachi capsule",
      "Invite friends and groups", "Join with a code or link", "Back to video"],
    ["/it/estensione", "Dall’estensione per Chrome", "Dalla capsula AniDachi",
      "Invita amici e gruppi", "Entra con un codice o un link", "Torna al video"],
    ["/ko/extension", "Chrome 확장 프로그램에서", "AniDachi 캡슐에서",
      "친구 및 그룹 초대", "코드 또는 링크로 참여", "영상으로 돌아가기"],
    ["/fr/extension", "Depuis l’extension Chrome", "Depuis la capsule AniDachi",
      "Inviter des amis et des groupes", "Rejoindre avec un code ou un lien", "Revenir à la vidéo"],
    ["/es/extension", "Desde la extensión de Chrome", "Desde la cápsula de AniDachi",
      "Invitar a amigos y grupos", "Únete con un código o enlace", "Volver al video"],
    ["/de/erweiterung", "Über die Chrome-Erweiterung", "Über die AniDachi-Kapsel",
      "Freunde und Gruppen einladen", "Mit Code oder Link beitreten", "Zurück zum Video"],
    ["/pt-br/extensao", "Pela extensão do Chrome", "Pela cápsula do AniDachi",
      "Convide amigos e grupos", "Entre com um código ou link", "Voltar ao vídeo"],
  ]) {
    const page = await fetchManual(path, { headers: { cookie: stagingCookie } });
    assertStatus(page, 200, path);
    const html = await page.text();
    const howTos = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map((match) => JSON.parse(match[1])).filter((item) => item["@type"] === "HowTo");
    if (!howTos.some(({ step }) => Array.isArray(step)
      && step[0]?.text?.includes(toolbar) && step[0].text.includes(capsule)
      && step.some((item) => item.text?.includes(friends))
      && step.some((item) => item.name === join && item.text?.trim())
      && step.some((item) => item.text?.includes(back)))) {
      throw new Error(path + ": missing localized room walkthrough");
    }
    // The English route server-renders both popup examples. Check the empty field,
    // filled example and real entry link instead of relying on a static screenshot.
    if (path === "/extension") {
      for (const marker of ['id="using-create-from-extension"', 'id="using-open-the-capsule"',
        'id="using-invite-a-friend"', 'id="join-with-code"', 'id="return-to-video"',
        'data-filled="false"', 'Enter room code', 'data-filled="true"', 'href="/room-code?lang=en"']) {
        if (!html.includes(marker)) throw new Error(path + ": missing " + marker);
      }
    }
  }
  console.log("English, German, Spanish, French, Italian, Korean and Brazilian Portuguese room walkthroughs and Chrome room picker passed");

  const apiRooms = await fetchManual("/api/rooms", { method: "POST" });
  assertStatus(apiRooms, 401, "POST /api/rooms without access");
  assertHeaderIncludes(apiRooms, "content-type", "application/json", "POST /api/rooms");
  const apiRoomsBody = await apiRooms.json();
  if (apiRoomsBody.error !== "Staging access required") {
    throw new Error(
      `POST /api/rooms without access: expected staging error, got ${JSON.stringify(
        apiRoomsBody,
      )}`,
    );
  }

  const install = await fetchManual("/extension", {
    headers: { cookie: stagingCookie, "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile" },
  });
  assertStatus(install, 200, "GET /extension on mobile");
  await assertTextIncludes(install, "chromewebstore.google.com/detail/", "Mobile install page");
  // Exercise the same-origin form route without reserving quota or sending mail.
  const invalidEmail = await fetchManual("/api/extension/install-link", {
    method: "POST",
    headers: { cookie: stagingCookie, origin: new URL(baseUrl).origin, "content-type": "application/json" },
    body: JSON.stringify({ email: "" }),
  });
  assertStatus(invalidEmail, 400, "POST install link without an email address");
  if ((await invalidEmail.json()).error !== "invalid_email") {
    throw new Error("Mobile install endpoint did not return its validation response");
  }
  console.log("Mobile install page and email endpoint smoke passed");

  const robots = await fetchManual("/robots.txt");
  assertStatus(robots, 200, "GET /robots.txt");
  await assertTextIncludes(robots, "Disallow: /", "GET /robots.txt");

  const sitemap = await fetchManual("/sitemap.xml");
  assertStatus(sitemap, 200, "GET /sitemap.xml");
  const sitemapText = await sitemap.text();
  if (sitemapText.includes("<url>")) {
    throw new Error("GET /sitemap.xml: expected empty sitemap");
  }

  console.log(`Staging smoke passed for ${baseUrl}`);
}

await main();
