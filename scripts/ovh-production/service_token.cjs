// Production rehearsal Web bootstrap. The host only mounts the rotating bearer, read-only.
"use strict";
const fs = require("node:fs");
const field = "SUPABASE_SERVICE_ROLE_KEY";
const file = "/run/ovh-service/bearer";

function parse(value, now) {
  if (!/^[\w-]+\.[\w-]+\.[\w-]{43}$/.test(value) || value.length > 512) throw Error("Invalid token");
  const [head, data] = value.split(".").map(x => Buffer.from(x, "base64url"));
  const header = JSON.parse(head);
  const { role, iss, iat, exp } = JSON.parse(data);
  if (header.alg !== "HS256" || header.typ !== "JWT" || role !== "service_role" || iss !== "ovh-production" ||
      !Number.isSafeInteger(iat) || exp !== iat + 3600 || iat > now || exp <= now) throw Error("Unusable token");
  return { value, exp };
}

function read() {
  const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
  try {
    const s = fs.fstatSync(fd);
    if (!s.isFile() || s.uid !== process.getuid() || (s.mode & 0o7777) !== 0o400 ||
        s.nlink !== 1 || s.size > 512) throw Error("Unexpected token file");
    return fs.readFileSync(fd, "utf8");
  } finally {
    fs.closeSync(fd);
  }
}

async function accepted(value) {
  // Fixed internal address, no redirects or user rows. PostgREST verifies the signature.
  const response = await fetch("http://127.0.0.1:8080/rest/v1/users?select=id&limit=0", {
    headers: { authorization: "Bearer " + value }, redirect: "error",
    cache: "no-store", signal: AbortSignal.timeout(2000),
  });
  const rows = await response.json();
  return response.status === 200 && Array.isArray(rows) && rows.length === 0;
}

function start(env = process.env, input = read, verify = accepted, clock = () => Math.floor(Date.now() / 1000)) {
  let active;
  try { active = parse(input(), clock()); }
  catch { throw Error("Missing or invalid production service token"); }
  function use(token) {
    active = token;
    env[field] = active.value;
    // Keep this deadline when the bearer is retired. Web must distinguish an
    // expired server session from missing static configuration.
    env.ANIDACHI_DB_TOKEN_EXPIRES_AT = String(active.exp);
  }
  use(active);
  let busy = false;
  return async function refresh() {
    if (active.exp <= clock()) delete env[field];
    if (busy) return;
    busy = true;
    try {
      const value = input();
      if (value === active.value) return;
      const next = parse(value, clock());
      if (next.exp > active.exp && await verify(value) && next.exp > clock()) {
        use(next);
      }
    } catch {
      // Keep the previous token only until expiry. Retry the file on the next tick.
    } finally {
      busy = false;
      if (active.exp <= clock()) delete env[field];
    }
  };
}

function install() {
  const refresh = start();
  // The operator compares expiry with the host file. Never expose the bearer or its digest.
  let last;
  setInterval(async () => {
    await refresh();
    const value = process.env[field];
    if (value === last) return;
    try {
      const exp = value ? parse(value, Math.floor(Date.now()/1000)).exp : 0;
      fs.writeFileSync("/tmp/loaded-expiry.next", String(exp), { mode: 0o600 });
      fs.renameSync("/tmp/loaded-expiry.next", "/tmp/loaded-expiry");
      last = value;
    } catch { /* A missing acknowledgement fails the host check. */ }
  }, 3000).unref();
  return process.env[field];
}

module.exports = { install, start };

// Start only after PostgREST has accepted the same token we installed.
// During the isolated trial the operator populates tmpfs just after launch.
async function launch() {
  if (process.env[field] !== undefined || process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT !== undefined) {
    throw Error("Unexpected static credentials");
  }
  for (let i = 0; i < 100 && !fs.existsSync(file); i++) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  const first = install();
  if (!await accepted(first) || first !== process.env[field] ||
      Number(process.env.ANIDACHI_DB_TOKEN_EXPIRES_AT) <= Math.floor(Date.now() / 1000)) {
    throw Error("Service not ready");
  }
  require("/app/apps/web/server.js");
}

if (require.main === module) launch().catch(() => {
  console.error("Database service startup failed");
  process.exit(1);
});
