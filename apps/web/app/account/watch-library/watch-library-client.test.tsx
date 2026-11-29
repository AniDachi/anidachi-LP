import { WATCH_HISTORY_OWNER_HEADER } from "../../../lib/watch-history-owner";
import assert from "node:assert/strict";
import { WEBSITE_PRESENCE } from "@anidachi/protocol";
import { CHROME_WEB_STORE_URL } from "@/lib/install-cta";
import { afterEach, it } from "node:test";
import { parsePersonalHistoryResumeUrl } from "@anidachi/protocol";
import type {
  WatchHistoryEditRequest,
  WatchHistoryDeleteScope,
  WatchHistoryItem,
  WatchHistoryPreferencesResponse,
  WatchHistoryResponse,
  WatchHistoryTitleEpisodesResponse,
} from "@anidachi/protocol";
import { loadWatchLibraryData } from "./watch-library-data";
import { Window } from "happy-dom";
import * as React from "react";
import { act } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import {
  getWatchHistoryAggregateLabel,
  loadWatchHistoryTitleEpisodePage,
  mergeWatchHistoryTitleEpisodePage,
  removeWatchHistoryTarget,
  WatchLibraryClient,
} from "./watch-library-client";

const OWNER_ID = "11111111-1111-4111-8111-111111111111";
const NOW = "2026-08-21T12:00:00.000Z";
function accessFixture(
  state: "allowed" | "plan_required" = "allowed",
  generation = 1,
  owner = OWNER_ID,
) {
  return {
    accessVersion: 1 as const,
    ownerUserId: owner,
    accountGeneration: generation,
    accessEpoch: 1,
    youtubeConsentEpoch: 1,
    state,
    serverTime: NOW,
    captureNotBefore: NOW,
    validUntil: "2026-08-21T12:05:00.000Z",
    youtubeHistoryEnabled: false,
  };
}

function capacityFixture(crunchyroll = 200, owner = OWNER_ID, generation = 1) {
  return {
    capacityVersion: 1,
    ownerUserId: owner,
    accountGeneration: generation,
    serverTime: NOW,
    providers: {
      youtube: { used: 12, limit: 100 },
      crunchyroll: { used: crunchyroll, limit: 200 },
    },
  };
}

(globalThis as typeof globalThis & { React?: typeof React }).React = React;
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
const testWindow = new Window({
  url: "https://staging.anidachi.app/account/watch-library",
}) as Window & { confirm: (message?: string) => boolean };
testWindow.confirm = () => false;
const originalFetch = globalThis.fetch;
for (const [name, value] of Object.entries({
  window: testWindow,
  self: testWindow,
  document: testWindow.document,
  navigator: testWindow.navigator,
  HTMLElement: testWindow.HTMLElement,
  HTMLButtonElement: testWindow.HTMLButtonElement,
  Node: testWindow.Node,
  Event: testWindow.Event,
  MouseEvent: testWindow.MouseEvent,
  KeyboardEvent: testWindow.KeyboardEvent,
})) {
  Object.defineProperty(globalThis, name, {
    configurable: true,
    value,
    writable: true,
  });
}

function episode(episodeKey: string, episodeNumber: number, currentTime = 60) {
  return {
    episodeKey,
    episodeTitle: `Episode ${episodeNumber}`,
    seasonKey: "season-one",
    seasonTitle: "Season One",
    seasonNumber: 1,
    episodeNumber,
    sourceUrl: `https://www.crunchyroll.com/watch/${episodeKey}/demo`,
    currentTime,
    duration: 1_200,
    progress: currentTime / 1_200,
    completedAt: null,
    lastWatchedAt: NOW,
    sessions: [],
  };
}

function itemFixture(): WatchHistoryItem {
  const first = episode("episode-one", 1);
  const second = episode("episode-two", 2);
  return {
    provider: "crunchyroll",
    titleKey: "series-one",
    observedEpisodeCount: 12,
    completedEpisodeCount: 3,
    episodePage: { complete: false, nextCursor: "cursor-one" },
    itemKind: "series",
    title: "Series One",
    sourceUrl: first.sourceUrl,
    artworkUrl: null,
    catalogState: "unavailable",
    aggregate: {
      completedEpisodes: 3,
      availableEpisodes: null,
      progress: null,
    },
    seasons: [
      {
        seasonKey: "season-one",
        seasonTitle: "Season One",
        seasonNumber: 1,
        order: 0,
        aggregate: {
          completedEpisodes: 0,
          availableEpisodes: null,
          progress: null,
        },
        episodes: [first, second],
        nextEpisode: null,
      },
    ],
    sessions: [],
    latestActivity: {
      episodeKey: first.episodeKey,
      currentTime: first.currentTime,
      duration: first.duration,
      progress: first.progress,
      completedAt: null,
      lastWatchedAt: NOW,
    },
    lastWatchedAt: NOW,
  };
}

function detailFixture(): WatchHistoryTitleEpisodesResponse {
  return {
    meta: {
      serverTime: NOW,
      schemaVersion: 3,
      ownerUserId: OWNER_ID,
      accountGeneration: 1,
    },
    generatedAt: NOW,
    provider: "crunchyroll",
    titleKey: "series-one",
    observedEpisodeCount: 12,
    completedEpisodeCount: 3,
    episodes: [
      episode("episode-two", 2, 120),
      episode("episode-three", 3, 180),
    ],
    catalog: {
      state: "unavailable",
      title: null,
      aggregate: null,
      seasons: [],
    },
    complete: false,
    nextCursor: "cursor-two",
  };
}

function historyFixture(): WatchHistoryResponse {
  return {
    meta: {
      serverTime: NOW,
      schemaVersion: 3,
      ownerUserId: OWNER_ID,
      accountGeneration: 1,
    },
    generatedAt: NOW,
    totalTitleCount: 1,
    items: [itemFixture()],
    nextCursor: null,
  };
}

const preferencesFixture: WatchHistoryPreferencesResponse = {
  meta: {
    serverTime: NOW,
    schemaVersion: 3,
    ownerUserId: OWNER_ID,
    accountGeneration: 1,
  },
  preferences: { youtubeHistoryEnabled: false },
};

afterEach(() => {
  document.body.replaceChildren();
  globalThis.fetch = originalFetch;
  testWindow.confirm = () => false;
});

it("website detail pages merge by canonical episode identity and retain continuation", () => {
  const merged = mergeWatchHistoryTitleEpisodePage(
    itemFixture(),
    detailFixture(),
  );
  const episodes = merged.seasons.flatMap((season) => season.episodes);
  assert.deepEqual(
    episodes.map((value) => value.episodeKey),
    ["episode-one", "episode-two", "episode-three"],
  );
  assert.equal(
    episodes.find((value) => value.episodeKey === "episode-two")?.currentTime,
    120,
  );
  assert.deepEqual(merged.episodePage, {
    complete: false,
    nextCursor: "cursor-two",
  });
  assert.equal(merged.observedEpisodeCount, 12);
});

it("website detail pages adopt canonical catalog metadata without replacing the intersection aggregate", () => {
  const item = itemFixture();
  item.observedEpisodeCount = 7;
  item.completedEpisodeCount = 6;
  item.episodePage = { complete: false, nextCursor: "cursor-one" };
  const page = detailFixture();
  page.observedEpisodeCount = 7;
  page.completedEpisodeCount = 6;
  page.episodes = [
    {
      ...episode("episode-three", 1, 180),
      seasonKey: "season-two",
      seasonTitle: "Observed label that must not win",
      seasonNumber: 2,
    },
  ];
  page.catalog = {
    state: "complete",
    title: "عنوان عربي طويل من المزود",
    aggregate: {
      completedEpisodes: 5,
      availableEpisodes: 13,
      progress: 5 / 13,
    },
    seasons: [
      {
        seasonKey: "season-two",
        seasonTitle: "الموسم الثاني",
        seasonNumber: 2,
        order: 20,
        aggregate: {
          completedEpisodes: 2,
          availableEpisodes: 5,
          progress: 2 / 5,
        },
        nextEpisode: {
          episodeKey: "episode-four",
          episodeTitle: "الحلقة التالية",
          seasonKey: "season-two",
          seasonTitle: "الموسم الثاني",
          seasonNumber: 2,
          episodeNumber: 2,
          sourceUrl: "https://www.crunchyroll.com/watch/episode-four/demo",
          releasedAt: NOW,
        },
      },
      {
        seasonKey: "season-one",
        seasonTitle: "الموسم الأول",
        seasonNumber: 1,
        order: 10,
        aggregate: {
          completedEpisodes: 3,
          availableEpisodes: 8,
          progress: 3 / 8,
        },
        nextEpisode: null,
      },
      {
        seasonKey: "season-three",
        seasonTitle: "الموسم الثالث غير المشاهد",
        seasonNumber: 3,
        order: 30,
        aggregate: { completedEpisodes: 0, availableEpisodes: 4, progress: 0 },
        nextEpisode: null,
      },
    ],
  };

  const merged = mergeWatchHistoryTitleEpisodePage(item, page);

  assert.equal(merged.title, "عنوان عربي طويل من المزود");
  assert.equal(merged.catalogState, "complete");
  assert.deepEqual(merged.aggregate, {
    completedEpisodes: 5,
    availableEpisodes: 13,
    progress: 5 / 13,
  });
  assert.equal(merged.completedEpisodeCount, 6);
  assert.deepEqual(
    merged.seasons.map((season) => [
      season.seasonKey,
      season.seasonTitle,
      season.order,
    ]),
    [
      ["season-one", "الموسم الأول", 10],
      ["season-two", "الموسم الثاني", 20],
    ],
  );
  assert.equal(merged.seasons[1]?.nextEpisode?.episodeKey, "episode-four");
  assert.deepEqual(merged.seasons[1]?.aggregate, {
    completedEpisodes: 2,
    availableEpisodes: 5,
    progress: 2 / 5,
  });
  assert.deepEqual(
    merged.seasons[1]?.episodes.map((value) => value.episodeKey),
    ["episode-three"],
  );
});

it("website detail pages retain represented seasons omitted by bounded catalog metadata", () => {
  const item = itemFixture();
  const priorSeasonOne = item.seasons[0]!;
  item.catalogState = "complete";
  item.aggregate = {
    completedEpisodes: 5,
    availableEpisodes: 13,
    progress: 5 / 13,
  };
  item.seasons = [
    {
      ...priorSeasonOne,
      seasonKey: "season-zero",
      seasonTitle: "Earlier Season Zero",
      order: 10,
      episodes: [
        {
          ...episode("episode-zero", 0),
          seasonKey: "season-zero",
          seasonTitle: "Earlier Season Zero",
          seasonNumber: 0,
        },
      ],
    },
    {
      ...priorSeasonOne,
      seasonTitle: "Canonical Season One",
      order: 20,
    },
  ];
  const page = detailFixture();
  page.episodes = [
    {
      ...episode("episode-three", 3, 180),
      seasonKey: "season-zero",
      seasonTitle: "Observed label that must not win",
      seasonNumber: 0,
    },
  ];
  page.catalog = {
    state: "complete",
    title: "Canonical Series One",
    aggregate: {
      completedEpisodes: 6,
      availableEpisodes: 13,
      progress: 6 / 13,
    },
    seasons: [
      {
        seasonKey: "season-zero",
        seasonTitle: "Canonical Season Zero",
        seasonNumber: 0,
        order: 10,
        aggregate: {
          completedEpisodes: 2,
          availableEpisodes: 5,
          progress: 2 / 5,
        },
        nextEpisode: null,
      },
    ],
  };

  const merged = mergeWatchHistoryTitleEpisodePage(item, page);

  assert.deepEqual(
    merged.seasons.map((season) => season.seasonKey),
    ["season-zero", "season-one"],
  );
  assert.equal(merged.seasons[0]?.seasonTitle, "Canonical Season Zero");
  assert.deepEqual(
    merged.seasons[0]?.episodes.map((value) => value.episodeKey),
    ["episode-zero", "episode-three"],
  );
  assert.equal(merged.seasons[1]?.seasonTitle, "Canonical Season One");
  assert.deepEqual(
    merged.seasons[1]?.episodes.map((value) => value.episodeKey),
    ["episode-one", "episode-two"],
  );
});

it("website optimistic episode deletion preserves the last canonical aggregate", () => {
  const history = historyFixture();
  const item = history.items[0]!;
  item.observedEpisodeCount = 7;
  item.completedEpisodeCount = 6;
  item.episodePage = { complete: false, nextCursor: "cursor-one" };
  item.catalogState = "complete";
  item.aggregate = {
    completedEpisodes: 5,
    availableEpisodes: 13,
    progress: 5 / 13,
  };
  item.seasons[0]!.aggregate = {
    completedEpisodes: 5,
    availableEpisodes: 13,
    progress: 5 / 13,
  };

  const next = removeWatchHistoryTarget(history, {
    scope: "episode",
    provider: item.provider,
    titleKey: item.titleKey,
    episodeKey: item.seasons[0]!.episodes[0]!.episodeKey,
  });

  assert.deepEqual(next.items[0]?.aggregate, item.aggregate);
  assert.deepEqual(
    next.items[0]?.seasons[0]?.aggregate,
    item.seasons[0]!.aggregate,
  );
});

it("website renders complete, observed-only, and zero-available title states honestly", () => {
  const render = (item: WatchHistoryItem) =>
    renderToStaticMarkup(
      React.createElement(WatchLibraryClient, {
        initialHistory: { ...historyFixture(), items: [item] },
        initialPreferences: preferencesFixture,
      }),
    );
  const exact = itemFixture();
  exact.title = "عنوان عربي طويل من المزود";
  exact.observedEpisodeCount = 7;
  exact.completedEpisodeCount = 6;
  exact.episodePage = { complete: false, nextCursor: "cursor-one" };
  exact.catalogState = "complete";
  exact.aggregate = {
    completedEpisodes: 5,
    availableEpisodes: 13,
    progress: 5 / 13,
  };
  exact.seasons[0]!.aggregate = {
    completedEpisodes: 5,
    availableEpisodes: 13,
    progress: 5 / 13,
  };
  const exactMarkup = render(exact);
  assert.match(exactMarkup, /عنوان عربي طويل من المزود/);
  assert.match(exactMarkup, /dir="auto"/);
  assert.match(exactMarkup, /5 \/ 13 episodes/);

  assert.equal(
    getWatchHistoryAggregateLabel(exact),
    "5 / 13 episodes · 38.46%",
  );

  for (const state of ["partial", "unavailable"] as const) {
    const nonExact = structuredClone(exact);
    nonExact.catalogState = state;
    nonExact.aggregate = {
      completedEpisodes: 6,
      availableEpisodes: null,
      progress: null,
    };
    nonExact.seasons[0]!.aggregate = {
      completedEpisodes: 6,
      availableEpisodes: null,
      progress: null,
    };
    const markup = render(nonExact);
    assert.match(markup, /6 watched · 7 saved/);
    assert.doesNotMatch(markup, /watch-library-overall-track/);
    assert.doesNotMatch(markup, /0%/);
  }

  const zero = structuredClone(exact);
  zero.aggregate = { completedEpisodes: 0, availableEpisodes: 0, progress: 0 };
  zero.seasons[0]!.aggregate = {
    completedEpisodes: 0,
    availableEpisodes: 0,
    progress: 0,
  };
  const zeroMarkup = render(zero);
  assert.match(zeroMarkup, /6 watched · 7 saved/);
  assert.doesNotMatch(zeroMarkup, /Not currently available/);
  assert.doesNotMatch(zeroMarkup, /0 \/ 0/);
  assert.doesNotMatch(zeroMarkup, /watch-library-overall-track/);
});

it("website detail request is owner-bound and a failure leaves the current slice untouched", async () => {
  const item = itemFixture();
  const before = structuredClone(item);
  const paths: string[] = [];
  const loaded = await loadWatchHistoryTitleEpisodePage({
    ownerUserId: OWNER_ID,
    item,
    cursor: "cursor one",
    request: async (path) => {
      paths.push(path);
      return detailFixture();
    },
  });
  assert.equal(loaded.nextCursor, "cursor-two");
  assert.deepEqual(paths, [
    "/api/watch-history/v3/title-episodes?provider=crunchyroll&titleKey=series-one&limit=50&cursor=cursor+one",
  ]);

  await assert.rejects(
    () =>
      loadWatchHistoryTitleEpisodePage({
        ownerUserId: OWNER_ID,
        item,
        cursor: "cursor-one",
        request: async () => {
          throw new Error("offline");
        },
      }),
    /offline/,
  );
  await assert.rejects(
    () =>
      loadWatchHistoryTitleEpisodePage({
        ownerUserId: OWNER_ID,
        accountGeneration: 2,
        item,
        cursor: "cursor-one",
        request: async () => detailFixture(),
      }),
    /owner or title changed/,
  );
  assert.deepEqual(item, before);
});

async function renderClient(
  initialHistory = historyFixture(),
  initialPreferences = preferencesFixture,
  initialAccess: "allowed" | "plan_required" = "allowed",
  extensionId?: string,
): Promise<{ container: HTMLDivElement; root: Root }> {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      React.createElement(WatchLibraryClient, {
        initialHistory,
        initialPreferences,
        initialAccess,
        extensionId,
      }),
    );
  });
  return { container, root };
}

function deletionAck(target: {
  scope: "title";
  provider: "crunchyroll";
  titleKey: string;
}) {
  return {
    meta: {
      serverTime: NOW,
      schemaVersion: 3,
      ownerUserId: OWNER_ID,
      accountGeneration: 1,
    },
    schemaVersion: 3,
    clientMutationId: "33333333-3333-4333-8333-333333333333",
    accountGeneration: 1,
    target,
    deletedAt: NOW,
  };
}

async function click(button: HTMLButtonElement): Promise<void> {
  await act(async () => {
    button.click();
  });
}

function buttonByText(container: HTMLElement, text: string): HTMLButtonElement {
  const button = [...container.querySelectorAll("button")].find(
    (candidate) => candidate.textContent?.trim() === text,
  );
  if (!(button instanceof HTMLButtonElement))
    throw new Error(`Missing button: ${text}`);
  return button;
}

function buttonByLabel(
  container: HTMLElement,
  label: string,
): HTMLButtonElement {
  const button = container.querySelector(`button[aria-label="${label}"]`);
  if (!(button instanceof HTMLButtonElement))
    throw new Error(`Missing button: ${label}`);
  return button;
}

async function waitFor(
  assertion: () => void,
  timeoutMs = 1_000,
): Promise<void> {
  const startedAt = Date.now();
  while (true) {
    try {
      assertion();
      return;
    } catch (error) {
      if (Date.now() - startedAt >= timeoutMs) throw error;
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    }
  }
}

async function unmount(root: Root): Promise<void> {
  await act(async () => {
    root.unmount();
  });
}

function editorFixture() {
  const base = {
    episodeKey: "episode-one",
    episodeTitle: "Episode 1",
    episodeNumber: 1,
    seasonKey: "season-one",
    seasonTitle: "Season One",
    seasonNumber: 1,
    seasonOrder: 0,
    order: 0,
    sourceUrl: "https://www.crunchyroll.com/watch/EPISODE1",
    available: true,
    watched: false,
    currentTime: 60,
    duration: 1200,
    progress: 0.05,
  };
  return {
    meta: { ...preferencesFixture.meta },
    provider: "crunchyroll",
    titleKey: "series-one",
    revision: "a".repeat(32),
    catalogComplete: true,
    episodes: [
      base,
      {
        ...base,
        episodeKey: "episode-two",
        episodeTitle: "Episode 2",
        episodeNumber: 2,
        order: 1,
        sourceUrl: "https://www.crunchyroll.com/watch/EPISODE2",
        currentTime: 0,
        progress: 0,
      },
      {
        ...base,
        episodeKey: "episode-three",
        episodeTitle: "Episode 3",
        episodeNumber: 1,
        seasonKey: "season-two",
        seasonTitle: "Season Two",
        seasonNumber: 2,
        seasonOrder: 1,
        currentTime: 0,
        progress: 0,
      },
      {
        ...base,
        episodeKey: "special",
        episodeTitle: "A special",
        episodeNumber: 0,
        seasonKey: "specials",
        seasonTitle: "Specials",
        seasonNumber: 0,
        seasonOrder: 2,
        currentTime: 0,
        progress: 0,
      },
      {
        ...base,
        episodeKey: "future",
        episodeTitle: "Future episode",
        episodeNumber: 3,
        order: 2,
        available: false,
        currentTime: 0,
        progress: 0,
      },
    ],
  };
}
function installServer(
  options: {
    plan?: "allowed" | "plan_required";
    history?: WatchHistoryResponse;
    editor?: ReturnType<typeof editorFixture>;
    intercept?: (
      path: string,
      init?: RequestInit,
    ) => Promise<Response | undefined> | Response | undefined;
  } = {},
) {
  let history = options.history ?? historyFixture();
  let editor = options.editor ?? editorFixture();
  const calls: {
    path: string;
    body?: Record<string, unknown>;
    headers: Headers;
  }[] = [];
  globalThis.fetch = async (input, init) => {
    const path = String(input);
    calls.push({
      path,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
      headers: new Headers(init?.headers),
    });
    const override = await options.intercept?.(path, init);
    if (override) return override;
    if (
      path.includes("/editor?") &&
      new URLSearchParams(path.split("?")[1]).get("titleKey") !==
        editor.titleKey
    )
      return Response.json({ error: "Not found" }, { status: 404 });
    if (path.includes("/editor?")) return Response.json(editor);
    if (path.endsWith("/editor") && init?.method === "POST") {
      const body = JSON.parse(String(init.body)) as WatchHistoryEditRequest;
      editor = {
        ...editor,
        revision: "b".repeat(32),
        episodes: editor.episodes.map((ep) => {
          const change = body.changes.find(
            (value) => value.episodeKey === ep.episodeKey,
          );
          return change
            ? {
                ...ep,
                watched: change.watched,
                currentTime: change.watched ? ep.duration : 0,
                progress: change.watched ? 1 : 0,
              }
            : ep;
        }),
      };
      return Response.json({
        meta: editor.meta,
        revision: editor.revision,
        clientMutationId: body.clientMutationId,
      });
    }
    if (path.endsWith("/access"))
      return Response.json(accessFixture(options.plan));
    if (path.endsWith("/preferences"))
      return Response.json({
        ...preferencesFixture,
        preferences: { youtubeHistoryEnabled: init?.method === "PATCH" },
      });
    if (path.startsWith("/api/watch-history/v3/capacity?"))
      return Response.json(
        capacityFixture(
          history.items.length ? 200 : 199,
          OWNER_ID,
          history.meta.accountGeneration,
        ),
      );
    if (path.startsWith("/api/watch-history/v3/browse?")) {
      const provider = new URL(path, "https://example.com").searchParams.get("provider");
      const items = history.items.filter(item => item.provider === provider);
      return Response.json({ history: { ...history, items, totalTitleCount: items.length, nextCursor: null }, matches: [] });
    }
    if (path.includes("?limit=24")) return Response.json(history);
    if (path.endsWith("/delete")) {
      const target = (
        JSON.parse(String(init?.body)) as { target: WatchHistoryDeleteScope }
      ).target;
      const generation =
        history.meta.accountGeneration + (target.scope === "all" ? 1 : 0);
      history = {
        ...history,
        meta: { ...history.meta, accountGeneration: generation },
        items: [],
        totalTitleCount: 0,
        nextCursor: null,
      };
      return Response.json({
        ...deletionAck({
          scope: "title",
          provider: "crunchyroll",
          titleKey: "series-one",
        }),
        target,
        meta: { ...history.meta },
        accountGeneration: generation,
      });
    }
    throw Error(`Unexpected request: ${path}`);
  };
  return { calls, getEditor: () => editor };
}
async function openTitle(container: HTMLElement) {
  await click(buttonByLabel(container, "Manage Series One"));
  await waitFor(() =>
    assert.ok(container.querySelector('[aria-label="Episodes"]')),
  );
}
async function chooseSeason(container: HTMLElement, value: string) {
  const select = container.querySelector(
    'select[aria-label="Season or specials"], .wh-season-row select',
  ) as HTMLSelectElement;
  assert.ok(select);
  await act(async () => {
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}
function episodeButton(container: HTMLElement, text: string) {
  return [...container.querySelectorAll<HTMLButtonElement>(".wh-episode")].find(
    (button) => button.getAttribute("aria-label")?.includes(text),
  )!;
}

async function selectSeason(container: HTMLElement) {
  await act(async () => {
    container
      .querySelector<HTMLInputElement>(".wh-select-season input")!
      .click();
  });
}
async function markFirstEpisode(container: HTMLElement) {
  await click(
    [...container.querySelectorAll<HTMLButtonElement>(".wh-episode")].find(
      (button) => !button.disabled,
    )!,
  );
  await click(buttonByText(container, "Mark watched"));
}

it("SSR includes Free's saved covers without assuming the extension is installed", () => {
  const html = renderToStaticMarkup(
    <WatchLibraryClient
      initialHistory={historyFixture()}
      initialPreferences={preferencesFixture}
      initialAccess="plan_required"
    />,
  );
  assert.match(html, /Manage Series One/);
  assert.doesNotMatch(html, /View plans|Install AniDachi/);
  assert.doesNotMatch(html, /wh-inspector/);
  assert.match(html, /Clear all history/);
  assert.doesNotMatch(
    html,
    /YouTube history:|aria-label="Track YouTube history"/,
  );
  assert.match(html, /aria-label="Library options"/);
});
it("SSR refuses unavailable access and an access change during the read", async () => {
  let reads = 0;
  await assert.rejects(
    loadWatchLibraryData(OWNER_ID, {
      access: async () => {
        throw Error("HISTORY_ACCESS_UNAVAILABLE");
      },
      preferences: async () => preferencesFixture,
      history: async () => {
        reads++;
        return historyFixture();
      },
    }),
    /UNAVAILABLE/,
  );
  assert.equal(reads, 0);
  let checks = 0;
  await assert.rejects(
    loadWatchLibraryData(OWNER_ID, {
      access: async () =>
        accessFixture(++checks === 1 ? "allowed" : "plan_required"),
      preferences: async () => preferencesFixture,
      history: async () => historyFixture(),
    }),
    /CHANGED/,
  );
});
it("storage counts and full warnings follow the platform without refetching or counting visible cards", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    const storage = () =>
      view.container.querySelector('[aria-label="History storage"]')
        ?.textContent ?? "";
    await waitFor(() => assert.match(storage(), /200 \/ 200/));
    await click(buttonByLabel(view.container, "YouTube"));
    assert.match(storage(), /YouTube 12 \/ 100 videos/);
    assert.doesNotMatch(storage(), /Crunchyroll|history is full/);
    assert.equal(view.container.querySelector(".wh-card"), null);
    await click(buttonByLabel(view.container, "Crunchyroll"));
    assert.match(storage(), /Crunchyroll 200 \/ 200 titles/);
    assert.match(storage(), /Crunchyroll history is full/);
    assert.doesNotMatch(storage(), /YouTube/);
    await click(buttonByLabel(view.container, "All platforms"));
    assert.match(storage(), /YouTube 12 \/ 100 videos/);
    assert.match(storage(), /Crunchyroll 200 \/ 200 titles/);
    assert.equal(
      server.calls.filter((call) => call.path.startsWith("/api/watch-history/v3/capacity?")).length,
      1,
    );
    assert.equal(server.calls.filter((call) => call.body).length, 0);
  } finally {
    await unmount(view.root);
  }
});
it("bulk clearing stays in Library options and requires confirmation on Free", async () => {
  const server = installServer({ plan: "plan_required" });
  const view = await renderClient(
    historyFixture(),
    preferencesFixture,
    "plan_required",
  );
  try {
    const options = view.container.querySelector<HTMLDetailsElement>(
      ".wh-page-actions details",
    )!;
    assert.equal(options.open, false);
    await act(async () => {
      options.querySelector("summary")!.click();
    });
    assert.equal(options.open, true);
    let message = "";
    testWindow.confirm = (value) => {
      message = value ?? "";
      return false;
    };
    await click(buttonByText(view.container, "Clear all history"));
    assert.match(message, /watch history for all streaming services\? This cannot be undone/);
    assert.equal(server.calls.filter((call) => call.body).length, 0);
    assert.equal(options.open, false);
    await act(async () => {
      options.querySelector("summary")!.click();
    });
    testWindow.confirm = () => true;
    await click(buttonByText(view.container, "Clear all history"));
    await waitFor(() =>
      assert.equal(view.container.querySelector(".wh-card"), null),
    );
    const writes = server.calls.filter((call) => call.body);
    assert.equal(writes.length, 1);
    assert.deepEqual(writes[0].body?.target, { scope: "all" });
    assert.equal(writes[0].headers.get(WATCH_HISTORY_OWNER_HEADER), OWNER_ID);
  } finally {
    await unmount(view.root);
  }
});
it("platform switching loads server results and keeps the progress filter", async () => {
  const history = {
    ...historyFixture(),
    nextCursor: "next-page",
    totalTitleCount: 2,
  };
  const video = {
    ...itemFixture(),
    provider: "youtube" as const,
    itemKind: "movie" as const,
    titleKey: "video",
    title: "Video One",
    latestActivity: {
      ...itemFixture().latestActivity,
      progress: 1,
      completedAt: NOW,
    },
  };
  const server = installServer({
    history,
    intercept: (path) => {
      if (path.includes("/browse?") && path.includes("provider=youtube")) return Response.json({ history: { ...historyFixture(), items: [video] }, matches: [] });
      if (path.includes("cursor=next-page")) return Response.json({ ...historyFixture(), items: [video] });
      return undefined;
    },
  });
  const view = await renderClient(history);
  try {
    const status = view.container.querySelector<HTMLSelectElement>(
      'select[aria-label="Filter by progress"]',
    )!;
    await act(async () => {
      status.value = "watched";
      status.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await click(buttonByLabel(view.container, "YouTube"));
    await waitFor(() =>
      assert.ok(
        view.container.querySelector('[aria-label="Manage Video One"]'),
      ),
    );
    assert.equal(
      view.container.querySelector('[aria-label="Manage Series One"]'),
      null,
    );
    assert.equal(status.value, "watched");
    assert.equal(
      buttonByLabel(view.container, "YouTube").getAttribute("aria-checked"),
      "true",
    );
    assert.equal(
      server.calls.filter((call) => call.path.includes("cursor=next-page"))
        .length,
      1,
    );
    await click(buttonByLabel(view.container, "Crunchyroll"));
    assert.equal(view.container.querySelector(".wh-card"), null);
    assert.match(
      view.container.textContent ?? "",
      /No titles match these filters/,
    );
    assert.equal(server.calls.filter((call) => call.body).length, 0);
  } finally {
    await unmount(view.root);
  }
});
it("keyboard platform changes keep a dirty editor until the owner decides", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    const all = buttonByLabel(view.container, "All platforms");
    await act(async () => { all.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true })); });
    assert.ok(buttonByLabel(view.container, "Save 1 change"));
    assert.equal(buttonByLabel(view.container, "All platforms").getAttribute("aria-checked"), "true");
    assert.equal(server.calls.filter(call => call.path.includes("/browse?")).length, 0);
    await click(buttonByText(view.container, "Stay here"));
    assert.ok(buttonByLabel(view.container, "Save 1 change"));
    await click(buttonByLabel(view.container, "YouTube"));
    await click(buttonByText(view.container, "Discard"));
    assert.equal(buttonByLabel(view.container, "YouTube").getAttribute("aria-checked"), "true");
    assert.equal(view.container.querySelector(".wh-inspector"), null);
    assert.equal(server.calls.filter(call => call.body).length, 0);
  } finally { await unmount(view.root); }
});
it("a title and episode click only select; Cancel sends no write", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(episodeButton(view.container, "Episode 2"));
    assert.equal(server.calls.filter((call) => call.body).length, 0);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    assert.ok(buttonByLabel(view.container, "Save 1 change"));
    await click(buttonByText(view.container, "Cancel"));
    assert.equal(server.calls.filter((call) => call.body).length, 0);
    assert.ok(buttonByText(view.container, "Edit"));
  } finally {
    await unmount(view.root);
  }
});
it("drafts survive season changes and Save sends one atomic owner-bound command", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    await chooseSeason(view.container, "season-two");
    await markFirstEpisode(view.container);
    await chooseSeason(view.container, "season-one");
    assert.match(
      episodeButton(view.container, "Episode 1").className,
      /wh-watched/,
    );
    await click(buttonByLabel(view.container, "Save 2 changes"));
    await waitFor(() =>
      assert.match(view.container.textContent ?? "", /Progress saved/),
    );
    const writes = server.calls.filter(
      (call) => call.path.endsWith("/editor") && call.body,
    );
    assert.equal(writes.length, 1);
    assert.equal(writes[0].headers.get(WATCH_HISTORY_OWNER_HEADER), OWNER_ID);
    assert.deepEqual(writes[0].body?.changes, [
      { episodeKey: "episode-one", watched: true },
      { episodeKey: "episode-three", watched: true },
    ]);
    assert.equal(
      server.getEditor().episodes.filter((ep) => ep.watched).length,
      2,
    );
  } finally {
    await unmount(view.root);
  }
});
it("selection never changes progress; explicit actions create a draft and Undo restores partial progress", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    const cell = episodeButton(view.container, "Episode 1");
    assert.equal(cell.getAttribute("aria-checked"), "false");
    await click(cell);
    assert.equal(cell.getAttribute("aria-checked"), "true");
    assert.equal(
      buttonByLabel(view.container, "Save 0 changes").disabled,
      true,
    );
    assert.doesNotMatch(cell.className, /wh-watched|wh-modified/);
    await click(cell);
    assert.equal(buttonByText(view.container, "Mark watched").disabled, true);
    await click(cell);
    await click(buttonByText(view.container, "Clear progress"));
    assert.ok(buttonByLabel(view.container, "Save 1 change"));
    assert.equal(cell.getAttribute("aria-checked"), "false");
    assert.match(
      cell.getAttribute("aria-label")!,
      /not watched, unsaved change/,
    );
    await click(buttonByText(view.container, "Undo"));
    assert.equal(
      buttonByLabel(view.container, "Save 0 changes").disabled,
      true,
    );
    assert.doesNotMatch(cell.className, /wh-modified/);
    await click(buttonByText(view.container, "Cancel"));
    assert.equal(
      view.container
        .querySelector('[aria-label="Episode progress"]')
        ?.getAttribute("aria-valuenow"),
      "5",
    );
    assert.equal(server.calls.filter((call) => call.body).length, 0);
  } finally {
    await unmount(view.root);
  }
});
it("season selection is indeterminate, scoped to the current season and excludes future episodes", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    assert.equal(view.container.querySelector(".wh-inspector details"), null);
    assert.doesNotMatch(
      view.container.querySelector(".wh-inspector")!.textContent!,
      /Reset all title progress/,
    );
    await click(episodeButton(view.container, "Episode 1"));
    assert.equal(
      view.container.querySelector<HTMLInputElement>(".wh-select-season input")!
        .indeterminate,
      true,
    );
    await selectSeason(view.container);
    assert.equal(
      view.container.querySelector<HTMLInputElement>(".wh-select-season input")!
        .checked,
      true,
    );
    assert.equal(
      episodeButton(view.container, "Future episode").getAttribute(
        "aria-checked",
      ),
      "false",
    );
    await click(buttonByText(view.container, "Mark watched"));
    assert.ok(buttonByLabel(view.container, "Save 2 changes"));
    await click(episodeButton(view.container, "Episode 1"));
    await chooseSeason(view.container, "season-two");
    assert.match(view.container.textContent!, /0 selected/);
    assert.equal(buttonByText(view.container, "Mark watched").disabled, true);
    await markFirstEpisode(view.container);
    await click(buttonByText(view.container, "Undo"));
    assert.ok(buttonByLabel(view.container, "Save 2 changes"));
    await chooseSeason(view.container, "season-one");
    await selectSeason(view.container);
    await click(buttonByText(view.container, "Clear progress"));
    assert.ok(buttonByLabel(view.container, "Save 1 change"));
    assert.equal(server.calls.filter((call) => call.body).length, 0);
    await click(buttonByLabel(view.container, "Save 1 change"));
    const write = server.calls.find(
      (call) => call.path.endsWith("/editor") && call.body,
    );
    assert.deepEqual(write?.body?.changes, [
      { episodeKey: "episode-one", watched: false },
    ]);
  } finally {
    await unmount(view.root);
  }
});
it("Shift selects a range without changing progress; clearing selection is not clearing history", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await click(episodeButton(view.container, "Episode 1"));
    await act(async () => {
      episodeButton(view.container, "Episode 2").dispatchEvent(
        new MouseEvent("click", { bubbles: true, shiftKey: true }),
      );
    });
    assert.match(view.container.textContent!, /2 selected/);
    assert.equal(
      buttonByLabel(view.container, "Save 0 changes").disabled,
      true,
    );
    await click(buttonByLabel(view.container, "Clear selection"));
    assert.match(view.container.textContent!, /0 selected/);
    assert.equal(
      buttonByLabel(view.container, "Save 0 changes").disabled,
      true,
    );
    assert.equal(server.calls.filter((call) => call.body).length, 0);
  } finally {
    await unmount(view.root);
  }
});
it("single films use the same top controls and keep an unknown duration unknown", async () => {
  const history = historyFixture();
  history.items[0].itemKind = "movie";
  const editor = editorFixture();
  editor.episodes = [
    { ...editor.episodes[0], duration: 0, currentTime: 60, progress: 0 },
  ];
  const server = installServer({ history, editor });
  const view = await renderClient(history);
  try {
    await click(buttonByLabel(view.container, "Manage Series One"));
    await waitFor(() => assert.ok(buttonByText(view.container, "Edit")));
    await click(buttonByText(view.container, "Edit"));
    assert.equal(view.container.querySelector(".wh-episodes"), null);
    await click(buttonByText(view.container, "Mark watched"));
    assert.match(view.container.textContent ?? "", /Marked as watched/);
    await click(buttonByLabel(view.container, "Save 1 change"));
    await waitFor(() =>
      assert.match(view.container.textContent ?? "", /Progress saved/),
    );
    assert.equal(server.getEditor().episodes[0].duration, 0);
    assert.equal(server.getEditor().episodes[0].watched, true);
  } finally {
    await unmount(view.root);
  }
});
it("unavailable entries with old progress may be selected for clearing, never for completion", async () => {
  const editor = editorFixture();
  editor.episodes[4] = {
    ...editor.episodes[4],
    watched: false,
    currentTime: 120,
    progress: 0.1,
  };
  const server = installServer({ editor });
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    const cell = episodeButton(view.container, "Future episode");
    assert.equal(cell.disabled, false);
    await click(cell);
    assert.equal(buttonByText(view.container, "Mark watched").disabled, true);
    assert.equal(
      buttonByText(view.container, "Clear progress").disabled,
      false,
    );
    await click(buttonByText(view.container, "Clear progress"));
    await click(buttonByLabel(view.container, "Save 1 change"));
    assert.deepEqual(
      server.calls.find((call) => call.path.endsWith("/editor") && call.body)
        ?.body?.changes,
      [{ episodeKey: "future", watched: false }],
    );
  } finally {
    await unmount(view.root);
  }
});
it("season mark excludes future episodes; specials remain a named dropdown section", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    assert.equal(
      episodeButton(view.container, "Future episode").disabled,
      true,
    );
    await selectSeason(view.container);
    await click(buttonByText(view.container, "Mark watched"));
    assert.ok(buttonByLabel(view.container, "Save 2 changes"));
    await chooseSeason(view.container, "specials");
    assert.equal(episodeButton(view.container, "A special").textContent, "E0");
    await click(buttonByLabel(view.container, "Save 2 changes"));
    await waitFor(() =>
      assert.match(view.container.textContent ?? "", /Progress saved/),
    );
    assert.equal(
      server.getEditor().episodes.find((ep) => ep.episodeKey === "future")!
        .watched,
      false,
    );
  } finally {
    await unmount(view.root);
  }
});
it("Free opens series and resumes its own saved position without edit or room creation", async () => {
  const server = installServer({ plan: "plan_required" });
  const oldAssign = testWindow.location.assign;
  const launched: string[] = [];
  testWindow.location.assign = (url) => {
    launched.push(String(url));
  };
  const view = await renderClient(
    historyFixture(),
    preferencesFixture,
    "plan_required",
  );
  try {
    await openTitle(view.container);
    assert.equal(buttonByText(view.container, "Edit").disabled, true);
    await click(buttonByText(view.container, "Resume"));
    await waitFor(() => assert.equal(launched.length, 1));
    const intent = JSON.parse(
      new URLSearchParams(new URL(launched[0]).hash.slice(1)).get(
        "anidachiResume",
      )!,
    );
    assert.equal(intent.currentTime, 60);
    assert.equal(intent.accountGeneration, 1);
    assert.equal(launched[0].includes("anidachiRoom"), false);
    assert.equal(
      server.calls.some((call) => call.body),
      false,
    );
  } finally {
    testWindow.location.assign = oldAssign;
    await unmount(view.root);
  }
});
for (const plan of ["allowed", "plan_required"] as const)
  for (const state of ["new", "started", "watched"] as const)
    it(`${plan} opens a ${state} episode despite an unavailable catalog hint`, async () => {
      const editor = editorFixture();
      const selected = editor.episodes[0];
      selected.available = false;
      selected.watched = state === "watched";
      selected.currentTime =
        state === "new"
          ? 0
          : state === "watched"
            ? selected.duration
            : selected.currentTime;
      selected.progress = selected.currentTime / selected.duration;
      const server = installServer({ plan, editor });
      const oldAssign = testWindow.location.assign;
      const launched: string[] = [];
      testWindow.location.assign = (url) => {
        launched.push(String(url));
      };
      const view = await renderClient(
        historyFixture(),
        preferencesFixture,
        plan,
      );
      try {
        await openTitle(view.container);
        const cell = episodeButton(view.container, "Episode 1");
        assert.equal(cell.disabled, false);
        assert.equal(
          episodeButton(view.container, "Future episode").disabled,
          false,
        );
        const action =
          state === "new"
            ? "Watch"
            : state === "watched"
              ? "Watch again"
              : "Resume";
        assert.equal(buttonByText(view.container, action).disabled, false);
        await click(buttonByText(view.container, action));
        await waitFor(() => assert.equal(launched.length, 1));
        const intent = JSON.parse(
          new URLSearchParams(new URL(launched[0]).hash.slice(1)).get(
            "anidachiResume",
          )!,
        );
        assert.equal(intent.sourceUrl, editor.episodes[0].sourceUrl);
        assert.equal(
          intent.currentTime,
          state === "watched" ? 0 : selected.currentTime,
        );
        await click(episodeButton(view.container, "Future episode"));
        assert.equal(buttonByText(view.container, "Watch").disabled, false);
        await click(buttonByText(view.container, "Watch"));
        await waitFor(() => assert.equal(launched.length, 2));
        const nextIntent = JSON.parse(
          new URLSearchParams(new URL(launched[1]).hash.slice(1)).get(
            "anidachiResume",
          )!,
        );
        assert.equal(nextIntent.sourceUrl, editor.episodes[4].sourceUrl);
        assert.equal(nextIntent.currentTime, 0);
        assert.equal(
          server.calls.some((call) => call.body),
          false,
        );
      } finally {
        testWindow.location.assign = oldAssign;
        await unmount(view.root);
      }
    });
it("a conflict preserves the draft and requires explicit review of latest progress", async () => {
  let conflicts = 0;
  const server = installServer({
    intercept: (path, init) =>
      path.endsWith("/editor") && init?.method === "POST" && conflicts++ === 0
        ? Response.json(
            {
              error: "Progress changed elsewhere",
              code: "HISTORY_EDIT_CONFLICT",
            },
            { status: 409 },
          )
        : undefined,
  });
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    await click(buttonByLabel(view.container, "Save 1 change"));
    await waitFor(() =>
      assert.ok(
        buttonByText(view.container, "Load latest & review my changes"),
      ),
    );
    assert.equal(buttonByLabel(view.container, "Save 1 change").disabled, true);
    assert.match(
      episodeButton(view.container, "Episode 1").className,
      /wh-modified/,
    );
    await click(
      buttonByText(view.container, "Load latest & review my changes"),
    );
    assert.equal(
      buttonByLabel(view.container, "Save 1 change").disabled,
      false,
    );
    assert.doesNotMatch(
      view.container.querySelector(".wh-selection-feedback")?.textContent ?? "",
      /Undo/,
    );
    assert.equal(
      server.calls.filter((call) => call.path.endsWith("/editor")).length,
      1,
    );
  } finally {
    await unmount(view.root);
  }
});
it("network retry keeps the exact mutation id and payload", async () => {
  let attempts = 0;
  const server = installServer({
    intercept: (path, init) => {
      if (
        path.endsWith("/editor") &&
        init?.method === "POST" &&
        attempts++ === 0
      )
        throw Error("Connection lost");
      return undefined;
    },
  });
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    await click(buttonByLabel(view.container, "Save 1 change"));
    await waitFor(() =>
      assert.match(view.container.textContent ?? "", /Connection lost/),
    );
    await click(buttonByText(view.container, "Retry"));
    await waitFor(() =>
      assert.match(view.container.textContent ?? "", /Progress saved/),
    );
    const writes = server.calls.filter((call) => call.path.endsWith("/editor"));
    assert.equal(writes.length, 2);
    assert.deepEqual(writes[0].body, writes[1].body);
  } finally {
    await unmount(view.root);
  }
});
it("changing title asks Save/Discard/Stay and does not silently lose the draft", async () => {
  const history = historyFixture();
  history.items.push({
    ...itemFixture(),
    titleKey: "series-two",
    title: "Series Two",
  });
  installServer({ history });
  const view = await renderClient(history);
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    await click(buttonByLabel(view.container, "Manage Series Two"));
    assert.ok(buttonByText(view.container, "Stay here"));
    await click(buttonByText(view.container, "Stay here"));
    assert.ok(buttonByLabel(view.container, "Save 1 change"));
    await click(buttonByLabel(view.container, "Manage Series Two"));
    await click(buttonByText(view.container, "Discard"));
    await waitFor(() =>
      assert.ok(
        view.container.querySelector(
          'dialog[aria-label="Series Two progress"]',
        ),
      ),
    );
  } finally {
    await unmount(view.root);
  }
});
it("Free retains privacy controls until its last title is deleted, then shows setup", async () => {
  const server = installServer({ plan: "plan_required" });
  testWindow.confirm = () => true;
  const view = await renderClient(
    historyFixture(),
    preferencesFixture,
    "plan_required",
  );
  try {
    assert.equal(buttonByText(view.container, "Clear all history").disabled, false);
    await openTitle(view.container);
    await click(buttonByText(view.container, "Remove from history"));
    await waitFor(() =>
      assert.match(view.container.textContent ?? "", /Your watch library/),
    );
    assert.doesNotMatch(view.container.textContent ?? "", /Series One/);
    assert.equal(
      server.calls.filter((call) => call.path.endsWith("/delete")).length,
      1,
    );
    assert.equal(view.container.querySelector('[aria-label="Library options"]'), null);
    assert.equal(view.container.querySelector('[aria-label="History storage"]'), null);
  } finally {
    await unmount(view.root);
  }
});
it("old root responses cannot resurrect a deleted title", async () => {
  let resolveOld: ((response: Response) => void) | undefined;
  let reads = 0;
  installServer({
    intercept: (path) =>
      path.includes("?limit=24") && ++reads === 1
        ? new Promise((resolve) => {
            resolveOld = resolve;
          })
        : undefined,
  });
  testWindow.confirm = () => true;
  const view = await renderClient();
  try {
    await openTitle(view.container);
    await click(buttonByLabel(view.container, "Refresh history"));
    await waitFor(() => assert.ok(resolveOld));
    await click(buttonByText(view.container, "Remove from history"));
    await waitFor(() =>
      assert.doesNotMatch(view.container.textContent ?? "", /Series One/),
    );
    await act(async () => resolveOld!(Response.json(historyFixture())));
    assert.doesNotMatch(view.container.textContent ?? "", /Series One/);
  } finally {
    await unmount(view.root);
  }
});
it("an old editor response cannot reveal data after switching account", async () => {
  let resolveOld: ((response: Response) => void) | undefined;
  installServer({
    intercept: (path) =>
      path.includes("/editor?")
        ? new Promise((resolve) => {
            resolveOld = resolve;
          })
        : undefined,
  });
  const view = await renderClient();
  try {
    await click(buttonByLabel(view.container, "Manage Series One"));
    await waitFor(() => assert.ok(resolveOld));
    const history = historyFixture();
    history.meta.ownerUserId = "22222222-2222-4222-8222-222222222222";
    history.items[0].title = "Another account";
    const preferences = structuredClone(preferencesFixture);
    preferences.meta.ownerUserId = history.meta.ownerUserId;
    await act(async () =>
      view.root.render(
        <WatchLibraryClient
          initialHistory={history}
          initialPreferences={preferences}
        />,
      ),
    );
    await act(async () => resolveOld!(Response.json(editorFixture())));
    assert.doesNotMatch(
      view.container.textContent ?? "",
      /Episode 1|Series One/,
    );
    assert.match(view.container.textContent ?? "", /Another account/);
  } finally {
    await unmount(view.root);
  }
});
it("current access denial retires private cards while a transient editor failure stays retryable", async () => {
  for (const authority of [false, true]) {
    installServer({
      intercept: (path) =>
        path.includes("/editor?")
          ? Response.json(
              {
                error: "Try again",
                code: authority
                  ? "HISTORY_ACCESS_CHANGED"
                  : "HISTORY_UNAVAILABLE",
              },
              { status: authority ? 409 : 503 },
            )
          : undefined,
    });
    const view = await renderClient();
    try {
      await click(buttonByLabel(view.container, "Manage Series One"));
      if (authority) {
        await waitFor(() =>
          assert.doesNotMatch(view.container.textContent ?? "", /Series One/),
        );
        assert.match(
          view.container.textContent ?? "",
          /temporarily unavailable/,
        );
      } else {
        await waitFor(() => assert.ok(buttonByText(view.container, "Retry")));
        assert.match(view.container.textContent ?? "", /Series One/);
      }
    } finally {
      await unmount(view.root);
    }
  }
});
it("poster failure before hydration has a fallback and a new URL can load", async () => {
  let history = historyFixture();
  history.items[0].artworkUrl = "https://www.crunchyroll.com/old.jpg";
  installServer({
    intercept: (path) =>
      path.includes("?limit=24") ? Response.json(history) : undefined,
  });
  const element = (
    <WatchLibraryClient
      initialHistory={history}
      initialPreferences={preferencesFixture}
    />
  );
  const container = document.createElement("div");
  container.innerHTML = renderToString(element);
  document.body.append(container);
  Object.defineProperties(container.querySelector(".wh-cover img"), {
    complete: { value: true },
    naturalWidth: { value: 0 },
  });
  let root!: Root;
  await act(async () => {
    root = hydrateRoot(container, element);
  });
  try {
    assert.equal(container.querySelector(".wh-cover img"), null);
    assert.ok(container.querySelector(".wh-artwork-fallback"));
    history = structuredClone(history);
    history.items[0].artworkUrl = "https://www.crunchyroll.com/new.jpg";
    await click(buttonByLabel(container, "Refresh history"));
    await waitFor(() =>
      assert.equal(
        container.querySelector(".wh-cover img")?.getAttribute("src"),
        history.items[0].artworkUrl,
      ),
    );
  } finally {
    await unmount(root);
  }
});

it("sign-out waits for the editor decision before revoking the session", async () => {
  installServer();
  const view = await renderClient();
  let signedOut = false;
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    const request = new testWindow.CustomEvent("anidachi:before-sign-out", {
      cancelable: true,
      detail: async () => {
        signedOut = true;
      },
    });
    await act(async () => {
      assert.equal(testWindow.dispatchEvent(request), false);
    });
    assert.equal(signedOut, false);
    await click(buttonByText(view.container, "Stay"));
    assert.equal(signedOut, false);
    await act(async () => {
      testWindow.dispatchEvent(
        new testWindow.CustomEvent("anidachi:before-sign-out", {
          cancelable: true,
          detail: async () => {
            signedOut = true;
          },
        }),
      );
    });
    await click(buttonByText(view.container, "Discard"));
    assert.equal(signedOut, true);
  } finally {
    await unmount(view.root);
  }
});

it("joining from notifications waits for the history editor decision", async () => {
  installServer();
  const view = await renderClient();
  let joined = false;
  try {
    await openTitle(view.container);
    await click(buttonByText(view.container, "Edit"));
    await markFirstEpisode(view.container);
    const request = () =>
      testWindow.dispatchEvent(
        new testWindow.CustomEvent("anidachi:before-account-navigation", {
          cancelable: true,
          detail: async () => {
            joined = true;
          },
        }),
      );
    await act(async () => {
      assert.equal(request(), false);
    });
    assert.equal(joined, false);
    await click(buttonByText(view.container, "Stay"));
    assert.equal(joined, false);
    await act(async () => {
      request();
    });
    await click(buttonByText(view.container, "Discard"));
    assert.equal(joined, true);
  } finally {
    await unmount(view.root);
  }
});

it("SSR starts history while preferences are pending and still checks access afterwards", async () => {
  let finish!: (value: typeof preferencesFixture) => void;
  let historyStarted = false;
  let accessChecks = 0;
  const result = loadWatchLibraryData(OWNER_ID, {
    access: async () => { accessChecks++; return accessFixture(); },
    preferences: () => new Promise(resolve => { finish = resolve; }),
    history: async () => { historyStarted = true; return historyFixture(); },
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(historyStarted, true);
  assert.equal(accessChecks, 1);
  finish(preferencesFixture);
  await result;
  assert.equal(accessChecks, 2);
});

it("a canonical title update triggers one editor read, not duplicate reads", async () => {
  const history = historyFixture();
  const server = installServer({ history });
  const view = await renderClient(history);
  try {
    await openTitle(view.container);
    assert.equal(server.calls.filter(call => call.path.includes("/editor?")).length, 1);
    history.items[0].latestActivity.episodeKey = "another-episode";
    history.items[0].latestActivity.currentTime += 5;
    await act(async () => { window.dispatchEvent(new Event("focus")); });
    await waitFor(() => assert.equal(server.calls.filter(call => call.path.includes("/editor?")).length, 2));
  } finally { await unmount(view.root); }
});


it("Crunchyroll filter requests its own first page without paging through YouTube", async () => {
  const initial = { ...historyFixture(), items: [], totalTitleCount: 101, nextCursor: "youtube-next-page" };
  const server = installServer({
    intercept: (path) => {
      if (path.startsWith("/api/watch-history/v3/browse?")) return Response.json({ history: historyFixture(), matches: [] });
      if (path.includes("cursor=youtube-next-page")) return Response.json({ ...historyFixture(), items: [] });
      return undefined;
    },
  });
  const view = await renderClient(initial);
  try {
    await click(buttonByLabel(view.container, "Crunchyroll"));
    await waitFor(() => assert.ok(view.container.querySelector('[aria-label="Manage Series One"]')));
    const reads = server.calls.filter(call => call.path.includes("/browse?"));
    assert.equal(reads.length, 1);
    const query = new URL(reads[0].path, "https://example.com").searchParams;
    assert.equal(query.get("provider"), "crunchyroll");
    assert.equal(query.get("mode"), "personal");
    assert.equal(query.get("cursor"), null);
    assert.equal(reads[0].headers.get(WATCH_HISTORY_OWNER_HEADER), OWNER_ID);
    assert.equal(server.calls.filter(call => call.path.includes("cursor=youtube-next-page")).length, 0);
    assert.equal(server.calls.filter(call => call.path.startsWith("/api/watch-history/v3/capacity?")).length, 1);
  } finally { await unmount(view.root); }
});


it("returning to All aborts an old filter read without leaving refresh disabled", async () => {
  let finish!: (response: Response) => void;
  let signal: AbortSignal | null | undefined;
  installServer({ intercept: (path, init) => {
    if (path.includes("/browse?")) { signal = init?.signal; return new Promise(resolve => { finish = resolve; }); }
  } });
  const view = await renderClient();
  try {
    await click(buttonByLabel(view.container, "Crunchyroll"));
    await click(buttonByLabel(view.container, "All platforms"));
    assert.equal(signal?.aborted, true);
    assert.equal(buttonByLabel(view.container, "Refresh history").disabled, false);
    await act(async () => { finish(Response.json({ history: { ...historyFixture(), items: [] }, matches: [] })); });
    assert.ok(view.container.querySelector('[aria-label="Manage Series One"]'));
  } finally { await unmount(view.root); }
});


it("filtered pagination and refresh keep the platform cursor and do not refetch capacity per page", async () => {
  const next = { ...itemFixture(), titleKey: "second", title: "Second series" };
  const server = installServer({ intercept: (path) => {
    if (!path.includes("/browse?")) return;
    const query = new URL(path, "https://example.com").searchParams;
    assert.equal(query.get("provider"), "crunchyroll");
    return Response.json({ history: { ...historyFixture(), totalTitleCount: 2,
      items: query.has("cursor") ? [next] : [itemFixture()], nextCursor: query.has("cursor") ? null : "crunchyroll-page-two" }, matches: [] });
  } });
  const view = await renderClient();
  try {
    await click(buttonByLabel(view.container, "Crunchyroll"));
    assert.equal(server.calls.filter(call => call.path.includes("/browse?")).length, 1);
    await click(buttonByText(view.container, "Load more titles"));
    assert.ok(view.container.querySelector('[aria-label="Manage Second series"]'));
    assert.equal(server.calls.filter(call => call.path.startsWith("/api/watch-history/v3/capacity?")).length, 1);
    await click(buttonByLabel(view.container, "Refresh history"));
    assert.ok(view.container.querySelector('[aria-label="Manage Second series"]'));
    assert.equal(server.calls.filter(call => call.path.includes("/browse?")).length, 4);
    assert.equal(server.calls.filter(call => call.path.startsWith("/api/watch-history/v3/capacity?")).length, 2);
    assert.equal(server.calls.filter(call => call.path.startsWith("/api/watch-history/v3?")).length, 0);
  } finally { await unmount(view.root); }
});

it("late platform results cannot replace a newer selection", async () => {
  let finish!: (response: Response) => void;
  installServer({ intercept: (path) => {
    if (path.includes("provider=crunchyroll")) return new Promise(resolve => { finish = resolve; });
    if (path.includes("provider=youtube")) return Response.json({ history: { ...historyFixture(), items: [] }, matches: [] });
  } });
  const view = await renderClient();
  try {
    await click(buttonByLabel(view.container, "Crunchyroll"));
    await click(buttonByLabel(view.container, "YouTube"));
    await act(async () => { finish(Response.json({ history: historyFixture(), matches: [] })); });
    assert.equal(buttonByLabel(view.container, "YouTube").getAttribute("aria-checked"), "true");
    assert.equal(view.container.querySelector(".wh-card"), null);
    assert.equal(buttonByLabel(view.container, "Refresh history").disabled, false);
  } finally { await unmount(view.root); }
});

it("a platform read with changed authority clears previously visible private cards", async () => {
  installServer({ intercept: path => path.includes("/browse?")
    ? Response.json({ code: "HISTORY_ACCESS_CHANGED", error: "History changed" }, { status: 409 }) : undefined });
  const view = await renderClient();
  try {
    await click(buttonByLabel(view.container, "Crunchyroll"));
    assert.equal(view.container.querySelector(".wh-card"), null);
    assert.equal(view.container.querySelector(".wh-browser"), null);
  } finally { await unmount(view.root); }
});


it("platform transitions do not offer stale cards or clear-history actions", async () => {
  let finish!: (response: Response) => void;
  installServer({ intercept: path => path.startsWith("/api/watch-history/v3?")
    ? new Promise(resolve => { finish = resolve; }) : undefined });
  const view = await renderClient();
  try {
    await click(buttonByLabel(view.container, "Crunchyroll"));
    assert.ok(view.container.querySelector('[aria-label="Manage Series One"]'));
    await act(async () => { view.container.querySelector<HTMLElement>('summary[aria-label="Library options"]')!.click(); });
    await click(buttonByLabel(view.container, "All platforms"));
    assert.equal(Boolean(view.container.querySelector(".wh-card")), false);
    assert.equal(Boolean(view.container.querySelector(".wh-inspector")), false);
    assert.equal(view.container.querySelector('summary[aria-label="Library options"]')!.getAttribute("aria-disabled"), "true");
    assert.equal(buttonByText(view.container, "Clear all history").disabled, true);
    await act(async () => { finish(Response.json(historyFixture())); });
    assert.ok(view.container.querySelector('[aria-label="Manage Series One"]'));
    assert.equal(view.container.querySelector('summary[aria-label="Library options"]')!.getAttribute("aria-disabled"), "false");
  } finally { await unmount(view.root); }
});

function netflixFixture(movie: boolean) {
  const history = historyFixture();
  const title = history.items[0];
  title.provider = "netflix";
  title.titleKey = movie ? "netflix:movie:101" : "netflix:series:900";
  title.title = movie ? "Netflix film" : "Netflix show";
  title.itemKind = movie ? "movie" : "series";
  title.sourceUrl = "https://www.netflix.com/watch/101";
  title.artworkUrl = "https://art.nflxso.net/poster.jpg";
  title.latestActivity.episodeKey = movie ? title.titleKey : "netflix:episode:101";
  title.seasons = movie ? [] : [{ ...title.seasons[0], seasonKey: "netflix:season:800", episodes: title.seasons[0].episodes.map((ep, index) => ({ ...ep, episodeKey: `netflix:episode:${101 + index}`, seasonKey: "netflix:season:800", sourceUrl: `https://www.netflix.com/watch/${101 + index}` })) }];
  const editor = editorFixture();
  editor.provider = "netflix";
  editor.titleKey = title.titleKey;
  editor.catalogComplete = movie;
  editor.episodes = editor.episodes.slice(0, movie ? 1 : 2).map((ep, index) => ({ ...ep, episodeKey: movie ? title.titleKey : `netflix:episode:${101 + index}`, seasonKey: movie ? null : "netflix:season:800", seasonTitle: movie ? null : "Season One", seasonNumber: movie ? null : 1, episodeNumber: movie ? null : index + 1, sourceUrl: `https://www.netflix.com/watch/${101 + index}` })) as typeof editor.episodes;
  return { history, editor };
}

it("Netflix movies and shows retain their own provider, editor identity and resume source", async () => {
  for (const movie of [true, false]) {
    const { history, editor } = netflixFixture(movie);
    const server = installServer({ intercept: path => {
      if (path.includes("/browse?")) return Response.json({ history, matches: [] });
      if (path.includes("/editor?")) return Response.json(editor);
      if (path.includes("/capacity?")) return Response.json({ ...capacityFixture(), capacityVersion: 2, providers: { ...capacityFixture().providers, netflix: { used: 200, limit: 200 } } });
      return undefined;
    } });
    const view = await renderClient(history);
    try {
      await click(buttonByLabel(view.container, "Netflix"));
      await waitFor(() => assert.ok(view.container.querySelector(`button[aria-label="Manage ${history.items[0].title}"]`)));
      assert.ok(server.calls.some(call => call.path.includes("provider=netflix") && call.path.includes("providerVersion=5")));
      assert.match(view.container.querySelector('[aria-label="History storage"]')?.textContent ?? "", /Netflix 200 \/ 200 titles.*Netflix history is full/);
      await click(buttonByLabel(view.container, `Manage ${history.items[0].title}`));
      await waitFor(() => assert.ok(buttonByText(view.container, "Resume")));
      assert.equal(Boolean(view.container.querySelector(".wh-season-row")), !movie);
      if (!movie) assert.match(view.container.textContent ?? "", /Open this title in Netflix/);
      assert.equal(view.container.querySelector(".wh-detail-cover img")?.getAttribute("src"), "https://art.nflxso.net/poster.jpg");
      assert.ok(server.calls.some(call => call.path.includes("/editor?provider=netflix") && call.path.includes(encodeURIComponent(history.items[0].titleKey))));
      await click(buttonByText(view.container, "Resume"));
      await waitFor(() => assert.equal(new URL(testWindow.location.href).hostname, "www.netflix.com"));
      assert.equal(new URL(testWindow.location.href).pathname, "/watch/101");
    } finally { await unmount(view.root); }
  }
});

it("legacy capacity shows Netflix unavailable rather than manufacturing zero usage", async () => {
  const server = installServer();
  const view = await renderClient();
  try {
    await waitFor(() => assert.match(view.container.querySelector('[aria-label="History storage"]')?.textContent ?? "", /Netflix storage unavailable/));
    await click(buttonByLabel(view.container, "Netflix"));
    assert.match(view.container.querySelector('[aria-label="History storage"]')?.textContent ?? "", /^Netflix storage unavailable$/);
    assert.ok(server.calls.some(call => call.path === "/api/watch-history/v3/capacity?capacityVersion=5"));
  } finally { await unmount(view.root); }
});

it("empty library waits for extension detection before offering an action", () => {
  const html = renderToStaticMarkup(<WatchLibraryClient
    initialHistory={{ ...historyFixture(), items: [], totalTitleCount: 0 }}
    initialPreferences={preferencesFixture} initialAccess="plan_required" />);
  assert.match(html, /Your watch library/);
  assert.doesNotMatch(html, /Install AniDachi|View plans|Filter by platform|Clear all history/);
});

for (const empty of [false, true]) {
  for (const access of ["plan_required", "allowed"] as const) {
    it(`library with ${empty ? "no" : "saved"} titles and ${access} access detects installation on return`, async (t) => {
      const extensionId = "a".repeat(32);
      let installed = false;
      const runtime = { sendMessage(id: string, message: unknown, reply: (response: unknown) => void) {
        assert.equal(id, extensionId);
        assert.deepEqual(message, { type: WEBSITE_PRESENCE });
        reply(installed ? { type: WEBSITE_PRESENCE, installed: true } : undefined);
      }};
      const previous = Object.getOwnPropertyDescriptor(globalThis, "chrome");
      Object.defineProperty(globalThis, "chrome", { value: { runtime }, configurable: true });
      t.after(() => {
        if (previous) Object.defineProperty(globalThis, "chrome", previous);
        else Reflect.deleteProperty(globalThis, "chrome");
      });
      installServer();
      const initial = empty ? { ...historyFixture(), items: [], totalTitleCount: 0 } : historyFixture();
      const view = await renderClient(initial, preferencesFixture, access, extensionId);
      try {
        const content = () => view.container.textContent ?? "";
        assert.equal(view.container.querySelector(`a[href="${CHROME_WEB_STORE_URL}"]`)?.textContent, "Install AniDachi");
        assert.doesNotMatch(content(), /View plans/);
        installed = true;
        await act(async () => { window.dispatchEvent(new testWindow.Event("pageshow") as unknown as Event); });
        assert.doesNotMatch(content(), /Install AniDachi/);
        if (access === "plan_required") {
          assert.equal(view.container.querySelector('a[href="/pricing"]')?.textContent, "View plans");
        } else {
          assert.doesNotMatch(content(), /View plans/);
          if (empty) assert.match(content(), /Allow recording/);
        }
        if (!empty) assert.ok(view.container.querySelector('[aria-label="Manage Series One"]'));
      } finally { await unmount(view.root); }
    });
  }
}
it("an incomplete empty page retains browsing controls instead of first-visit setup", () => {
  const html = renderToStaticMarkup(<WatchLibraryClient
    initialHistory={{ ...historyFixture(), items: [], totalTitleCount: 2, nextCursor: "next-page" }}
    initialPreferences={preferencesFixture} initialAccess="plan_required" />);
  assert.match(html, /Search your library/);
  assert.match(html, /Load more titles/);
  assert.doesNotMatch(html, /Your watch library|Install AniDachi/);
});

it("an empty platform filter keeps the switcher and does not show installation", async () => {
  installServer();
  const view = await renderClient();
  try {
    await click(view.container.querySelector<HTMLButtonElement>('[aria-label="Netflix"]')!);
    await waitFor(() => assert.match(view.container.textContent ?? "", /No titles match these filters/));
    assert.ok(view.container.querySelector('[aria-label="Filter by platform"]'));
    assert.doesNotMatch(view.container.textContent ?? "", /Your watch library|Install AniDachi/);
  } finally { await unmount(view.root); }
});

function primeFixture(movie: boolean) {
  const { history, editor } = netflixFixture(movie);
  const id = "E".repeat(26), anchor = "A".repeat(26), seasonId = "B".repeat(26);
  const title = history.items[0];
  title.provider = "primevideo";
  title.titleKey = `primevideo:${movie ? "movie" : "series"}:${movie ? id : anchor}`;
  title.title = movie ? "Prime film" : "Prime show";
  title.sourceUrl = `https://www.primevideo.com/detail/${id}`;
  title.latestActivity.episodeKey = movie ? title.titleKey : `primevideo:episode:${id}`;
  title.catalogState = "partial";
  title.aggregate = { completedEpisodes: 0, availableEpisodes: null, progress: null };
  title.seasons = movie ? [] : [{ ...title.seasons[0], seasonKey: `primevideo:season:${seasonId}`, seasonNumber: 2, seasonTitle: "Season Two", aggregate: title.aggregate,
    episodes: title.seasons[0].episodes.map((ep, index) => ({ ...ep, seasonKey: `primevideo:season:${seasonId}`, seasonNumber: 2, seasonTitle: "Season Two", episodeKey: `primevideo:episode:${index ? "F".repeat(26) : id}`, sourceUrl: `https://www.primevideo.com/detail/${index ? "F".repeat(26) : id}` })) }];
  editor.provider = "primevideo";
  editor.titleKey = title.titleKey;
  editor.episodes = editor.episodes.map((ep, index) => ({ ...ep, episodeKey: movie ? title.titleKey : `primevideo:episode:${index ? "F".repeat(26) : id}`,
    sourceUrl: `https://www.primevideo.com/detail/${index ? "F".repeat(26) : id}`,
    seasonKey: movie ? null : `primevideo:season:${seasonId}`, seasonNumber: movie ? null : 2, seasonTitle: movie ? null : "Season Two" })) as typeof editor.episodes;
  return { history, editor };
}

it("Prime movies and partial series keep provider identity in filters, editor and resume", async () => {
  for (const movie of [true, false]) {
    const { history, editor } = primeFixture(movie);
    const server = installServer({ intercept: path => {
      if (path.includes("/browse?")) return Response.json({ history, matches: [] });
      if (path.includes("/editor?")) return Response.json(editor);
      if (path.includes("/capacity?")) return Response.json({ ...capacityFixture(), capacityVersion: 3, providers: { ...capacityFixture().providers, netflix: { used: 1, limit: 200 }, primevideo: { used: 200, limit: 200 } } });
      return undefined;
    } });
    const view = await renderClient(history);
    try {
      await click(buttonByLabel(view.container, "Prime Video"));
      await waitFor(() => assert.ok(view.container.querySelector(`button[aria-label="Manage ${history.items[0].title}"]`)));
      assert.ok(server.calls.some(call => call.path.includes("provider=primevideo") && call.path.includes("providerVersion=5")));
      assert.match(view.container.querySelector('[aria-label="History storage"]')?.textContent ?? "", /Prime Video 200 \/ 200 titles.*Prime Video history is full/);
      await click(buttonByLabel(view.container, `Manage ${history.items[0].title}`));
      await waitFor(() => assert.ok(buttonByText(view.container, "Resume")));
      assert.equal(Boolean(view.container.querySelector(".wh-season-row")), !movie);
      if (!movie) {
        assert.match(view.container.textContent ?? "", /Season Two/);
        assert.match(view.container.textContent ?? "", /Prime Video may have additional seasons or episodes/);
      }
      assert.ok(server.calls.some(call => call.path.includes("/editor?provider=primevideo") && call.path.includes(encodeURIComponent(history.items[0].titleKey))));
      await click(buttonByText(view.container, "Resume"));
      await waitFor(() => assert.ok([...view.container.querySelectorAll("a")].find(a=>a.textContent==="Open on Prime Video")));
      const url = new URL([...view.container.querySelectorAll("a")].find(a=>a.textContent==="Open on Prime Video")!.href);
      assert.equal(url.pathname, `/detail/${"E".repeat(26)}`);
      assert.equal(url.search, "?autoplay=1");
      assert.equal(parsePersonalHistoryResumeUrl(url.href)?.sourceUrl,
        `https://www.primevideo.com/detail/${"E".repeat(26)}`);
    } finally { await unmount(view.root); }
  }
});

for (const complete of [true, false]) it(`Prime complete=${complete} catalog exposes an unplayed season and opens its exact episode without writing progress`, async () => {
  const { history, editor } = primeFixture(false);
  const unseenId = "G".repeat(26), unseenSeason = `primevideo:season:${"A".repeat(26)}`;
  editor.catalogComplete = complete;
  editor.episodes.push({ ...editor.episodes[0],
    episodeKey: `primevideo:episode:${unseenId}`, episodeTitle: "Новая серия", episodeNumber: 1,
    seasonKey: unseenSeason, seasonTitle: "Сезон 1", seasonNumber: 1, seasonOrder: 0, order: 0,
    sourceUrl: `https://www.primevideo.com/detail/${unseenId}`,
    watched: false, currentTime: 0, duration: 0, progress: 0,
  });
  const server = installServer({ intercept: path => path.includes("/editor?") ? Response.json(editor) : undefined });
  const view = await renderClient(history);
  try {
    await click(buttonByLabel(view.container, `Manage ${history.items[0].title}`));
    await waitFor(() => assert.equal(view.container.querySelectorAll(".wh-season-row option").length, 2));
    assert.doesNotMatch(view.container.textContent ?? "", /Only saved episodes/);
    await chooseSeason(view.container, unseenSeason);
    const episode = episodeButton(view.container, "Новая серия");
    assert.match(episode.getAttribute("aria-label") ?? "", /not watched/);
    await click(episode);
    assert.match(view.container.textContent ?? "", /Not started/);
    await click(buttonByText(view.container, "Watch"));
    await waitFor(() => assert.ok([...view.container.querySelectorAll("a")].find(a=>a.textContent==="Open on Prime Video")));
    const resume = parsePersonalHistoryResumeUrl([...view.container.querySelectorAll("a")].find(a=>a.textContent==="Open on Prime Video")!.href);
    assert.equal(resume?.sourceUrl, `https://www.primevideo.com/detail/${unseenId}`);
    assert.equal(resume?.currentTime, 0);
    assert.equal(server.calls.filter(call => call.path.includes("/editor") && call.body).length, 0);
  } finally { await unmount(view.root); }
});

for (const version of [1, 2, 3]) it(`capacity v${version} preserves Prime availability and independent counts`, async () => {
  const server = installServer({ intercept: path => path.includes("/capacity?") ? Response.json({
    ...capacityFixture(1), capacityVersion: version,
    providers: { ...capacityFixture(1).providers,
      ...(version >= 2 ? { netflix: { used: 7, limit: 200 } } : {}),
      ...(version === 3 ? { primevideo: { used: 23, limit: 200 } } : {}),
    },
  }) : undefined });
  const view = await renderClient();
  try {
    await waitFor(() => assert.match(view.container.querySelector('[aria-label="History storage"]')?.textContent ?? "", version === 3 ? /Prime Video 23 \/ 200 titles/ : /Prime Video storage unavailable/));
    await click(buttonByLabel(view.container, "Prime Video"));
    assert.match(view.container.querySelector('[aria-label="History storage"]')?.textContent ?? "", version === 3 ? /^Prime Video 23 \/ 200 titles$/ : /^Prime Video storage unavailable$/);
    assert.doesNotMatch(view.container.textContent ?? "", /Prime Video 0 \/ 200|Prime Video history is full/);
    assert.ok(server.calls.some(call => call.path === "/api/watch-history/v3/capacity?capacityVersion=5"));
  } finally { await unmount(view.root); }
});

it("Prime progress edits preserve movie and anchored-series keys", async () => {
  for (const movie of [true, false]) {
    const { history, editor } = primeFixture(movie);
    const server = installServer({ history, editor });
    const view = await renderClient(history);
    try {
      await click(buttonByLabel(view.container, `Manage ${history.items[0].title}`));
      await waitFor(() => assert.equal(buttonByText(view.container, "Edit").disabled, false));
      await click(buttonByText(view.container, "Edit"));
      if (!movie) await click(view.container.querySelector<HTMLButtonElement>('[role="checkbox"]')!);
      await click(buttonByText(view.container, "Mark watched"));
      await click(buttonByLabel(view.container, "Save 1 change"));
      await waitFor(() => assert.ok(server.calls.find(call => call.path.endsWith("/editor") && call.body)));
      const body = server.calls.find(call => call.path.endsWith("/editor") && call.body)!.body!;
      assert.equal(body.provider, "primevideo");
      assert.equal(body.titleKey, history.items[0].titleKey);
      assert.deepEqual(body.changes, [{ episodeKey: editor.episodes[0].episodeKey, watched: true }]);
      assert.equal(body.accountGeneration, 1);
    } finally { await unmount(view.root); }
  }
});

it("filters Disney+ titles and resumes the selected playback UUID from the account library", async () => {
  const { history, editor } = netflixFixture(true);
  const title = history.items[0];
  const id = "aaaaaaaa-1111-4444-bbbb-999999999999";
  const url = `https://www.disneyplus.com/play/${id}`;
  title.provider = editor.provider = "disneyplus";
  title.title = "Disney+ movie";
  title.artworkUrl = null;
  title.titleKey = editor.titleKey = title.latestActivity.episodeKey = editor.episodes[0].episodeKey = `disneyplus:movie:${id}`;
  title.sourceUrl = editor.episodes[0].sourceUrl = url;
  const server = installServer({ intercept(path) {
    if (path.includes("/browse?")) return Response.json({ history, matches: [] });
    if (path.includes("/editor?")) return Response.json(editor);
  } });
  const view = await renderClient(history);
  try {
    await click(buttonByLabel(view.container, "Disney+"));
    await waitFor(() => assert.ok(view.container.querySelector('[aria-label="Manage Disney+ movie"]')));
    assert.ok(server.calls.some(call => call.path.includes("provider=disneyplus") && call.path.includes("providerVersion=5")));
    await click(buttonByLabel(view.container, "Manage Disney+ movie"));
    await waitFor(() => assert.ok(buttonByText(view.container, "Resume")));
    await click(buttonByText(view.container, "Resume"));
    await waitFor(() => assert.equal(parsePersonalHistoryResumeUrl(testWindow.location.href)?.sourceUrl, url));
  } finally {
    await unmount(view.root);
  }
});

it("loads a missing HBO poster by title key and keeps usable legacy art if the poster fails", async () => {
  const { history } = netflixFixture(false);
  const title = history.items[0];
  title.provider = "hbomax";
  title.titleKey = "hbomax:series:78e15665-f6c8-4b58-8786-e0d9e2b65ced";
  const lookup = "/api/watch-history/poster?titleKey=" + encodeURIComponent(title.titleKey);
  for (const artwork of [null, "https://images.cdn.prd.api.discomax.com/group/wide.jpeg"]) {
    title.artworkUrl = artwork;
    installServer();
    const view = await renderClient(history);
    const current = () => view.container.querySelector<HTMLImageElement>(".wh-cover img");
    try {
      if (artwork) {
        const legacy = current()!;
        Object.defineProperties(legacy, { complete: { value: true }, naturalWidth: { value: 500 }, naturalHeight: { value: 281 } });
        await act(async () => { legacy.dispatchEvent(new Event("load")); });
      }
      assert.equal(current()?.getAttribute("src"), lookup);
      await act(async () => { current()!.dispatchEvent(new Event("error")); });
      if (artwork) assert.equal(current()?.getAttribute("src"), artwork + "?w=500&f=webp");
      else assert.ok(view.container.querySelector(".wh-artwork-fallback"));
    } finally { await unmount(view.root); }
  }
});

it("refreshes an open HBO season when its catalog grows without a new progress event", async () => {
  const history = historyFixture(), editor = editorFixture(), title = history.items[0]!;
  const series = "78e15665-f6c8-4b58-8786-e0d9e2b65ced";
  const seasonKey = `hbomax:season:${series}:1`;
  title.provider = editor.provider = "hbomax";
  title.titleKey = editor.titleKey = "hbomax:series:" + series;
  title.catalogState = "partial";
  editor.catalogComplete = false;
  const episodes = editor.episodes.slice(0, 2).map((ep, i) => {
    const id = "07323549-c382-4363-a3fe-97a365e8133" + i;
    return { ...ep, seasonKey, episodeKey: "hbomax:episode:" + id, sourceUrl: "https://www.hbomax.com/video/watch/" + id,
      available: i === 0 };
  });
  editor.episodes = episodes.slice(0, 1);
  title.seasons[0]!.seasonKey = seasonKey;
  title.seasons[0]!.episodes.forEach((ep, i) => Object.assign(ep, {
    episodeKey: episodes[i]!.episodeKey, seasonKey, sourceUrl: episodes[i]!.sourceUrl,
  }));
  title.latestActivity.episodeKey = episodes[0]!.episodeKey;
  title.sourceUrl = episodes[0]!.sourceUrl;
  installServer({ history, editor });
  const view = await renderClient(history);
  try {
    await click(buttonByLabel(view.container, "Manage " + title.title));
    await waitFor(() => assert.match(view.container.textContent ?? "", /0 \/ 1 known/));
    editor.episodes = episodes;
    await click(buttonByLabel(view.container, "Refresh history"));
    await waitFor(() => assert.match(view.container.textContent ?? "", /0 \/ 2 known/));
    assert.ok(view.container.querySelector('[aria-pressed="true"]'));
  } finally { await unmount(view.root); }
});

it("filters HBO Max titles and resumes the selected playback UUID from the account library", async () => {
  const { history, editor } = netflixFixture(true);
  const title = history.items[0];
  const id = "07323549-c382-4363-a3fe-97a365e81331";
  const url = `https://www.hbomax.com/video/watch/${id}`;
  title.provider = editor.provider = "hbomax";
  title.title = "HBO Max movie";
  title.artworkUrl = "https://images.cdn.prd.api.discomax.com/group/poster.jpeg";
  title.titleKey = editor.titleKey = "hbomax:movie:e7dc7b3a-a494-4ef1-8107-f4308aa6bbf7";
  title.latestActivity.episodeKey = editor.episodes[0].episodeKey = `hbomax:movie:${id}`;
  title.sourceUrl = editor.episodes[0].sourceUrl = url;
  const server = installServer({ intercept(path) {
    if (path.includes("/browse?")) return Response.json({ history, matches: [] });
    if (path.includes("/editor?")) return Response.json(editor);
  } });
  const view = await renderClient(history);
  try {
    await click(buttonByLabel(view.container, "HBO Max"));
    await waitFor(() => assert.ok(view.container.querySelector('[aria-label="Manage HBO Max movie"]')));
    assert.equal(view.container.querySelector(".wh-cover img")?.getAttribute("src"), title.artworkUrl + "?w=500&f=webp");
    assert.ok(server.calls.some(call => call.path.includes("provider=hbomax") && call.path.includes("providerVersion=5")));
    await click(buttonByLabel(view.container, "Manage HBO Max movie"));
    await waitFor(() => assert.ok(buttonByText(view.container, "Resume")));
    await click(buttonByText(view.container, "Resume"));
    await waitFor(() => assert.equal(parsePersonalHistoryResumeUrl(testWindow.location.href)?.sourceUrl, url));
  } finally {
    await unmount(view.root);
  }
});
