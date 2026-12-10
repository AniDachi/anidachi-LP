import { startLanguageSync } from "../src/i18n/storage";
import { handleHboMaxSavedMetadata } from "../src/source-adapters/hbomax/history-metadata";
import { ROOMS_PILOT } from "../src/popup-room-launch";
import { registerPopupRoomLaunch } from "../src/popup-room-launch-background";
import { registerPrimeRoomTransport } from "../src/prime-room-background";
import { installPrimeMediaBackground } from "../src/prime-media-background";
import { registerPrimeLaunchBridge } from "../src/prime-launch-background";
import { storage } from "wxt/utils/storage";
import { createFree20AbuseClient } from "../src/free20-abuse-client";
import { createInstallationSigners, TRIAL_INSTALLATION_STORAGE_KEY } from "../src/trial-installation";
import { WEB_HTTP_BASE } from "../src/constants";
import { discardUnrelatedDisneyLaunch, handleDisneyPlusCatalogHandoff, forgetDisneyPlusCatalogTab, isDisneyPlusProfileBoundary } from "../src/source-adapters/disneyplus/catalog-handoff";
import { registerUninstallUrl, UNINSTALL_URL_REFRESH_ALARM } from "../src/uninstall-url";
import { registerTrialInstallationBridge } from "../src/trial-installation-bridge";
import { registerWebsitePresence } from "../src/website-presence";
import { registerOnboardingCheckoutBridge } from "../src/onboarding-checkout-bridge";
import "../src/zod-csp";
import {
  createIntroductionClaim,
  PLAYER_INTRODUCTION_MESSAGE,
  POPUP_HOST_INTRODUCTION_MESSAGE,
} from "../src/player-onboarding-storage";
import { handleHostingAccessMessage, isHostingAccessMessage } from "../src/hosting-access-client";
import { handleAccountHostingStatusMessage, isAccountHostingStatusMessage } from "../src/account-hosting-status-client";
import { handleFree20WarningMessage, isFree20WarningMessage } from "../src/free20-warning-client";
import { defineBackground } from "wxt/utils/define-background";
import { handleRoomQuotaStatusMessage, isRoomQuotaStatusMessage } from "../src/room-quota-status-client";
import {
  handleAccountInboxHttpMessage,
  isAccountInboxHttpMessage,
} from "../src/account-inbox-client";
import {
  refreshExtensionSession,
  handleAuthMessage,
  handleWebsiteAuthCookieChange,
  isAuthMessage,
  reconcileExtensionSessionAgainstWebsite,
} from "../src/auth-client";
import {
  getStoredAuthTokens,
  AUTH_TOKENS_STORAGE_KEY,
  normalizeExtensionAuthTokens,
} from "../src/auth-tokens";
import { handleDiagnosticMessage, isDiagnosticMessage } from "../src/diagnostic-log";
import { observeDisneyPortraits } from "../src/disney-portrait-sync";
import { DISNEY_PORTRAIT_MESSAGE } from "../src/disney-portrait-cards";
import {
  handlePrivilegedOverlayIntentMessage,
  isPrivilegedOverlayIntentMessage,
  removePrivilegedRoomAuthorityStateForTab,
  type PrivilegedOverlayIntentDependencies,
} from "../src/privileged-overlay-intent";
import {
  cancelRoomAdmissionForDeparture,
  cancelRoomAdmissionForTab,
  cleanupRoomAdmissionHandoffForTab,
  clearRoomAuthorityRequestForTab,
  endWebsiteRoomFromApi,
  handleRoomHttpMessage,
  handleRoomAdmissionHandoffMessage,
  isRoomAdmissionHandoffMessage,
  isRoomHttpMessage,
  type RoomAdmissionCompletion,
  type RoomHttpBackgroundDependencies,
} from "../src/room-client";
import {
  handleRoomDepartureRuntimeMessage,
  handleRoomTabDeparture,
  recoverClosedRoomTabs,
  isRoomDepartureRuntimeMessage,
  roomDepartureRuntimeResponse,
  type RoomTabDepartureDependencies,
  type RoomTabDepartureOutcome,
} from "../src/room-departure";
import {
  departPersistedRoomSession,
  drainRoomDepartureRetries,
  handleRoomDepartureRetryAlarm,
  isRoomDepartureRetryAlarm,
} from "../src/room-departure-retry";
import {
  createRoomInviteNotificationMaintenanceAlarm,
  handleAuthSessionChanged,
  handleRoomInviteNotificationPermissionRemoved,
  handleRoomInviteNotificationClick,
  handleRoomInviteNotificationMessage,
  handleRoomInviteNotificationRetryAlarm,
  handleRoomInvitePush,
  isRoomInviteNotificationMaintenanceAlarm,
  isRoomInviteNotificationMessage,
  isRoomInviteNotificationRetryAlarm,
  reconcileRoomInviteNotifications,
  restoreRoomInviteNotificationRetries,
} from "../src/room-invite-notifications";
import {
  clearRoomSessionForDepartureIfMatch,
  handleRoomSessionStorageRuntimeMessage,
  type RoomSessionRecord,
} from "../src/room-session-storage";
import { handleSocialHttpMessage, isSocialHttpMessage } from "../src/social-client";
import {
  flushWatchHistoryInBackground,
  cancelWatchHistoryCatalogForTab,
  forgetWatchHistoryTab,
  handleWatchHistoryAuthSessionChange,
  handleWatchHistoryHttpMessage,
  isWatchHistoryMessage,
  reconcileWatchHistoryThenDrain,
} from "../src/watch-history-client";
import { handlePlayerRoomDeparture, isPlayerRoomDeparture } from "../src/player-room-departure";

export interface PrivilegedRoomRuntimeDependencies {
  admissionDepartureTimeoutMs?: number;
  endRoom?: PrivilegedOverlayIntentDependencies["endRoom"];
  intentDependencies?: Omit<PrivilegedOverlayIntentDependencies, "endRoom">;
  roomDependencies?: RoomHttpBackgroundDependencies;
  departureDependencies?: RoomTabDepartureDependencies;
}

/** Keeps explicit leave responsive while a canceled Web admission settles. */
export const ROOM_ADMISSION_DEPARTURE_SETTLE_TIMEOUT_MS = 2_000;

export interface RemovedRoomTabDependencies {
  cancelRoomAdmission?: (tabId: number) => Promise<unknown> | null | void;
  clearRoomAuthorityRequest?: (tabId: number) => void;
  departRoom?: (tabId: number) => Promise<unknown>;
  departureDependencies?: RoomTabDepartureDependencies;
  cleanupPendingHandoff?: (tabId: number) => Promise<unknown>;
  removePrivilegedAuthority?: (tabId: number) => Promise<void>;
}

const closingTabs = new Map<number, Promise<void>>();

export function handleRemovedRoomTab(
  tabId: number,
  dependencies: RemovedRoomTabDependencies = {},
  expected?: RoomSessionRecord,
): Promise<void> {
  // A removal can wake this worker and race startup recovery for the same tab.
  const pending = closingTabs.get(tabId);
  if (pending) return pending;
  const closing = cleanupRemovedRoomTab(tabId, dependencies, expected)
    .finally(() => closingTabs.delete(tabId));
  closingTabs.set(tabId, closing);
  return closing;
}

async function cleanupRemovedRoomTab(
  tabId: number,
  dependencies: RemovedRoomTabDependencies = {},
  expected?: RoomSessionRecord,
): Promise<void> {
  const persistedAdmissionIntent = (
    dependencies.cancelRoomAdmission ?? cancelRoomAdmissionForTab
  )(tabId);
  (dependencies.clearRoomAuthorityRequest ?? clearRoomAuthorityRequestForTab)(tabId);
  try {
    await persistedAdmissionIntent;
    await (
      dependencies.cleanupPendingHandoff ?? cleanupRoomAdmissionHandoffForTab
    )(tabId).catch(() => undefined);
    await (
      dependencies.departRoom ??
      ((removedTabId) =>
        handleRoomTabDeparture(removedTabId, {
          ...dependencies.departureDependencies,
          settlePersistedDeparture:
            dependencies.departureDependencies?.settlePersistedDeparture ??
            departPersistedRoomSession,
        }, expected))
    )(tabId);
  } finally {
    await (
      dependencies.removePrivilegedAuthority ?? removePrivilegedRoomAuthorityStateForTab
    )(tabId);
  }
}

/** Narrow runtime route for room authority issuance and privileged room actions. */
export function dispatchPrivilegedRoomRuntimeMessage(
  message: unknown,
  sender: { tab?: { id?: number } },
  dependencies: PrivilegedRoomRuntimeDependencies = {},
): Promise<unknown> | null {
  if (isPlayerRoomDeparture(message)) return handlePlayerRoomDeparture(message, sender);
  if (isRoomAdmissionHandoffMessage(message)) {
    return handleRoomAdmissionHandoffMessage(
      message,
      sender,
      dependencies.roomDependencies,
    );
  }
  if (isRoomDepartureRuntimeMessage(message)) {
    return dispatchRoomDepartureRuntimeMessage(message, sender, dependencies);
  }
  if (isPrivilegedOverlayIntentMessage(message)) {
    return handlePrivilegedOverlayIntentMessage(message, sender, {
      ...dependencies.intentDependencies,
      endRoom: dependencies.endRoom ?? endWebsiteRoomFromApi,
    });
  }
  if (isRoomHttpMessage(message)) {
    return handleRoomHttpMessage(message, sender, {
      ...dependencies.roomDependencies,
      cancelledAdmissionDepartureDependencies:
        dependencies.departureDependencies,
    });
  }
  return null;
}

async function dispatchRoomDepartureRuntimeMessage(
  message: Parameters<typeof handleRoomDepartureRuntimeMessage>[0],
  sender: { tab?: { id?: number } },
  dependencies: PrivilegedRoomRuntimeDependencies,
): Promise<unknown> {
  const tabId = sender.tab?.id;
  if (
    message.command !== "depart" ||
    !Number.isInteger(tabId) ||
    (tabId ?? -1) < 0
  ) {
    return handleRoomDepartureRuntimeMessage(
      message,
      sender,
      dependencies.departureDependencies,
    );
  }

  const cancelledAdmission = cancelRoomAdmissionForDeparture(
    tabId as number,
    message.participantSessionId,
    dependencies.roomDependencies?.admissionFence,
  );
  if (!cancelledAdmission) {
    return handleRoomDepartureRuntimeMessage(
      message,
      sender,
      dependencies.departureDependencies,
    );
  }

  let cleanupOwnership;
  try {
    cleanupOwnership = await cancelledAdmission.intentPersisted;
    if (!cleanupOwnership.owned) {
      return roomDepartureRuntimeResponse("retryable");
    }
  } catch {
    return roomDepartureRuntimeResponse("retryable");
  }

  clearRoomAuthorityRequestForTab(
    tabId as number,
    dependencies.roomDependencies?.authorityRequestSequences,
  );
  const record = {
    version: 1 as const,
    revision: 1,
    roomId: message.roomId,
    ownerUserId: message.expectedUserId,
    participantSessionId: message.participantSessionId,
    cameraEnabled: false,
    voiceMode: "push-to-talk" as const,
  };
  const attempt = await cancelledAdmission
    .retryCleanup(cleanupOwnership.operation)
    .catch(() => "failed" as const);
  if (attempt === "operation-superseded") {
    return roomDepartureRuntimeResponse("retryable");
  }
  const departure = roomDepartureRuntimeResponse(attempt);
  if (!departure.ok) return departure;

  const completion = await waitForAdmissionCompletion(
    cancelledAdmission.completion,
    dependencies.admissionDepartureTimeoutMs,
  );
  if (completion?.kind !== "cleanup-confirmed") {
    return roomDepartureRuntimeResponse("retryable");
  }
  try {
    await clearRoomSessionForDepartureIfMatch(
      tabId as number,
      record,
      dependencies.roomDependencies?.roomSessionDependencies,
    );
  } catch {
    return roomDepartureRuntimeResponse("retryable");
  }
  return departure;
}

async function waitForAdmissionCompletion(
  completion: Promise<RoomAdmissionCompletion>,
  timeoutMs: number | undefined,
): Promise<RoomAdmissionCompletion | null> {
  const boundedTimeoutMs = Number.isFinite(timeoutMs)
    ? Math.max(0, Math.floor(timeoutMs as number))
    : ROOM_ADMISSION_DEPARTURE_SETTLE_TIMEOUT_MS;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  const timedOut = new Promise<null>((resolve) => {
    timeoutId = setTimeout(() => resolve(null), boundedTimeoutMs);
  });
  try {
    return await Promise.race([completion, timedOut]);
  } finally {
    if (timeoutId !== null) clearTimeout(timeoutId);
  }
}

export default defineBackground(() => {
  void startLanguageSync();
  if (ROOMS_PILOT) registerPopupRoomLaunch();
  void registerUninstallUrl();
  const installation = createInstallationSigners({
    get: () => storage.getItem(TRIAL_INSTALLATION_STORAGE_KEY),
    set: value => storage.setItem(TRIAL_INSTALLATION_STORAGE_KEY, value),
  });
  registerTrialInstallationBridge(installation.trial);
  registerPrimeLaunchBridge();
  registerPrimeRoomTransport();
  installPrimeMediaBackground();
  const free20 = createFree20AbuseClient({ baseUrl: WEB_HTTP_BASE, getSession: getStoredAuthTokens, refresh: refreshExtensionSession, sign: installation.free20 });
  const hostingDependencies = { getSession: getStoredAuthTokens, refresh: refreshExtensionSession, request: free20.request };
  registerWebsitePresence();
  registerOnboardingCheckoutBridge();
  const claimIntroduction = createIntroductionClaim(chrome.storage.local, chrome.storage.session);
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "ANIDACHI_HBOMAX_SAVED_METADATA") {
      void handleHboMaxSavedMetadata(sender).then(sendResponse, () => sendResponse(null));
      return true;
    }
    if (message?.type === "ANIDACHI_DISNEYPLUS_CATALOG_HANDOFF") {
      void handleDisneyPlusCatalogHandoff(message, sender).then(sendResponse, () => sendResponse(null));
      return true;
    }
    if (message?.type === PLAYER_INTRODUCTION_MESSAGE) {
      // Every release channel shares the same installation-local claim.
      if (
        sender.id !== chrome.runtime.id ||
        !Number.isInteger(sender.tab?.id)
      ) {
        sendResponse({ allowed: false });
      } else {
        void claimIntroduction().then(allowed => sendResponse({ allowed }));
      }
      return true;
    }
    if (message?.type === POPUP_HOST_INTRODUCTION_MESSAGE) {
      const tabId = sender.tab?.id;
      if (sender.id !== chrome.runtime.id || tabId === undefined ||
        !["remember", "claim", "progress", "finish"].includes(message.action) ||
        typeof message.roomId !== "string" || !message.roomId ||
        typeof message.owner !== "string" || !message.owner) {
        sendResponse({ allowed: false });
      } else {
        void claimIntroduction({ action: message.action, tabId, roomId: message.roomId, owner: message.owner, step: message.step })
          .then(result => sendResponse({ allowed: !!result, step: typeof result === "string" ? result : undefined }));
      }
      return true;
    }
    if (handleRoomSessionStorageRuntimeMessage(message, sender, sendResponse)) {
      return true;
    }

    const privilegedRoomResponse = dispatchPrivilegedRoomRuntimeMessage(message, sender, { roomDependencies: { request: free20.request } });
    if (privilegedRoomResponse) {
      void privilegedRoomResponse.then(
        sendResponse,
        (error) =>
          sendResponse({
            ok: false,
            error: error instanceof Error ? error.message : "Privileged overlay action failed",
          }),
      );
      return true;
    }

    if (message?.type === DISNEY_PORTRAIT_MESSAGE) {
      void observeDisneyPortraits(message.cards, sender, message.selected === true).then(() => sendResponse(null), () => sendResponse(null));
      return true;
    }
    if (isAuthMessage(message)) {
      void handleAuthMessage(message).then(sendResponse);
      return true;
    }

    if (isRoomQuotaStatusMessage(message)) {
      void handleRoomQuotaStatusMessage(message).then(sendResponse);
      return true;
    }

    if (isAccountHostingStatusMessage(message)) {
      void handleAccountHostingStatusMessage(message, hostingDependencies).then(sendResponse);
      return true;
    }
    if (isFree20WarningMessage(message)) {
      void handleFree20WarningMessage(message).then(sendResponse);
      return true;
    }
    if (isHostingAccessMessage(message)) {
      void handleHostingAccessMessage(message).then(sendResponse);
      return true;
    }

    if (isRoomInviteNotificationMessage(message)) {
      void handleRoomInviteNotificationMessage(message).then(sendResponse);
      return true;
    }

    if (isSocialHttpMessage(message)) {
      void handleSocialHttpMessage(message).then(sendResponse);
      return true;
    }

    if (isAccountInboxHttpMessage(message)) {
      void handleAccountInboxHttpMessage(message).then(sendResponse);
      return true;
    }

    if (isWatchHistoryMessage(message)) {
      void handleWatchHistoryHttpMessage(message, sender).then(sendResponse);
      return true;
    }

    if (isDiagnosticMessage(message)) {
      void handleDiagnosticMessage(message).then(sendResponse);
      return true;
    }

    return false;
  });

  chrome.cookies?.onChanged?.addListener((changeInfo) => {
    void handleWebsiteAuthCookieChange(changeInfo);
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes[AUTH_TOKENS_STORAGE_KEY]) return;
    const change = changes[AUTH_TOKENS_STORAGE_KEY];
    const previous = normalizeExtensionAuthTokens(change.oldValue);
    const next = normalizeExtensionAuthTokens(change.newValue);
    free20.onSessionChanged(next);
    void handleWatchHistoryAuthSessionChange(previous, next).catch(() => undefined);
    void handleAuthSessionChanged(
      previous,
      next,
    ).catch(() => undefined);
    void drainRoomDepartureRetries({ force: true }).catch(() => undefined);
  });

  workerScope().addEventListener("push", (event) => {
    event.waitUntil(handleRoomInvitePush(event).catch(() => undefined));
  });
  workerScope().addEventListener("online", () => {
    void restoreRoomInviteNotificationRetries().catch(() => undefined);
    void flushWatchHistoryInBackground().catch(() => undefined);
    void drainRoomDepartureRetries({ force: true }).catch(() => undefined);
  });

  chrome.notifications?.onClicked?.addListener((notificationId) => {
    void handleRoomInviteNotificationClick(notificationId).catch(() => undefined);
  });

  chrome.permissions.onRemoved.addListener((permissions) => {
    void handleRoomInviteNotificationPermissionRemoved(permissions).catch(() => undefined);
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === UNINSTALL_URL_REFRESH_ALARM) {
      void registerUninstallUrl({ force: true });
      return;
    }
    if (isRoomInviteNotificationRetryAlarm(alarm.name)) {
      void handleRoomInviteNotificationRetryAlarm(alarm.name).catch(() => undefined);
      return;
    }
    if (isRoomDepartureRetryAlarm(alarm.name)) {
      void handleRoomDepartureRetryAlarm(alarm.name).catch(() => undefined);
      return;
    }
    if (!isRoomInviteNotificationMaintenanceAlarm(alarm.name)) return;
    void reconcileRoomInviteNotifications({ notify: true }).catch(() => undefined);
  });

  // Every MV3 instantiation restores only existing work, without renewing its
  // retry budget. Keep this result for onStartup even if recovery just completed.
  const initialInviteRecovery = restoreRoomInviteNotificationRetries().catch(() => true);
  const reconcileStoredWebsiteSession = (notify: boolean) => {
    const inviteRecovery = Promise.all([
      initialInviteRecovery,
      restoreRoomInviteNotificationRetries().catch(() => true),
    ]);
    void reconcileWatchHistoryThenDrain(
      async () => {
        const [initialWork, currentWork] = await inviteRecovery;
        await reconcileExtensionSessionAgainstWebsite({ adoptIfMissing: false });
        // A saved silent registration must not become a startup OS alert. With
        // no saved work, retain the existing true browser-startup catch-up.
        if (!initialWork && !currentWork) await reconcileRoomInviteNotifications({ notify });
        await drainRoomDepartureRetries({ force: true });
      },
      flushWatchHistoryInBackground,
    )
      .catch(() => undefined);
  };
  void recoverClosedRoomTabs({
    depart: (tabId, expected) => handleRemovedRoomTab(tabId, {}, expected),
  }).catch(() => undefined);
  chrome.runtime.onStartup?.addListener(() => {
    void registerUninstallUrl({ force: true });
    reconcileStoredWebsiteSession(true);
  });
  chrome.runtime.onInstalled?.addListener(() => {
    void registerUninstallUrl();
    reconcileStoredWebsiteSession(false);
  });

  void createRoomInviteNotificationMaintenanceAlarm().catch(() => undefined);
  void drainRoomDepartureRetries().catch(() => undefined);

  chrome.tabs.onRemoved.addListener((tabId) => {
    void forgetDisneyPlusCatalogTab(tabId).catch(() => undefined);
    forgetWatchHistoryTab(tabId);
    void handleRemovedRoomTab(tabId).catch(() => undefined);
  });
  chrome.tabs.onUpdated?.addListener((tabId, changeInfo) => {
    if (changeInfo.url && isDisneyPlusProfileBoundary(changeInfo.url)) {
      void forgetDisneyPlusCatalogTab(tabId).catch(() => undefined);
    } else if (changeInfo.url) {
      void discardUnrelatedDisneyLaunch(tabId, changeInfo.url);
    }
    if (changeInfo.status === "loading") cancelWatchHistoryCatalogForTab(tabId);
  });
});

type BackgroundPushEvent = {
  data?: { text: () => string } | null;
  waitUntil: (promise: Promise<unknown>) => void;
};

function workerScope(): {
  addEventListener: {
    (type: "push", listener: (event: BackgroundPushEvent) => void): void;
    (type: "online", listener: () => void): void;
  };
} {
  return self as unknown as {
    addEventListener: {
      (type: "push", listener: (event: BackgroundPushEvent) => void): void;
      (type: "online", listener: () => void): void;
    };
  };
}
