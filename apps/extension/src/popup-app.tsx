import { ROOMS_PILOT } from "./popup-room-launch";
import { PopupRoomHistory } from "./popup-room-history";
import { PopupRooms } from "./popup-rooms";
import { PopupNavigation } from "./popup-navigation";
import { PopupRetainedPanel, usePopupNavigation } from "./use-popup-navigation";
import { forgetPopupView } from "./popup-view-state";
import {
  type AccountInboxResponse,
  type MarkAccountInboxSeenRequest,
  type SocialSnapshot,
  SocialSnapshotSchema,
} from "@anidachi/protocol";
import {
  LogIn,
  RefreshCw,
  Settings,
} from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  accountInboxItemInstanceKey,
  accountInboxSocialSignature,
  getCachedAccountInboxForUser,
  mergeAccountInboxResponses,
  publishAccountInboxForUser,
  subscribeToAccountInboxForUser,
} from "./account-inbox-cache";
import { listAccountInbox, markAccountInboxItemsSeen } from "./account-inbox-client";
import {
  type AccountOwnedState,
  type AccountRequestToken,
  accountErrorState,
  accountIdentityChanged,
  accountLoadingState,
  accountReadyState,
  createAccountRequestGate,
  createAsyncGenerationGate,
  signedOutAccountState,
} from "./account-sync";
import {
  getCachedExtensionSession,
  requestCurrentExtensionSession,
  requestSilentWebsiteSignIn,
  requestWebsiteSignIn,
} from "./auth-client";
import {
  AUTH_TOKENS_STORAGE_KEY,
  extensionAuthSessionKey,
  type ExtensionAuthTokens,
  normalizeExtensionAuthTokens,
} from "./auth-tokens";
import { WEB_HTTP_BASE } from "./constants";
import { logDebug } from "./debug-log";
import { PanelAccountTitle } from "./panel-account-title";
import { ProfilePlansLink } from "./profile-plans-link";
import { useHostingAccess } from "./use-hosting-access";
import {
  buildPopupInboxModel,
  type PopupInboxModel,
} from "./popup-people-model";
import {
  type PopupPeopleActionKey,
  type PopupPeopleActionNotice,
  PopupPeoplePanel,
  type PopupPeoplePresentationState,
} from "./popup-people-panel";
import { PopupInboxPanel, inboxActionNoticeKey, type InboxItemNotice, type InboxInviteAction } from "./popup-inbox-panel";
import { RoomApiError } from "./room-client";
export { PopupInboxPanel } from "./popup-inbox-panel";
import { popupStyles } from "./popup-styles";
import { PopupWatchHistoryPanel } from "./popup-watch-history";
import { PopupSettingsPanel } from "./popup-settings-panel";
import { PopupWelcome } from "./popup-welcome";
import {
  consumePopupRouteIntent,
  requestRoomInviteNotificationPermission,
  requestRoomInviteNotificationStatus,
  setRoomInviteNotificationsEnabled,
  type RoomInviteNotificationStatus,
  updateInboxBadge,
} from "./room-invite-notifications";
import {
  acceptFriendRequest,
  acceptRoomInvite,
  createFriendInviteLink,
  saveFriendGroup,
  archiveFriendGroup,
  removeFriend,
  type FriendInviteLink,
  type SaveFriendGroupInput,
  declineFriendRequest,
  declineRoomInvite,
  listRoomInvites,
  listSocialDirectory,
} from "./social-client";
import {
  getCachedSocialSnapshotForUser,
  isSocialSnapshotCacheFresh,
  setCachedSocialSnapshotForUser,
} from "./social-snapshot-cache";

export { PopupNavigation, type PopupTab } from "./popup-navigation";


type SocialPanelData = SocialSnapshot;

type PopupSocialActionKey =
  | PopupPeopleActionKey
  | `accept-friend:${string}`
  | `decline-friend:${string}`;

type PopupNotice = {
  actionKey: PopupSocialActionKey;
  tone: "success" | "warning" | "error";
  text: string;
};

type SocialPanelState = AccountOwnedState<SocialPanelData>;

type AccountInboxState = AccountOwnedState<AccountInboxResponse>;

type AuthSessionState =
  | { status: "loading"; tokens: null; error: null }
  | { status: "signed-out"; tokens: null; error: null }
  | { status: "ready"; tokens: ExtensionAuthTokens; error: null }
  | { status: "error"; tokens: null; error: string };

export function mapSocialStateToPeoplePresentation(
  state: SocialPanelState,
): PopupPeoplePresentationState {
  switch (state.status) {
    case "signed-out":
      return { status: "signed-out" };
    case "loading":
      return state.data
        ? { status: "stale", directory: state.data.directory }
        : { status: "loading" };
    case "error":
      return state.data
        ? {
            status: "stale-error",
            directory: state.data.directory,
            errorMessage: state.error,
          }
        : { status: "error", errorMessage: state.error };
    case "ready":
      return { status: "ready", directory: state.data.directory };
  }
}

export function popupInboxBadgeCount(model: PopupInboxModel | null): number {
  return model?.unseenCount ?? 0;
}

export function unseenAccountInboxItems(
  inbox: AccountInboxResponse,
): MarkAccountInboxSeenRequest["items"] {
  return inbox.items
    .filter((item) => item.seenAt === null)
    .map((item) => ({
      kind: item.kind,
      id: item.kind === "room-invite" ? item.inviteId : item.friendshipId,
    }));
}

export function PopupApp() {
  const shellRef = useRef<HTMLElement>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsReturnPosition = useRef<{ owner: string | null; top: number } | null>(null);
  const [notificationStatus, setNotificationStatus] =
    useState<RoomInviteNotificationStatus | null>(null);
  const [notificationSettingsBusy, setNotificationSettingsBusy] = useState(false);
  const [notificationSettingsError, setNotificationSettingsError] = useState<string | null>(null);
  const [authSession, setAuthSession] = useState<AuthSessionState>({
    status: "loading",
    tokens: null,
    error: null,
  });
  const tokens = authSession.status === "ready" ? authSession.tokens : null;
  const [historySession, setHistorySession] = useState({ tokens, revision: 0 });
  if (historySession.tokens?.user.id !== tokens?.user.id ||
    historySession.tokens?.accessToken !== tokens?.accessToken ||
    historySession.tokens?.refreshToken !== tokens?.refreshToken) {
    // A same-owner credential handoff can reject an in-flight history read.
    // Restart it from the new authority without remounting the drawer or tying
    // history refreshes to unrelated social/profile updates. Only the counter
    // reaches the history UI; credentials never enter its query keys or DOM.
    setHistorySession({
      tokens,
      revision: historySession.revision + (
        tokens && historySession.tokens?.user.id === tokens.user.id ? 1 : 0
      ),
    });
  }
  const [socialState, setSocialState] = useState<SocialPanelState>(() => signedOutAccountState());
  const [inboxState, setInboxState] = useState<AccountInboxState>(() => signedOutAccountState());
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);
  const [busyInviteAction, setBusyInviteAction] = useState<InboxInviteAction | null>(null);
  const [busySocialAction, setBusySocialAction] = useState<PopupSocialActionKey | null>(null);
  const [socialNotice, setSocialNotice] = useState<PopupNotice | null>(null);
  const [inboxItemNotices, setInboxItemNotices] = useState<Record<string, InboxItemNotice>>({});
  const accountGateRef = useRef(createAccountRequestGate());
  const popupSyncGateRef = useRef(createAsyncGenerationGate());
  const socialLoadGateRef = useRef(createAsyncGenerationGate());
  const inboxLoadGateRef = useRef(createAsyncGenerationGate());
  const inboxLastReadAtRef = useRef(0);
  const inboxReadPendingRef = useRef(false);
  const foregroundSyncPendingRef = useRef(false);
  const socialInboxRef = useRef<{ owner: string; signature: string } | null>(null);
  const [socialInboxRevision, setSocialInboxRevision] = useState(0);
  const socialRevisionSeenRef = useRef(0);
  const socialMutationInFlightRef = useRef(false);
  const seenInboxSignatureRef = useRef<string | null>(null);
  const pendingSeenInboxItemsRef = useRef(new Set<string>());
  const consumedRouteIntentUserIdRef = useRef<string | null>(null);
  const activateAccount = useCallback((userId: string | null): AccountRequestToken | null => {
    const previousUserId = accountGateRef.current.currentUserId();
    if (!userId && previousUserId) forgetPopupView();
    accountGateRef.current.activate(userId);

    if (previousUserId !== userId) setSocialState((current) =>
      userId ? accountLoadingState(userId, current) : signedOutAccountState(),
    );
    setInboxState((current) =>
      userId ? accountLoadingState(userId, current) : signedOutAccountState(),
    );
    setSocialNotice(null);

    if (previousUserId !== userId) {
      setInboxItemNotices({});
      inboxLastReadAtRef.current = 0;
      inboxReadPendingRef.current = false;
      socialLoadGateRef.current.begin();
      inboxLoadGateRef.current.begin();
      setBusyInviteId(null);
      setBusyInviteAction(null);
      setBusySocialAction(null);
      seenInboxSignatureRef.current = null;
      pendingSeenInboxItemsRef.current = new Set();
    }

    return userId ? accountGateRef.current.capture(userId) : null;
  }, []);
  const accountUser = authSession.status === "ready" ? authSession.tokens.user : null;
  const hostingDisplay = useHostingAccess({
    ownerUserId: accountUser?.id ?? null,
    sessionKey: extensionAuthSessionKey(tokens),
    credentialKey: tokens ? JSON.stringify([tokens.authRevision, tokens.accessToken, tokens.refreshToken, tokens.profileRevision]) : null,
    enabled: Boolean(accountUser),
  });
  const currentPlan = hostingDisplay.presentationPlanCode;
  const [activeTab, setActiveTab] = usePopupNavigation(accountUser?.id ?? null, shellRef, settingsOpen);
  const inboxModel = useMemo(() => buildPopupInboxModel(inboxState.data), [inboxState.data]);
  const peoplePresentationState = mapSocialStateToPeoplePresentation(socialState);
  const peoplePendingActionKey = isPopupPeopleActionKey(busySocialAction) ? busySocialAction : null;
  const peopleActionNotice = isPopupPeopleActionNotice(socialNotice) ? socialNotice : null;

  const loadSocialForTokens = useCallback(
    async (tokens: ExtensionAuthTokens, parentIsCurrent: () => boolean = () => true, force = true) => {
      const request = accountGateRef.current.capture(tokens.user.id);
      if (!request) return false;
      const loadGeneration = socialLoadGateRef.current.begin();
      const isCurrent = () =>
        parentIsCurrent() &&
        accountGateRef.current.isCurrent(request) &&
        socialLoadGateRef.current.isCurrent(loadGeneration);

      if (!isCurrent()) return false;
      setSocialState((current) => accountLoadingState(tokens.user.id, current));
      try {
        const cached = await getCachedSocialSnapshotForUser(tokens.user.id);
        if (!isCurrent()) return false;
        if (cached) {
          setSocialState(
            isSocialSnapshotCacheFresh(cached)
              ? accountReadyState(tokens.user.id, cached.data)
              : {
                  status: "loading",
                  ownerUserId: tokens.user.id,
                  data: cached.data,
                  error: null,
                },
          );
          if (!force && isSocialSnapshotCacheFresh(cached)) return true;
        }

        const [directory, invites] = await Promise.all([
          listSocialDirectory(tokens.accessToken),
          listRoomInvites(tokens.accessToken),
        ]);
        if (!isCurrent()) return false;
        const snapshot = SocialSnapshotSchema.parse({ directory, invites });
        if (!isCurrent()) return false;
        await setCachedSocialSnapshotForUser(tokens.user.id, snapshot);
        if (!isCurrent()) return false;
        setSocialState(accountReadyState(tokens.user.id, snapshot));
        return true;
      } catch (error) {
        if (!isCurrent()) return false;
        setSocialState((current) =>
          accountErrorState(
            tokens.user.id,
            current,
            error instanceof Error ? error.message : "Could not load friends",
          ),
        );
        return false;
      }
    },
    [],
  );

  const loadInboxForTokens = useCallback(
    async (tokens: ExtensionAuthTokens, parentIsCurrent: () => boolean = () => true) => {
      const request = accountGateRef.current.capture(tokens.user.id);
      if (!request) return false;
      const loadGeneration = inboxLoadGateRef.current.begin();
      inboxLastReadAtRef.current = Date.now();
      inboxReadPendingRef.current = true;
      seenInboxSignatureRef.current = null;
      const isCurrent = () =>
        parentIsCurrent() &&
        accountGateRef.current.isCurrent(request) &&
        inboxLoadGateRef.current.isCurrent(loadGeneration);

      if (!isCurrent()) return false;
      setInboxState((current) => accountLoadingState(tokens.user.id, current));
      try {
        const cached = await getCachedAccountInboxForUser(tokens.user.id);
        if (!isCurrent()) return false;
        if (cached) {
          setInboxState((current) => ({
            status: "loading",
            ownerUserId: tokens.user.id,
            data: mergeAccountInboxResponses(current.data, cached.data),
            error: null,
          }));
        }

        const inbox = await listAccountInbox(tokens.accessToken);
        if (!isCurrent()) return false;
        if (inbox.meta.ownerUserId !== tokens.user.id) {
          throw new Error("Inbox response belongs to another account");
        }
        const canonical = await publishAccountInboxForUser(tokens.user.id, inbox, {
          isCurrent,
          reread: () => listAccountInbox(tokens.accessToken),
        });
        if (!canonical || !isCurrent()) return false;
        setInboxState((current) => accountReadyState(tokens.user.id,
          mergeAccountInboxResponses(current.data, canonical)));
        return true;
      } catch (error) {
        if (!isCurrent()) return false;
        setInboxState((current) =>
          accountErrorState(
            tokens.user.id,
            current,
            error instanceof Error ? error.message : "Could not load inbox",
          ),
        );
        return false;
      } finally {
        if (inboxLoadGateRef.current.isCurrent(loadGeneration)) inboxReadPendingRef.current = false;
      }
    },
    [],
  );

  const syncPopupData = useCallback(
    async (
      options: {
        interactive?: boolean;
        tokens?: ExtensionAuthTokens;
        refreshSocial?: boolean;
      } = {},
    ): Promise<ExtensionAuthTokens | null> => {
      const syncGeneration = popupSyncGateRef.current.begin();
      const isCurrentSync = () => popupSyncGateRef.current.isCurrent(syncGeneration);
      try {
        if (!options.tokens && !options.interactive) {
          const cachedTokens = await getCachedExtensionSession();
          if (!isCurrentSync()) return null;
          if (cachedTokens && activateAccount(cachedTokens.user.id)) {
            setAuthSession({
              status: "ready",
              tokens: cachedTokens,
              error: null,
            });
          }
        }

        const tokens =
          options.tokens ??
          (options.interactive
            ? await requestWebsiteSignIn()
            : ((await requestCurrentExtensionSession()) ?? (await requestSilentWebsiteSignIn())));
        if (!isCurrentSync()) return null;
        if (!tokens) {
          activateAccount(null);
          setAuthSession({ status: "signed-out", tokens: null, error: null });
          return null;
        }

        const request = activateAccount(tokens.user.id);
        if (!request) return null;
        setAuthSession({ status: "ready", tokens, error: null });
        await Promise.all([
          options.refreshSocial ? loadSocialForTokens(tokens, isCurrentSync) : Promise.resolve(),
          loadInboxForTokens(tokens, isCurrentSync),
        ]);
        if (!isCurrentSync() || !accountGateRef.current.isCurrent(request)) return null;
        return tokens;
      } catch (error) {
        if (!isCurrentSync()) return null;
        const message = error instanceof Error ? error.message : "Could not sync account";
        const cachedTokens = await getCachedExtensionSession().catch(() => null);
        if (!isCurrentSync()) return null;
        const activeUserId = accountGateRef.current.currentUserId();
        if (activeUserId && cachedTokens?.user.id === activeUserId) {
          const request = accountGateRef.current.capture(activeUserId);
          if (!request || !accountGateRef.current.isCurrent(request)) return null;
          setAuthSession({
            status: "ready",
            tokens: cachedTokens,
            error: null,
          });
          setSocialState((current) => accountErrorState(activeUserId, current, message));
          setInboxState((current) => accountErrorState(activeUserId, current, message));
        } else {
          activateAccount(null);
          setAuthSession({ status: "error", tokens: null, error: message });
        }
        return null;
      }
    },
    [activateAccount, loadInboxForTokens, loadSocialForTokens],
  );

  const transitionToResolvedSession = useCallback(
    (tokens: ExtensionAuthTokens | null) => {
      popupSyncGateRef.current.begin();
      if (!tokens) {
        activateAccount(null);
        setAuthSession({ status: "signed-out", tokens: null, error: null });
        return;
      }

      activateAccount(tokens.user.id);
      setAuthSession({ status: "ready", tokens, error: null });
      void syncPopupData({ tokens });
    },
    [activateAccount, syncPopupData],
  );

  const respondToInvite = useCallback(
    async (inviteId: string, action: InboxInviteAction) => {
      if (socialMutationInFlightRef.current || inboxState.status !== "ready") return;
      const item = inboxState.data.items.find(item => item.kind === "room-invite" && item.inviteId === inviteId);
      if (!item || item.state === "missed") return;
      const noticeKey = inboxActionNoticeKey(item);
      if (inboxItemNotices[noticeKey]?.terminal) return;
      const activeUserId = accountGateRef.current.currentUserId();
      const request = activeUserId ? accountGateRef.current.capture(activeUserId) : null;
      if (!request) return;
      socialMutationInFlightRef.current = true;
      let actionTokens: ExtensionAuthTokens | null = null;
      setBusyInviteId(inviteId);
      setBusyInviteAction(action);
      setInboxItemNotices(current => {
        const next = { ...current }; delete next[noticeKey]; return next;
      });
      try {
        const tokens = await requestCurrentExtensionSession();
        if (!accountGateRef.current.isCurrent(request)) return;
        if (tokens?.user.id !== request.userId) {
          transitionToResolvedSession(tokens);
          return;
        }
        actionTokens = tokens;
        if (action === "join") {
          const accepted = await acceptRoomInvite(tokens.accessToken, inviteId);
          if (!accountGateRef.current.isCurrent(request)) return;
          // Opening the accepted destination must not wait for unrelated reads.
          await chrome.tabs.create({ url: accepted.joinUrl });
        } else {
          await declineRoomInvite(tokens.accessToken, inviteId);
        }
        if (!accountGateRef.current.isCurrent(request)) return;
        setAuthSession({ status: "ready", tokens, error: null });
        if (item.state !== "returnable") {
          setInboxItemNotices(current => ({ ...current, [noticeKey]: {
            terminal: true, text: action === "join" ? "Room opened" : "Invitation declined",
          } }));
        }
        await loadInboxForTokens(tokens);
      } catch (error) {
        if (!accountGateRef.current.isCurrent(request)) return;
        const status = error instanceof RoomApiError ? error.status : undefined;
        const terminal = status !== undefined && [404, 409, 410].includes(status);
        const text = status === 410 ? "Room ended" : terminal ? "Invitation no longer available"
          : status === 403 ? "This invitation isn’t available right now."
          : status === 429 ? "Please wait a moment and try again."
          : action === "join" ? "Couldn’t open this room. Try again." : "Couldn’t decline. Try again.";
        setInboxItemNotices(current => ({ ...current, [noticeKey]: { terminal, text } }));
        // Mutation failures belong to this invitation, not the whole Inbox.
        // Reread even after ambiguous network failures: the server may have
        // accepted the action. Never rewrite durable counts or cache locally.
        if (actionTokens) await loadInboxForTokens(actionTokens);
      } finally {
        socialMutationInFlightRef.current = false;
        if (accountGateRef.current.isCurrent(request)) {
          setBusyInviteId(null);
          setBusyInviteAction(null);
        }
      }
    },
    [inboxState, inboxItemNotices, loadInboxForTokens, transitionToResolvedSession],
  );
  const acceptInvite = useCallback((inviteId: string) => respondToInvite(inviteId, "join"), [respondToInvite]);
  const declineInvite = useCallback((inviteId: string) => respondToInvite(inviteId, "decline"), [respondToInvite]);

  const runSocialAction = useCallback(
    async (
      key: PopupSocialActionKey,
      action: (accessToken: string, ownerUserId: string) => Promise<unknown>,
      success: string,
      fallbackError: string,
      refresh = true,
    ): Promise<boolean> => {
      if (socialMutationInFlightRef.current) return false;
      socialMutationInFlightRef.current = true;
      const activeUserId = accountGateRef.current.currentUserId();
      const request = activeUserId ? accountGateRef.current.capture(activeUserId) : null;
      if (!request) {
        socialMutationInFlightRef.current = false;
        return false;
      }
      let actionTokens: ExtensionAuthTokens | null = null;
      const friendRequest = /^(accept|decline)-friend:/.test(key)
        ? inboxState.data?.items.find(item => item.kind === "friend-request" && key.endsWith(`:${item.friendshipId}`))
        : null;
      const friendNoticeKey = friendRequest ? inboxActionNoticeKey(friendRequest) : null;
      setBusySocialAction(key);
      setSocialNotice(null);
      try {
        const tokens = await requestCurrentExtensionSession();
        if (!accountGateRef.current.isCurrent(request)) {
          return false;
        }
        if (tokens?.user.id !== request.userId) {
          transitionToResolvedSession(tokens);
          return false;
        }

        setAuthSession({ status: "ready", tokens, error: null });
        actionTokens = tokens;
        await action(tokens.accessToken, request.userId);
        if (!accountGateRef.current.isCurrent(request)) return false;
        if (!refresh) return true;
        const [socialRefreshed, inboxRefreshed] = await Promise.all([
          loadSocialForTokens(tokens),
          loadInboxForTokens(tokens),
        ]);
        if (!accountGateRef.current.isCurrent(request)) return false;
        if (!socialRefreshed || !inboxRefreshed) {
          setSocialNotice({
            actionKey: key,
            tone: "warning",
            text: `${success} Latest data could not be refreshed.`,
          });
          return true;
        }
        setSocialNotice({ actionKey: key, tone: "success", text: success });
        return true;
      } catch (error) {
        if (!accountGateRef.current.isCurrent(request)) return false;
        if (friendNoticeKey && actionTokens) {
          const status = error instanceof RoomApiError ? error.status : undefined;
          const terminal = status !== undefined && [404, 409, 410].includes(status);
          setInboxItemNotices(current => ({ ...current, [friendNoticeKey]: {
            terminal, text: terminal ? "Request no longer available" : "Couldn’t update this request. Try again.",
          } }));
          await Promise.all([loadInboxForTokens(actionTokens), loadSocialForTokens(actionTokens)]);
          return false;
        }
        // Reconcile revisions and removed friendships without overwriting the
        // open draft. Reopening after a conflict must use the latest group.
        if (key.startsWith("save-group:") && actionTokens) {
          await loadSocialForTokens(actionTokens);
          if (!accountGateRef.current.isCurrent(request)) return false;
        }
        setSocialNotice({
          actionKey: key,
          tone: "error",
          text: error instanceof Error ? error.message : fallbackError,
        });
        return false;
      } finally {
        socialMutationInFlightRef.current = false;
        if (accountGateRef.current.isCurrent(request)) setBusySocialAction(null);
      }
    },
    [inboxState.data, loadInboxForTokens, loadSocialForTokens, transitionToResolvedSession],
  );

  const saveGroup = useCallback(
    (input: SaveFriendGroupInput) => runSocialAction(
      `save-group:${input.groupId}`,
      (accessToken, ownerUserId) => saveFriendGroup(accessToken, ownerUserId, input),
      input.create ? "Group created." : "Group saved.", "Could not save group",
    ), [runSocialAction],
  );
  const createInviteLink = useCallback(async (): Promise<FriendInviteLink | null> => {
    let link: FriendInviteLink | null = null;
    const success = await runSocialAction("create-friend-link", async (accessToken, ownerUserId) => {
      link = await createFriendInviteLink(accessToken, ownerUserId);
    }, "Invitation link created.", "Could not create invitation link", false);
    return success ? link : null;
  }, [runSocialAction]);
  const deleteGroup = useCallback((groupId: string) => runSocialAction(
    `delete-group:${groupId}`, (accessToken) => archiveFriendGroup(accessToken, groupId),
    "Group deleted. Your friends are unchanged.", "Could not delete group",
  ), [runSocialAction]);
  const removeFriendFromPeople = useCallback((userId: string) => runSocialAction(
    `remove-friend:${userId}`, (accessToken, ownerUserId) => removeFriend(accessToken, ownerUserId, userId),
    "Friend removed.", "Could not remove friend",
  ), [runSocialAction]);

  const acceptIncomingFriendRequest = useCallback(
    async (friendshipId: string) =>
      runSocialAction(
        `accept-friend:${friendshipId}`,
        async (accessToken) => {
          await acceptFriendRequest(accessToken, friendshipId);
        },
        "Friend request accepted.",
        "Could not accept friend request",
      ),
    [runSocialAction],
  );

  const declineIncomingFriendRequest = useCallback(
    async (friendshipId: string) =>
      runSocialAction(
        `decline-friend:${friendshipId}`,
        async (accessToken) => {
          await declineFriendRequest(accessToken, friendshipId);
        },
        "Friend request declined.",
        "Could not decline friend request",
      ),
    [runSocialAction],
  );

  useEffect(() => {
    void syncPopupData();
  }, [syncPopupData]);

  useEffect(() => {
    if (activeTab !== "inbox" || settingsOpen || !accountUser?.id) return;
    const refreshVisibleInbox = () => {
      if (document.visibilityState === "hidden" || socialMutationInFlightRef.current ||
        foregroundSyncPendingRef.current || inboxReadPendingRef.current ||
        Date.now() - inboxLastReadAtRef.current < 5_000) return;
      // Entry/focus/connectivity events often arrive together. Revalidate once,
      // with a fresh session; never add a polling loop or blank cached content.
      foregroundSyncPendingRef.current = true;
      inboxLastReadAtRef.current = Date.now();
      void syncPopupData().finally(() => { foregroundSyncPendingRef.current = false; });
    };
    refreshVisibleInbox();
    window.addEventListener("focus", refreshVisibleInbox);
    window.addEventListener("online", refreshVisibleInbox);
    document.addEventListener("visibilitychange", refreshVisibleInbox);
    return () => {
      window.removeEventListener("focus", refreshVisibleInbox);
      window.removeEventListener("online", refreshVisibleInbox);
      document.removeEventListener("visibilitychange", refreshVisibleInbox);
    };
  }, [activeTab, settingsOpen, accountUser?.id, syncPopupData]);

  useEffect(() => {
    if (!inboxState.data || !inboxState.ownerUserId) return;
    const next = { owner: inboxState.ownerUserId, signature: accountInboxSocialSignature(inboxState.data) };
    const previous = socialInboxRef.current;
    socialInboxRef.current = next;
    if (previous?.owner === next.owner && previous.signature !== next.signature)
      setSocialInboxRevision(value => value + 1);
  }, [inboxState.data, inboxState.ownerUserId]);

  useEffect(() => {
    if (activeTab !== "friends" || settingsOpen || !tokens) return;
    let current = true;
    void loadSocialForTokens(tokens, () => current, socialRevisionSeenRef.current !== socialInboxRevision)
      .then(loaded => { if (current && loaded) socialRevisionSeenRef.current = socialInboxRevision; });
    return () => { current = false; };
  }, [activeTab, settingsOpen, tokens?.user.id, tokens?.accessToken, tokens?.refreshToken, socialInboxRevision, loadSocialForTokens]);

  useEffect(() => {
    if (authSession.status !== "ready") return;
    const userId = authSession.tokens.user.id;
    if (consumedRouteIntentUserIdRef.current === userId) return;
    consumedRouteIntentUserIdRef.current = userId;
    void consumePopupRouteIntent(userId)
      .then((intent) => {
        if (intent?.tab === "inbox") setActiveTab("inbox");
      })
      .catch(() => undefined);
  }, [authSession]);

  useEffect(() => {
    if (!inboxState.data) return;
    void updateInboxBadge(inboxState.data.counts.unseen).catch(() => undefined);
  }, [inboxState.data]);

  useEffect(() => {
    const userId = accountUser?.id;
    if (!userId) return;
    const request = accountGateRef.current.capture(userId);
    if (!request) return;
    return subscribeToAccountInboxForUser(userId, (inbox) => {
      if (!accountGateRef.current.isCurrent(request)) return;
      setInboxState((current) => accountReadyState(userId,
        mergeAccountInboxResponses(current.data, inbox, true)));
    });
  }, [accountUser?.id]);

  useEffect(() => {
    if (
      settingsOpen || activeTab !== "inbox" ||
      authSession.status !== "ready" ||
      inboxState.status !== "ready" ||
      inboxState.ownerUserId !== authSession.tokens.user.id
    ) {
      return;
    }

    const pending = pendingSeenInboxItemsRef.current;
    const unseenInstances = inboxState.data.items.filter((item) =>
      item.seenAt === null && !pending.has(accountInboxItemInstanceKey(item)));
    const unseenItems = unseenAccountInboxItems({ ...inboxState.data, items: unseenInstances });
    if (!unseenItems.length) return;
    const signature = `${authSession.tokens.user.id}:${unseenInstances
      .map(accountInboxItemInstanceKey)
      .join(",")}`;
    if (seenInboxSignatureRef.current === signature) return;
    seenInboxSignatureRef.current = signature;

    const request = accountGateRef.current.capture(authSession.tokens.user.id);
    if (!request) return;
    const isCurrent = () => accountGateRef.current.isCurrent(request);
    for (const item of unseenInstances) pending.add(accountInboxItemInstanceKey(item));
    void (async () => {
      try {
        const inbox = await markAccountInboxItemsSeen(authSession.tokens.accessToken, unseenItems);
        if (!isCurrent()) return;
        if (inbox.meta.ownerUserId !== request.userId) {
          throw new Error("Inbox response belongs to another account");
        }
        if (!isCurrent()) return;
        const cached = await publishAccountInboxForUser(request.userId, inbox, {
          isCurrent,
          reread: () => listAccountInbox(authSession.tokens.accessToken),
          seenItems: unseenInstances,
        });
        if (!cached || !isCurrent()) return;
        setInboxState((current) => accountReadyState(request.userId,
          mergeAccountInboxResponses(current.data, cached)));
      } catch (error) {
        if (!isCurrent()) return;
        seenInboxSignatureRef.current = null;
        logDebug("account.inbox", "mark seen failed", {
          error: error instanceof Error ? error.message : "Unknown inbox error",
        });
      } finally {
        for (const item of unseenInstances) pending.delete(accountInboxItemInstanceKey(item));
      }
    })();
  }, [settingsOpen, activeTab, authSession, inboxState]);

  useEffect(() => {
    const handleAuthStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      areaName: string,
    ) => {
      if (areaName !== "local" || !changes[AUTH_TOKENS_STORAGE_KEY]) {
        return;
      }

      const tokens = normalizeExtensionAuthTokens(changes[AUTH_TOKENS_STORAGE_KEY].newValue);
      if (
        !accountIdentityChanged(accountGateRef.current.currentUserId(), tokens?.user.id ?? null)
      ) {
        setAuthSession(
          tokens
            ? { status: "ready", tokens, error: null }
            : { status: "signed-out", tokens: null, error: null },
        );
        return;
      }

      transitionToResolvedSession(tokens);
    };

    chrome.storage.onChanged.addListener(handleAuthStorageChange);
    return () => {
      chrome.storage.onChanged.removeListener(handleAuthStorageChange);
    };
  }, [transitionToResolvedSession]);

  const authChecking = authSession.status === "loading";
  // Keep the public code input mounted through the first account lookup.
  // Every subsequent session change still replaces the entire room panel.
  const roomSession = extensionAuthSessionKey(tokens) ?? "signed-out";
  const [roomPanel, setRoomPanel] = useState<{ session: string | null; key: number }>({ session: null, key: 0 });
  if (!authChecking && roomPanel.session !== roomSession) {
    setRoomPanel({ session: roomSession, key: roomPanel.key + (roomPanel.session === null ? 0 : 1) });
  }
  const openAccount = async (path = "/account") => {
    const tokens =
      authSession.status === "ready" &&
      accountGateRef.current.currentUserId() === authSession.tokens.user.id
        ? authSession.tokens
        : await syncPopupData({ interactive: true });
    if (!tokens) return;
    const request = accountGateRef.current.capture(tokens.user.id);
    if (!request || !accountGateRef.current.isCurrent(request)) return;
    await chrome.tabs.create({
      url: new URL(path, WEB_HTTP_BASE).toString(),
    });
  };

  const toggleSettings = async () => {
    const nextOpen = !settingsOpen;
    if (nextOpen) settingsReturnPosition.current = { owner: accountUser?.id ?? null, top: shellRef.current?.scrollTop ?? 0 };
    setSettingsOpen(nextOpen);
    setNotificationSettingsError(null);
    if (!nextOpen) return;
    setNotificationSettingsBusy(true);
    try {
      setNotificationStatus(await requestRoomInviteNotificationStatus());
    } catch (error) {
      setNotificationSettingsError(
        error instanceof Error ? error.message : "Could not load notification settings",
      );
    } finally {
      setNotificationSettingsBusy(false);
    }
  };

  const toggleRoomInviteNotifications = async () => {
    if (notificationSettingsBusy || !notificationStatus) return;
    setNotificationSettingsBusy(true);
    setNotificationSettingsError(null);
    try {
      if (notificationStatus.enabled) {
        setNotificationStatus(await setRoomInviteNotificationsEnabled(false));
      } else {
        const granted =
          notificationStatus.permissionGranted ||
          (await requestRoomInviteNotificationPermission());
        if (!granted) {
          throw new Error("Chrome notification permission was not granted");
        }
        setNotificationStatus(await setRoomInviteNotificationsEnabled(true));
      }
    } catch (error) {
      setNotificationSettingsError(
        error instanceof Error ? error.message : "Could not update notification settings",
      );
    } finally {
      setNotificationSettingsBusy(false);
    }
  };

  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    if (settingsOpen) { shell.scrollTop = 0; return; }
    const saved = settingsReturnPosition.current;
    if (!saved) return;
    if (saved.owner === (accountUser?.id ?? null)) shell.scrollTop = saved.top;
    settingsReturnPosition.current = null;
    shell.querySelector<HTMLButtonElement>('[aria-label="Open settings"]')?.focus({ preventScroll: true });
  }, [settingsOpen, accountUser?.id]);

  return (
    <main className="popup-shell" ref={shellRef}>
      <style>{popupStyles}</style>
      {ROOMS_PILOT && (
        <PopupWelcome active fullscreen onDismiss={() => requestAnimationFrame(() => {
          shellRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
        })} />
      )}
      <header className="popup-topbar">
        <div className="popup-profile">
          <button
            aria-label={
              accountUser ? "Open account dashboard" : authChecking ? "Checking account" : "Sign in"
            }
            className="popup-profile-button"
            type="button"
            aria-busy={authChecking}
            disabled={authChecking}
            onClick={() => void openAccount()}
          >
            <span className="popup-profile-avatar" data-signed-in={Boolean(accountUser)}>
              {accountUser ? (
                <ProfileAvatar
                  avatarUrl={accountUser.avatarUrl}
                  displayName={accountUser.displayName}
                />
              ) : authChecking ? (
                <RefreshCw size={18} />
              ) : (
                <LogIn size={18} />
              )}
            </span>
          </button>
          <span className="popup-profile-copy" aria-live="polite">
            {accountUser ? (
              <>
                <PanelAccountTitle displayName={accountUser.displayName} plan={currentPlan} />
                {currentPlan === "free" && <ProfilePlansLink />}
              </>
            ) : (
              <>
                <span className="popup-profile-state-title">
                  {authChecking ? "Checking account" : "Sign in"}
                </span>
                <span className="popup-profile-helper">
                  {authChecking ? "Loading your profile..." : "Sync progress and people"}
                </span>
              </>
            )}
          </span>
        </div>
        <div className="popup-header-actions">
          <button
            aria-label="Open settings"
            className="popup-command-button"
            type="button"
            aria-expanded={settingsOpen}
            onClick={() => void toggleSettings()}
          >
            <Settings size={21} strokeWidth={1.8} />
            <span>Settings</span>
          </button>
        </div>
      </header>

      {settingsOpen && <PopupSettingsPanel ownerUserId={accountUser?.id ?? null} checking={authChecking}
        notifications={notificationStatus} notificationsBusy={notificationSettingsBusy}
        notificationsError={notificationSettingsError}
        onToggleNotifications={() => void toggleRoomInviteNotifications()}
        onClose={() => setSettingsOpen(false)} />}

      <div hidden={settingsOpen}>
      <PopupNavigation activeTab={activeTab} onSelect={setActiveTab}
        inboxUnseenCount={accountUser?.id && inboxState.ownerUserId === accountUser.id ? popupInboxBadgeCount(inboxModel) : 0} />

      <PopupRetainedPanel key={`${accountUser?.id}:resources`} active={activeTab === "resources"} tab="resources" pending={authChecking}>
        {!ROOMS_PILOT && (
          <PopupWelcome active={activeTab === "resources" && !settingsOpen && !authChecking}
            onDismiss={() => shellRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus()} />
        )}
        <div className="popup-watch-content">
        <PopupWatchHistoryPanel
          key={accountUser?.id ?? "signed-out"}
          ownerUserId={accountUser?.id ?? null}
          refreshSignal={historySession.revision}
        />
        </div>
      </PopupRetainedPanel>
      {ROOMS_PILOT && activeTab === "rooms" && <div data-popup-tab="rooms">
        <PopupRooms key={roomPanel.key} owner={accountUser?.id ?? null} checking={authChecking}
          onCodeFocus={() => setActiveTab("rooms")}
          onSignIn={() => void syncPopupData({ interactive: true })} />
        {authSession.status === "ready" && <PopupRoomHistory key={extensionAuthSessionKey(authSession.tokens)} tokens={authSession.tokens} />}
      </div>}
      <PopupRetainedPanel key={`${accountUser?.id}:friends`} active={activeTab === "friends"} tab="friends" pending={authChecking}>
        <PopupPeoplePanel
          actionNotice={peopleActionNotice}
          pendingActionKey={peoplePendingActionKey}
          onSaveGroup={saveGroup}
          onCreateInviteLink={createInviteLink}
          onDeleteGroup={deleteGroup}
          onRemoveFriend={removeFriendFromPeople}
          onDismissNotice={() => setSocialNotice(null)}
          onOpenDashboard={() => void openAccount("/account/friends")}
          onRefresh={() => void syncPopupData({ refreshSocial: true })}
          onSignIn={() => void syncPopupData({ interactive: true })}
          state={peoplePresentationState}
        />
      </PopupRetainedPanel>
      <PopupRetainedPanel key={`${accountUser?.id}:inbox`} active={activeTab === "inbox"} tab="inbox" pending={authChecking}>
        <PopupInboxPanel
              itemNotices={inboxItemNotices}
          actionNotice={socialNotice}
          busyFriendRequestActionKey={busySocialAction}
          busyInviteId={busyInviteId}
          busyInviteAction={busyInviteAction}
          model={inboxModel}
          onAcceptFriendRequest={(friendshipId) => void acceptIncomingFriendRequest(friendshipId)}
          onAcceptInvite={(inviteId) => void acceptInvite(inviteId)}
          onDeclineFriendRequest={(friendshipId) => void declineIncomingFriendRequest(friendshipId)}
          onDeclineInvite={(inviteId) => void declineInvite(inviteId)}
          onOpenDashboard={() => void openAccount("/account/invites")}
          onRefresh={() => void syncPopupData()}
          onSignIn={() => void syncPopupData({ interactive: true })}
          state={inboxState}
        />
      </PopupRetainedPanel>
      </div>
    </main>
  );
}


function isPopupPeopleActionKey(value: string | null): value is PopupPeopleActionKey {
  return value === "create-friend-link" || Boolean(value && ["save-group:", "delete-group:", "remove-friend:"].some((prefix) => value.startsWith(prefix)));
}

function isPopupPeopleActionNotice(
  notice: PopupNotice | null,
): notice is PopupNotice & PopupPeopleActionNotice {
  return Boolean(notice && isPopupPeopleActionKey(notice.actionKey));
}

function ProfileAvatar({
  avatarUrl,
  displayName,
}: {
  avatarUrl: string | null;
  displayName: string;
}) {
  if (avatarUrl) {
    return <img className="popup-social-avatar" src={avatarUrl} alt="" loading="lazy" />;
  }

  return <span className="popup-social-avatar">{getInitials(displayName)}</span>;
}

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A"
  );
}
