import { dom } from "./test-helpers/account-client-dom";
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SearchParamsContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { installRoomHowToSteps } from "./install-room-guide";
import { currentLocale } from "../../extension/src/i18n/locale";
import { ExtensionInstallHub } from "../components/extension-install-hub";
import { MobileInstallProvider } from "../components/mobile-install-panel";
import { ExtensionCheck } from "../app/room/[roomId]/extension-check";
import type { PublicExtensionArtifact } from "./extension-artifact";
import { CHROME_WEB_STORE_URL } from "./install-cta";

dom.history.replaceState(null, "", "/room/test-room");

const artifact: PublicExtensionArtifact = {
  available: true, version: "0.1.0", bytes: 1_000_000,
  sha256: "a".repeat(64), filename: "anidachi-chrome-extension-0.1.0.zip",
};
let root: Root | null = null;
let container: HTMLDivElement;
let messages: unknown[] = [];
let analytics: unknown[][] = [];
let copied: string[] = [];
const originalPostMessage = window.postMessage;
const originalFetch = globalThis.fetch;
const originalGtag = window.gtag;
const originalAmplitudeKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;

beforeEach(() => {
  messages = []; analytics = []; copied = [];
  process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY = "";
  Object.defineProperty(navigator, "userAgent", {
    configurable: true, value: "Mozilla/5.0 Chrome/151.0.0.0 Safari/537.36",
  });
  Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
  Object.defineProperty(navigator, "clipboard", {
    configurable: true, value: { writeText: async (value: string) => { copied.push(value); } },
  });
  window.postMessage = ((value: unknown) => { messages.push(value); }) as typeof window.postMessage;
  window.gtag = (...args: unknown[]) => { analytics.push(args); };
  globalThis.fetch = async () => { throw new Error("Unexpected network request in installation UI test"); };
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  document.body.innerHTML = "";
  window.postMessage = originalPostMessage;
  globalThis.fetch = originalFetch;
  window.gtag = originalGtag;
  if (originalAmplitudeKey === undefined) delete process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  else process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY = originalAmplitudeKey;
});

async function renderHub(value = artifact, next = "/room/test-room", locale: import("./locale/site").SiteLanguage = "en") {
  await act(async () => root!.render(React.createElement(
    SearchParamsContext.Provider,
    { value: new URLSearchParams({ next }) },
    React.createElement(MobileInstallProvider, null, React.createElement(ExtensionInstallHub, { artifact: value, locale })),
  )));
}

async function sendPresenceReply() {
  await act(async () => dom.dispatchEvent(new dom.MessageEvent("message", {
    data: { type: "ANIDACHI_EXTENSION_PRESENT" }, source: dom,
  })));
}

function storeLink() {
  return container.querySelector<HTMLAnchorElement>(`a[href="${CHROME_WEB_STORE_URL}"]`);
}

test("a direct link finds the code step when the localized guide mounts late", async (t) => {
  const scrolled: string[] = [];
  t.mock.method(window.HTMLElement.prototype, "scrollIntoView", function (this: HTMLElement) {
    scrolled.push(this.id);
  });
  try {
    window.history.replaceState(null, "", "/pt-br/extensao#join-with-code");
    await renderHub(artifact, "", "pt-BR");
    const nextFrame = () => act(async () => {
      await new Promise(resolve => window.requestAnimationFrame(resolve));
    });
    await nextFrame();
    assert.deepEqual(scrolled, ["join-with-code"]);

    // A locale change must not move the reader to a fragment outside this guide.
    container.id = "elsewhere";
    window.history.replaceState(null, "", "/de/erweiterung#elsewhere");
    await renderHub(artifact, "", "de");
    await nextFrame();
    assert.deepEqual(scrolled, ["join-with-code"]);
  } finally {
    window.history.replaceState(null, "", "/room/test-room");
  }
});

test("the public install guide shows both room entry points, invitation and return in each language", async () => {
  for (const [locale, toolbar, capsule, invite] of [
    ["en", "From the Chrome extension", "From the AniDachi capsule", "Invite a friend"],
    ["pt-BR", "Pela extensão do Chrome", "Pela cápsula do AniDachi", "Convide seus amigos"],
    ["it", "Dall’estensione per Chrome", "Dalla capsula AniDachi", "Invita un amico"],
    ["ko", "Chrome 확장 프로그램에서", "AniDachi 캡슐에서", "친구 초대"],
    ["fr", "Depuis l’extension Chrome", "Depuis la capsule AniDachi", "Invite un ami"],
    ["es", "Desde la extensión de Chrome", "Desde la cápsula de AniDachi", "Invita a un amigo"],
    ["de", "Über die Chrome-Erweiterung", "Über die AniDachi-Kapsel", "Freunde einladen"],
  ] as const) {
    await renderHub(artifact, "", locale);
    const guide = container.querySelector("#start-room");
    assert.equal(guide?.querySelector("#toolbar-path")?.textContent, toolbar);
    assert.equal(guide?.querySelector("#using-open-the-bubble")?.textContent, capsule);
    assert.equal(guide?.querySelector("#using-invite-a-friend h3")?.textContent, invite);
    const pt = locale === "pt-BR";
    assert.match(guide?.querySelector("#return-to-video")?.textContent ?? "", pt ? /Voltar ao vídeo/ : locale === "de" ? /Zurück zum Video/ : locale === "ko" ? /영상으로 돌아가기/ : locale === "fr" ? /Revenir à la vidéo/ : locale === "it" ? /Torna al video/ : locale === "es" ? /Volver al video/ : /Back to video/);
    assert.equal(currentLocale(), locale);
    const join = guide!.querySelector("#join-with-code")!;
    assert.equal(join.querySelector("a")?.getAttribute("href"), `/room-code?lang=${locale}`);
    assert.match(join.textContent!, /234 556/);
    assert.match(join.textContent!, pt ? /Criar sala/ : locale === "de" ? /Raum erstellen/ : locale === "ko" ? /방 만들기/ : locale === "fr" ? /Créer un salon/ : locale === "it" ? /Crea stanza/ : locale === "es" ? /Crear sala/ : /Create room/);
    const steps = installRoomHowToSteps(locale);
    assert.equal(steps.length, 4);
    assert.equal(steps[2].name, join.querySelector("h3")?.textContent);
    const panel = guide!.querySelector("#using-invite-a-friend [data-extension-example]")!.shadowRoot!;
    const menu = () => panel.querySelector(".room-share-menu");
    assert.match(menu()!.textContent!, pt ? /Código da sala234 556Copiar link do convite/ : locale === "de" ? /Raumcode234 556Einladungslink kopieren/ : locale === "ko" ? /방 코드234 556초대 링크 복사/ : locale === "fr" ? /Code du salon234 556Copier le lien d’invitation/ : locale === "it" ? /Codice stanza234 556Copia link di invito/ : locale === "es" ? /Código de sala234 556Copiar enlace de invitación/ : /Room code234 556Copy invite link/);
    await act(async () => panel.querySelector<HTMLButtonElement>("[data-friends-toggle]")!.click());
    assert.equal(menu(), null);
    await act(async () => panel.querySelector<HTMLButtonElement>(".room-share-trigger")!.click());
    assert.ok(menu());
    assert.deepEqual(copied, []);
  }
});

test("mobile installation offers email, Store and optional sharing of the room return link", async () => {
  Object.defineProperty(navigator, "userAgent", {
    configurable: true, value: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148",
  });
  window.history.replaceState(null, "", "/extension?next=%2Froom%2Ftest-room");
  try {
    await renderHub();
    assert.equal(container.querySelector("dialog[open]"), null, "no panel before the user taps Install");
    await act(async () => storeLink()!.click());
    const panel = container.querySelector("dialog[open]");
    assert.ok(panel);
    assert.match(panel.textContent!, /Install AniDachi on your computer/);
    assert.ok(panel.querySelector(`a[href="${CHROME_WEB_STORE_URL}"]`));
    const button = [...panel.querySelectorAll("button")].find((item) => item.textContent?.includes("Share link"))!;
    await act(async () => button.click());
    assert.deepEqual(copied, ["http://localhost/extension?next=%2Froom%2Ftest-room"]);
    assert.match(button.textContent!, /Link copied/);
    assert.equal(panel.querySelector<HTMLInputElement>('input[type="email"]')?.value, "");
    assert.match(panel.querySelector("form")!.textContent!, /Send install link/);
  } finally {
    window.history.replaceState(null, "", "/room/test-room");
  }
});

test("email prefill is editable, rapid submits coalesce and confirmation follows provider acceptance", async () => {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Android Mobile" });
  let complete!: (response: Response) => void;
  const requests: unknown[] = [];
  globalThis.fetch = async (url, init) => {
    if (url === "/api/me") return Response.json({ user: { email: "me@example.com" } });
    assert.equal(url, "/api/extension/install-link");
    requests.push(JSON.parse(String(init?.body)));
    return new Promise<Response>(resolve => { complete = resolve; });
  };
  await renderHub();
  await act(async () => storeLink()!.click());
  const panel = container.querySelector("dialog")!;
  assert.equal(panel.querySelector("input")!.value, "me@example.com");
  const input = panel.querySelector("input")!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "elsewhere@example.com");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const form = panel.querySelector("form")!;
  const submit = () => form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  await act(async () => { submit(); submit(); });
  assert.equal(requests.length, 1);
  assert.doesNotMatch(panel.textContent!, /Check your inbox/);
  await act(async () => complete(new Response(null, { status: 503 })));
  assert.ok(panel.querySelector('[role="alert"]'));
  assert.equal(panel.querySelector("input")!.value, "elsewhere@example.com");
  await act(async () => submit());
  await act(async () => complete(Response.json({ ok: true })));
  assert.match(panel.textContent!, /Check your inbox/);
  assert.match(panel.textContent!, /elsewhere@example.com/);
  await act(async () => [...panel.querySelectorAll("button")].find(button => button.textContent === "Change email")!.click());
  assert.equal(panel.querySelector("input")!.value, "elsewhere@example.com");
  assert.deepEqual(requests, [{ email: "elsewhere@example.com" }, { email: "elsewhere@example.com" }]);
});

test("mobile install can be dismissed and reopened, without remembering a copied status", async () => {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Android Mobile" });
  await renderHub();
  await act(async () => storeLink()!.click());
  const share = [...container.querySelectorAll("dialog button")].find((button) => button.textContent?.includes("Share link"))!;
  await act(async () => (share as HTMLButtonElement).click());
  assert.match(container.querySelector("dialog")!.textContent!, /Link copied/);
  await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Close install panel"]')!.click());
  assert.equal(container.querySelector("dialog[open]"), null);
  await act(async () => storeLink()!.click());
  assert.ok(container.querySelector("dialog[open]"));
  assert.doesNotMatch(container.querySelector("dialog")!.textContent!, /Link copied/);
  await act(async () => container.querySelector("dialog")!.dispatchEvent(new dom.Event("cancel", { cancelable: true }) as unknown as Event));
  assert.equal(container.querySelector("dialog[open]"), null);
});

test("cancelling native sharing does not copy or claim success", async () => {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Android Mobile" });
  Object.defineProperty(navigator, "share", { configurable: true, value: async () => { throw Object.assign(new Error("Cancelled"), { name: "AbortError" }); } });
  await renderHub();
  await act(async () => storeLink()!.click());
  const share = [...container.querySelectorAll<HTMLButtonElement>("dialog button")].find((button) => button.textContent?.includes("Share link"))!;
  await act(async () => share.click());
  assert.deepEqual(copied, []);
  assert.equal(share.disabled, false);
  assert.equal(container.querySelector("dialog input[readonly]"), null);
  assert.doesNotMatch(container.querySelector("dialog")!.textContent!, /Link copied/);
});

test("a late clipboard result cannot update a newly reopened install panel", async () => {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Android Mobile" });
  let finish!: () => void;
  let writes = 0;
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
    writeText: () => { writes++; return new Promise<void>(resolve => { finish = resolve; }); },
  } });
  await renderHub();
  await act(async () => storeLink()!.click());
  const share = [...container.querySelectorAll<HTMLButtonElement>("dialog button")].find((button) => button.textContent?.includes("Share link"))!;
  await act(async () => { share.click(); share.click(); });
  assert.equal(writes, 1, "rapid taps coalesce into a single clipboard operation");
  await act(async () => container.querySelector<HTMLButtonElement>('[aria-label="Close install panel"]')!.click());
  await act(async () => storeLink()!.click());
  await act(async () => finish());
  assert.ok(container.querySelector("dialog[open]"));
  assert.doesNotMatch(container.querySelector("dialog")!.textContent!, /Link copied/);
  const reopenedShare = [...container.querySelectorAll<HTMLButtonElement>("dialog button")].find(button => button.textContent?.includes("Share link"));
  assert.equal(reopenedShare?.disabled, false);
});

test("unavailable sharing and clipboard leave a selectable safe install link", async () => {
  Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Android Mobile" });
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
  window.history.replaceState(null, "", "/extension?next=https%3A%2F%2Funtrusted.example");
  try {
    await renderHub(artifact, "https://untrusted.example");
    await act(async () => storeLink()!.click());
    const share = [...container.querySelectorAll<HTMLButtonElement>("dialog button")].find((button) => button.textContent?.includes("Share link"))!;
    await act(async () => share.click());
    assert.equal(container.querySelector<HTMLInputElement>("dialog input[readonly]")!.value, "http://localhost/extension");
    assert.equal(share.disabled, false);
  } finally { window.history.replaceState(null, "", "/room/test-room"); }
});

test("desktop and modified install clicks retain native navigation", async () => {
  await renderHub();
  // Prevent actual navigation in HappyDOM, after React receives the event.
  const prevent = (event: Event) => event.preventDefault();
  document.addEventListener("click", prevent);
  try {
    await act(async () => storeLink()!.click());
    assert.equal(container.querySelector("dialog[open]"), null);
    Object.defineProperty(navigator, "userAgent", { configurable: true, value: "Android Mobile" });
    await act(async () => storeLink()!.dispatchEvent(new dom.MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }) as unknown as MouseEvent));
    assert.equal(container.querySelector("dialog[open]"), null);
  } finally { document.removeEventListener("click", prevent); }
});

test("the Chrome Web Store install link and room return work without querying the installed extension", async () => {
  await renderHub();
  const link = storeLink();
  assert.ok(link);
  assert.equal(link.target, "_blank");
  assert.equal(link.rel, "noopener noreferrer");
  assert.ok(container.querySelector('a[href="/room/test-room"]'));
  assert.match(container.textContent!, /Add to Chrome/);
  assert.doesNotMatch(container.textContent!, /Load unpacked/);
  assert.deepEqual(messages, []);
});

test("a presence reply cannot replace the guide or hide the Store install link", async () => {
  await renderHub();
  await sendPresenceReply();
  assert.ok(storeLink());
  assert.ok(container.querySelector('a[href="/room/test-room"]'));
  assert.match(container.textContent!, /Add to Chrome/);
  assert.doesNotMatch(container.textContent!, /AniDachi is installed/);
  assert.equal(analytics.some((event) => event[1] === "extension_detected"), false);
});

test("the Store install link remains available when ZIP metadata is missing", async () => {
  await renderHub({ ...artifact, available: false });
  await sendPresenceReply();
  assert.ok(storeLink());
  assert.equal([...container.querySelectorAll("button")].some((button) => button.disabled), false);
  assert.doesNotMatch(container.textContent!, /AniDachi is installed/);
});

test("the retained room return does not accept an external destination", async () => {
  await renderHub(artifact, "//untrusted.example/room/test-room");
  assert.ok(storeLink());
  assert.equal(container.querySelector('a[href*="untrusted.example"]'), null);
  assert.equal(container.querySelector('a[href="/room/test-room"]'), null);
});

test("room help is immediate, neutral and independent from the join action", async () => {
  await act(async () => root!.render(React.createElement(React.Fragment, null,
    React.createElement("form", { action: "/api/rooms/test-room/join", method: "POST" },
      React.createElement("button", { type: "submit" }, "Open watchroom")),
    React.createElement(ExtensionCheck),
  )));
  const link = container.querySelector<HTMLAnchorElement>('a[href^="/extension"]');
  assert.ok(link);
  assert.equal(new URL(link.href).searchParams.get("next"), "/room/test-room");
  assert.deepEqual(messages, []);
  assert.equal(container.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled, false);
  const help = container.textContent;
  await sendPresenceReply();
  assert.equal(container.textContent, help);
  assert.doesNotMatch(container.textContent!, /Extension detected|You need the AniDachi extension to join/);
});

test("mobile room help keeps the copy-to-desktop action without an extension handshake", async () => {
  Object.defineProperty(navigator, "userAgent", {
    configurable: true, value: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148",
  });
  await act(async () => root!.render(React.createElement(ExtensionCheck)));
  const button = [...container.querySelectorAll("button")].find(
    (item) => item.textContent?.includes("Copy link for desktop"),
  );
  assert.ok(button);
  await act(async () => button.click());
  assert.deepEqual(copied, ["http://localhost/room/test-room"]);
  assert.match(button.textContent!, /Link copied/);
  assert.deepEqual(messages, []);
});
