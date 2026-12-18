import { HBO_MAX_BROWSER_HOSTS } from "@anidachi/protocol";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const hboOrigins = HBO_MAX_BROWSER_HOSTS.map(host => `https://${host}/*`);
const repoRoot = resolve(process.cwd(), "../..");
const BUILD_TEST_TIMEOUT_MS = 30_000;
const stagingId = "ndkfphbchhfephdodcpehdcoclojagje";
const productionId = "gpkolofebdhfpapbbgdkdkmlmjfidgmn";
const broadPatterns = ["http://*/*", "https://*/*", "file:///*", "<all_urls>"];
const localHostPermissions = [
  "http://127.0.0.1/*",
  "http://localhost/*",
  "http://*/*",
  "https://*/*",
  "file:///*",
];
const amazonVideoMatches = [
  "amazon.com",
  "amazon.co.uk",
  "amazon.de",
  "amazon.co.jp",
  "amazon.ca",
  "amazon.in",
  "amazon.com.mx",
].flatMap((host) => [
  `https://*.${host}/Amazon-Video`,
  `https://*.${host}/Amazon-Video/*`,
  `https://*.${host}/*/Amazon-Video`,
  `https://*.${host}/*/Amazon-Video/*`,
  `https://*.${host}/gp/video`,
  `https://*.${host}/gp/video/*`,
  `https://*.${host}/*/gp/video`,
  `https://*.${host}/*/gp/video/*`,
  `https://*.${host}/dp/*`,
  `https://*.${host}/*/dp/*`,
]);

const videoHosts = [
  "https://www.disneyplus.com/*", ...hboOrigins,
  "https://youtube.com/*",
  "https://*.youtube.com/*",
  "https://youtu.be/*",
  "https://*.youtu.be/*",
  "https://*.youtube-nocookie.com/*",
  "https://www.netflix.com/*",
  "https://*.primevideo.com/*",
  ...amazonVideoMatches,
  "https://crunchyroll.com/*",
  "https://*.crunchyroll.com/*",
];
const videoOrigins = [
  "https://www.disneyplus.com/*", ...hboOrigins,
  "https://youtube.com/*",
  "https://*.youtube.com/*",
  "https://youtu.be/*",
  "https://*.youtu.be/*",
  "https://*.youtube-nocookie.com/*",
  "https://www.netflix.com/*",
  "https://*.primevideo.com/*",
  "https://*.amazon.com/*",
  "https://*.amazon.co.uk/*",
  "https://*.amazon.de/*",
  "https://*.amazon.co.jp/*",
  "https://*.amazon.ca/*",
  "https://*.amazon.in/*",
  "https://*.amazon.com.mx/*",
  "https://crunchyroll.com/*",
  "https://*.crunchyroll.com/*",
];

const productionHostPermissions = [
  ...videoOrigins,
  "https://www.anidachi.app/*",
  "https://anidachi-api-production.vladislav-gul7.workers.dev/*",
];
const hostileEnvironment = {
  NODE_ENV: "test",
  WXT_WEB_HTTP_BASE: "https://evil-web.example",
  WXT_API_HTTP_BASE: "https://evil-api.example",
  WXT_API_WS_BASE: "wss://evil-ws.example",
  WXT_BROAD_HOST_PERMISSIONS: "true",
};
const testVapidPublicKey =
  "BMmz4hkjcP6LhcnVsnYhWVsod_g59o0qr06JXtMfb5nUXpJTp-Khted46CXdnmVDBTOS8sOcKC-wXHSzk4nStRw";

type Manifest = {
  name: string;
  key?: string;
  permissions?: string[];
  host_permissions?: string[];
  web_accessible_resources?: Array<{ resources?: string[]; matches?: string[] }>;
  content_scripts?: Array<{ matches?: string[]; js?: string[] }>;
  [key: string]: unknown;
};

function run(command: string, args: string[], env: NodeJS.ProcessEnv) {
  return spawnSync(command, args, {
    cwd: repoRoot,
    env: { ...process.env, ...env },
    encoding: "utf8",
    timeout: 30_000,
  });
}

function manifestAt(relativePath: string): Manifest {
  return JSON.parse(readFileSync(`${repoRoot}/${relativePath}`, "utf8")) as Manifest;
}

function expectStoreLocales(directory: string, manifest: Manifest) {
  expect(manifest.default_locale).toBe("en");
  expect(manifest.description).toBe("__MSG_extensionDescription__");
  const locales = join(repoRoot, directory, "_locales");
  expect(readdirSync(locales).sort()).toEqual(["de", "en", "es", "fr", "it", "ko", "pt_BR"]);
  for (const [locale, [name, description]] of Object.entries({
    en: ["AniDachi: Watch Party & Watch Together for Movies, Shows & Anime",
      "Ambient watch-party overlay for watching online video together."],
    de: ["AniDachi: Watchparty für Filme, Serien und Anime",
      "Schau mit Freunden synchron. Lade sie per Link oder Code ein und nutze Chat, Sprach- und Videoanrufe."],
    es: ["AniDachi: Watch Party para ver películas, series y anime juntos",
      "Sincroniza el video con tus amigos. Invítalos con un enlace o código y usa el chat, el micrófono y la cámara."],
    it: ["AniDachi: Watch Party per guardare film, serie e anime insieme", "Sincronizza il video con gli amici. Invitali con un link o un codice e usa chat, microfono e videocamera mentre guardate."],
    ko: ["AniDachi: 영화·드라마·애니 같이보기 (Watch Party)", "친구와 영상 재생을 동기화하세요. 링크나 방 코드로 초대하고 영상을 보면서 채팅, 음성 대화, 영상 통화를 즐겨 보세요."],
    fr: ["AniDachi: Watch Party pour regarder films, séries et animés",
      "Synchronise la vidéo avec tes amis. Invite-les par lien ou par code et profite du chat, du micro et de la caméra."],
    pt_BR: ["AniDachi: Watch Party para assistir filmes, séries e animes juntos",
      "Assista com amigos em sincronia. Convide por link ou código, converse no chat e faça chamadas de voz ou vídeo."],
  })) {
    const messages = JSON.parse(readFileSync(join(locales, locale, "messages.json"), "utf8"));
    expect(messages.extensionName.message).toBe(name);
    expect(messages.extensionDescription.message).toBe(description);
  }
}

function deriveId(key: string): string {
  const digest = createHash("sha256")
    .update(Buffer.from(key, "base64"))
    .digest()
    .subarray(0, 16);
  return [...digest]
    .flatMap((byte) => [byte >> 4, byte & 0x0f])
    .map((nibble) => String.fromCharCode("a".charCodeAt(0) + nibble))
    .join("");
}

function expectSuccessfulBuild(result: ReturnType<typeof run>) {
  expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
}

function expectNarrow(manifest: Manifest) {
  const external = manifest.externally_connectable as { matches?: string[]; ids?: string[] };
  expectExact(external?.matches, [deriveId(manifest.key ?? "") === productionId
    ? "https://www.anidachi.app/*" : "https://staging.anidachi.app/*"]);
  expectExact(external?.ids, []);
  for (const pattern of broadPatterns) {
    expect(manifest.host_permissions ?? []).not.toContain(pattern);
  }
}

function expectExact(actual: string[] | undefined, expected: string[]) {
  expect([...(actual ?? [])].sort()).toEqual([...expected].sort());
}

function contentMatches(manifest: Manifest): string[] {
  const scripts = manifest.content_scripts ?? [];
  const bridge = scripts.filter(script => script.js?.includes("content-scripts/disney-portrait.js"));
  expect(bridge).toHaveLength(1);
  expectExact(bridge[0]?.matches, ["https://www.disneyplus.com/*"]);
  return [...new Set(scripts.filter(script => !bridge.includes(script)).flatMap(script => script.matches ?? []))];
}

function artifactText(relativePath: string): string {
  const root = `${repoRoot}/${relativePath}`;
  const files: string[] = [];
  const visit = (entry: string) => {
    if (statSync(entry).isDirectory()) {
      for (const child of readdirSync(entry)) visit(join(entry, child));
    } else if (entry.endsWith(".js") || entry.endsWith(".json")) {
      files.push(readFileSync(entry, "utf8"));
    }
  };
  visit(root);
  return files.join("\n");
}

function expectCanonicalRuntime(
  relativePath: string,
  expected: { web: string; api: string; ws: string },
) {
  const text = artifactText(relativePath);
  expect(text).toContain(expected.web);
  expect(text).toContain(expected.api);
  expect(text).toContain(expected.ws);
  expect(text).not.toContain("evil-web.example");
  expect(text).not.toContain("evil-api.example");
  expect(text).not.toContain("evil-ws.example");
  expect(text).not.toContain("Static children should always be an array");
}

function validateFixture(manifest: Manifest, javascript?: string, portuguese?: object) {
  const fixture = mkdtempSync(join(tmpdir(), "anidachi-extension-validator-"));
  writeFileSync(join(fixture, "manifest.json"), JSON.stringify(manifest));
  cpSync(join(repoRoot, "anidachi-extension-public/_locales"), join(fixture, "_locales"), { recursive: true });
  if (portuguese) {
    writeFileSync(join(fixture, "_locales/pt_BR/messages.json"), JSON.stringify(portuguese));
  }
  if (javascript) {
    const contentScriptsDir = join(fixture, "content-scripts");
    mkdirSync(contentScriptsDir, { recursive: true });
    writeFileSync(join(contentScriptsDir, "content.js"), javascript);
  }
  try {
    return run(
      "node",
      [
        "scripts/validate-extension-artifact.mjs",
        "--channel",
        "production",
        "--dir",
        fixture,
      ],
      {},
    );
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}

describe.sequential("extension release channel builds", () => {
  it("rejects a production build without an explicitly selected release version", () => {
    const result = run("bash", ["scripts/build-extension-public.sh"], {
      WXT_EXTENSION_VERSION: "",
      WXT_VAPID_PUBLIC_KEY: "",
    });
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      "WXT_EXTENSION_VERSION is required for production extension builds",
    );
  });

  it("rejects an explicit unknown channel instead of silently building local", () => {
    const result = run(
      "pnpm",
      ["--filter", "@anidachi/extension", "build"],
      { WXT_EXTENSION_CHANNEL: "review-unknown" },
    );

    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      "Unsupported WXT_EXTENSION_CHANNEL: review-unknown",
    );
  });

  it("forces the public script to its exact production runtime profile", {
    timeout: BUILD_TEST_TIMEOUT_MS,
  }, () => {
    const result = run("bash", ["scripts/build-extension-public.sh"], {
      WXT_EXTENSION_CHANNEL: "local",
      WXT_EXTENSION_VERSION: "0.1.2",
      WXT_VAPID_PUBLIC_KEY: testVapidPublicKey,
      ...hostileEnvironment,
    });
    expectSuccessfulBuild(result);

    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    expect(manifest.name).toBe("__MSG_extensionName__");
    expect(manifest.action).toMatchObject({ default_title: "__MSG_extensionName__" });
    expectStoreLocales("anidachi-extension-public", manifest);
    expect(manifest.short_name).toBe("AniDachi");
    expect(manifest.version).toBe("0.1.2");
    expect(manifest.version_name).toBeUndefined();
    expect(manifest.key).toBeTypeOf("string");
    expect(deriveId(manifest.key ?? "")).toBe(productionId);
    expect(manifest.permissions ?? []).not.toContain("downloads");
    expectExact(manifest.host_permissions, productionHostPermissions);
    expectExact(contentMatches(manifest), videoHosts);
    expectExact(manifest.web_accessible_resources?.[0]?.matches, videoOrigins);
    expectNarrow(manifest);
    expectCanonicalRuntime("anidachi-extension-public", {
      web: "https://www.anidachi.app",
      api: "https://anidachi-api-production.vladislav-gul7.workers.dev",
      ws: "wss://anidachi-api-production.vladislav-gul7.workers.dev",
    });
  });

  it("forces the narrow staging script to its exact staging runtime profile", {
    timeout: BUILD_TEST_TIMEOUT_MS,
  }, () => {
    const result = run("bash", ["scripts/build-extension-staging.sh"], {
      WXT_EXTENSION_CHANNEL: "production",
      ...hostileEnvironment,
    });
    expectSuccessfulBuild(result);

    const manifest = manifestAt("anidachi-extension-staging/manifest.json");
    expect(manifest.name).toBe("AniDachi Staging");
    expectStoreLocales("anidachi-extension-staging", manifest);
    expect(manifest.version_name).toBeUndefined();
    expect(manifest.key).toBeTypeOf("string");
    expect(deriveId(manifest.key ?? "")).toBe(stagingId);
    expectExact(manifest.host_permissions, [
      ...videoOrigins,
      "https://staging.anidachi.app/*",
      "https://anidachi-api-staging.vladislav-gul7.workers.dev/*",
    ]);
    expectExact(contentMatches(manifest), videoHosts);
    expectExact(manifest.web_accessible_resources?.[0]?.matches, videoOrigins);
    expectNarrow(manifest);
    expectCanonicalRuntime("anidachi-extension-staging", {
      web: "https://staging.anidachi.app",
      api: "https://anidachi-api-staging.vladislav-gul7.workers.dev",
      ws: "wss://anidachi-api-staging.vladislav-gul7.workers.dev",
    });
  });

  it("keeps broad staging available only through the explicit broad command", {
    timeout: BUILD_TEST_TIMEOUT_MS,
  }, () => {
    const narrowManifestBefore = readFileSync(
      `${repoRoot}/anidachi-extension-staging/manifest.json`,
      "utf8",
    );
    const result = run("pnpm", ["build:extension:staging:local-broad"], {
      ...hostileEnvironment,
      WXT_BROAD_HOST_PERMISSIONS: "false",
    });
    expectSuccessfulBuild(result);

    expect(
      readFileSync(
        `${repoRoot}/anidachi-extension-staging/manifest.json`,
        "utf8",
      ),
    ).toBe(narrowManifestBefore);

    const manifest = manifestAt(
      "anidachi-extension-staging-local-broad/manifest.json",
    );
    expect(manifest.name).toBe("AniDachi Staging");
    expectExact(manifest.host_permissions, localHostPermissions);
    // WXT can group multiple Disney MAIN scripts into one manifest entry.
    const scripts = manifest.content_scripts as Array<{ js?: string[]; world?: string; run_at?: string; matches?: string[] }>;
    const transports = scripts.filter(script => script.js?.includes("content-scripts/disney-transport.js"));
    expect(transports).toHaveLength(1);
    expect(transports[0]).toMatchObject({ world: "MAIN", run_at: "document_start" });
    expectExact(transports[0]?.matches, ["https://www.disneyplus.com/*"]);
    expectExact([...new Set([...contentMatches(manifest), ...transports[0]?.matches ?? []])], [
      ...localHostPermissions,
      ...hboOrigins,
      "https://www.netflix.com/*",
      "https://*.primevideo.com/*",
      ...amazonVideoMatches,
      "https://www.disneyplus.com/*",
      "https://*.crunchyroll.com/*",
    ]);
    expectCanonicalRuntime("anidachi-extension-staging-local-broad", {
      web: "https://staging.anidachi.app",
      api: "https://anidachi-api-staging.vladislav-gul7.workers.dev",
      ws: "wss://anidachi-api-staging.vladislav-gul7.workers.dev",
    });

    const ignoreCheck = run(
      "git",
      [
        "check-ignore",
        "--quiet",
        "anidachi-extension-staging-local-broad/manifest.json",
      ],
      {},
    );
    expect(ignoreCheck.status, ignoreCheck.stderr).toBe(0);
  });

  it("rejects a missing Portuguese summary even though Chrome can fall back to English", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    const result = validateFixture(manifest, undefined, { extensionName: { message: "AniDachi" } });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Invalid Chrome Web Store description for pt_BR");
  });

  it("rejects a production artifact without its approved public key", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    delete manifest.key;

    const result = validateFixture(manifest);
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      "production artifact is missing its stable public manifest key",
    );
  });

  it("rejects a production artifact carrying the staging identity", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    manifest.key = manifestAt("anidachi-extension-staging/manifest.json").key;

    const result = validateFixture(manifest);
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      `Expected production extension ID ${productionId}, got ${stagingId}`,
    );
  });

  it("rejects an otherwise valid production artifact with an extra host", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    manifest.host_permissions = [
      ...productionHostPermissions,
      "https://evil-extra.example/*",
    ];

    const result = validateFixture(manifest);
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      "Unexpected host permission: https://evil-extra.example/*",
    );
  });

  it("rejects an otherwise valid production artifact with an extra content match", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    manifest.host_permissions = productionHostPermissions;
    manifest.content_scripts = [
      ...(manifest.content_scripts ?? []),
      { matches: ["https://evil-extra.example/*"] },
    ];

    const result = validateFixture(manifest);
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      "Unexpected content-script match: https://evil-extra.example/*",
    );
  });

  it("rejects a public logo accessible from unrelated sites", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    const logo = manifest.web_accessible_resources!.find(entry => entry.resources?.includes("Anidachi_logo.png"))!;
    logo.matches = ["*://*/*"];
    const result = validateFixture(manifest);
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain("Unexpected logo match: *://*/*");
  });

  it("rejects an artifact that calls the unavailable production jsxDEV runtime", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    const result = validateFixture(
      manifest,
      "var runtime={jsxDEV:void 0};(0,runtime.jsxDEV)(Component,{});",
    );

    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      "production artifact calls jsxDEV",
    );
  });

  it("rejects an artifact that bundles the React development runtime", () => {
    const manifest = manifestAt("anidachi-extension-public/manifest.json");
    const result = validateFixture(
      manifest,
      'console.error("React.jsx: Static children should always be an array.");',
    );

    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain(
      "artifact contains the React development runtime",
    );
  });
});
