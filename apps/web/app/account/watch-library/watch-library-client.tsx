"use client";
import { useTranslate } from "@/components/message";

import {requestPrimeLaunch,primeResumeMessage} from "@/lib/prime-launch-client";
import type {PrimeNavigation} from "@anidachi/protocol";


import { WATCH_HISTORY_OWNER_HEADER } from "../../../lib/watch-history-owner";

import {
  WatchHistoryDeletionAckSchema,
  WatchHistoryPreferencesResponseSchema,
  WatchHistoryResponseSchema,
  WatchHistoryBrowseResponseSchema,
  WatchHistoryAccessSchema,
  buildPersonalHistoryResumeUrl,
  WatchHistoryTitleEpisodesResponseSchema,
  type WatchHistoryDeleteScope,
  type WatchHistoryEpisode,
  type WatchHistoryItem,
  type WatchHistoryPreferencesResponse,
  type WatchHistoryResponse,
  type WatchHistoryTitleEpisodesResponse,
} from "@anidachi/protocol";
import { RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/client-api";
import { LibraryRecordingPrompt } from "./library-recording-prompt";
import { requestExtensionPresence } from "@/lib/extension-presence-client";
import { WatchLibraryCapacity } from "./watch-library-capacity";
import { HistoryBrowser, HistoryActions, type HistoryPlatform } from "./history-browser";
import { useAccountViewState } from "@/components/account/account-workspace-state";

type Notice = { tone: "success" | "error"; text: string };

export function WatchLibraryClient({
  initialHistory,
  initialAccess = "allowed",
  extensionId,
}: {
  initialHistory: WatchHistoryResponse;
  initialPreferences: WatchHistoryPreferencesResponse;
  initialAccess?: "allowed" | "plan_required";
  extensionId?:string|null;
}) {
  const ownerGenerationKey = `${initialHistory.meta.ownerUserId}:${initialHistory.meta.accountGeneration}:${initialAccess}`;
  return (
    <WatchLibraryOwnerClient
      initialHistory={initialHistory}
      initialAccess={initialAccess}
      extensionId={extensionId}
      key={ownerGenerationKey}
    />
  );
}

function WatchLibraryOwnerClient({
  initialHistory,
  initialAccess = "allowed",
  extensionId,
}: {
  initialHistory: WatchHistoryResponse;
  initialAccess?: "allowed" | "plan_required";
  extensionId?:string|null;
}) {
  const tr = useTranslate();
  const [accessState, setAccessState] = useState<string>(initialAccess);
  const canRead = accessState === "allowed" || accessState === "plan_required";
  const [history, setHistory] = useState(initialHistory);
  const [provider, setProvider] = useAccountViewState<HistoryPlatform>(`${initialHistory.meta.ownerUserId}:library:provider`, "all");
  const [historyProvider, setHistoryProvider] = useState<HistoryPlatform>("all");
  const [capacityRevision, setCapacityRevision] = useState(0);
  const currentSnapshot = useRef({ history, provider: historyProvider });
  currentSnapshot.current = { history, provider: historyProvider };
  const loadedTitleCount = useRef(initialHistory.items.length);
  loadedTitleCount.current = history.items.length;
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [primeFallback,setPrimeFallback]=useState<{url:string;navigation?:PrimeNavigation}|null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const operationRevision = useRef(0);
  const mutationInFlight = useRef(false);
  const editorActive = useRef(false);
  const [editorDirty, setEditorDirty] = useState(false);
  const onDraftChange = useCallback((active: boolean) => {
    editorActive.current = active;
    setEditorDirty(active);
  }, []);
  const mounted = useRef(true);
  const ownerUserId = initialHistory.meta.ownerUserId;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      operationRevision.current += 1;
      mutationInFlight.current = false;
    };
  }, []);
  const readAccess = useCallback(async () => {
    try {
      const access = WatchHistoryAccessSchema.parse(
        await api<unknown>("/api/watch-history/v3/access", {
          headers: { "x-anidachi-prime-navigation":"1", [WATCH_HISTORY_OWNER_HEADER]: ownerUserId },
        }),
      );
      if (access.ownerUserId !== ownerUserId)
        throw new ApiError(
          tr("History access changed during the request"),
          "HISTORY_ACCESS_CHANGED",
          409,
        );
      return access;
    } catch (error) {
      if (historyAuthorityState(error)) throw error;
      throw new ApiError(
        tr("History access is temporarily unavailable"),
        "HISTORY_ACCESS_UNAVAILABLE",
        503,
      );
    }
  }, [tr, ownerUserId]);
  const hideInaccessible = useCallback((error: unknown) => {
    const state = historyAuthorityState(error);
    if (!state) return false;
    operationRevision.current += 1;
    mutationInFlight.current = false;
    setLoading(false);
    setLoadingMore(false);
    setBusyAction(null);
    setAccessState(state);
    setHistory((value) => ({
      ...value,
      items: [],
      totalTitleCount: 0,
      nextCursor: null,
    }));
    return true;
  }, []);
  const captureDetailAccessFailure = useCallback(() => {
    const revision = operationRevision.current;
    return (error: unknown) =>
      mounted.current &&
      operationRevision.current === revision &&
      !mutationInFlight.current &&
      hideInaccessible(error);
  }, [hideInaccessible]);

  const readPage = useCallback(async (cursor: string | null = null, signal?: AbortSignal) => {
    const query = new URLSearchParams({ limit: "24", providerVersion: "5" });
    if (cursor) query.set("cursor", cursor);
    const filtered = provider !== "all";
    if (filtered) { query.set("mode", "personal"); query.set("provider", provider); }
    const value = await api<unknown>(`/api/watch-history/v3${filtered ? "/browse" : ""}?${query}`, {
      signal, headers: { "x-anidachi-prime-navigation":"1", [WATCH_HISTORY_OWNER_HEADER]: ownerUserId },
    });
    const page = parseOwnedHistory(filtered ? WatchHistoryBrowseResponseSchema.parse(value).history : value, ownerUserId);
    if (filtered && page.items.some(item => item.provider !== provider)) throw new Error(tr("History platform changed"));
    return page;
  }, [tr, provider, ownerUserId]);

  // A platform has its own cursor. Never drain the previous platform's pages to
  // find these titles, and never let an old response replace the new selection.
  useEffect(() => {
    const snapshot = currentSnapshot.current;
    if (provider === snapshot.provider) { setLoading(false); return; }
    const revision = ++operationRevision.current;
    const controller = new AbortController();
    const current = () => mounted.current && operationRevision.current === revision && !controller.signal.aborted;
    const generation = snapshot.history.meta.accountGeneration;
    setLoadingMore(false);
    setLoading(true);
    setNotice(null);
    void readPage(null, controller.signal).then(page => {
      if (!current()) return;
      if (page.meta.accountGeneration !== generation) throw new ApiError(tr("History changed"), "HISTORY_ACCESS_CHANGED", 409);
      setHistory(page);
      setHistoryProvider(provider);
    }).catch(error => {
      if (current()) {
        hideInaccessible(error);
        setNotice({ tone: "error", text: errorMessage(error, tr("Could not load titles. Refresh history to try again.")) });
      }
    }).finally(() => { if (current()) setLoading(false); });
    return () => { controller.abort(); };
  }, [tr, provider, readPage, hideInaccessible]);

  const refresh = useCallback(async () => {
    if (mutationInFlight.current || editorActive.current) return;
    const revision = ++operationRevision.current;
    const visibleCount = currentSnapshot.current.provider === provider ? loadedTitleCount.current : 24;
    const current = () =>
      mounted.current && operationRevision.current === revision;
    setLoadingMore(false);
    setLoading(true);
    setNotice(null);
    try {
      const access = await readAccess();
      if (!current()) return;
      setAccessState(access.state);
      const [historyValue, preferencesValue] = await Promise.all([
        readPage(),
        api<unknown>("/api/watch-history/v3/preferences"),
      ]);
      let nextHistory = parseOwnedHistory(historyValue, ownerUserId);
      // Refresh the already visible window, including a title selected on a later
      // page. Every retained card comes from the new canonical read.
      while (
        nextHistory.nextCursor &&
        nextHistory.items.length < visibleCount &&
        current()
      ) {
        const page = parseOwnedHistory(
          await readPage(nextHistory.nextCursor),
          ownerUserId,
        );
        if (page.meta.accountGeneration !== nextHistory.meta.accountGeneration)
          throw new Error(tr("Watch history generation changed"));
        nextHistory = mergeWatchHistoryPages(nextHistory, page);
      }
      const nextPreferences = parseOwnedPreferences(
        preferencesValue,
        ownerUserId,
      );
      if (
        nextHistory.meta.accountGeneration !==
        nextPreferences.meta.accountGeneration
      ) {
        throw new Error(tr("Watch history generation changed"));
      }
      const finalAccess = await readAccess();
      if (
        finalAccess.accountGeneration !== access.accountGeneration ||
        finalAccess.accessEpoch !== access.accessEpoch ||
        nextHistory.meta.accountGeneration !== finalAccess.accountGeneration
      )
        throw new ApiError(
          tr("History access changed during the request"),
          "HISTORY_ACCESS_CHANGED",
          409,
        );
      if (!current()) return;
      setHistory(nextHistory);
      setHistoryProvider(provider);
      setCapacityRevision(value => value + 1);
    } catch (error) {
      if (current()) {
        hideInaccessible(error);
        setNotice({
          tone: "error",
          text: errorMessage(error, tr("Could not refresh watch history")),
        });
      }
    } finally {
      if (current()) setLoading(false);
    }
  }, [tr, ownerUserId, readAccess, hideInaccessible, readPage, provider]);

  useEffect(() => bindWatchHistoryPageRefresh({ refresh }), [refresh]);

  const loadMore = useCallback(async () => {
    if (!history.nextCursor || loadingMore || mutationInFlight.current || provider !== historyProvider) return;
    const revision = ++operationRevision.current;
    const expectedGeneration = history.meta.accountGeneration;
    const current = () =>
      mounted.current && operationRevision.current === revision;
    setLoading(false);
    setLoadingMore(true);
    setNotice(null);
    try {
      const page = parseOwnedHistory(
        await readPage(history.nextCursor),
        ownerUserId,
      );
      if (page.meta.accountGeneration !== expectedGeneration) {
        throw new Error(tr("Watch history generation changed"));
      }
      if (!current()) return;
      setHistory((currentHistory) =>
        currentHistory.meta.ownerUserId === ownerUserId &&
        currentHistory.meta.accountGeneration === expectedGeneration
          ? mergeWatchHistoryPages(currentHistory, page)
          : currentHistory,
      );
    } catch (error) {
      if (current()) {
        hideInaccessible(error);
        setNotice({
          tone: "error",
          text: errorMessage(error, tr("Could not load more history")),
        });
      }
    } finally {
      if (current()) setLoadingMore(false);
    }
  }, [tr, history, loadingMore, ownerUserId, hideInaccessible, readPage, provider, historyProvider]);

  const deleteHistory = useCallback(
    async (target: WatchHistoryDeleteScope) => {
      if (
        busyAction ||
        mutationInFlight.current ||
        provider !== historyProvider ||
        !window.confirm(tr(deleteConfirmation(target)))
      )
        return;
      mutationInFlight.current = true;
      const revision = ++operationRevision.current;
      const expectedGeneration = history.meta.accountGeneration;
      const current = () =>
        mounted.current && operationRevision.current === revision;
      const action = deleteScopeKey(target);
      setLoading(false);
      setLoadingMore(false);
      setBusyAction(action);
      setNotice(null);
      try {
        const acknowledgement = WatchHistoryDeletionAckSchema.parse(
          await api<unknown>("/api/watch-history/v3/delete", {
            method: "POST",
            headers: { "x-anidachi-prime-navigation":"1", [WATCH_HISTORY_OWNER_HEADER]: ownerUserId },
            body: JSON.stringify({
              schemaVersion: 3,
              clientMutationId: crypto.randomUUID(),
              accountGeneration: expectedGeneration,
              target,
              requestedAt: new Date().toISOString(),
            }),
          }),
        );
        if (
          acknowledgement.meta.ownerUserId !== ownerUserId ||
          acknowledgement.accountGeneration < expectedGeneration
        ) {
          throw new Error(tr("Watch history owner changed"));
        }
        if (!current()) return;
        setHistory((currentHistory) =>
          currentHistory.meta.ownerUserId === ownerUserId &&
          currentHistory.meta.accountGeneration === expectedGeneration
            ? removeWatchHistoryTarget(
                currentHistory,
                acknowledgement.target,
                acknowledgement.accountGeneration,
              )
            : currentHistory,
        );
        setCapacityRevision(value => value + 1);
        setNotice({ tone: "success", text: tr("Watch history updated.") });

        if (!canRead) return;
        const canonical = parseOwnedHistory(
          await readPage(),
          ownerUserId,
        );
        if (
          canonical.meta.accountGeneration < acknowledgement.accountGeneration
        ) {
          throw new Error(tr("Watch history generation changed"));
        }
        if (current()) { setHistory(canonical); setHistoryProvider(provider); }
      } catch (error) {
        if (current()) {
          hideInaccessible(error);
          setNotice({
            tone: "error",
            text: errorMessage(error, tr("Could not delete watch history")),
          });
        }
      } finally {
        if (current()) {
          mutationInFlight.current = false;
          setBusyAction(null);
        }
      }
    },
    [tr,
      busyAction,
      history.meta.accountGeneration,
      ownerUserId,
      canRead,
      hideInaccessible,
      readPage,
      provider,
      historyProvider,
    ],
  );

  const resume = useCallback(
    async (
      provider: WatchHistoryItem["provider"],
      sourceUrl: string,
      currentTime: number,
      navigation?:PrimeNavigation,
    ) => {
      if (busyAction || mutationInFlight.current || !canRead) return;
      if (provider !== "crunchyroll" && provider !== "youtube" && provider !== "netflix" && provider !== "primevideo" && provider !== "disneyplus" && provider !== "hbomax") return;
      const revision = operationRevision.current;
      const generation = history.meta.accountGeneration;
      const current = () =>
        mounted.current &&
        operationRevision.current === revision &&
        !mutationInFlight.current;
      setPrimeFallback(null);
      setBusyAction("resume");
      setNotice(null);
      try {
        const access = await readAccess();
        if (!current()) return;
        if (access.accountGeneration !== generation)
          throw new ApiError(
            tr("History access changed during the request"),
            "HISTORY_ACCESS_CHANGED",
            409,
          );
        const url = await buildPersonalHistoryResumeUrl({
          ownerUserId,
          accountGeneration: generation,
          provider,
          sourceUrl,
          currentTime,
        });
        if (current()) {
          if(provider==='primevideo') {
            const opened=await requestPrimeLaunch(extensionId??null,primeResumeMessage(url,ownerUserId,navigation),current);
            if(current()&&!opened)setPrimeFallback({url,navigation});
          } else window.location.assign(url);
        }
      } catch (error) {
        if (current()) {
          hideInaccessible(error);
          setNotice({
            tone: "error",
            text: errorMessage(error, tr("Could not resume playback")),
          });
        }
      } finally {
        if (mounted.current)
          setBusyAction((value) => (value === "resume" ? null : value));
      }
    },
    [tr,
      busyAction,
      canRead,
      history.meta.accountGeneration,
      ownerUserId,
      readAccess,
      hideInaccessible,
      extensionId,
    ],
  );

  const [installed, setInstalled] = useState<boolean | null>(null);
  useEffect(() => {
    setInstalled(null);
    if (!extensionId) return;
    let pending: AbortController | undefined;
    const check = () => {
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      void requestExtensionPresence(extensionId, controller.signal).then(present => {
        if (!controller.signal.aborted) setInstalled(present);
      });
    };
    check();
    const unbind = bindWatchHistoryPageRefresh({ refresh: check });
    window.addEventListener("pageshow", check);
    return () => {
      pending?.abort();
      unbind();
      window.removeEventListener("pageshow", check);
    };
  }, [extensionId]);

  // A filtered page is not evidence that the user's entire library is empty.
  const emptyLibrary = canRead && provider === "all" && historyProvider === "all"
    && history.totalTitleCount === 0 && history.items.length === 0 && !history.nextCursor;

  return (
    <div className={`wh-page${emptyLibrary ? " wh-page-first-watch" : ""}`}>
      {primeFallback && <aside role="status" className="wh-notice">
        <p>{tr("Update or enable the AniDachi extension to keep Resume through provider redirects. You can also open a known link below.")}</p>
        <p><a href={primeFallback.url}>{tr("Open on Prime Video")}</a></p>
        {primeFallback.navigation?.routes.map(route => { const url = new URL(route.url); url.hash = new URL(primeFallback.url).hash; return <p key={route.url}><a href={url.toString()}>{tr("Open on")} {url.hostname}</a></p>; })}
        <button type="button" onClick={() => setPrimeFallback(null)}>{tr("Dismiss")}</button>
      </aside>}
      <header className="wh-page-heading">
        <div>
          <h1>{tr("Watch Library")}</h1>
          {!emptyLibrary && <p>{tr("Your progress, all in one place.")}</p>}
        </div>
        {(!emptyLibrary || notice?.tone === "error") && <div className="wh-page-actions">
          <button
            className="wh-icon"
            aria-label={tr("Refresh history")}
            disabled={loading || Boolean(busyAction) || editorDirty}
            onClick={() => void refresh()}
            type="button"
          >
            <RefreshCw size={16} aria-hidden />
          </button>
          {!emptyLibrary && <HistoryActions
            label={tr("Library options")}
            disabled={Boolean(busyAction) || editorDirty || provider !== historyProvider}
          >
            <button
              className="wh-danger"
              disabled={Boolean(busyAction) || editorDirty || provider !== historyProvider}
              onClick={() => void deleteHistory({ scope: "all" })}
              type="button"
            >
              <Trash2 size={15} aria-hidden />
              {tr("Clear all history")}
            </button>
          </HistoryActions>}
        </div>}
      </header>
      {canRead && (
        <LibraryRecordingPrompt empty={emptyLibrary} installed={installed} canRecord={accessState === "allowed"} />
      )}
      {notice && (
        <div
          className={notice.tone === "error" ? "wh-error" : "wh-saved"}
          role="status"
        >
          {notice.text}
        </div>
      )}
      {!canRead ? (
        <section className="wh-error" role="status">
          {accessState === "upgrade-required"
            ? tr("Update AniDachi to use personal history.")
            : tr("History access is temporarily unavailable. Please retry.")}
        </section>
      ) : !emptyLibrary && (
        <HistoryBrowser
          key={`${ownerUserId}:${history.meta.accountGeneration}`}
          items={history.items}
          owner={ownerUserId}
          generation={history.meta.accountGeneration}
          canEdit={accessState === "allowed"}
          busy={Boolean(busyAction)}
          provider={provider}
          onProviderChange={next => {
            if (next === provider || mutationInFlight.current) return;
            operationRevision.current += 1;
            setLoadingMore(false);
            setNotice(null);
            setProvider(next);
          }}
          listReady={provider === historyProvider}
          loading={loading}
          nextCursor={provider === historyProvider ? history.nextCursor : null}
          loadingMore={loadingMore}
          captureAccessFailure={captureDetailAccessFailure}
          onLoadMore={loadMore}
          onEdited={refresh}
          onDraftChange={onDraftChange}
          onDelete={deleteHistory}
          onResume={resume}
          capacity={(provider) => (
            <WatchLibraryCapacity
              provider={provider}
              ownerUserId={ownerUserId}
              accountGeneration={history.meta.accountGeneration}
              revision={String(capacityRevision)}
              recordingAllowed={accessState === "allowed"}
            />
          )}
        />
      )}
    </div>
  );
}

type WatchHistoryRefreshEventTarget = Pick<
  EventTarget,
  "addEventListener" | "removeEventListener"
>;

export function bindWatchHistoryPageRefresh(options: {
  refresh: () => void | Promise<void>;
  windowTarget?: WatchHistoryRefreshEventTarget;
  documentTarget?: WatchHistoryRefreshEventTarget;
  getVisibilityState?: () => DocumentVisibilityState;
  schedule?: (callback: () => void) => () => void;
}): () => void {
  const windowTarget = options.windowTarget ?? window;
  const documentTarget = options.documentTarget ?? document;
  const getVisibilityState =
    options.getVisibilityState ?? (() => document.visibilityState);
  const schedule =
    options.schedule ??
    ((callback) => {
      const timer = window.setTimeout(callback, 350);
      return () => window.clearTimeout(timer);
    });
  let cancelScheduled: (() => void) | null = null;
  let disposed = false;
  const trigger = () => {
    if (disposed || cancelScheduled) return;
    cancelScheduled = schedule(() => {
      cancelScheduled = null;
      if (!disposed) void options.refresh();
    });
  };
  const onFocus = () => trigger();
  const onVisibilityChange = () => {
    if (getVisibilityState() === "visible") trigger();
  };
  windowTarget.addEventListener("focus", onFocus);
  documentTarget.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    disposed = true;
    cancelScheduled?.();
    cancelScheduled = null;
    windowTarget.removeEventListener("focus", onFocus);
    documentTarget.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

export function getWatchHistoryAggregateLabel(item: WatchHistoryItem): string {
  const observed = item.observedEpisodeCount;
  if (
    item.catalogState !== "complete" ||
    item.aggregate.availableEpisodes === null ||
    item.aggregate.progress === null
  )
    return `${observed} observed ${observed === 1 ? "episode" : "episodes"}`;
  if (item.aggregate.availableEpisodes === 0)
    return `${item.completedEpisodeCount} watched · ${item.observedEpisodeCount} saved`;
  return `${item.aggregate.completedEpisodes} / ${item.aggregate.availableEpisodes} episodes · ${formatProgressPercent(item.aggregate.progress ?? 0)}%`;
}

export function mergeWatchHistoryPages(
  current: WatchHistoryResponse,
  page: WatchHistoryResponse,
): WatchHistoryResponse {
  if (
    current.meta.ownerUserId !== page.meta.ownerUserId ||
    current.meta.accountGeneration !== page.meta.accountGeneration
  )
    return page;
  const items = new Map(
    current.items.map((item) => [`${item.provider}:${item.titleKey}`, item]),
  );
  for (const item of page.items)
    items.set(`${item.provider}:${item.titleKey}`, item);
  return { ...page, items: Array.from(items.values()) };
}

export async function loadWatchHistoryTitleEpisodePage(params: {
  ownerUserId: string;
  accountGeneration?: number;
  item: WatchHistoryItem;
  cursor: string;
  request?: (path: string) => Promise<unknown>;
}): Promise<WatchHistoryTitleEpisodesResponse> {
  const query = new URLSearchParams({
    provider: params.item.provider,
    titleKey: params.item.titleKey,
    limit: "50",
    cursor: params.cursor,
  });
  const value = await (params.request ?? ((path) => api<unknown>(path)))(
    `/api/watch-history/v3/title-episodes?${query.toString()}`,
  );
  const page = WatchHistoryTitleEpisodesResponseSchema.parse(value);
  if (
    page.meta.ownerUserId !== params.ownerUserId ||
    (params.accountGeneration !== undefined &&
      page.meta.accountGeneration !== params.accountGeneration) ||
    page.provider !== params.item.provider ||
    page.titleKey !== params.item.titleKey
  ) {
    throw new Error("Watch history owner or title changed");
  }
  return page;
}

export function mergeWatchHistoryTitleEpisodePage(
  item: WatchHistoryItem,
  page: WatchHistoryTitleEpisodesResponse,
): WatchHistoryItem {
  if (page.provider !== item.provider || page.titleKey !== item.titleKey)
    return item;
  const episodesByKey = new Map(
    item.seasons
      .flatMap((season) => season.episodes)
      .map((episode) => [episode.episodeKey, episode]),
  );
  for (const episode of page.episodes) {
    episodesByKey.set(episode.episodeKey, episode);
  }
  const mergedEpisodes = Array.from(episodesByKey.values());
  const exactCatalog =
    page.catalog.state === "complete" &&
    page.catalog.title !== null &&
    page.catalog.aggregate !== null;
  const seasons = exactCatalog
    ? mergeExactCatalogSeasons(item, page.catalog.seasons, mergedEpisodes).sort(
        (a, b) => a.order - b.order || a.seasonKey.localeCompare(b.seasonKey),
      )
    : mergeObservedSeasons(item, mergedEpisodes, page.catalog.state);
  for (const season of seasons) {
    season.episodes.sort(
      (a, b) =>
        (a.episodeNumber ?? Number.MAX_SAFE_INTEGER) -
          (b.episodeNumber ?? Number.MAX_SAFE_INTEGER) ||
        b.lastWatchedAt.localeCompare(a.lastWatchedAt) ||
        a.episodeKey.localeCompare(b.episodeKey),
    );
  }
  return {
    ...item,
    title: exactCatalog ? page.catalog.title! : item.title,
    catalogState: page.catalog.state,
    observedEpisodeCount: page.observedEpisodeCount,
    completedEpisodeCount: page.completedEpisodeCount,
    aggregate: exactCatalog
      ? page.catalog.aggregate!
      : {
          completedEpisodes: page.completedEpisodeCount,
          availableEpisodes: null,
          progress: null,
        },
    seasons,
    episodePage: { complete: page.complete, nextCursor: page.nextCursor },
  };
}

function mergeExactCatalogSeasons(
  item: WatchHistoryItem,
  catalogSeasons: WatchHistoryTitleEpisodesResponse["catalog"]["seasons"],
  episodes: WatchHistoryEpisode[],
): WatchHistoryItem["seasons"] {
  type CatalogSeason =
    WatchHistoryTitleEpisodesResponse["catalog"]["seasons"][number];
  const metadataByKey = new Map<
    string,
    WatchHistoryItem["seasons"][number] | CatalogSeason
  >(item.seasons.map((season) => [season.seasonKey, season]));
  for (const season of catalogSeasons)
    metadataByKey.set(season.seasonKey, season);
  return Array.from(metadataByKey.values())
    .map((season) => ({
      ...season,
      episodes: episodes.filter(
        (episode) => episode.seasonKey === season.seasonKey,
      ),
    }))
    .filter((season) => season.episodes.length > 0);
}

function mergeObservedSeasons(
  item: WatchHistoryItem,
  episodes: WatchHistoryEpisode[],
  catalogState: WatchHistoryItem["catalogState"],
): WatchHistoryItem["seasons"] {
  const seasons = item.seasons.map((season) => ({
    ...season,
    aggregate:
      catalogState === item.catalogState
        ? season.aggregate
        : { completedEpisodes: 0, availableEpisodes: null, progress: null },
    episodes: episodes.filter(
      (episode) => (episode.seasonKey ?? "observed") === season.seasonKey,
    ),
    nextEpisode: null,
  }));
  for (const episode of episodes) {
    const seasonKey = episode.seasonKey ?? "observed";
    if (seasons.some((season) => season.seasonKey === seasonKey)) continue;
    seasons.push({
      seasonKey,
      seasonTitle: episode.seasonTitle ?? "Observed episodes",
      seasonNumber: episode.seasonNumber,
      order: seasons.length,
      aggregate: {
        completedEpisodes: 0,
        availableEpisodes: null,
        progress: null,
      },
      episodes: episodes.filter(
        (candidate) => (candidate.seasonKey ?? "observed") === seasonKey,
      ),
      nextEpisode: null,
    });
  }
  return seasons.filter((season) => season.episodes.length > 0);
}

export function removeWatchHistoryTarget(
  history: WatchHistoryResponse,
  target: WatchHistoryDeleteScope,
  accountGeneration = history.meta.accountGeneration,
): WatchHistoryResponse {
  if (target.scope === "all")
    return {
      ...history,
      meta: { ...history.meta, accountGeneration },
      items: [],
      totalTitleCount: 0,
      nextCursor: null,
    };
  if (target.scope === "title") {
    const items = history.items.filter(
      (item) =>
        item.provider !== target.provider || item.titleKey !== target.titleKey,
    );
    return {
      ...history,
      meta: { ...history.meta, accountGeneration },
      items,
      totalTitleCount: Math.max(
        0,
        history.totalTitleCount -
          (items.length === history.items.length ? 0 : 1),
      ),
    };
  }
  const items = history.items.flatMap((item) => {
    if (item.provider !== target.provider || item.titleKey !== target.titleKey)
      return [item];
    const removedEpisode = item.seasons
      .flatMap((season) => season.episodes)
      .find((episode) => episode.episodeKey === target.episodeKey);
    const seasons = item.seasons
      .map((season) => ({
        ...season,
        episodes: season.episodes.filter(
          (episode) => episode.episodeKey !== target.episodeKey,
        ),
      }))
      .filter((season) => season.episodes.length > 0);
    const observedEpisodeCount = Math.max(
      0,
      item.observedEpisodeCount - (removedEpisode ? 1 : 0),
    );
    if (observedEpisodeCount === 0) return [];
    const completedEpisodeCount = Math.max(
      0,
      item.completedEpisodeCount - (removedEpisode?.completedAt ? 1 : 0),
    );
    return [
      {
        ...item,
        observedEpisodeCount,
        completedEpisodeCount,
        seasons,
      },
    ];
  });
  return {
    ...history,
    meta: { ...history.meta, accountGeneration },
    items,
    totalTitleCount: Math.max(
      0,
      history.totalTitleCount - (items.length === history.items.length ? 0 : 1),
    ),
  };
}

function parseOwnedHistory(
  value: unknown,
  ownerUserId: string,
): WatchHistoryResponse {
  const parsed = WatchHistoryResponseSchema.parse(value);
  if (parsed.meta.ownerUserId !== ownerUserId)
    throw new Error("Watch history owner changed");
  return parsed;
}

function parseOwnedPreferences(
  value: unknown,
  ownerUserId: string,
): WatchHistoryPreferencesResponse {
  const parsed = WatchHistoryPreferencesResponseSchema.parse(value);
  if (parsed.meta.ownerUserId !== ownerUserId)
    throw new Error("Watch history owner changed");
  return parsed;
}

function deleteScopeKey(target: WatchHistoryDeleteScope): string {
  if (target.scope === "all") return "delete:all";
  if (target.scope === "title")
    return `delete:${target.provider}:${target.titleKey}`;
  return `delete:${target.provider}:${target.titleKey}:${target.episodeKey}`;
}

function deleteConfirmation(target: WatchHistoryDeleteScope): import("@/lib/locale/messages").MessageId {
  if (target.scope === "all")
    return "Clear your AniDachi watch history for all streaming services? This cannot be undone.";
  if (target.scope === "title")
    return "Delete this title from your watch history?";
  return "Delete this episode from your watch history?";
}

function clampProgress(progress: number): number {
  return Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
}

function formatProgressPercent(progress: number): string {
  return String(Number((clampProgress(progress) * 100).toFixed(2)));
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function historyAuthorityState(
  error: unknown,
): "plan-required" | "upgrade-required" | "unavailable" | null {
  if (!(error instanceof ApiError)) return null;
  switch (error.code) {
    case "HISTORY_PLAN_REQUIRED":
      return "plan-required";
    case "HISTORY_CLIENT_UPDATE_REQUIRED":
      return "upgrade-required";
    case "OWNER_MISMATCH":
    case "GENERATION_MISMATCH":
    case "HISTORY_ACCESS_CHANGED":
    case "HISTORY_ACCESS_UNAVAILABLE":
      return "unavailable";
    default:
      return null;
  }
}
