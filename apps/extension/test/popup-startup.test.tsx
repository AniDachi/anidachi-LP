import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PopupApp } from "../src/popup-app";
import { AUTH_TOKENS_STORAGE_KEY } from "../src/auth-tokens";
import { writePopupNavigation } from "../src/popup-view-state";

vi.mock("../src/popup-room-launch", async (original) => ({
  ...await original<typeof import("../src/popup-room-launch")>(), ROOMS_PILOT: true,
}));
vi.mock("wxt/utils/storage", () => ({ storage: {
  getItem: async () => null, setItem: async () => {}, removeItem: async () => {}, watch: () => () => {},
} }));
vi.mock("../src/popup-watch-history", () => ({ PopupWatchHistoryPanel: () => null }));
vi.mock("../src/popup-room-history", () => ({ PopupRoomHistory: () => null }));

const owner = "11111111-1111-4111-8111-111111111111";
const tokens = { accessToken: "access", refreshToken: "refresh",
  user: { id: owner, email: "viewer@example.test", displayName: "Viewer", avatarUrl: null, plan: "free" } };
let root: Root, host: HTMLDivElement;
let resolveAuth: (response: unknown) => void;
let changed: (changes: Record<string, unknown>, area: string) => void;
const commands: string[] = [];
const button = (selector: string) => host.querySelector<HTMLButtonElement>(selector)!;
const code = () => host.querySelector<HTMLInputElement>('[aria-label="Six-digit room code"]')!;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  localStorage.clear();
  writePopupNavigation(owner, "friends");
  commands.length = 0;
  const pending = new Promise(resolve => { resolveAuth = resolve; });
  vi.stubGlobal("chrome", {
    storage: {
      local: { get: async () => ({}), set: async () => {} },
      onChanged: { addListener: (fn: typeof changed) => { changed = fn; }, removeListener: () => {} },
    },
    action: { setBadgeText: async () => {}, setBadgeBackgroundColor: async () => {} },
    runtime: { sendMessage: async (message: { type: string; command: string; action: string }) => {
      if (message.type === "ANIDACHI_AUTH") {
        commands.push(message.command);
        if (message.command === "get-session") return { ok: true, tokens: null };
        return pending;
      }
      if (message.action === "state") return { here: "youtube", room: null };
      return { ok: false, error: "unavailable" };
    } },
  });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(<PopupApp />));
  await act(async () => button(".room-welcome button").click());
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("shows navigation after Got it while checking sign-in", async () => {
  expect(host.querySelector(".room-welcome")).toBeNull();
  expect(getComputedStyle(button(".popup-topbar")).visibility).not.toBe("hidden");
  expect(getComputedStyle(button(".popup-tabs")).display).not.toBe("none");
  expect(button(".popup-profile-button").disabled).toBe(true);
  expect(button(".rooms-primary").disabled).toBe(true);
  expect(code().disabled).toBe(false);
  for (const name of ["Watch", "People", "Inbox", "Room"]) {
    const tab = [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find(b => b.textContent === name)!;
    await act(async () => tab.click());
    expect(host.querySelector('[aria-selected="true"]')?.textContent).toBe(name);
    expect(host.textContent).not.toContain("Sign in");
  }
  expect(commands).toEqual(["get-session", "sign-in-silent"]);
  await act(async () => resolveAuth({ ok: true, tokens: null }));
  expect(button(".rooms-primary").textContent).toBe("Sign in");
  expect(button(".rooms-primary").disabled).toBe(false);
});

it("preserves a focused code through initial sign-in, then clears it on sign-out", async () => {
  const field = code();
  await act(async () => {
    field.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "00123");
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await act(async () => resolveAuth({ ok: true, tokens }));
  expect(code()).toBe(field);
  expect(code().value).toBe("00123");
  expect(document.activeElement).toBe(field);
  expect(button(".rooms-primary").disabled).toBe(false);
  await act(async () => changed({ [AUTH_TOKENS_STORAGE_KEY]: { newValue: null } }, "local"));
  expect(code().value).toBe("");
});

it("restores the saved account tab without interaction", async () => {
  await act(async () => resolveAuth({ ok: true, tokens }));
  expect(host.querySelector('[aria-selected="true"]')?.textContent).toBe("People");
});

it("offers sign-in after a failed check without reopening", async () => {
  await act(async () => resolveAuth({ ok: false, error: "offline" }));
  expect(button(".popup-profile-button").disabled).toBe(false);
  expect(button(".rooms-primary").textContent).toBe("Sign in");
});
