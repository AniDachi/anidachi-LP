import { continueGuestEpisode, navigateToGuestPlayback } from "./guest-playback-navigation";
import { bindHboMaxGuestExit, isHboMaxPlayerStarting } from "./source-adapters/hbomax/navigation";
import { observeHboMaxRoomSource, clearHboMaxRoomSource } from "./source-adapters/hbomax/metadata";
import { readCurrentResourceDisplay, type CurrentResourceDisplay } from "./current-resource-display";
import { readHistoryRecordingEnabled } from "./history-recording-choice";
import { takePersonalHistoryResume, applyPersonalHistoryResume } from "./watch-history-resume";
import { canonicalizeRoomSourceUrl, primeDomainFamily } from "@anidachi/protocol";
import type { PrimeLaunchHandoff } from "./prime-launch-capture";
import { hasLivePrimeRoomSession, PrimeRoomClient, retireUnattachedPrimeRoom } from "./prime-room-client";
import { readLiveRoomCode } from "./live-room-code";
import type { LivePrimeRoomSession } from "./prime-room-contract";
import { useSyncExternalStore } from "react";
import { type captureHboLobbyInvite, ROOMS_PILOT, popupRoomProvider, lobbyRoomFromUrl, getPopupCreate, popupRoomInvite, setPopupCreate, subscribePopupCreate } from "./popup-room-launch";
import { catalogPlayerProvider, catalogRoomProvider, catalogWatchDestination, renderedHboMaxWatchUrl, catalogWatchSource, supportsCatalogReturn, supportsCatalogRoom } from "./catalog-room-routes";
import { followPrimeRoom, returnToPrimePlayer } from "./prime-launch-client";
import { PrimeBrowsingRoom, PrimeHostVisit } from "./source-adapters/primevideo/browsing-room";
import { observeDisneyPlusRoomSource, clearDisneyPlusRoomSource } from "./source-adapters/disneyplus/metadata";
import { finishDisneyRoomReturn, returnToDisneyPlayer } from "./source-adapters/disneyplus/room-return";
import { disneyPlusWatchId } from "./source-adapters/disneyplus/url";
import type {
	ClientEvent,
	P2PSignal,
	Participant,
	PlaybackState,
	ReactionEvent,
	RoomCapabilities,
	RoomMediaCapabilities,
	RoomMediaSnapshot,
	RoomUsageSummary,
	ServerEvent,
	WatchSourceDescriptor,
} from "@anidachi/protocol";
import {
	ArrowUpRight,
	CircleHelp,
	Mic,
	Play,
	RefreshCw,
	SendHorizontal,
	Settings2,
	SmilePlus,
	X,
} from "lucide-react";
import type {
	CSSProperties,
	FormEvent,
	PointerEvent,
	KeyboardEvent as ReactKeyboardEvent,
	MouseEvent as ReactMouseEvent,
	WheelEvent as ReactWheelEvent,
	SyntheticEvent,
} from "react";
import {
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useReducer,
	useRef,
	useState,
} from "react";
import { storage } from "wxt/utils/storage";
import { GuestViewing } from "./guest-viewing";
import { WatchTogetherTab } from "./watch-together-tab";
import { useActiveAdapterPlayback } from "./active-adapter-playback";
import { CapsuleFriendsPanel, createCapsuleFriendLinkCache } from "./capsule-friends-panel";
import { subscribeToAccountInboxForUser, accountInboxSocialSignature } from "./account-inbox-cache";
import { AnidachiLogoMark } from "./anidachi-logo-mark";
import { PlayerOnboarding } from "./player-onboarding";
import { POPUP_HOST_INTRODUCTION_MESSAGE } from "./player-onboarding-storage";
import { AUTH_TOKENS_KEY, extensionAuthSessionKey as roomAuthSessionKey, normalizeExtensionAuthTokens, type AuthenticatedUser, type ExtensionAuthTokens } from "./auth-tokens";
import { ANIDACHI_BUILD_ID, WEB_HTTP_BASE } from "./constants";
import { CurrentResourcePanel } from "./current-resource-panel";
import { ANIDACHI_EMOJI_CATALOG } from "./emoji-catalog";
import {
	clearDebugLog,
	getCompactDebugLogText,
	getDebugEntryCount,
	getDebugLogText,
	logDebug,
	playerOverlayGeometryDebugSnapshot,
	roomEventDebugSnapshot,
	videoDebugSnapshot,
} from "./debug-log";
import {
	clearDiagnosticsFromPage,
	type DiagnosticMode,
	saveDiagnosticsFromPage,
} from "./diagnostic-log";
import {
	HOLD_FIRE_SUPER_REACTION_EXPERIMENT,
	normalizeExperimentFlag,
} from "./experiments";
import { type CameraBubbleVideo, useGhostCam } from "./ghost-cam";
import { PrimeCameraTile, PrimeDevicePermissionPrompt } from "./prime-media-session";
import { primeMediaBridge } from "./prime-room-media-types";
import {
	getHotkeyAction,
	isFireReactionReleaseEvent,
	isPushToTalkReleaseEvent,
	shouldCaptureReactionShortcutEvent,
	shouldStopVoiceTalkOnWindowBlur,
} from "./hotkeys";
import { registerOverlayKeyboardHandlers } from "./overlay-keyboard-router";
import { attachAndPlayVideoElement } from "./media-element-playback";
import type {
	IncomingP2PSignal,
	RoomSendDisposition,
	SignalingTransportReady,
} from "./media-types";
import { installComposerQuietRelease } from "./message-composer-quiet-release";
import {
	ANIDACHI_COMPOSER_OPEN_ATTR,
	ANIDACHI_MESSAGE_COMPOSER_DISMISS_EVENT,
	ANIDACHI_MESSAGE_COMPOSER_SHORTCUT_EVENT,
	ANIDACHI_MESSAGE_COMPOSER_SUBMIT_EVENT,
	isMessageComposerShortcutEvent,
} from "./message-composer-events";
import {
	isWithinOverlayHotkeyBoundary,
	overlayHotkeyBoundaryProps,
	overlayInteractionBoundaryProps,
	overlayPointerBoundaryProps,
} from "./overlay-interaction-boundary";
import { InterfaceSettingsPanel } from "./overlay-interface-settings";
import {
	getOverlayChromePlacement,
	shouldShowCameraStack,
} from "./overlay-layout";
import { OverlayLayoutEditor } from "./overlay-layout-editor";
import {
	type OverlayLayoutContext,
	resolveOverlayLayout,
} from "./overlay-layout-engine";
import { OverlayLayoutGhostPreview } from "./overlay-layout-ghost-preview";
import {
	getDefaultOverlayLayoutDefinition,
	normalizeOverlayLayoutDefinition,
	OVERLAY_LAYOUT_MAX_MESSAGES,
	OVERLAY_LAYOUT_STORAGE_KEY_V2,
	OVERLAY_LAYOUT_STORAGE_VERSION,
	type OverlayLayoutDefinition,
	parseOverlayLayoutPreferencesV2,
} from "./overlay-layout-model";
import {
	createOverlayLayoutRuntimeContext,
	getCameraInteractionCorridor,
	getOverlayLayoutCameraSlotCount,
	getOverlayLayoutRuntimeStyles,
	getRoomRailBottomInsetPx,
	getRoomRailRuntimeStyles,
	mergeMaximumPlayerOverlayInsets,
} from "./overlay-layout-runtime";
import {
	DEFAULT_LOCAL_CAMERA_ENABLED,
	getCameraEnabledForRoomConnection,
	getP2PMediaSessionState,
} from "./overlay-media-session";
import {
	shouldDismissOverlayPanel,
	waitForOverlayPaint,
} from "./overlay-panel-interaction";
import {
	ACTIVE_ROOM_CONFLICT_MESSAGE,
	copyRoomInviteText,
	getPrimaryRoomActionKind,
	getPrimaryRoomActionLabel,
	ROOM_ACTION_FEEDBACK_DURATION_MS,
	ROOM_END_CONFIRMATION_DURATION_MS,
	type RoomActionFeedback,
	shouldConfirmRoomEnd,
} from "./overlay-room-action-feedback";
import { RoomDefaultsSettingsPanel } from "./overlay-room-defaults";
import { RoomPeopleSection } from "./overlay-room-media-controls";
import { RoomRail } from "./overlay-room-rail";
import { useOverlayUnmountCleanup } from "./overlay-unmount-cleanup";
import {
	createVoiceSessionState,
	getVoiceIndicatorParticipantIds,
	isVoiceSessionPublishing,
	reduceVoiceSession,
	shouldResetPersistedOpenMicAfterMediaSeatLoss,
} from "./overlay-voice-session";
import { PanelRoomActions, PanelTimeCounter, ROOM_START_PRESENTATION_TIMEOUT_MS, type PanelStartingTime } from "./panel-room-actions";
import { PanelAccountTitle } from "./panel-account-title";
import { ProfilePlansLink } from "./profile-plans-link";
import { attachCatalogPillDrag, catalogPillPlacement } from "./catalog-pill-drag";
import { PanelMediaControls } from "./panel-media-controls";
import { ParticipantAudioContourControl } from "./participant-audio-controls";
import { PlaybackSyncController } from "./playback-sync-controller";
import {
	isTrustedOverlayActionEvent,
	type PrivilegedOverlayContext,
	requestPrivilegedOverlayAction,
	requestQuotaRoomEnd,
} from "./privileged-overlay-intent";
import {
	REACTION_IDENTITY_CUE_DURATION_MS,
	REACTION_VISIBLE_DURATION_MS,
	ReactionPop,
} from "./reaction-pop";
import { ReactionShortcutEditor } from "./reaction-shortcut-editor";
import {
	parseReactionsEnabled,
	REACTIONS_ENABLED_STORAGE_KEY,
} from "./reaction-shortcuts";
import {
	connectWebsiteRoom,
	createRoom,
	isActiveRoomConflictError,
	isHostingSubscriptionRequiredError,
	isQuotaExhaustedError,
	isTerminalRoomJoinError,
	ROOM_ENDED_CLOSE_CODE,
	ROOM_FULL_CLOSE_CODE,
	ROOM_SESSION_TAKEN_OVER_CLOSE_CODE,
	RoomClient,
	type RoomAdmissionHandoff,
	type RoomConnectionStatus,
	type RoomQuotaSummary,
} from "./room-client";
import {
	confirmExplicitRoomDeparture,
	requestCurrentRoomDeparture,
} from "./room-departure";
import {
	mergeRoomInviteTargetStatus,
	type RoomInviteTargetStatus,
	roomInviteEligibleRecipientIds,
	roomInviteTargetStatuses,
} from "./room-invite-target-status";
import { FreeQuotaNotice } from "./free-quota-notice";
import { HostingPaywall } from "./hosting-paywall";
import { useHostingAccess } from "./use-hosting-access";
import { useAccountHostingStatus } from "./use-account-hosting-status";
import { useRoomClosingPresentation } from "./use-room-closing-presentation";
import { requestPlayerRoomDeparture } from "./player-room-departure";
import { RoomHostingTime } from "./room-hosting-time";
import { useRoomHostingTime } from "./use-room-hosting-time";
import { useFree20Warning } from "./use-free20-warning";
import { Free20WarningNotice } from "./free20-warning-notice";
import { useCapsuleNoticePresentation } from "./use-capsule-notice-presentation";
import { useFreeQuotaNotice, type QuotaExhaustion } from "./use-free-quota-notice";
import {
	applyRoomUsageSnapshot,
  acceptAuthoritativeQuota,
  authoritativeQuotaRemainingSeconds,
  type AuthoritativeQuotaAnchor,
	roomQuotaRemainingSeconds,
} from "./room-quota-display";
import {
	selectVoiceRailParticipants,
	shouldRenderRoomRail,
} from "./room-rail-intent";
import { getRoomReconnectDelayMs } from "./room-reconnect";
import {
	captureRoomSessionIdentity,
	clearRoomSessionRecoveryHint,
	clearRoomSession,
	clearRoomSessionDepartureIfMatch,
	discardPreparedRoomSession,
	loadRoomMediaDefaults,
	migrateLegacyRoomSession,
	prepareRoomSession,
	rememberRoomSessionRecoveryHint,
	roomSessionIdentityMatches,
	setRoomFollowing,
	type RoomSessionIdentity,
	type RoomSessionRecord,
	updateRoomSessionCameraEnabled,
	updateRoomSessionVoiceMode,
} from "./room-session-storage";
import { acquireRoomTabLock, releaseRoomTabLock } from "./room-tab-lock";
import { buildRoomShareableUrl } from "./room-url";
import {
	DEFAULT_SETTINGS_PANEL_CATEGORY,
	SETTINGS_PANEL_CATEGORIES,
	type SettingsPanelCategory,
} from "./settings-panel-navigation";
import { adoptWebsiteSessionWithRetry } from "./silent-session-adoption";
import {
	type CreateRoomInviteInput,
	createFriendInviteLink,
	createRoomInvite,
	type FriendGroup,
	type FriendListItem,
	type InviteTargets,
	listInviteTargets,
	requestRoomCode,
	listRoomInvites,
} from "./social-client";
import type { HistoryObservation } from "./source-adapters/core/history-policy";
import {
	arePlayerOverlayGeometriesEqual,
	DEFAULT_PLAYER_OVERLAY_GEOMETRY,
	normalizePlayerOverlayGeometry,
	type PlayerOverlayGeometry,
	type PlayerOverlayInsets,
} from "./source-adapters/core/overlay-geometry";
import { ensureSourceForProvider } from "./source-adapters/core/source-navigation";
import type {
	SourceProvider,
	VideoAdapter,
} from "./source-adapters/core/types";
import { getDefinitionForProvider } from "./source-adapters/registry";
import { createWatchHistoryPageResolver } from "./watch-history-catalog";
import { parseWatchHistoryLocalEvent } from "./watch-history-outbox";
import { overlayStyles } from "./styles";
import { useTopBubbleReveal } from "./top-bubble-reveal";
import { useCameraInteractionLock } from "./use-camera-interaction-lock";
import { useInterfacePreferences } from "./use-interface-preferences";
import { useReactionShortcuts } from "./use-reaction-shortcuts";
import { useRoomJoinDefaults } from "./use-room-join-defaults";
import {
	authErrorMessage,
	type CurrentParticipantResult,
	createCurrentParticipant,
	EXTENSION_CONTEXT_INVALIDATED_MESSAGE,
	isExtensionContextInvalidatedError,
	signInAndCreateParticipant,
	trySilentSignIn,
} from "./user-identity";
import {
	getDefaultParticipantAudioPreference,
	getDefaultVoiceAudioPreferences,
	type ParticipantAudioPreference,
	parseVoiceAudioPreferences,
	resolveVoiceAudioPreferencesForListener,
	updateParticipantAudioPreference,
	type VoiceAudioPreferences,
	voiceAudioPreferencesStorageKeyForUser,
} from "./voice-audio-preferences";
import {
	createWatchHistoryContentReconnectMessage,
	parseWatchHistoryBootstrapData,
	requestWatchHistory,
	type WatchHistoryCaptureResult,
} from "./watch-history-client";
import {
	createWatchHistoryController,
	type WatchHistoryController,
} from "./watch-history-controller";
import { bindWatchHistoryPlaybackListeners } from "./watch-history-listeners";
import { bindWatchHistoryPreferenceListener } from "./watch-history-preference-listener";
import {
	resolveWatchHistoryRuntimeGate,
	shouldRefreshWatchHistoryAuthority,
	invalidateWatchHistoryOnAuthStorageChange,
} from "./watch-history-runtime-policy";

interface OverlayAppProps {
	adapter: VideoAdapter;
	adapterActive?: boolean;
	primeBrowsing?: boolean;
	onPrimeRoomChange?: (roomId: string | null) => void;
	onPrimeRestoreLost?: () => void;
	initialPrimeRoom?: LivePrimeRoomSession;
	initialLobbyInvite?: ReturnType<typeof captureHboLobbyInvite>;
	preservePrimeRoomOnUnmount?: () => boolean;
	onPrimeClose?: () => void;
	initialPrimeLaunch?: PrimeLaunchHandoff | null;
}

interface CatchUpState {
	expectedTime: number;
	drift: number;
}

type FireChargePhase = "charging" | "ready";

interface FireChargeState {
	participantId: string;
	phase: FireChargePhase;
}

interface FireHoldState {
	cleanup: () => void;
	delayTimerId: number;
	participantId: string;
	readyTimerId: number;
	startedAt: number;
}

type ChatDisplayMode = "live" | "history";

interface SettingsRailDragState {
	dragging: boolean;
	pointerId: number;
	startScrollLeft: number;
	startX: number;
	startY: number;
}

interface LiveChatMessage {
	id: string;
	reaction: ReactionEvent;
}

interface VisibleReaction {
	laneIndex: number;
	reaction: ReactionEvent;
}

const MAX_VISIBLE_REACTIONS_PER_PARTICIPANT = 8;
const MAX_VISIBLE_REACTIONS_TOTAL = 24;

function nextAvailableReactionLane(
	visibleReactions: readonly VisibleReaction[],
	participantId: string,
): number {
	const occupiedLanes = new Set(
		visibleReactions
			.filter((item) => item.reaction.userId === participantId)
			.map((item) => item.laneIndex),
	);
	let laneIndex = 0;
	while (occupiedLanes.has(laneIndex)) {
		laneIndex += 1;
	}
	return laneIndex;
}

function appendVisibleReaction(
	visibleReactions: readonly VisibleReaction[],
	reaction: ReactionEvent,
): VisibleReaction[] {
	const next = [
		...visibleReactions,
		{
			laneIndex: nextAvailableReactionLane(visibleReactions, reaction.userId),
			reaction,
		},
	];
	let participantOverflow =
		next.filter((item) => item.reaction.userId === reaction.userId).length -
		MAX_VISIBLE_REACTIONS_PER_PARTICIPANT;
	const participantBounded = next.filter((item) => {
		if (participantOverflow > 0 && item.reaction.userId === reaction.userId) {
			participantOverflow -= 1;
			return false;
		}
		return true;
	});

	return participantBounded.slice(-MAX_VISIBLE_REACTIONS_TOTAL);
}

interface OverlayViewportSize {
	width: number;
	height: number;
}

type InviteNoticeTone = "error" | "info" | "success";

interface InvitePanelNotice {
	readonly message: string;
	readonly tone: InviteNoticeTone;
}

const CHAT_DISPLAY_MODE_STORAGE_KEY = "local:chatDisplayMode";
const DEFAULT_CHAT_DISPLAY_MODE: ChatDisplayMode = "live";
const LIVE_CHAT_MESSAGE_TTL_MS = 9000;
const LIVE_CHAT_MAX_MESSAGES = OVERLAY_LAYOUT_MAX_MESSAGES;
const CHAT_HISTORY_MAX_MESSAGES = 80;
const SETTINGS_RAIL_DRAG_THRESHOLD_PX = 9;
const SETTINGS_RAIL_HORIZONTAL_INTENT_RATIO = 1.2;
export const TRANSIENT_PANEL_NOTICE_DURATION_MS = 3000;
const INVITE_NOTICE_DURATION_MS: Readonly<Record<InviteNoticeTone, number>> = {
	error: 4500,
	info: 3000,
	success: 3000,
};
const LIVE_CHAT_NAME_COLORS = [
	"#c4a7ff",
	"#7dd3fc",
	"#f9a8d4",
	"#86efac",
	"#fcd34d",
	"#fca5a5",
] as const;
const FIRE_REACTION_EMOJI = HOLD_FIRE_SUPER_REACTION_EXPERIMENT.emoji;
const FIRE_SUPER_EFFECT = HOLD_FIRE_SUPER_REACTION_EXPERIMENT.effect;
const FIRE_SUPER_REACTION_MARKER =
	HOLD_FIRE_SUPER_REACTION_EXPERIMENT.transportMarker;
const FIRE_SUPER_DELAY_MS = HOLD_FIRE_SUPER_REACTION_EXPERIMENT.revealDelayMs;
const FIRE_SUPER_CHARGE_MS = HOLD_FIRE_SUPER_REACTION_EXPERIMENT.chargeMs;
const FIRE_SUPER_TOTAL_MS = FIRE_SUPER_DELAY_MS + FIRE_SUPER_CHARGE_MS;
const NUKE_SPARKS = Array.from({ length: 12 }, (_, index) => index);

export function usePlayerOverlayGeometry(
	adapter: VideoAdapter,
	adapterActive = true,
): PlayerOverlayGeometry {
	const [geometry, setGeometry] = useState(() =>
		normalizePlayerOverlayGeometry(adapter.getOverlayGeometry()),
	);
	const geometryRef = useRef(geometry);
	const geometryEffectStartedRef = useRef(false);

	useEffect(() => {
		let disposed = false;
		let unsubscribed = false;
		const isInitialEffect = !geometryEffectStartedRef.current;
		geometryEffectStartedRef.current = true;

		const applyGeometry = (
			candidate: PlayerOverlayGeometry,
			shouldLog = true,
		) => {
			if (disposed) {
				return;
			}

			const normalized = normalizePlayerOverlayGeometry(candidate);
			if (arePlayerOverlayGeometriesEqual(geometryRef.current, normalized)) {
				return;
			}

			geometryRef.current = normalized;
			setGeometry(normalized);
			if (shouldLog) {
				logDebug(
					"overlay.geometry",
					"changed",
					playerOverlayGeometryDebugSnapshot(adapter.id, normalized),
				);
			}
		};

		applyGeometry(adapter.getOverlayGeometry(), !isInitialEffect);
		if (!adapterActive) {
			return () => {
				disposed = true;
			};
		}

		const unsubscribe = adapter.subscribeOverlayGeometry(applyGeometry);
		return () => {
			disposed = true;
			if (unsubscribed) {
				return;
			}
			unsubscribed = true;
			unsubscribe();
		};
	}, [adapter, adapterActive]);

	return geometry;
}

export async function runOverlayPrivilegedAction(
	event: { nativeEvent?: { isTrusted?: unknown } },
	action: "sign-out" | "end-room",
	context: PrivilegedOverlayContext,
	afterApproval: () => Promise<void> | void,
): Promise<void> {
	await requestPrivilegedOverlayAction(event, action, context);
	await afterApproval();
}

function requiresPlayableRoomSource(provider: VideoAdapter["provider"]) {
	return provider === "primevideo" || provider === "hbomax";
}

export function OverlayApp({ adapter, adapterActive = true, initialPrimeLaunch, initialPrimeRoom, initialLobbyInvite, primeBrowsing = false, onPrimeRoomChange, onPrimeClose, onPrimeRestoreLost, preservePrimeRoomOnUnmount }: OverlayAppProps) {
	const lobbyInvite = useRef(initialLobbyInvite);
	const readLobbyRoom = useCallback(() => lobbyInvite.current?.read(location.href) ?? lobbyRoomFromUrl(location.href), []);
	const popupCreate = useSyncExternalStore(subscribePopupCreate, getPopupCreate, () => null);
	const disneyPlayer = adapter.provider === "disneyplus" && !primeBrowsing;
	const disneyCatalog = adapter.provider === "disneyplus" && primeBrowsing;
	const initialPrimeLaunchRef = useRef(initialPrimeLaunch ?? null);
	const primeRestoreAttempted = useRef(false);
	const activePlayer = useRef<VideoAdapter | null>(adapter);
	activePlayer.current = adapter;
	const capturedPrimeRestoreOwnerRef = useRef<string | null>(null);
	const attemptedPrimeInviteRef = useRef<PrimeLaunchHandoff | null>(null);
	const [failedPrimeInvite, setFailedPrimeInvite] = useState<PrimeLaunchHandoff | null>(null);
	const playerCloseEpochRef = useRef(0);
	const playerRoomClosedRef = useRef(false);
	const playerDepartureRef = useRef<{ record: RoomSessionRecord; login: string | null } | null>(null);
	const quickReactionsHelpId = useId();
	const [roomClient] = useState(() => supportsCatalogRoom(adapter.provider) &&
		((adapter.provider !== "crunchyroll" && adapter.provider !== "youtube" && adapter.provider !== "disneyplus" && adapter.provider !== "hbomax") ||
			(window.top === window && catalogRoomProvider(location.href) === adapter.provider)) &&
		typeof chrome !== "undefined" && typeof chrome.runtime?.connect === "function"
		? new PrimeRoomClient() : new RoomClient());
	const clientRef = useRef(roomClient);
	const adapterActiveRef = useRef(adapterActive);
	adapterActiveRef.current = adapterActive;
	const [catalogFollow] = useState(() => new PrimeBrowsingRoom());
	const [catalogReturnUrl, setCatalogReturnUrl] = useState<string | null>(null);
	const pendingCatalogPlayback = useRef<{ roomId: string; state: PlaybackState; source?: WatchSourceDescriptor } | null>(null);
	const restoringBaseline = useRef(initialPrimeRoom);
	const [primeVisit] = useState(() => new PrimeHostVisit(Boolean(initialPrimeRoom)));
	const browseMode = useRef(primeBrowsing);
	browseMode.current = primeBrowsing;
	useLayoutEffect(() => {
		if (!supportsCatalogRoom(adapter.provider)) return;
		const currentRoom = roomIdRef.current;
		if (!currentRoom) return;
		catalogFollow.setRoom(currentRoom);
		if (primeBrowsing) {
			const pause = primeVisit.close(currentRoom);
			if (pause) clientRef.current.send(pause);
		}
		catalogFollow.setBrowsing(primeBrowsing);
		if (roomClient instanceof PrimeRoomClient)
			roomClient.setBrowsingBaseline(primeBrowsing ? catalogFollow.getBaseline() : null);
	}, [adapter.provider, primeBrowsing, catalogFollow, primeVisit, roomClient]);
	useEffect(() => () => catalogFollow.setRoom(null), [catalogFollow]);
	const flameTimersRef = useRef<Record<string, number | undefined>>({});
	const fireHoldRef = useRef<FireHoldState | null>(null);
	const liveChatTimersRef = useRef<Record<string, number | undefined>>({});
	const reactionIdentityCueTimersRef = useRef(new Map<string, number>());
	const reactionVisibleTimersRef = useRef(new Map<string, number>());
	const handledP2PSignalIdsRef = useRef(new Set<string>());
	const lastSeenP2PServerSeqRef = useRef(0);
	const p2pSignalSequenceRef = useRef(0);
	const connectionGenerationRef = useRef(0);
	const roomGenerationRef = useRef(0);
	const sourceGenerationRef = useRef(0);
	const roomSourceProviderRef = useRef<SourceProvider | null>(null);
	const roomReconnectAttemptRef = useRef(0);
	const roomReconnectInFlightRef = useRef(false);
	const roomReconnectSuppressedRef = useRef(false);
	const roomReconnectTimerRef = useRef<number | null>(null);
	const messageComposerFormRef = useRef<HTMLFormElement | null>(null);
	const messageComposerInputRef = useRef<HTMLInputElement | null>(null);
	const miniPanelRef = useRef<HTMLElement | null>(null);
	const overlayRootRef = useRef<HTMLDivElement | null>(null);
	const cameraStackRef = useRef<HTMLDivElement | null>(null);
	const topBubbleRef = useRef<HTMLButtonElement | null>(null);
	const catalogDockRef = useRef<HTMLSpanElement>(null);
	const roomActionFeedbackTimerRef = useRef<number | null>(null);
	const transientPanelNoticeTimerRef = useRef<number | null>(null);
	const inviteNoticeTimerRef = useRef<number | null>(null);
	const roomEndConfirmationTimerRef = useRef<number | null>(null);
	const authUserIdRef = useRef<string | null>(null);
	const authUserIdInitializedRef = useRef(false);
	const authGenerationRef = useRef(0);
	const roomAuthSessionKeyRef = useRef<string | null>(null);
	const authSessionKeyRef = useRef<string | null>(null);
	const [participant, setParticipant] = useState<Participant | null>(null);
	const [identityLoaded, setIdentityLoaded] = useState(false);
	const [authAuthenticated, setAuthAuthenticated] = useState(false);
	const [authAccessToken, setAuthAccessToken] = useState<string | null>(null);
	const [authRevision, setAuthRevision] = useState<string | null>(null);
	const [authSessionKey, setAuthSessionKey] = useState<string | null>(null);
	const [accountUser, setAccountUser] = useState<AuthenticatedUser | null>(
		null,
	);
	const [loadedVoiceAudioPreferences, setLoadedVoiceAudioPreferences] =
		useState<{
			listenerUserId: string | null;
			preferences: VoiceAudioPreferences;
		}>(() => ({
			listenerUserId: null,
			preferences: getDefaultVoiceAudioPreferences(),
		}));
	const loadedVoiceAudioPreferencesRef = useRef(loadedVoiceAudioPreferences);
	const pendingVoiceAudioPreferencesWriteRef = useRef<{
		key: `local:${string}`;
		preferences: VoiceAudioPreferences;
	} | null>(null);
	const voiceAudioPreferencesWriteTimerRef = useRef<number | null>(null);
	const [authBusy, setAuthBusy] = useState(false);
	const [authMessage, setAuthMessage] = useState<string | null>(null);
	const [roomSessionLoadError, setRoomSessionLoadError] = useState<{ ownerUserId: string | null; message: string } | null>(null);
	const [roomTerminalMessage, setRoomTerminalMessage] = useState<string | null>(null);
	const roomActionMessage = authMessage ?? (roomSessionLoadError?.ownerUserId === (participant?.id ?? null) ? roomSessionLoadError.message : null) ?? roomTerminalMessage;
	const [hostingRequiredOwner, setHostingRequiredOwner] = useState<string | null>(null);
	const [hostingPaywallOpen, setHostingPaywallOpen] = useState(false);
	const [transientPanelNotice, setTransientPanelNotice] = useState<
		string | null
	>(null);
	const [extensionContextInvalidated, setExtensionContextInvalidated] =
		useState(false);
	const [storedRoomSession, setStoredRoomSession] =
		useState<RoomSessionRecord | null>(null);
	// Keep the creation response in this attachment only, outside persisted tab state.
	const reservedCode = useRef<{
		login: string | null;
		session: RoomSessionIdentity;
		code: string;
	} | null>(null);
	const [roomSessionLoadedForUserId, setRoomSessionLoadedForUserId] = useState<
		string | null | undefined
	>(undefined);
	const [roomId, setRoomId] = useState<string | null>(null);
	const [privilegedRoomAuthority, setPrivilegedRoomAuthority] =
		useState<PrivilegedOverlayContext | null>(null);
	const [roomToken, setRoomToken] = useState<string | null>(null);
	const [roomShareableLink, setRoomShareableLink] = useState<string | null>(
		null,
	);
	const [roomQuota, setRoomQuota] = useState<RoomQuotaSummary | null>(null);
	const [roomUsage, setRoomUsage] = useState<RoomUsageSummary | null>(null);
	const roomQuotaRef = useRef<RoomQuotaSummary | null>(null);
	const roomUsageRef = useRef<RoomUsageSummary | null>(null);
  const [authoritativeQuota, setAuthoritativeQuota] = useState<AuthoritativeQuotaAnchor | null>(null);
  const authoritativeQuotaRef = useRef<AuthoritativeQuotaAnchor | null>(null);
  const roomEventOwnerRef = useRef<object | null>(null);
	const [roomCapabilities, setRoomCapabilities] =
		useState<RoomCapabilities | RoomMediaCapabilities | null>(null);
	const [roomMediaSnapshot, setRoomMediaSnapshot] = useState<RoomMediaSnapshot | null>(null);
	const announcedRoomClosingRef = useRef<string | null>(null);
	const [, setMediaRevision] = useState(0);
	const [quotaDisplayTick, setQuotaDisplayTick] = useState(0);
	const [hostingTimeClock] = useState(() => new RoomHostingTime());
	const [, renderHostingTime] = useState(0);
	const quotaMeteredMsRef = useRef(0);
	const quotaTickAtRef = useRef<number | null>(null);
	const quotaEndTriggeredRef = useRef(false);
	const createRequestIdRef = useRef<string | null>(null);
	const [participants, setParticipants] = useState<Participant[]>([]);
	const [status, setStatus] = useState<RoomConnectionStatus>("idle");
	const [panelOpen, setPanelOpen] = useState(false);
	const [introductionActive, setIntroductionActive] = useState(false);
	const [popupTourRoom, setPopupTourRoom] = useState<string | null>(null);
	const [messageComposerOpen, setMessageComposerOpen] = useState(false);
	const [roomCreatePending, setRoomCreatePending] = useState(false);
	const [roomStartPending, setRoomStartPending] = useState(false);
	const [roomJoinAttempt, setRoomJoinAttempt] = useState<{
		roomId: string; ownerUserId: string | null; sequence: number; pending: boolean;
		startedAt: number; presentationExpired: boolean;
	} | null>(null);
	const pendingStartBalanceLogin = useRef<string | null>(null);
	const [roomStartTime, setRoomStartTime] = useState<(PanelStartingTime & { sessionKey: string | null; roomId: string | null }) | null>(null);
	const [roomEndConfirmationPending, setRoomEndConfirmationPending] =
		useState(false);
	const [roomEndPending, setRoomEndPending] = useState(false);
	const [roomSettlementRevision, setRoomSettlementRevision] = useState(0);
	const [roomLeavePending, setRoomLeavePending] = useState(false);
	const [roomActionFeedback, setRoomActionFeedback] =
		useState<RoomActionFeedback | null>(null);
	const [settingsPanelCategory, setSettingsPanelCategory] =
		useState<SettingsPanelCategory>(DEFAULT_SETTINGS_PANEL_CATEGORY);
	const [settingsRailDragging, setSettingsRailDragging] = useState(false);
	const [settingsRailOverflow, setSettingsRailOverflow] = useState({
		left: false,
		right: false,
	});
	const [appliedOverlayLayout, setAppliedOverlayLayout] =
		useState<OverlayLayoutDefinition>(() =>
			getDefaultOverlayLayoutDefinition(),
		);
	const [previewOverlayLayout, setPreviewOverlayLayout] =
		useState<OverlayLayoutDefinition | null>(null);
	const [overlayViewportSize, setOverlayViewportSize] =
		useState<OverlayViewportSize>(() => ({
			height: 0,
			width: 0,
		}));
	const [invitePanelOpen, setInvitePanelOpen] = useState(false);
	const [inviteTargets, setInviteTargets] = useState<InviteTargets | null>(
		null,
	);
	const [inviteTargetsLoading, setInviteTargetsLoading] = useState(false);
	const [inviteSendingTargets, setInviteSendingTargets] = useState<
		ReadonlyMap<string, readonly string[]>
	>(() => new Map());
	const inviteSendLocksRef = useRef(
		new Map<string, { id: string; recipients: string[] }>(),
	);
	const [inviteFailedTargets, setInviteFailedTargets] = useState<
		ReadonlySet<string>
	>(() => new Set());
	const inviteTargetsRequestEpochRef = useRef(0);
	const [inviteNotice, setInviteNotice] = useState<InvitePanelNotice | null>(
		null,
	);
	const [inviteTargetStatuses, setInviteTargetStatuses] = useState<
		ReadonlyMap<string, RoomInviteTargetStatus>
	>(() => new Map());
	const inviteActionIdsRef = useRef(new Map<string, string>());
	const inviteStatusRequestEpochRef = useRef(0);
	const inviteStatusMembershipRef = useRef({
		roomId: null as string | null,
		userIdentity: "",
		ready: false,
	});
	const [messageComposerGuardActive, setMessageComposerGuardActive] =
		useState(false);
	const [messageComposerEmojiOpen, setMessageComposerEmojiOpen] =
		useState(false);
	const [messageComposerText, setMessageComposerText] = useState("");
	const [camsEnabled, setCamsEnabled] = useState(DEFAULT_LOCAL_CAMERA_ENABLED);
	const [reactionsEnabled, setReactionsEnabled] = useState(true);
	const reactionsPreferenceRevisionRef = useRef(0);
	const [
		experimentalSuperReactionsEnabled,
		setExperimentalSuperReactionsEnabled,
	] = useState(HOLD_FIRE_SUPER_REACTION_EXPERIMENT.defaultEnabled);
	const [chatDisplayMode, setChatDisplayMode] = useState<ChatDisplayMode>(
		DEFAULT_CHAT_DISPLAY_MODE,
	);
	const socialVisible = true;
	const measuredPlayerGeometry = usePlayerOverlayGeometry(adapter, adapterActive);
	const playerOverlayGeometry = disneyCatalog ? DEFAULT_PLAYER_OVERLAY_GEOMETRY : measuredPlayerGeometry;
	const [maximumObservedPlayerSafeInsets, setMaximumObservedPlayerSafeInsets] =
		useState<PlayerOverlayInsets>(() => ({
			bottomPx: 0,
			leftPx: 0,
			rightPx: 0,
			topPx: 0,
		}));
	const cameraInteractionPlayerSafeInsets =
		playerOverlayGeometry.controlsVisible
			? mergeMaximumPlayerOverlayInsets(
					maximumObservedPlayerSafeInsets,
					playerOverlayGeometry.safeInsets,
				)
			: maximumObservedPlayerSafeInsets;
	useEffect(() => {
		if (!playerOverlayGeometry.controlsVisible) {
			return;
		}

		setMaximumObservedPlayerSafeInsets((current) => {
			const next = mergeMaximumPlayerOverlayInsets(
				current,
				playerOverlayGeometry.safeInsets,
			);
			return next.bottomPx === current.bottomPx &&
				next.leftPx === current.leftPx &&
				next.rightPx === current.rightPx &&
				next.topPx === current.topPx
				? current
				: next;
		});
	}, [
		playerOverlayGeometry.controlsVisible,
		playerOverlayGeometry.safeInsets.bottomPx,
		playerOverlayGeometry.safeInsets.leftPx,
		playerOverlayGeometry.safeInsets.rightPx,
		playerOverlayGeometry.safeInsets.topPx,
	]);
	const [reactions, setReactions] = useState<VisibleReaction[]>([]);
	const [reactionCueParticipantIds, setReactionCueParticipantIds] = useState<
		ReadonlySet<string>
	>(() => new Set());
	const [liveChatMessages, setLiveChatMessages] = useState<LiveChatMessage[]>(
		[],
	);
	const [chatHistoryMessages, setChatHistoryMessages] = useState<
		LiveChatMessage[]
	>([]);
	const [incomingP2PSignals, setIncomingP2PSignals] = useState<
		IncomingP2PSignal[]
	>([]);
	const [roomGeneration, setRoomGeneration] = useState(0);
	const [sourceGeneration, setSourceGeneration] = useState(0);
	const [roomSourceProvider, setRoomSourceProvider] =
		useState<SourceProvider | null>(null);
	const [roomSnapshotReady, setRoomSnapshotReady] = useState(false);
	const confirmedPrimeRoom = useRef<string | null>(null);
	// A normal in-page client cannot keep a YouTube room alive across documents.
	const catalogSessionEligible = supportsCatalogRoom(adapter.provider) &&
		((adapter.provider !== "youtube" && adapter.provider !== "disneyplus" && adapter.provider !== "hbomax") || roomClient instanceof PrimeRoomClient);
	useLayoutEffect(() => {
		if (!catalogSessionEligible || roomId !== confirmedPrimeRoom.current ||
			(roomSourceProvider && roomSourceProvider !== adapter.provider))
			confirmedPrimeRoom.current = null;
		if (catalogSessionEligible && roomId && roomSnapshotReady && roomSourceProvider === adapter.provider)
			confirmedPrimeRoom.current = roomId;
		// A catalog guest can be admitted before the host publishes a playback source.
		if (catalogSessionEligible && (supportsCatalogReturn(adapter.provider) || (ROOMS_PILOT && browseMode.current)) && !roomSourceProvider && roomSnapshotReady) {
			const admitted = storedRoomSession && storedRoomSession.roomId === roomId && participants.some(p =>
				p.id === storedRoomSession.ownerUserId && p.participantSessionId === storedRoomSession.participantSessionId &&
				p.connected !== false);
			confirmedPrimeRoom.current = admitted ? roomId : null;
		}
		onPrimeRoomChange?.(confirmedPrimeRoom.current);
		if (!roomId) catalogFollow.setRoom(null);
	}, [adapter.provider, catalogSessionEligible, roomId, roomSnapshotReady, roomSourceProvider, storedRoomSession, participants, onPrimeRoomChange, catalogFollow]);
	const [signalingTransportReady, setSignalingTransportReady] =
		useState<SignalingTransportReady | null>(null);
	const [fireCharge, setFireCharge] = useState<FireChargeState | null>(null);
	const [flamingParticipantIds, setFlamingParticipantIds] = useState<string[]>(
		[],
	);
	const [catchUp, setCatchUp] = useState<CatchUpState | null>(null);
	const [playbackSyncNotice, setPlaybackSyncNotice] = useState<string | null>(
		null,
	);
	const [resumeSyncRequired, setResumeSyncRequired] = useState(false);
	const guestCanControlPlayer = useRef<() => boolean>(() => true);
	const playbackSyncControllerRef = useRef<PlaybackSyncController | null>(null);
	if (!playbackSyncControllerRef.current) {
		playbackSyncControllerRef.current = new PlaybackSyncController({
			sendLiveHostSync: event => clientRef.current.send(event),
			guestPlaybackAllowed: () => guestCanControlPlayer.current(),
			ensureRemoteSource: (source, context) =>
				ensureSourceForProvider(source, context, getDefinitionForProvider),
			onStatus: (syncStatus) => {
				if (syncStatus.kind === "out-of-sync") {
					setResumeSyncRequired(false);
					setPlaybackSyncNotice(null);
					setCatchUp({
						drift: syncStatus.drift,
						expectedTime: syncStatus.expectedTime,
					});
					return;
				}
				setCatchUp(null);
				if (syncStatus.kind === "waiting-for-host-ad") {
					setPlaybackSyncNotice("Ad playing · room paused");
				} else if (syncStatus.kind === "watching-local-ad") {
					setResumeSyncRequired(false);
					setPlaybackSyncNotice("Ad playing · sync will resume automatically");
				} else if (syncStatus.kind === "buffering") {
					setPlaybackSyncNotice("Buffering · room paused");
				} else if (syncStatus.kind === "resume-required") {
					setPlaybackSyncNotice(syncStatus.reason === "interstitial-paused"
						? "Resume the ad to continue syncing"
						: "Playback needs your permission");
					setResumeSyncRequired(true);
				} else if (syncStatus.kind === "unsupported-media") {
					setPlaybackSyncNotice("This video cannot be synchronized");
				} else if (syncStatus.kind === "synced") {
					setPlaybackSyncNotice(null);
					setResumeSyncRequired(false);
				}
			},
			transport: {
				send: (event) => {
					if (event.type === "HOST_STATE" && browseMode.current) return "dropped";
					const outgoing = event.type === "HOST_STATE" ? primeVisit.playback(event) : event;
					return outgoing ? clientRef.current.send(outgoing) : "dropped";
				},
			},
		});
	}
	const playbackSyncController = playbackSyncControllerRef.current;
	const [voiceSession, dispatchVoiceSession] = useReducer(
		reduceVoiceSession,
		createVoiceSessionState({
			listenerScope: null,
			localHasMediaSeat: false,
			mode: "push-to-talk",
			roomId: null,
		}),
	);
	const [expandedPeopleRoomId, setExpandedPeopleRoomId] = useState<string | null>(null);
	const interfacePreferences = useInterfacePreferences();
	const roomJoinDefaults = useRoomJoinDefaults(accountUser?.id ?? null);
	const [quotaExhaustion, setQuotaExhaustion] = useState<QuotaExhaustion | null>(null);
	const [free20ClosedNotice, setFree20ClosedNotice] = useState<{
		ownerUserId: string; loginKey: string; roomId: string; resetAt: number; expiresAt: number; monotonic: number; wall: number;
	} | null>(null);
	const hostingTimeSessionKey = authAuthenticated ? roomAuthSessionKeyRef.current : null;
	// A changed cached tier is only a revalidation signal, never display authority.
	const hostingTimeCredentialKey = authAuthenticated ? JSON.stringify([authRevision, authAccessToken, authSessionKey, accountUser?.plan]) : null;
	const hostingTimeSessionKeyRef = useRef(hostingTimeSessionKey);
	hostingTimeSessionKeyRef.current = hostingTimeSessionKey;
	const capturedPrimeRoomId = initialPrimeLaunchRef.current?.readRoom(location.href, adapter.getFingerprint(), identityLoaded ? participant?.id ?? null : undefined) ?? null;
	const canRetryPrimeInvite = !roomId && !!capturedPrimeRoomId && !!failedPrimeInvite &&
		failedPrimeInvite === initialPrimeLaunchRef.current && authAuthenticated;
	const primeLaunchSuppressed = initialPrimeLaunchRef.current?.blocksFragment?.(location.href) ?? false;
	// A consumed invitation cannot replay, but a saved account-bound room session
	// may request fresh server admission. Storage alone never proves membership.
	const primeRoomRestoreSuppressed = primeLaunchSuppressed && !(
		storedRoomSession?.ownerUserId === participant?.id &&
		storedRoomSession?.roomId === initialPrimeLaunchRef.current?.rejectedRoomId &&
		storedRoomSession?.roomId === getRoomIdFromHash()
	);
	const initialRoomTarget = (primeLaunchSuppressed ? null : getRoomIdFromHash()) ?? capturedPrimeRoomId ??
		(!primeRoomRestoreSuppressed && storedRoomSession?.ownerUserId === participant?.id ? storedRoomSession?.roomId : null);
	const accountHostingTime = useAccountHostingStatus({
		ownerUserId: authAuthenticated ? accountUser?.id ?? null : null,
		sessionKey: hostingTimeSessionKey,
		credentialKey: hostingTimeCredentialKey,
		guestRoom: !participants.some(p => p.id === accountUser?.id && p.role === "host") && Boolean(
			roomId || roomJoinAttempt?.pending || (!roomCreatePending && !roomStartPending && !roomActionMessage && (
				initialRoomTarget || (authAuthenticated && roomSessionLoadedForUserId !== participant?.id)
			))
		),
		// Suppressed hosting reads also cover idle session discovery and our own
		// pending creation. Only an actual room entry needs the guest plan reader.
		guestPlanEnabled: !roomCreatePending && !roomStartPending && Boolean(
			roomId || roomJoinAttempt?.pending || (!roomActionMessage && initialRoomTarget)
		),
		// Opening/closing the panel is presentation, not a new data session.
		// Prefetch for the active player; account seconds never supply live time.
		enabled: adapterActive || panelOpen || introductionActive || roomId !== null,
		visible: panelOpen || introductionActive,
		roomId,
		settlementRevision: roomSettlementRevision,
		exhaustion: quotaExhaustion,
	});
	const roomClosing = useRoomClosingPresentation({
		loginKey: roomAuthSessionKeyRef.current, roomId, pending: roomEndPending,
		ready: accountHostingTime.readComplete && (accountHostingTime.status !== null || accountHostingTime.mode === "legacy"),
		failed: accountHostingTime.readComplete && accountHostingTime.error && !accountHostingTime.busy,
	});
	const roomLeaving = useRoomClosingPresentation({
		loginKey: roomAuthSessionKeyRef.current, roomId, pending: roomLeavePending,
		ready: accountHostingTime.readComplete && (accountHostingTime.status !== null || accountHostingTime.mode === "legacy"),
		failed: accountHostingTime.readComplete && accountHostingTime.error && !accountHostingTime.busy,
	});
	const roomExitPending = roomClosing.closing || roomLeaving.closing;
	const hostingDisplay = useHostingAccess({
		ownerUserId: authAuthenticated ? accountUser?.id ?? null : null,
		sessionKey: hostingTimeSessionKey,
		credentialKey: hostingTimeCredentialKey,
		enabled: (accountHostingTime.mode === "legacy" && (panelOpen || roomId !== null || introductionActive)) || hostingPaywallOpen,
	});
	const legacyQuotaEnabled = !hostingTimeClock.observed && (hostingTimeClock.legacy ||
		(accountHostingTime.mode === "legacy" && hostingDisplay.state.mode === "legacy"));
	const freeQuotaNotice = useFreeQuotaNotice({
		ownerUserId: authAuthenticated && !roomId ? accountUser?.id ?? null : null,
		accessToken: authAccessToken,
		sessionKey: authSessionKey,
		visible: panelOpen && !roomId,
		isFree: hostingDisplay.state.access?.planCode === "free",
		policyMode: accountHostingTime.mode === "legacy" ? hostingDisplay.state.mode : "unknown",
		onQuotaRetired: hostingDisplay.invalidate,
		exhaustion: quotaExhaustion,
	});
	const showFreeQuotaNotice = useCallback((resetAt?: string, free20 = false, revealPanel = true) => {
		const ownerUserId = authUserIdRef.current;
		if (ownerUserId) setQuotaExhaustion({ ownerUserId, resetAt, free20, sessionKey: hostingTimeSessionKeyRef.current ?? undefined });
		setAuthMessage(null);
		if (revealPanel) setPanelOpen(true);
	}, []);
	useEffect(() => {
		if (roomId || (quotaExhaustion && quotaExhaustion.ownerUserId !== accountUser?.id)) setQuotaExhaustion(null);
	}, [roomId, accountUser?.id, quotaExhaustion]);

	const reactionShortcuts = useReactionShortcuts();
	const topBubbleReveal = useTopBubbleReveal({
		bubbleRef: topBubbleRef,
		mode: interfacePreferences.ready ? interfacePreferences.preferences.mainControlVisibility : "auto-hide",
		overlayRef: overlayRootRef,
		panelOpen,
	});
	const [debugEntriesCount, setDebugEntriesCount] = useState(
		() => getDebugEntryCount(),
	);
	const [diagnosticStatus, setDiagnosticStatus] = useState<string | null>(null);
	const [currentResourceEntry, setCurrentResourceEntry] =
		useState<CurrentResourceDisplay | null>(null);
	const [playerSourcePending, setPlayerSourcePending] = useState(
		() => requiresPlayableRoomSource(adapter.provider) && !adapter.getSourceDescriptor(),
	);
	const watchHistoryControllerRef = useRef<WatchHistoryController | null>(null);
	const watchHistoryRoomSuppressedRef = useRef(true);
	const watchHistoryAuthContextRef = useRef<{
		authRevision: string | null;
		ownerUserId: string | null;
		accessToken: string | null;
	} | null>(null);

	const participantRef = useRef<Participant | null>(null);
	const settingsCategoryScrollRef = useRef<HTMLDivElement | null>(null);
	const settingsCategoryButtonRefs = useRef<
		Partial<Record<SettingsPanelCategory, HTMLButtonElement | null>>
	>({});
	const settingsRailDragRef = useRef<SettingsRailDragState | null>(null);
	const settingsRailSuppressClickRef = useRef(false);
	const authAccessTokenRef = useRef<string | null>(null);
	const storedRoomSessionRef = useRef<RoomSessionRecord | null>(null);
	const hasNavigablePrimeSession = () => Boolean(confirmedPrimeRoom.current ||
		(initialPrimeRoom && storedRoomSessionRef.current && roomIdRef.current === initialPrimeRoom.roomId &&
			roomSessionIdentityMatches(storedRoomSessionRef.current, initialPrimeRoom)));
	const hydratedVoiceParticipantSessionRef = useRef<string | null>(null);
	const appliedMediaDefaultsSessionRef = useRef<string | null>(null);
	const selfSeatDefaultsRef = useRef<{
		media: NonNullable<RoomClient["media"]>;
		requestId: string;
		session: RoomSessionRecord;
		roomGeneration: number;
		seatRevision: number;
		confirmed: boolean;
	} | null>(null);
	const hydratingVoiceModeRef = useRef<"open-mic" | "push-to-talk" | null>(
		null,
	);
	const voiceModePersistenceQueueRef = useRef<Promise<void>>(Promise.resolve());
	const cameraEnabledPersistenceQueueRef = useRef<Promise<void>>(
		Promise.resolve(),
	);
	const roomIdRef = useRef<string | null>(null);
	const roomJoinSequenceRef = useRef(0);
	const roomJoinInFlightRef = useRef<{
		promise: Promise<void>;
		roomId: string;
		sequence: number;
	} | null>(null);
	const pushToTalkHeldRef = useRef(false);
	const microphonePublicationRef = useRef<string | null>(null);
	const roomTokenRef = useRef<string | null>(null);
	const roomShareableLinkRef = useRef<string | null>(null);
	const statusRef = useRef<RoomConnectionStatus>("idle");
	const participantsRef = useRef<Participant[]>([]);
	const handleServerEventRef = useRef<(event: ServerEvent) => void>(
		() => undefined,
	);
	const applyParticipantIdentityRef = useRef<
		(
			result: CurrentParticipantResult,
			reason: string,
			reconnectActiveRoom: boolean,
		) => void
	>(() => undefined);

	const clearRoomActionFeedback = useCallback(() => {
		if (roomActionFeedbackTimerRef.current !== null) {
			window.clearTimeout(roomActionFeedbackTimerRef.current);
			roomActionFeedbackTimerRef.current = null;
		}
		setRoomActionFeedback(null);
	}, []);

	const showRoomActionFeedback = useCallback((feedback: RoomActionFeedback) => {
		if (roomActionFeedbackTimerRef.current !== null) {
			window.clearTimeout(roomActionFeedbackTimerRef.current);
		}
		setRoomActionFeedback(feedback);
		roomActionFeedbackTimerRef.current = window.setTimeout(() => {
			roomActionFeedbackTimerRef.current = null;
			setRoomActionFeedback(null);
		}, ROOM_ACTION_FEEDBACK_DURATION_MS);
	}, []);

	const clearTransientPanelNotice = useCallback(() => {
		if (transientPanelNoticeTimerRef.current !== null) {
			window.clearTimeout(transientPanelNoticeTimerRef.current);
			transientPanelNoticeTimerRef.current = null;
		}
		setTransientPanelNotice(null);
	}, []);

	const showTransientPanelNotice = useCallback((message: string) => {
		if (transientPanelNoticeTimerRef.current !== null) {
			window.clearTimeout(transientPanelNoticeTimerRef.current);
		}
		setTransientPanelNotice(message);
		transientPanelNoticeTimerRef.current = window.setTimeout(() => {
			transientPanelNoticeTimerRef.current = null;
			setTransientPanelNotice(null);
		}, TRANSIENT_PANEL_NOTICE_DURATION_MS);
	}, []);

	const clearInviteNotice = useCallback(() => {
		if (inviteNoticeTimerRef.current !== null) {
			window.clearTimeout(inviteNoticeTimerRef.current);
			inviteNoticeTimerRef.current = null;
		}
		setInviteNotice(null);
	}, []);

	const showInviteNotice = useCallback(
		(message: string, tone: InviteNoticeTone) => {
			if (inviteNoticeTimerRef.current !== null) {
				window.clearTimeout(inviteNoticeTimerRef.current);
			}
			setInviteNotice({ message, tone });
			inviteNoticeTimerRef.current = window.setTimeout(() => {
				inviteNoticeTimerRef.current = null;
				setInviteNotice(null);
			}, INVITE_NOTICE_DURATION_MS[tone]);
		},
		[],
	);

	const clearRoomEndConfirmation = useCallback(() => {
		if (roomEndConfirmationTimerRef.current !== null) {
			window.clearTimeout(roomEndConfirmationTimerRef.current);
			roomEndConfirmationTimerRef.current = null;
		}
		setRoomEndConfirmationPending(false);
	}, []);

	useEffect(
		() => () => {
			if (roomActionFeedbackTimerRef.current !== null) {
				window.clearTimeout(roomActionFeedbackTimerRef.current);
			}
			if (transientPanelNoticeTimerRef.current !== null) {
				window.clearTimeout(transientPanelNoticeTimerRef.current);
			}
			if (inviteNoticeTimerRef.current !== null) {
				window.clearTimeout(inviteNoticeTimerRef.current);
			}
			if (roomEndConfirmationTimerRef.current !== null) {
				window.clearTimeout(roomEndConfirmationTimerRef.current);
			}
			for (const timerId of reactionIdentityCueTimersRef.current.values()) {
				window.clearTimeout(timerId);
			}
			reactionIdentityCueTimersRef.current.clear();
			for (const timerId of reactionVisibleTimersRef.current.values()) {
				window.clearTimeout(timerId);
			}
			reactionVisibleTimersRef.current.clear();
		},
		[],
	);

	const cueReactionParticipant = useCallback((participantId: string) => {
		const currentTimer =
			reactionIdentityCueTimersRef.current.get(participantId);
		if (currentTimer !== undefined) {
			window.clearTimeout(currentTimer);
		}

		setReactionCueParticipantIds((current) => {
			if (current.has(participantId)) {
				return current;
			}
			return new Set([...current, participantId]);
		});

		const timerId = window.setTimeout(() => {
			reactionIdentityCueTimersRef.current.delete(participantId);
			setReactionCueParticipantIds((current) => {
				if (!current.has(participantId)) {
					return current;
				}
				const next = new Set(current);
				next.delete(participantId);
				return next;
			});
		}, REACTION_IDENTITY_CUE_DURATION_MS);
		reactionIdentityCueTimersRef.current.set(participantId, timerId);
	}, []);

	const updateSettingsRailOverflow = useCallback(() => {
		const rail = settingsCategoryScrollRef.current;
		if (!rail) {
			setSettingsRailOverflow((previous) =>
				previous.left || previous.right
					? { left: false, right: false }
					: previous,
			);
			return;
		}

		const maxScrollLeft = Math.max(0, rail.scrollWidth - rail.clientWidth);
		const next = {
			left: rail.scrollLeft > 1,
			right: rail.scrollLeft < maxScrollLeft - 1,
		};

		setSettingsRailOverflow((previous) =>
			previous.left === next.left && previous.right === next.right
				? previous
				: next,
		);
	}, []);

	const updateSettingsIndicatorGeometry = useCallback(() => {
		const rail = settingsCategoryScrollRef.current;
		const activeButton =
			settingsCategoryButtonRefs.current[settingsPanelCategory];
		if (!rail || !activeButton) {
			return;
		}

		const railRect = rail.getBoundingClientRect();
		const activeRect = activeButton.getBoundingClientRect();
		const indicatorWidth = activeRect.width;
		if (indicatorWidth <= 0) {
			return;
		}

		const unclampedLeft = activeRect.left - railRect.left + rail.scrollLeft;
		const railWidth = Math.max(rail.scrollWidth, railRect.width);
		const maxLeft = Math.max(0, railWidth - indicatorWidth);
		const indicatorLeft = Math.max(0, Math.min(maxLeft, unclampedLeft));

		rail.style.setProperty("--settings-indicator-left", `${indicatorLeft}px`);
		rail.style.setProperty("--settings-indicator-width", `${indicatorWidth}px`);
	}, [settingsPanelCategory]);

	const handleSettingsCategoryWheel = useCallback(
		(event: ReactWheelEvent<HTMLDivElement>) => {
			const rail = settingsCategoryScrollRef.current;
			if (!rail) {
				return;
			}

			const maxScrollLeft = Math.max(0, rail.scrollWidth - rail.clientWidth);
			if (maxScrollLeft <= 0) {
				return;
			}

			const primaryDelta =
				event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)
					? event.deltaX
					: event.deltaY;

			if (Math.abs(primaryDelta) < 1) {
				return;
			}

			const atLeftEdge = rail.scrollLeft <= 1;
			const atRightEdge = rail.scrollLeft >= maxScrollLeft - 1;
			if (
				(primaryDelta < 0 && atLeftEdge) ||
				(primaryDelta > 0 && atRightEdge)
			) {
				window.requestAnimationFrame(updateSettingsRailOverflow);
				return;
			}

			const nextScrollLeft = Math.max(
				0,
				Math.min(maxScrollLeft, rail.scrollLeft + primaryDelta),
			);

			if (Math.abs(nextScrollLeft - rail.scrollLeft) < 1) {
				window.requestAnimationFrame(updateSettingsRailOverflow);
				return;
			}

			event.preventDefault();
			event.stopPropagation();
			rail.scrollLeft = nextScrollLeft;
			window.requestAnimationFrame(updateSettingsRailOverflow);
		},
		[updateSettingsRailOverflow],
	);

	const handleSettingsCategoryPointerDown = useCallback(
		(event: PointerEvent<HTMLDivElement>) => {
			if (event.button !== 0) {
				return;
			}

			const rail = settingsCategoryScrollRef.current;
			if (!rail || rail.scrollWidth <= rail.clientWidth) {
				return;
			}

			settingsRailDragRef.current = {
				dragging: false,
				pointerId: event.pointerId,
				startScrollLeft: rail.scrollLeft,
				startX: event.clientX,
				startY: event.clientY,
			};
		},
		[],
	);

	const handleSettingsCategoryPointerMove = useCallback(
		(event: PointerEvent<HTMLDivElement>) => {
			const rail = settingsCategoryScrollRef.current;
			const drag = settingsRailDragRef.current;
			if (!rail || !drag || drag.pointerId !== event.pointerId) {
				return;
			}

			const deltaX = event.clientX - drag.startX;
			const deltaY = event.clientY - drag.startY;
			const horizontalDistance = Math.abs(deltaX);
			const verticalDistance = Math.abs(deltaY);

			if (!drag.dragging) {
				const hasDragDistance =
					horizontalDistance >= SETTINGS_RAIL_DRAG_THRESHOLD_PX;
				const hasHorizontalIntent =
					horizontalDistance >
					verticalDistance * SETTINGS_RAIL_HORIZONTAL_INTENT_RATIO;

				if (!hasDragDistance || !hasHorizontalIntent) {
					return;
				}
			}

			if (!drag.dragging) {
				drag.dragging = true;
				setSettingsRailDragging(true);
				event.currentTarget.setPointerCapture(event.pointerId);
			}

			event.preventDefault();
			rail.scrollLeft = drag.startScrollLeft - deltaX;
			updateSettingsRailOverflow();
		},
		[updateSettingsRailOverflow],
	);

	const handleSettingsCategoryPointerEnd = useCallback(
		(event: PointerEvent<HTMLDivElement>) => {
			const drag = settingsRailDragRef.current;
			if (!drag || drag.pointerId !== event.pointerId) {
				return;
			}

			const wasDragging = drag.dragging;
			settingsRailDragRef.current = null;
			setSettingsRailDragging(false);

			if (event.currentTarget.hasPointerCapture(event.pointerId)) {
				event.currentTarget.releasePointerCapture(event.pointerId);
			}

			if (wasDragging) {
				settingsRailSuppressClickRef.current = true;
				window.setTimeout(() => {
					settingsRailSuppressClickRef.current = false;
				}, 0);
			}

			window.requestAnimationFrame(updateSettingsRailOverflow);
		},
		[updateSettingsRailOverflow],
	);

	const handleSettingsCategoryClickCapture = useCallback(
		(event: SyntheticEvent<HTMLDivElement>) => {
			if (!settingsRailSuppressClickRef.current) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();
		},
		[],
	);

	useEffect(() => {
		if (!panelOpen) {
			return;
		}

		const rail = settingsCategoryScrollRef.current;
		if (!rail) {
			return;
		}

		const updateRailLayout = () => {
			updateSettingsRailOverflow();
			updateSettingsIndicatorGeometry();
		};
		const handleScroll = () => updateRailLayout();
		const resizeObserver =
			typeof ResizeObserver === "undefined"
				? null
				: new ResizeObserver(updateRailLayout);

		rail.addEventListener("scroll", handleScroll, { passive: true });
		resizeObserver?.observe(rail);
		window.addEventListener("resize", updateRailLayout);

		const frameId = window.requestAnimationFrame(updateRailLayout);

		return () => {
			window.cancelAnimationFrame(frameId);
			rail.removeEventListener("scroll", handleScroll);
			resizeObserver?.disconnect();
			window.removeEventListener("resize", updateRailLayout);
		};
	}, [panelOpen, updateSettingsIndicatorGeometry, updateSettingsRailOverflow]);

	useEffect(() => {
		if (!panelOpen) {
			return;
		}

		const frameId = window.requestAnimationFrame(() => {
			const rail = settingsCategoryScrollRef.current;
			const activeButton =
				settingsCategoryButtonRefs.current[settingsPanelCategory];
			if (!rail || !activeButton) {
				updateSettingsRailOverflow();
				return;
			}

			updateSettingsIndicatorGeometry();

			const maxScrollLeft = Math.max(0, rail.scrollWidth - rail.clientWidth);
			const categoryIndex = SETTINGS_PANEL_CATEGORIES.findIndex(
				(category) => category.id === settingsPanelCategory,
			);
			let nextScrollLeft = rail.scrollLeft;

			if (categoryIndex === 0) {
				nextScrollLeft = 0;
			} else if (categoryIndex === SETTINGS_PANEL_CATEGORIES.length - 1) {
				nextScrollLeft = maxScrollLeft;
			} else {
				const railRect = rail.getBoundingClientRect();
				const activeRect = activeButton.getBoundingClientRect();
				const leftInset = 14;
				const rightInset = 14;

				if (activeRect.left < railRect.left + leftInset) {
					nextScrollLeft -= railRect.left + leftInset - activeRect.left;
				} else if (activeRect.right > railRect.right - rightInset) {
					nextScrollLeft += activeRect.right - (railRect.right - rightInset);
				}
			}

			rail.scrollLeft = Math.max(0, Math.min(maxScrollLeft, nextScrollLeft));
			updateSettingsRailOverflow();
		});

		return () => window.cancelAnimationFrame(frameId);
	}, [
		panelOpen,
		settingsPanelCategory,
		updateSettingsIndicatorGeometry,
		updateSettingsRailOverflow,
	]);

	useEffect(() => {
		if (!panelOpen) {
			return;
		}

		const handlePointerDown = (event: globalThis.PointerEvent) => {
			const path = event.composedPath();
			const panel = miniPanelRef.current;
			const bubble = topBubbleRef.current;
			const rootNode = panel?.getRootNode();
			const overlayRoot = rootNode instanceof ShadowRoot ? rootNode.host : null;
			if (
				!shouldDismissOverlayPanel({
					busy: roomCreatePending || roomEndPending || roomLeavePending,
					eventPath: path,
					overlayRoot,
					panel,
					topBubble: bubble,
				})
			) {
				return;
			}

			setPanelOpen(false);
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			if (
				event.defaultPrevented ||
				!isEscapeKey(event) ||
				isFullscreenActive() ||
				roomCreatePending ||
				roomEndPending ||
				roomLeavePending
			) {
				return;
			}

			event.preventDefault();
			topBubbleRef.current?.focus({ preventScroll: true });
			setPanelOpen(false);
		};

		window.addEventListener("pointerdown", handlePointerDown, true);
		window.addEventListener("keydown", handleKeyDown);

		return () => {
			window.removeEventListener("pointerdown", handlePointerDown, true);
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, [panelOpen, roomCreatePending, roomEndPending, roomLeavePending]);

	useEffect(() => {
		participantRef.current = participant;
	}, [participant]);

	useEffect(() => {
		authAccessTokenRef.current = authAccessToken;
	}, [authAccessToken]);

	useEffect(() => {
		roomIdRef.current = roomId;
		inviteActionIdsRef.current.clear();
		inviteStatusRequestEpochRef.current += 1;
		if (!roomId) {
			hostingTimeClock.clear();
			setPrivilegedRoomAuthority(null);
			setRoomCapabilities(null);
		}
		setInvitePanelOpen(false);
		setInviteTargets(null);
		setInviteTargetsLoading(false);
		setInviteSendingTargets(new Map());
		inviteSendLocksRef.current.clear();
		setInviteFailedTargets(new Set());
		inviteTargetsRequestEpochRef.current += 1;
		clearInviteNotice();
		setInviteTargetStatuses(new Map());
		handledP2PSignalIdsRef.current.clear();
		lastSeenP2PServerSeqRef.current = 0;
		p2pSignalSequenceRef.current = 0;
		roomGenerationRef.current = 0;
		sourceGenerationRef.current = 0;
		setRoomGeneration(0);
		setSourceGeneration(0);
		if (!roomId) {
			roomSourceProviderRef.current = null;
			setRoomSourceProvider(null);
		} else {
			setRoomSourceProvider(roomSourceProviderRef.current);
		}
		setRoomSnapshotReady(false);
		setCatalogReturnUrl(null);
		pendingCatalogPlayback.current = null;
		setSignalingTransportReady(null);
		setIncomingP2PSignals([]);
	}, [clearInviteNotice, roomId]);

	useEffect(() => {
		roomTokenRef.current = roomToken;
	}, [roomToken]);

	useEffect(() => {
		roomShareableLinkRef.current = roomShareableLink;
	}, [roomShareableLink]);

	useEffect(() => {
		participantsRef.current = participants;
	}, [participants]);

	useEffect(() => {
		loadedVoiceAudioPreferencesRef.current = loadedVoiceAudioPreferences;
	}, [loadedVoiceAudioPreferences]);

	const flushVoiceAudioPreferencesWrite = useCallback(() => {
		if (voiceAudioPreferencesWriteTimerRef.current !== null) {
			window.clearTimeout(voiceAudioPreferencesWriteTimerRef.current);
			voiceAudioPreferencesWriteTimerRef.current = null;
		}
		const pending = pendingVoiceAudioPreferencesWriteRef.current;
		pendingVoiceAudioPreferencesWriteRef.current = null;
		if (!pending) {
			return;
		}

		void storage.setItem(pending.key, pending.preferences).catch((error) => {
			logDebug("p2p.audio-preferences", "persist failed", {
				error: error instanceof Error ? error.message : String(error),
			});
		});
	}, []);

	const commitVoiceAudioPreferences = useCallback(
		(update: (current: VoiceAudioPreferences) => VoiceAudioPreferences) => {
			const listenerUserId = accountUser?.id ?? null;
			const current = loadedVoiceAudioPreferencesRef.current;
			if (!listenerUserId || current.listenerUserId !== listenerUserId) {
				return;
			}

			const preferences = update(current.preferences);
			const next = { listenerUserId, preferences };
			loadedVoiceAudioPreferencesRef.current = next;
			setLoadedVoiceAudioPreferences(next);
			pendingVoiceAudioPreferencesWriteRef.current = {
				key: voiceAudioPreferencesStorageKeyForUser(listenerUserId),
				preferences,
			};
			if (voiceAudioPreferencesWriteTimerRef.current !== null) {
				window.clearTimeout(voiceAudioPreferencesWriteTimerRef.current);
			}
			voiceAudioPreferencesWriteTimerRef.current = window.setTimeout(
				flushVoiceAudioPreferencesWrite,
				120,
			);
		},
		[accountUser?.id, flushVoiceAudioPreferencesWrite],
	);

	useEffect(
		() => () => {
			flushVoiceAudioPreferencesWrite();
		},
		[accountUser?.id, flushVoiceAudioPreferencesWrite],
	);

	const clearStoredRoomSession = useCallback((expected?: RoomSessionRecord) => {
		const current = storedRoomSessionRef.current;
		if (
			expected &&
			(!current || !roomSessionIdentityMatches(current, expected))
		) {
			return false;
		}
		storedRoomSessionRef.current = null;
		reservedCode.current = null;
		setStoredRoomSession(null);
		clearRoomSessionRecoveryHint();
		const clear = expected
			? clearRoomSessionDepartureIfMatch(expected)
			: clearRoomSession();
		void clear.catch((error) => {
			logDebug("overlay.room", "failed to clear background room session", {
				message: error instanceof Error ? error.message : String(error),
			});
			if (isExtensionContextInvalidatedError(error)) {
				setExtensionContextInvalidated(true);
			}
		});
		return true;
	}, []);

	useEffect(() => {
		if (!identityLoaded) {
			return;
		}

		let cancelled = false;
		const currentUserId = participant?.id ?? null;
		setRoomSessionLoadError(null);
		const closeEpoch = playerCloseEpochRef.current;
		const recordForOwner = initialPrimeRoom
			? Promise.resolve(initialPrimeRoom.ownerUserId === currentUserId ? initialPrimeRoom : null)
			: migrateLegacyRoomSession(currentUserId);
		void recordForOwner
			.then((record) => {
				if (cancelled) {
					return;
				}
				if (playerCloseEpochRef.current !== closeEpoch || playerRoomClosedRef.current) {
					if (record) void requestPlayerRoomDeparture(record).catch(error => logDebug("overlay.room", "late player departure failed", {message:String(error)}));
					setRoomSessionLoadedForUserId(currentUserId);
					return;
				}

				storedRoomSessionRef.current = record;
				setStoredRoomSession(record);
				setRoomSessionLoadedForUserId(currentUserId);
				logDebug("overlay.room", "background room session ready", {
					hasPersistedRoomSession: Boolean(record),
				});
			})
			.catch((error) => {
				if (cancelled) {
					return;
				}

				setExtensionContextInvalidated(
					isExtensionContextInvalidatedError(error),
				);
				setRoomSessionLoadError({ ownerUserId: currentUserId,
					message: authErrorMessage(error, "Failed to initialize Anidachi room state") });
			});
		return () => {
			cancelled = true;
		};
	}, [identityLoaded, participant?.id, initialPrimeRoom]);

	useEffect(() => {
		if (!identityLoaded) {
			return;
		}

		const listenerUserId = accountUser?.id ?? null;
		if (!listenerUserId) {
			setLoadedVoiceAudioPreferences({
				listenerUserId: null,
				preferences: getDefaultVoiceAudioPreferences(),
			});
			return;
		}

		let cancelled = false;
		const storageKey = voiceAudioPreferencesStorageKeyForUser(listenerUserId);
		void storage
			.getItem<unknown>(storageKey)
			.then((stored) => {
				if (cancelled) {
					return;
				}
				setLoadedVoiceAudioPreferences({
					listenerUserId,
					preferences: parseVoiceAudioPreferences(stored),
				});
			})
			.catch((error) => {
				if (cancelled) {
					return;
				}
				logDebug("p2p.audio-preferences", "load failed; using safe defaults", {
					error: error instanceof Error ? error.message : String(error),
					listenerUserId,
				});
				setLoadedVoiceAudioPreferences({
					listenerUserId,
					preferences: getDefaultVoiceAudioPreferences(),
				});
			});

		return () => {
			cancelled = true;
		};
	}, [accountUser?.id, identityLoaded]);

	const resetQuotaDisplayElapsed = useCallback(() => {
		quotaMeteredMsRef.current = 0;
		quotaTickAtRef.current = null;
		setQuotaDisplayTick((tick) => tick + 1);
	}, []);

	const updateRoomQuota = useCallback(
		(next: RoomQuotaSummary | null) => {
			const current = roomQuotaRef.current;
			if (
				current?.remainingSeconds === next?.remainingSeconds &&
				current?.resetAt === next?.resetAt
			) {
				return;
			}
			resetQuotaDisplayElapsed();
			roomQuotaRef.current = next;
			setRoomQuota(next);
		},
		[resetQuotaDisplayElapsed],
	);

	const updateRoomUsage = useCallback(
		(incoming: RoomUsageSummary | undefined) => {
			const current = {
				roomUsage: roomUsageRef.current,
				localMeteredMs: quotaMeteredMsRef.current,
			};
			const next = applyRoomUsageSnapshot(current, incoming);
			if (next === current) return;
			quotaMeteredMsRef.current = next.localMeteredMs;
			quotaTickAtRef.current = null;
			roomUsageRef.current = next.roomUsage;
			setRoomUsage(next.roomUsage);
			setQuotaDisplayTick((tick) => tick + 1);
		},
		[],
	);

	const clearRoomQuotaDisplay = useCallback(() => {
		resetQuotaDisplayElapsed();
		roomQuotaRef.current = null;
		roomUsageRef.current = null;
    authoritativeQuotaRef.current = null;
    setAuthoritativeQuota(null);
		setRoomQuota(null);
		setRoomUsage(null);
	}, [resetQuotaDisplayElapsed]);

	const resetLocalRoomSession = useCallback(
		(message?: string, openPanel = false, expected?: RoomSessionRecord) => {
			const current = storedRoomSessionRef.current;
			if (
				expected &&
				(!current || !roomSessionIdentityMatches(current, expected))
			) {
				return false;
			}
			roomReconnectSuppressedRef.current = true;
			roomJoinSequenceRef.current += 1;
			roomJoinInFlightRef.current = null;
			setRoomJoinAttempt(null);
			if (roomReconnectTimerRef.current !== null) {
				window.clearTimeout(roomReconnectTimerRef.current);
				roomReconnectTimerRef.current = null;
			}
			clientRef.current.close();
			releaseRoomTabLock();
			roomIdRef.current = null;
			setRoomId(null);
			setParticipants([]);
			setCamsEnabled(DEFAULT_LOCAL_CAMERA_ENABLED);
			clearRoomQuotaDisplay();
			roomTokenRef.current = null;
			roomShareableLinkRef.current = null;
			setRoomToken(null);
			setRoomShareableLink(null);
			setRoomCapabilities(null);
			clearStoredRoomSession(expected);
			clearRoomHash(lobbyInvite.current);
			if (message !== undefined) {
				setAuthMessage(message);
			}
			if (openPanel) {
				setPanelOpen(true);
			}
			return true;
		},
		[clearRoomQuotaDisplay, clearStoredRoomSession],
	);

	const syncAuthUserScopedState = useCallback(
		(nextAuthUserId: string | null, reason: string, nextRoomAuthSessionKey: string | null) => {
			const previousAuthUserId = authUserIdRef.current;
			const previousRoomAuthSessionKey = roomAuthSessionKeyRef.current;
			const wasInitialized = authUserIdInitializedRef.current;
			authUserIdInitializedRef.current = true;

			if (previousAuthUserId === nextAuthUserId && previousRoomAuthSessionKey === nextRoomAuthSessionKey) {
				return;
			}

			authUserIdRef.current = nextAuthUserId;
			roomAuthSessionKeyRef.current = nextRoomAuthSessionKey;
			hostingTimeClock.clear();
			roomEventOwnerRef.current = null;
			setRoomTerminalMessage(null);
			if (previousAuthUserId !== nextAuthUserId) {
				setHostingRequiredOwner(null);
				setHostingPaywallOpen(false);
			}
			authGenerationRef.current += 1;
			inviteStatusRequestEpochRef.current += 1;
			inviteActionIdsRef.current.clear();
			setInviteTargets(null);
			setInviteTargetsLoading(false);
			setInviteSendingTargets(new Map());
			inviteSendLocksRef.current.clear();
			setInviteFailedTargets(new Set());
			inviteTargetsRequestEpochRef.current += 1;
			setInviteTargetStatuses(new Map());
			clearInviteNotice();
			if (!wasInitialized || previousAuthUserId === null) {
				return;
			}

			initialPrimeLaunchRef.current?.consumeRoom();
			setFailedPrimeInvite(null);
			attemptedPrimeInviteRef.current = null;
			logDebug("identity", "auth login changed; clearing local room session", {
				reason,
				previousAuthUserId,
				nextAuthUserId,
				activeRoomId: roomIdRef.current,
				hasPersistedRoomSession: Boolean(storedRoomSessionRef.current),
			});
			resetLocalRoomSession(undefined, false);
		},
		[clearInviteNotice, resetLocalRoomSession],
	);

	const refreshRoomActionIdentity = useCallback(async (reason: string) => {
		const result = await createCurrentParticipant({ requireVerified: true });
		setRoomTerminalMessage(null);
		syncAuthUserScopedState(result.tokens?.user.id ?? null, reason, roomAuthSessionKey(result.tokens));
		authSessionKeyRef.current = result.tokens?.refreshToken ?? null;
		authAccessTokenRef.current = result.tokens?.accessToken ?? null;
		participantRef.current = result.participant;
		setParticipant(result.participant);
		setAuthAuthenticated(result.authenticated);
		setAuthAccessToken(result.tokens?.accessToken ?? null);
		setAuthRevision(result.tokens?.authRevision ?? null);
		setAuthSessionKey(result.tokens?.refreshToken ?? null);
		setAccountUser(result.tokens?.user ?? null);
		setExtensionContextInvalidated(Boolean(result.requiresPageReload));
		setAuthMessage(result.message ?? null);

		if (!result.authenticated) {
			roomTokenRef.current = null;
			roomShareableLinkRef.current = null;
			setRoomToken(null);
			setRoomShareableLink(null);
			setRoomCapabilities(null);
		}

		logDebug("identity", "room action session refreshed", {
			reason,
			authenticated: result.authenticated,
			requiresPageReload: Boolean(result.requiresPageReload),
			participantId: result.participant?.id ?? null,
			displayName: result.participant?.displayName ?? null,
		});

		return {
			accessToken: result.tokens?.accessToken ?? null,
			sessionKey: result.tokens?.refreshToken ?? null,
			accountGeneration: authGenerationRef.current,
			ownerUserId: result.tokens?.user.id ?? null,
			participant: result.participant,
		};
	}, [syncAuthUserScopedState]);

	const setMessageComposerDomGuard = useCallback(
		(mode: "true" | "quiet" | null) => {
			for (const target of [document.documentElement, adapter.container]) {
				if (mode) target.dataset[ANIDACHI_COMPOSER_OPEN_ATTR] = mode;
				else delete target.dataset[ANIDACHI_COMPOSER_OPEN_ATTR];
			}
		},
		[adapter.container],
	);

	const deactivateMessageComposerGuard = useCallback(() => {
		setMessageComposerGuardActive(false);
		setMessageComposerDomGuard(null);
	}, [setMessageComposerDomGuard]);

	const activateMessageComposerGuard = useCallback(() => {
		setMessageComposerGuardActive(true);
		setMessageComposerDomGuard("true");
	}, [setMessageComposerDomGuard]);

	const keepPlayerQuietAfterComposer = useCallback(() => {
		setMessageComposerGuardActive(true);
		setMessageComposerDomGuard("quiet");
	}, [setMessageComposerDomGuard]);

	useEffect(() => {
		return () => {
			if (fireHoldRef.current) {
				fireHoldRef.current.cleanup();
				window.clearTimeout(fireHoldRef.current.delayTimerId);
				window.clearTimeout(fireHoldRef.current.readyTimerId);
				fireHoldRef.current = null;
			}
			for (const timerId of Object.values(flameTimersRef.current)) {
				if (timerId !== undefined) {
					window.clearTimeout(timerId);
				}
			}
			flameTimersRef.current = {};
			for (const timerId of Object.values(liveChatTimersRef.current)) {
				if (timerId !== undefined) {
					window.clearTimeout(timerId);
				}
			}
			liveChatTimersRef.current = {};
			setMessageComposerDomGuard(null);
		};
	}, [setMessageComposerDomGuard]);

	const currentParticipant = useMemo(
		() =>
			participants.find((item) => item.id === participant?.id) ?? participant,
		[participant, participants],
	);
	const visibleParticipants = participants.length
		? participants
		: participant
			? [participant]
			: [];
	const participantCount = participants.length || (participant ? 1 : 0);
	const inviteMembershipReady = roomSnapshotReady || participants.length > 0;
	const roomParticipantLimit = roomCapabilities?.maxParticipants ?? 4;
	const mediaProtocolVersion = roomCapabilities && "mediaProtocolVersion" in roomCapabilities ? roomCapabilities.mediaProtocolVersion : 1;
	const versionedMedia = mediaProtocolVersion !== 1;
	const mediaV3 = mediaProtocolVersion === 3;
	const currentMediaSnapshot = roomMediaSnapshot?.roomId === roomId && roomMediaSnapshot.roomGeneration === roomGeneration ? roomMediaSnapshot : null;
	const mediaReady = versionedMedia && Boolean(currentMediaSnapshot);
	const roomMediaSeatLimit = roomCapabilities && "maxMediaSeats" in roomCapabilities ? roomCapabilities.maxMediaSeats : 4;
	const cameraAuthorized = !versionedMedia || Boolean(mediaReady && clientRef.current.media?.canCapture("camera"));
	const microphoneAuthorized = !versionedMedia || Boolean(mediaReady && clientRef.current.media?.canCapture("microphone"));
	const occupiedMediaSeatCount = mediaV3 ? currentMediaSnapshot?.participants.filter(p => "mediaSeatGranted" in p && p.mediaSeatGranted).length ?? 0 : visibleParticipants.filter(
		(item) => item.mediaSeat === "joined",
	).length;
	const localMediaSeatState = currentParticipant?.mediaSeat ?? "none";
	const localHasMediaSeat = versionedMedia ? mediaReady && (!mediaV3 || Boolean(clientRef.current.media?.hasSeat())) : localMediaSeatState === "joined";
	const camerasFull = (currentMediaSnapshot?.participants.filter(p => p.cameraGranted).length ?? 0) >= 4;
	const mediaSeatAuthoritative = !roomId || (roomSnapshotReady && (!versionedMedia || mediaReady));
	const localTryingMedia = Boolean(
		camsEnabled && currentParticipant && localHasMediaSeat,
	);
	// Camera bubbles show camera publishers (plus the local placeholder while
	// the camera is starting). Voice-only mesh members deliberately get no
	// bubble — P2P membership lives in useGhostCam, not here.
	const displayedCameraParticipants = currentParticipant
		? visibleParticipants.filter(
				(item) =>
					((versionedMedia || item.mediaSeat === "joined") && item.connected !== false && item.cameraEnabled) ||
					(localTryingMedia && item.id === currentParticipant.id),
			)
		: [];
	const liveMediaAvailable = roomMediaSeatLimit > 0 && localHasMediaSeat && !(mediaV3 && !camsEnabled && camerasFull);
	const mediaSeatText =
		mediaV3 ? `${occupiedMediaSeatCount}/${roomMediaSeatLimit} media seats · ${currentMediaSnapshot?.participants.filter(p => p.cameraGranted).length ?? 0}/4 cameras` : versionedMedia ? `${currentMediaSnapshot?.participants.filter(p => p.cameraGranted).length ?? 0}/${currentMediaSnapshot?.capabilities.maxCameras ?? 4} cameras · ${currentMediaSnapshot?.participants.filter(p => p.microphoneGranted).length ?? 0}/${roomCapabilities && "maxMicrophones" in roomCapabilities ? roomCapabilities.maxMicrophones : 0} microphones` : roomMediaSeatLimit > 0
			? `${Math.min(occupiedMediaSeatCount, roomMediaSeatLimit)}/${roomMediaSeatLimit} media seats`
			: "No live media";
	const mediaSeatSummaryText =
		versionedMedia ? mediaSeatText : roomMediaSeatLimit > 0
			? `${Math.min(occupiedMediaSeatCount, roomMediaSeatLimit)}/${roomMediaSeatLimit} media seats`
			: "No media seats";
	const roomPeopleCountText = `${participantCount}/${roomParticipantLimit} in room`;
	const isHost = currentParticipant?.role === "host";
	useEffect(() => {
		if (roomId && adapterActive && adapter.provider === "hbomax" && currentParticipant?.role === "viewer")
			return bindHboMaxGuestExit(document);
	}, [roomId, adapterActive, adapter.provider, currentParticipant?.role]);
	const accountPrivilegedContext = useMemo<PrivilegedOverlayContext>(() => {
		const accountUserId = accountUser?.id ?? "";
		return {
			accountUserId,
			roomId: null,
			role: null,
			authorityGeneration: null,
		};
	}, [accountUser?.id]);

	const privilegedRoomContext =
		privilegedRoomAuthority ?? accountPrivilegedContext;

	useEffect(() => {
		if (!roomId || !isHost) {
			clearRoomEndConfirmation();
		}
	}, [clearRoomEndConfirmation, isHost, roomId]);
	const isConnected = status === "connected";
	const participantAudioPreferenceScope = accountUser?.id ?? null;
	const resolvedVoiceAudioPreferences = useMemo(
		() =>
			resolveVoiceAudioPreferencesForListener(
				loadedVoiceAudioPreferences,
				participantAudioPreferenceScope,
			),
		[loadedVoiceAudioPreferences, participantAudioPreferenceScope],
	);
	const participantAudioPreferencesReady =
		identityLoaded && resolvedVoiceAudioPreferences.ready;
	useEffect(() => {
		dispatchVoiceSession({
			type: "context",
			listenerScope: participantAudioPreferenceScope,
			localHasMediaSeat,
			localMediaSeatAuthoritative: mediaSeatAuthoritative,
			roomId,
		});
	}, [
		localHasMediaSeat,
		mediaSeatAuthoritative,
		participantAudioPreferenceScope,
		roomId,
	]);
	useEffect(() => {
		pushToTalkHeldRef.current = voiceSession.pushToTalkHeld;
	}, [voiceSession.pushToTalkHeld]);
	const { p2pSessionActive } = getP2PMediaSessionState({
		localHasMediaSeat,
		mediaProtocolVersion,
		participantId: currentParticipant?.id ?? null,
		roomId,
		roomMediaSeatLimit,
		roomSnapshotReady,
		status,
	});
	const activeVoiceRoomSession = useMemo(() => {
		if (
			!storedRoomSession ||
			!roomId ||
			!currentParticipant ||
			storedRoomSession.roomId !== roomId ||
			storedRoomSession.ownerUserId !== currentParticipant.id
		) {
			return null;
		}
		return storedRoomSession;
	}, [currentParticipant, roomId, storedRoomSession]);

	const enqueueRoomVoiceModePersistence = useCallback(
		(
			mode: "open-mic" | "push-to-talk",
			{ rememberPreference = false, requireHydratedSession = true } = {},
		) => {
			const queuedSessionIdentity = captureRoomSessionIdentity(
				storedRoomSessionRef.current,
			);
			if (!queuedSessionIdentity) {
				return;
			}
			voiceModePersistenceQueueRef.current =
				voiceModePersistenceQueueRef.current
					.catch(() => undefined)
					.then(async () => {
						for (let attempt = 0; attempt < 3; attempt += 1) {
							const expected = storedRoomSessionRef.current;
							const activeParticipantId = participantRef.current?.id ?? null;
							if (
								!expected ||
								!roomSessionIdentityMatches(expected, queuedSessionIdentity) ||
								(requireHydratedSession &&
									hydratedVoiceParticipantSessionRef.current !==
										expected.participantSessionId) ||
								roomIdRef.current !== expected.roomId ||
								activeParticipantId !== expected.ownerUserId
							) {
								return;
							}
							if (expected.voiceMode === mode && !rememberPreference) {
								return;
							}

							const next = await updateRoomSessionVoiceMode(expected, mode, {
								rememberPreference,
							});
							if (!next) {
								if (
									hydratedVoiceParticipantSessionRef.current ===
									expected.participantSessionId
								) {
									hydratedVoiceParticipantSessionRef.current = null;
								}
								return;
							}

							const stillActive =
								roomIdRef.current === next.roomId &&
								participantRef.current?.id === next.ownerUserId &&
								next.participantSessionId === expected.participantSessionId;
							if (!stillActive) {
								if (
									hydratedVoiceParticipantSessionRef.current ===
									expected.participantSessionId
								) {
									hydratedVoiceParticipantSessionRef.current = null;
								}
								return;
							}

							storedRoomSessionRef.current = next;
							setStoredRoomSession(next);
							if (next.voiceMode === mode) {
								return;
							}
						}

						logDebug(
							"overlay.voice",
							"room-scoped Voice mode did not converge",
							{
								mode,
								roomId: roomIdRef.current,
							},
						);
					})
					.catch((error) => {
						logDebug(
							"overlay.voice",
							"failed to persist room-scoped Voice mode",
							{
								error: error instanceof Error ? error.message : String(error),
								mode,
							},
						);
					});
		},
		[],
	);
	const enqueueRoomCameraEnabledPersistence = useCallback(
		(enabled: boolean, { rememberPreference = false } = {}) => {
			const queuedSessionIdentity = captureRoomSessionIdentity(
				storedRoomSessionRef.current,
			);
			if (!queuedSessionIdentity) {
				return;
			}
			cameraEnabledPersistenceQueueRef.current =
				cameraEnabledPersistenceQueueRef.current
					.catch(() => undefined)
					.then(async () => {
						for (let attempt = 0; attempt < 3; attempt += 1) {
							const expected = storedRoomSessionRef.current;
							const activeParticipantId = participantRef.current?.id ?? null;
							if (
								!expected ||
								!roomSessionIdentityMatches(expected, queuedSessionIdentity) ||
								roomIdRef.current !== expected.roomId ||
								activeParticipantId !== expected.ownerUserId
							) {
								return;
							}
							if (expected.cameraEnabled === enabled && !rememberPreference) {
								return;
							}

							const next = await updateRoomSessionCameraEnabled(
								expected,
								enabled,
								{ rememberPreference },
							);
							if (!next) {
								return;
							}

							const stillActive =
								roomIdRef.current === next.roomId &&
								participantRef.current?.id === next.ownerUserId &&
								next.participantSessionId === expected.participantSessionId;
							if (!stillActive) {
								return;
							}

							storedRoomSessionRef.current = next;
							setStoredRoomSession(next);
							if (next.cameraEnabled === enabled) {
								return;
							}
						}

						logDebug(
							"overlay.camera",
							"room-scoped camera intent did not converge",
							{ enabled, roomId: roomIdRef.current },
						);
					})
					.catch((error) => {
						logDebug("overlay.camera", "failed to persist camera intent", {
							enabled,
							error: error instanceof Error ? error.message : String(error),
						});
					});
		},
		[],
	);
	const handleSetMediaSeat = useCallback((userId: string, enabled: boolean) => {
		const client = clientRef.current;
		const media = client.media;
		const session = storedRoomSessionRef.current;
		const isSelf = userId === participantRef.current?.id;
		if (isSelf) selfSeatDefaultsRef.current = null;
		const state = media?.snapshot?.participants.find(p => p.participantSessionId === session?.participantSessionId);
		const disposition = client.setMediaSeat(userId, enabled);
		const requestId = media?.seatControls.get(userId)?.requestId;
		if (disposition === "sent" && enabled && isSelf && session && media?.snapshot && requestId &&
			state && "mediaSeatGranted" in state && !state.mediaSeatGranted && "seatRevision" in state && typeof state.seatRevision === "number" &&
			participantsRef.current.some(p => p.id === userId && p.role === "host")) {
			selfSeatDefaultsRef.current = {media, requestId, session,
				roomGeneration: media.snapshot.roomGeneration, seatRevision: state.seatRevision + 1, confirmed: false};
		}
		setMediaRevision(n => n + 1);
	}, []);

	const restoreSelfSeatDefaults = useCallback(async (event: Extract<ServerEvent, {type: "MEDIA_SEAT_RESULT"}>) => {
		const operation = selfSeatDefaultsRef.current;
		if (!operation || operation.confirmed || operation.requestId !== event.requestId) return;
		if (event.code !== "OK" || event.targetParticipantSessionId !== operation.session.participantSessionId) {
			selfSeatDefaultsRef.current = null;
			return;
		}
		operation.confirmed = true;
		const stillCurrent = () => {
			const session = storedRoomSessionRef.current;
			const snapshot = operation.media.snapshot;
			const state = snapshot?.participants.find(p => p.participantSessionId === operation.session.participantSessionId);
			return selfSeatDefaultsRef.current === operation && statusRef.current === "connected" && clientRef.current.media === operation.media &&
				Boolean(session && roomSessionIdentityMatches(session, operation.session)) &&
				roomIdRef.current === operation.session.roomId && participantRef.current?.id === operation.session.ownerUserId &&
				snapshot?.roomGeneration === operation.roomGeneration && state && "mediaSeatGranted" in state &&
				state.mediaSeatGranted && "seatRevision" in state && state.seatRevision === operation.seatRevision;
		};
		try {
			// Revocation persists Off for this room, but Last used is a separate
			// account preference. Let earlier explicit preference writes settle.
			await Promise.all([voiceModePersistenceQueueRef.current, cameraEnabledPersistenceQueueRef.current]);
			if (!stillCurrent()) return;
			const defaults = await loadRoomMediaDefaults(chrome.storage.local, operation.session.ownerUserId);
			if (!stillCurrent()) return;
			selfSeatDefaultsRef.current = null;
			const snapshot = operation.media.snapshot!;
			const cameraAvailable = snapshot.participants.filter(p => p.cameraGranted).length < snapshot.capabilities.maxCameras;
			const mode = defaults.voiceMode === "open-mic" && clientRef.current.setMediaIntent("microphone", true) !== "dropped"
				? "open-mic" : "push-to-talk";
			const cameraEnabled = defaults.cameraEnabled && cameraAvailable && clientRef.current.setMediaIntent("camera", true) !== "dropped";
			// These are only local intents. Existing server ACK/epoch checks still
			// gate capture, and a full camera limit never queues a later start.
			pushToTalkHeldRef.current = false;
			hydratingVoiceModeRef.current = mode;
			dispatchVoiceSession({type: "mode", mode});
			setCamsEnabled(cameraEnabled);
			enqueueRoomVoiceModePersistence(mode);
			enqueueRoomCameraEnabledPersistence(cameraEnabled);
			setMediaRevision(n => n + 1);
		} catch {
			// A failed local read/write cannot authorize device activation.
		} finally {
			if (selfSeatDefaultsRef.current === operation) selfSeatDefaultsRef.current = null;
		}
	}, [enqueueRoomCameraEnabledPersistence, enqueueRoomVoiceModePersistence]);

	useEffect(() => () => { selfSeatDefaultsRef.current = null; }, []);
	useEffect(() => {
		if (!activeVoiceRoomSession) {
			selfSeatDefaultsRef.current = null;
			hydratedVoiceParticipantSessionRef.current = null;
			appliedMediaDefaultsSessionRef.current = null;
			hydratingVoiceModeRef.current = null;
			return;
		}
		if (!p2pSessionActive) return;
		const sessionId = activeVoiceRoomSession.participantSessionId;
		let mode = activeVoiceRoomSession.voiceMode;
		if (versionedMedia) {
			// Room admission precedes the media snapshot. Neither an unknown seat
			// nor a reconnect is permission to clear or replay the user's defaults.
			if (!isConnected || !roomSnapshotReady || !mediaReady) return;
			if (appliedMediaDefaultsSessionRef.current === sessionId) return;
			const state = currentMediaSnapshot?.participants.find(p => p.participantSessionId === sessionId);
			if (!state) return;
			appliedMediaDefaultsSessionRef.current = sessionId;
			hydratedVoiceParticipantSessionRef.current = sessionId;
			// A host grant/regrant must not launch devices, including after this
			// document missed a revoke while disconnected. A fresh room starts at 0.
			// A live Prime attachment already owns any active device intent.
			// Reuse it across documents without restarting capture or advancing its sequence.
			const attachedMedia = primeMediaBridge(clientRef.current) ? clientRef.current.media : null;
			const initialSeat = localHasMediaSeat && (!("seatRevision" in state) || state.seatRevision === 0);
			const microphoneOn = initialSeat && state.microphoneRevocationEpoch === 0 && mode === "open-mic";
			const cameraOn = initialSeat && state.cameraRevocationEpoch === 0 && activeVoiceRoomSession.cameraEnabled && (!camerasFull || state.cameraGranted);
			mode = mode === "open-mic" && (attachedMedia?.wants("microphone") ||
				(microphoneOn && clientRef.current.setMediaIntent("microphone", true) !== "dropped")) ? "open-mic" : "push-to-talk";
			const cameraEnabled = attachedMedia?.wants("camera") ||
				(cameraOn && clientRef.current.setMediaIntent("camera", true) !== "dropped");
			setCamsEnabled(cameraEnabled);
			setMediaRevision(n => n + 1);
			// Admission limits affect this room only, never the saved Last used choice.
			enqueueRoomCameraEnabledPersistence(cameraEnabled);
			enqueueRoomVoiceModePersistence(mode);
		} else {
			if (hydratedVoiceParticipantSessionRef.current === sessionId) return;
			hydratedVoiceParticipantSessionRef.current = sessionId;
		}
		hydratingVoiceModeRef.current = mode;
		pushToTalkHeldRef.current = false;
		dispatchVoiceSession({type: "mode", mode});
	}, [
		activeVoiceRoomSession, camerasFull, currentMediaSnapshot,
		enqueueRoomCameraEnabledPersistence, enqueueRoomVoiceModePersistence,
		isConnected, localHasMediaSeat, mediaReady, p2pSessionActive,
		roomSnapshotReady, versionedMedia,
	]);
	useEffect(() => {
		if (
			!activeVoiceRoomSession ||
			hydratedVoiceParticipantSessionRef.current !==
				activeVoiceRoomSession.participantSessionId
		) {
			return;
		}

		const hydratingMode = hydratingVoiceModeRef.current;
		if (hydratingMode !== null) {
			if (voiceSession.mode === hydratingMode) {
				hydratingVoiceModeRef.current = null;
			}
			return;
		}

		enqueueRoomVoiceModePersistence(voiceSession.mode);
	}, [
		activeVoiceRoomSession,
		enqueueRoomVoiceModePersistence,
		voiceSession.mode,
	]);
	useEffect(() => {
		if (
			!activeVoiceRoomSession ||
			!shouldResetPersistedOpenMicAfterMediaSeatLoss({
				localHasMediaSeat,
				persistedVoiceMode: activeVoiceRoomSession.voiceMode,
				roomId,
				roomSnapshotReady: mediaSeatAuthoritative,
			})
		) {
			return;
		}

		// A confirmed seat revoke is privacy-terminal even when this document
		// remounted before it could hydrate the persisted Open mic preference.
		hydratedVoiceParticipantSessionRef.current =
			activeVoiceRoomSession.participantSessionId;
		hydratingVoiceModeRef.current = null;
		dispatchVoiceSession({ type: "mode", mode: "push-to-talk" });
		enqueueRoomVoiceModePersistence("push-to-talk", {
			requireHydratedSession: false,
		});
	}, [
		activeVoiceRoomSession,
		enqueueRoomVoiceModePersistence,
		localHasMediaSeat,
		mediaSeatAuthoritative,
		roomId,
	]);
	// Worker snapshots own accumulated room usage. The local interval only keeps
	// the display moving between snapshots while host and guest are both live.
	const sendHostingTimeRecovery = useCallback((event: ClientEvent) => clientRef.current.send(event), []);
	const liveHostingTime = useRoomHostingTime(hostingTimeClock, Boolean(roomId && isConnected && roomSnapshotReady), sendHostingTimeRecovery);
	const lastRoomAccountAccess = useRef<{ scope: string; kind: "daily_free" | "confirmed_unlimited" } | null>(null);
	useEffect(() => {
		if (!roomId || !isHost) { lastRoomAccountAccess.current = null; return; }
		const snapshot = liveHostingTime?.snapshot;
		if (!snapshot || snapshot.access.kind === "unknown") return;
		const scope = JSON.stringify([hostingTimeSessionKey, snapshot.ownerUserId, snapshot.roomId, snapshot.roomGeneration]);
		const previous = lastRoomAccountAccess.current;
		lastRoomAccountAccess.current = { scope, kind: snapshot.access.kind };
		const previousKind = previous?.scope === scope ? previous.kind : accountHostingTime.status?.access.kind ?? (
			accountHostingTime.presentationPlanCode === null ? null : accountHostingTime.presentationPlanCode === "free" ? "daily_free" : "confirmed_unlimited"
		);
		// The live owner grant can change after purchase/expiry without a token
		// change. Read the account's actual tier; never infer Plus/Pro from room caps.
		// One read per accepted access transition, never one per timer snapshot.
		if (previousKind && previousKind !== snapshot.access.kind) accountHostingTime.reconcile();
	}, [roomId, isHost, hostingTimeSessionKey, liveHostingTime?.snapshot.ownerUserId, liveHostingTime?.snapshot.roomId,
		liveHostingTime?.snapshot.roomGeneration, liveHostingTime?.snapshot.access.kind,
		accountHostingTime.status?.access.kind, accountHostingTime.presentationPlanCode, accountHostingTime.reconcile]);
	// A user can press Create before the idle balance request has finished.
	// Bind that reading while still on the same login and before room admission.
	useEffect(() => {
		if (!roomCreatePending || roomId || !hostingTimeSessionKey || pendingStartBalanceLogin.current !== hostingTimeSessionKey ||
			document.visibilityState === "hidden" || accountHostingTime.remainingSeconds === null ||
			accountHostingTime.displayExpiresAt === null) return;
		pendingStartBalanceLogin.current = null;
		setRoomStartTime({ seconds: accountHostingTime.remainingSeconds, capturedAt: performance.now(),
			wall: Date.now(), expiresAt: accountHostingTime.displayExpiresAt, sessionKey: hostingTimeSessionKey, roomId: null });
	}, [roomCreatePending, roomId, hostingTimeSessionKey, accountHostingTime.remainingSeconds, accountHostingTime.displayExpiresAt]);
	useEffect(() => {
		// The snapshot timeout belongs to the admitted room. Identity refresh and
		// HTTP creation can take longer; they must not consume its recovery window.
		if (!roomStartPending || roomCreatePending || !roomId) return;
		// The escape action has its own deadline. Display freshness belongs to
		// the account observation and can outlast this connection wait.
		const timeout = setTimeout(() => setRoomStartPending(false), ROOM_START_PRESENTATION_TIMEOUT_MS);
		return () => clearTimeout(timeout);
	}, [roomStartPending, roomCreatePending, roomId]);
	useEffect(() => {
		if (!roomJoinAttempt) return;
		const sequence = roomJoinAttempt.sequence;
		const timeout = setTimeout(() => setRoomJoinAttempt(current => current?.sequence === sequence
			? { ...current, presentationExpired: true } : current),
			Math.max(0, roomJoinAttempt.startedAt + ROOM_START_PRESENTATION_TIMEOUT_MS - performance.now()));
		return () => clearTimeout(timeout);
	}, [roomJoinAttempt?.sequence]);
	useEffect(() => {
		if ((!roomCreatePending && !roomId) || (isConnected && roomSnapshotReady) ||
			(!roomCreatePending && (status === "closed" || status === "error"))) setRoomStartPending(false);
		if (!roomCreatePending && (!roomId || status === "closed" || status === "error")) setRoomStartTime(null);
	}, [roomCreatePending, roomId, isConnected, roomSnapshotReady, status]);
	const readFreshHostingTime = useCallback(() => { hostingTimeClock.checkContinuity(); return hostingTimeClock.read(); }, [hostingTimeClock]);
	const free20Warning = useFree20Warning({
		ownerUserId: authAuthenticated ? accountUser?.id ?? null : null,
		sessionKey: roomAuthSessionKeyRef.current, credentialRevision: authRevision,
		isHost, connected: Boolean(isConnected && roomSnapshotReady), roomId,
		roomGeneration, connectionGeneration: connectionGenerationRef.current,
		reading: liveHostingTime, readFresh: readFreshHostingTime,
	});
	const quotaMeteringActive =
		legacyQuotaEnabled && isConnected && isHost && roomQuota !== null &&
    (versionedMedia ? authoritativeQuota?.quota.metering === true : participantCount > 1);
	const quotaRemainingSeconds = useMemo(() => {
		if (!legacyQuotaEnabled || !roomQuota) return null;
    if (versionedMedia && !roomSnapshotReady) return null;
    if (versionedMedia) return authoritativeQuotaRemainingSeconds(authoritativeQuota?.quota ?? null, quotaMeteredMsRef.current);
		// quotaDisplayTick advances once per second while metering is active so the
		// countdown re-renders even though the elapsed time lives in a ref.
		return roomQuotaRemainingSeconds({
			serverRemainingSeconds: roomQuota.remainingSeconds,
			resetAt: roomQuota.resetAt,
			roomUsage,
			localMeteredMs: quotaMeteredMsRef.current,
		});
	}, [legacyQuotaEnabled, roomQuota, roomUsage, quotaDisplayTick, versionedMedia, authoritativeQuota, roomSnapshotReady]);
	const cameraStackVisible = shouldShowCameraStack({
		cameraParticipantCount: displayedCameraParticipants.length,
		p2pSessionActive,
	});
	const displayedChatMessages =
		chatDisplayMode === "history" ? chatHistoryMessages : liveChatMessages;
	const liveChatVisible = displayedChatMessages.length > 0;
	useEffect(() => {
		if (versionedMedia || !roomId || !roomSnapshotReady || !camsEnabled) {
			return;
		}

		if (roomMediaSeatLimit <= 0) {
			setCamsEnabled(false);
			enqueueRoomCameraEnabledPersistence(false);
			return;
		}

		if (!localHasMediaSeat) {
			setCamsEnabled(false);
			enqueueRoomCameraEnabledPersistence(false);
		}
	}, [
		camsEnabled,
		enqueueRoomCameraEnabledPersistence,
		localHasMediaSeat,
		roomId,
		roomMediaSeatLimit,
		roomSnapshotReady,
	]);

	const setRoomStatus = useCallback(
		(nextStatus: RoomConnectionStatus) => {
			const previousStatus = statusRef.current;
			logDebug("overlay.status", nextStatus, {
				roomId: roomIdRef.current,
				participantId: participantRef.current?.id,
				video: videoDebugSnapshot(adapter.video),
			});
			if (nextStatus === "connected" && previousStatus !== "connected") {
				connectionGenerationRef.current += 1;
			}
			if (nextStatus !== "connected") {
				selfSeatDefaultsRef.current = null;
				setCatalogReturnUrl(null);
				pendingCatalogPlayback.current = null;
			}
			if (nextStatus !== "connected" && previousStatus === "connected") setRoomStartTime(null);
			if (nextStatus !== "connected") hostingTimeClock.beginTransport();
			statusRef.current = nextStatus;
			setStatus(nextStatus);
			if (nextStatus === "connected") {
				roomReconnectAttemptRef.current = 0;
				if (roomReconnectTimerRef.current !== null) {
					window.clearTimeout(roomReconnectTimerRef.current);
					roomReconnectTimerRef.current = null;
				}
			}
		},
		[adapter],
	);

	useEffect(() => {
		playbackSyncController.setSession({
			connectionGeneration: connectionGenerationRef.current,
			isHost,
			participantId: participant?.id ?? null,
			roomGeneration,
			roomId,
			roomProvider:
				roomId && roomSnapshotReady && status === "connected"
					? roomSourceProvider
					: null,
			sourceGeneration,
		});
	}, [
		isHost,
		participant?.id,
		playbackSyncController,
		roomGeneration,
		roomId,
		roomSnapshotReady,
		roomSourceProvider,
		sourceGeneration,
		status,
	]);

	useEffect(() => {
		const id = window.setInterval(
			() => setDebugEntriesCount(getDebugEntryCount()),
			1000,
		);
		return () => window.clearInterval(id);
	}, []);

	useEffect(() => {
		let cancelled = false;

		void storage
			.getItem<unknown>(OVERLAY_LAYOUT_STORAGE_KEY_V2)
			.then((storedPreferences) => {
				if (!cancelled) {
					setAppliedOverlayLayout(
						parseOverlayLayoutPreferencesV2(storedPreferences).layout,
					);
				}
			})
			.catch((error) => {
				if (!cancelled) {
					logDebug("layout", "failed to load V2 preferences", {
						error: error instanceof Error ? error.message : String(error),
					});
				}
			});

		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		let cancelled = false;
		const preferenceRevision = reactionsPreferenceRevisionRef.current;

		void storage
			.getItem<unknown>(REACTIONS_ENABLED_STORAGE_KEY)
			.then((storedValue) => {
				if (
					!cancelled &&
					reactionsPreferenceRevisionRef.current === preferenceRevision
				) {
					setReactionsEnabled(parseReactionsEnabled(storedValue));
				}
			})
			.catch((error) => {
				logDebug("overlay.reactions", "failed to load enabled preference", {
					error: error instanceof Error ? error.message : String(error),
				});
			});

		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		let cancelled = false;

		void storage
			.getItem<boolean | string>(HOLD_FIRE_SUPER_REACTION_EXPERIMENT.storageKey)
			.then((storedFlag) => {
				if (!cancelled && storedFlag !== null) {
					setExperimentalSuperReactionsEnabled(
						normalizeExperimentFlag(
							storedFlag,
							HOLD_FIRE_SUPER_REACTION_EXPERIMENT.defaultEnabled,
						),
					);
				}
			});

		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		const surface = primeBrowsing ? overlayRootRef.current : adapter.container;
		if (!surface || (!primeBrowsing && !adapterActive)) {
			return;
		}

		let disposed = false;

		const updateViewportSize = () => {
			if (disposed) {
				return;
			}

			const rect = surface.getBoundingClientRect();
			const nextSize = {
				height: normalizeOverlayViewportDimension(rect.height),
				width: normalizeOverlayViewportDimension(rect.width),
			};
			setOverlayViewportSize((current) =>
				current.width === nextSize.width && current.height === nextSize.height
					? current
					: nextSize,
			);
		};

		updateViewportSize();
		const observer =
			typeof ResizeObserver === "undefined"
				? null
				: new ResizeObserver(updateViewportSize);
		observer?.observe(surface);
		window.addEventListener("resize", updateViewportSize);
		document.addEventListener("fullscreenchange", updateViewportSize, true);

		return () => {
			disposed = true;
			observer?.disconnect();
			window.removeEventListener("resize", updateViewportSize);
			document.removeEventListener(
				"fullscreenchange",
				updateViewportSize,
				true,
			);
		};
	}, [adapter, adapterActive, primeBrowsing]);

	useEffect(() => {
		let cancelled = false;

		void storage
			.getItem<ChatDisplayMode | string>(CHAT_DISPLAY_MODE_STORAGE_KEY)
			.then((mode) => {
				if (!cancelled && mode !== null) {
					setChatDisplayMode(normalizeChatDisplayMode(mode));
				}
			});

		return () => {
			cancelled = true;
		};
	}, []);

	const handleOverlayLayoutApply = useCallback(
		async (layout: OverlayLayoutDefinition) => {
			const nextLayout = normalizeOverlayLayoutDefinition(layout);
			await storage.setItem(OVERLAY_LAYOUT_STORAGE_KEY_V2, {
				version: OVERLAY_LAYOUT_STORAGE_VERSION,
				layout: nextLayout,
			});
			setAppliedOverlayLayout(nextLayout);
		},
		[],
	);

	const handleOverlayLayoutPreviewChange = useCallback(
		(layout: OverlayLayoutDefinition | null) => {
			setPreviewOverlayLayout(
				layout === null ? null : normalizeOverlayLayoutDefinition(layout),
			);
		},
		[],
	);

	const handleChatDisplayModeChange = useCallback(
		(nextMode: ChatDisplayMode) => {
			setChatDisplayMode(nextMode);
			void storage.setItem(CHAT_DISPLAY_MODE_STORAGE_KEY, nextMode);
		},
		[],
	);

	const handleReactionsEnabledToggle = useCallback(() => {
		const nextEnabled = !reactionsEnabled;
		reactionsPreferenceRevisionRef.current += 1;
		setReactionsEnabled(nextEnabled);
		void storage
			.setItem(REACTIONS_ENABLED_STORAGE_KEY, nextEnabled)
			.catch((error) => {
				logDebug("overlay.reactions", "failed to save enabled preference", {
					error: error instanceof Error ? error.message : String(error),
				});
			});
	}, [reactionsEnabled]);

	useEffect(() => {
		setMessageComposerDomGuard(
			messageComposerOpen ? "true" : messageComposerGuardActive ? "quiet" : null,
		);
	}, [
		messageComposerGuardActive,
		messageComposerOpen,
		setMessageComposerDomGuard,
	]);

	useEffect(() => {
		if (
			messageComposerOpen ||
			!messageComposerGuardActive ||
			!overlayRootRef.current
		)
			return;
		return installComposerQuietRelease(
			adapter.container,
			overlayRootRef.current,
			deactivateMessageComposerGuard,
			(event) => {
				const state = {
					experimentalSuperReactionsEnabled,
					messageComposerOpen,
					panelOpen,
					reactionsEnabled,
					reactionShortcuts: reactionShortcuts.assignments,
					roomActive: Boolean(roomId),
					voiceMode: voiceSession.mode,
				};
				// Held PTT is still an overlay gesture, even when no new action starts.
				const heldVoiceShortcut =
					state.roomActive &&
					state.voiceMode === "push-to-talk" &&
					!event.altKey &&
					!event.ctrlKey &&
					!event.metaKey &&
					!event.shiftKey &&
					(event.code === "KeyV" || event.key.toLowerCase() === "v");
				return (
					heldVoiceShortcut ||
					getHotkeyAction(event, state) !== null ||
					shouldCaptureReactionShortcutEvent(event, state)
				);
			},
		);
	}, [
		adapter.container,
		deactivateMessageComposerGuard,
		experimentalSuperReactionsEnabled,
		messageComposerGuardActive,
		messageComposerOpen,
		panelOpen,
		reactionsEnabled,
		reactionShortcuts.assignments,
		roomId,
		voiceSession.mode,
	]);

	useEffect(() => {
		if (!messageComposerOpen) {
			return;
		}

		const focusInput = () => {
			messageComposerInputRef.current?.focus({ preventScroll: true });
		};

		focusInput();
		const frameId = window.requestAnimationFrame(focusInput);
		const timeoutId = window.setTimeout(focusInput, 40);

		return () => {
			window.cancelAnimationFrame(frameId);
			window.clearTimeout(timeoutId);
		};
	}, [messageComposerOpen]);

	useEffect(() => {
		if (!messageComposerOpen) {
			return;
		}

		const form = messageComposerFormRef.current;
		if (!form) {
			return;
		}

		const closeComposer = () => {
			messageComposerInputRef.current?.blur();
			setMessageComposerOpen(false);
			setMessageComposerEmojiOpen(false);
			setMessageComposerText("");
			deactivateMessageComposerGuard();
		};
		const handleRootPointerDown = (event: Event) => {
			const insideComposer = event.composedPath().some((target) => {
				if (target === form) {
					return true;
				}
				const candidate = target as { matches?: (selector: string) => boolean };
				return (
					typeof candidate?.matches === "function" &&
					candidate.matches("form.message-composer")
				);
			});
			if (insideComposer) {
				return;
			}

			if (!disneyPlayer) {
				event.preventDefault();
				event.stopImmediatePropagation();
			}
			closeComposer();
		};
		const root = form.getRootNode();
		const closeFromPlayer = (event: Event) => {
			const host = (root as ShadowRoot).host;
			if (host && !event.composedPath().includes(host)) closeComposer();
		};
		if (disneyPlayer) document.addEventListener("pointerdown", closeFromPlayer, true);

		root.addEventListener("pointerdown", handleRootPointerDown, true);

		return () => {
			root.removeEventListener("pointerdown", handleRootPointerDown, true);
			if (disneyPlayer) document.removeEventListener("pointerdown", closeFromPlayer, true);
		};
	}, [deactivateMessageComposerGuard, disneyPlayer, messageComposerOpen]);

	useEffect(() => {
		if (!roomId) {
			messageComposerInputRef.current?.blur();
			setMessageComposerOpen(false);
			setMessageComposerEmojiOpen(false);
			setMessageComposerText("");
			deactivateMessageComposerGuard();
		}
	}, [deactivateMessageComposerGuard, roomId]);

	useEffect(() => {
		function refreshWatchHistoryOnFocus(): void {
			void watchHistoryControllerRef.current
				?.refreshAuthority()
				.catch(() => undefined);
		}

		window.addEventListener("focus", refreshWatchHistoryOnFocus);
		return () =>
			window.removeEventListener("focus", refreshWatchHistoryOnFocus);
	}, []);

	useEffect(() => {
        if (!adapterActive) { setCurrentResourceEntry(null); return; }
        const update = () => {
          setCurrentResourceEntry(readCurrentResourceDisplay(adapter));
          setPlayerSourcePending(requiresPlayableRoomSource(adapter.provider) && !adapter.getSourceDescriptor());
        };
        update(); const timer = window.setInterval(update, 1000);
        return () => { window.clearInterval(timer); setCurrentResourceEntry(null); };
    }, [adapter, adapterActive, participant?.id]);

	const personalResumeIntentRef = useRef<ReturnType<typeof takePersonalHistoryResume> | undefined>(undefined);
	useEffect(() => {
		if (personalResumeIntentRef.current !== undefined) return;
		if (initialPrimeLaunchRef.current?.waiting) return;
		const params = new URLSearchParams(location.hash.slice(1));
		const explicit = params.has("anidachiRoom") || params.has("anidachiResume");
		const captured = initialPrimeLaunchRef.current?.takeResume(location.href, adapter.getFingerprint()) ?? null;
		const live = takePersonalHistoryResume(location, (url) => history.replaceState(history.state, "", url));
		// A verified capture can match the intact canonical intent on an Amazon alias.
        // takeResume rejects a newer/different explicit intent before we remove the hash.
        personalResumeIntentRef.current = primeLaunchSuppressed ? null : (captured ?? (explicit ? live : null));
	}, []);
	useEffect(() => {
		const intent = personalResumeIntentRef.current;
		if (!intent || !identityLoaded || !participant?.id || !adapterActive) return;
		let cancelled = false; let running = false; let claimed = false;
		const owner = participant.id;
		const attempt = async () => {
			if (cancelled || running || !personalResumeIntentRef.current) return;
			// Room restoration must resolve before a personal seek is considered.
			if (roomSessionLoadedForUserId !== owner) return;
			running = true;
			try {
				const result = await applyPersonalHistoryResume(intent, {
					adapter, getOwner: () => participantRef.current?.id ?? null,
					roomActive: () => !!roomIdRef.current || watchHistoryRoomSuppressedRef.current,
					isCurrent: () => !cancelled,
					getLease: async () => { const response = await requestWatchHistory({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "bootstrap", expectedOwnerUserId: owner });
						return response.ok ? parseWatchHistoryBootstrapData(response.data)?.accessLease ?? null : null; },
					claim: async () => { if (claimed) return true;
                        const response = await requestWatchHistory({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "resume-claim", expectedOwnerUserId: owner, input: intent });
                        claimed = response.ok; return claimed; },
                    beforeSeek: () => { void watchHistoryControllerRef.current?.noteResumeSeeking(); },
				});
				if (result !== "waiting") personalResumeIntentRef.current = null;
			} finally { running = false; }
		};
		void attempt(); const timer = window.setInterval(() => { void attempt(); }, 1000);
		return () => { cancelled = true; window.clearInterval(timer); };
	}, [adapter, adapterActive, identityLoaded, participant?.id, roomSessionLoadedForUserId, roomId]);

	const watchHistoryRuntimeGate = resolveWatchHistoryRuntimeGate({
		identityLoaded,
		ownerUserId: participant?.id ?? null,
		roomSessionLoadedForUserId,
		storedRoomSessionOwnerUserId: storedRoomSession?.ownerUserId ?? null,
		roomActive: Boolean(roomId),
	});
	watchHistoryRoomSuppressedRef.current =
		watchHistoryRuntimeGate.roomSuppressed;

	useEffect(() => {
		if (!adapterActive || !watchHistoryRuntimeGate.ready) return;
		const expectedOwnerUserId = participant?.id;
		if (!expectedOwnerUserId) return;
		const definition = getDefinitionForProvider(adapter.provider);
		if (!definition?.historyPolicy || definition.provider === "generic") return;
		const historyProvider = definition.provider;
		const pageHistory = createWatchHistoryPageResolver({ send: requestWatchHistory });
		const closeHistoryPage = () => pageHistory.suspendCatalogs();
		window.addEventListener("pagehide", closeHistoryPage);
		const abortCatalog = (message: unknown) => {
			if (typeof message === "object" && message !== null && "type" in message && message.type === "ANIDACHI_WATCH_CATALOG_ABORT" && "pageId" in message && typeof message.pageId === "string") pageHistory.abortCatalogs(message.pageId);
		};
		chrome.runtime.onMessage?.addListener(abortCatalog);
		const controller = createWatchHistoryController({
			onPersisted: pageHistory.resolve,
			isOwnerCurrent: (owner) => participantRef.current?.id === owner,
			getProvider: () => historyProvider,
			getObservation: (preferences) =>
				definition.historyPolicy?.observe({ adapter, preferences }) ?? null,
			getRoomActive: () =>
				watchHistoryRoomSuppressedRef.current || Boolean(roomIdRef.current),
			loadRecordingChoice: async () => ({
				ownerUserId: expectedOwnerUserId,
				enabled: await readHistoryRecordingEnabled(expectedOwnerUserId),
			}),
			loadCachedPreferences: async () => {
				const response = await requestWatchHistory({
					type: "ANIDACHI_WATCH_HISTORY_V3",
					command: "bootstrap-cache",
					expectedOwnerUserId,
				});
				if (!response?.ok) return null;
				const loaded = parseWatchHistoryBootstrapData(response.data);
				return loaded?.ownerUserId === expectedOwnerUserId
					? { ...loaded, recordingEnabled: await readHistoryRecordingEnabled(expectedOwnerUserId) }
					: null;
			},
			loadPreferences: async () => {
				const response = await requestWatchHistory({
					type: "ANIDACHI_WATCH_HISTORY_V3",
					command: "bootstrap",
					expectedOwnerUserId,
				});
				if (!response?.ok) return null;
				const loaded = parseWatchHistoryBootstrapData(response.data);
				return loaded?.ownerUserId === expectedOwnerUserId
					? { ...loaded, recordingEnabled: await readHistoryRecordingEnabled(expectedOwnerUserId) }
					: null;
			},
			recoverCapture: async () => {
				const recovered = await requestWatchHistory({
					type: "ANIDACHI_WATCH_HISTORY_V3",
					command: "recover-storage",
				});
				if (!recovered.ok) return null;
				const bootstrapped = await requestWatchHistory({
					type: "ANIDACHI_WATCH_HISTORY_V3",
					command: "bootstrap",
					expectedOwnerUserId,
				});
				if (!bootstrapped.ok) return null;
				const loaded = parseWatchHistoryBootstrapData(bootstrapped.data);
				return loaded?.ownerUserId === expectedOwnerUserId
					? { ...loaded, recordingEnabled: await readHistoryRecordingEnabled(expectedOwnerUserId) }
					: null;
			},
			observeLocally: async (
				event,
				expectedOwnerUserId,
				meaningfulSolo,
				displayMode,
				queueForSync,
				flushNow,
			) => {
				const response = await requestWatchHistory({
					type: "ANIDACHI_WATCH_HISTORY_V3",
					command: "observe-progress",
					expectedOwnerUserId,
					event,
					meaningfulSolo,
					displayMode,
					queueForSync,
					flushNow,
				});
				return response.ok
					? ({ ok: true } as const)
					: (response as WatchHistoryCaptureResult);
			},
			onRoomHistoryAuthorityState: (state) => {
				logDebug("watch.history", "room authority state", {
					roomId: roomIdRef.current,
					state,
				});
			},
			isPlaying: () => !adapter.video.paused && !adapter.video.ended,
			isSeeking: () => adapter.video.seeking,
		});
		watchHistoryControllerRef.current = controller;
		void controller
			.start()
			.then(async () => {
				await controller.setRoomActive(watchHistoryRoomSuppressedRef.current);
				const retainedRoomAuthority = clientRef.current.historyAuthority;
				if (retainedRoomAuthority?.roomId === roomIdRef.current) {
					await controller.setRoomHistoryAuthority(retainedRoomAuthority);
				}
				await controller.recover({ startup: true });
				await requestWatchHistory(createWatchHistoryContentReconnectMessage());
				const pending = await requestWatchHistory({ type: "ANIDACHI_WATCH_HISTORY_V3", command: "pending-identities", expectedOwnerUserId });
				if (pending.ok && Array.isArray(pending.data)) for (const value of pending.data) {
					const parsed = parseWatchHistoryLocalEvent(value);
					if (parsed.success) void pageHistory.resolve(parsed.data, expectedOwnerUserId, { refreshCatalog: false }).catch(() => undefined);
				}
			})
			.catch(() => undefined);
		const removeHistoryListeners = bindWatchHistoryPlaybackListeners({
			video: adapter.video,
			controller,
		});
		const removeHistoryPreferenceListener = bindWatchHistoryPreferenceListener({
			ownerUserId: expectedOwnerUserId,
			controller,
		});
		return () => {
			pageHistory.dispose();
			window.removeEventListener("pagehide", closeHistoryPage);
			chrome.runtime.onMessage?.removeListener(abortCatalog);
			removeHistoryPreferenceListener();
			removeHistoryListeners();
			if (watchHistoryControllerRef.current === controller) {
				watchHistoryControllerRef.current = null;
			}
		};
	}, [adapter, adapterActive, participant?.id, watchHistoryRuntimeGate.ready]);

	useEffect(() => {
		const next = {
			authRevision,
			ownerUserId: participant?.id ?? null,
			accessToken: authAccessToken,
		};
		const previous = watchHistoryAuthContextRef.current;
		watchHistoryAuthContextRef.current = next;
		if (
			!shouldRefreshWatchHistoryAuthority({
				previous,
				next,
				controllerAvailable: watchHistoryControllerRef.current !== null,
			})
		) {
			return;
		}
		void watchHistoryControllerRef.current
			?.refreshAuthority()
			.catch(() => undefined);
	}, [authAccessToken, authRevision, participant?.id]);

	useEffect(() => {
		if (!watchHistoryRuntimeGate.ready) return;
		void watchHistoryControllerRef.current
			?.setRoomActive(watchHistoryRuntimeGate.roomSuppressed)
			.catch(() => undefined);
	}, [watchHistoryRuntimeGate.ready, watchHistoryRuntimeGate.roomSuppressed]);

	const sendCameraStatus = useCallback((enabled: boolean) => {
		const activeRoomId = roomIdRef.current;
		const activeParticipant = participantRef.current;
		if (!activeRoomId || !activeParticipant) {
			return;
		}

		clientRef.current.send({
			type: enabled ? "CAMERA_ON" : "CAMERA_OFF",
			roomId: activeRoomId,
			userId: activeParticipant.id,
		});
	}, []);

	const sendP2PSignal = useCallback(
		(
			toUserId: string,
			signal: P2PSignal,
			senderMediaSessionId: string,
		): RoomSendDisposition => {
			const activeRoomId = roomIdRef.current;
			const activeParticipant = participantRef.current;
			if (
				!activeRoomId ||
				!activeParticipant ||
				toUserId === activeParticipant.id
			) {
				return "dropped";
			}

			const event: ClientEvent = {
				type: "P2P_SIGNAL",
				clientSignalId: createClientSignalId(),
				roomId: activeRoomId,
				fromUserId: activeParticipant.id,
				senderConnectionId: clientRef.current.senderConnectionId,
				senderMediaSessionId,
				toUserId,
				signal,
			};
			if (roomGenerationRef.current > 0) {
				event.roomGeneration = roomGenerationRef.current;
			}
			if (sourceGenerationRef.current > 0) {
				event.sourceGeneration = sourceGenerationRef.current;
			}

			return clientRef.current.send(event);
		},
		[],
	);

	const sendMediaSeatEvent = useCallback((event: ClientEvent) => {
		clientRef.current.send(event);
	}, []);

	const requestMediaSeat = useCallback(
		(userId: string) => {
			const activeRoomId = roomIdRef.current;
			if (!activeRoomId) {
				return;
			}
			sendMediaSeatEvent({
				type: "MEDIA_JOIN_REQUEST",
				roomId: activeRoomId,
				userId,
			});
		},
		[sendMediaSeatEvent],
	);

	const cancelMediaSeatRequest = useCallback(
		(userId: string) => {
			const activeRoomId = roomIdRef.current;
			if (!activeRoomId) {
				return;
			}
			sendMediaSeatEvent({
				type: "MEDIA_JOIN_CANCEL",
				roomId: activeRoomId,
				userId,
			});
		},
		[sendMediaSeatEvent],
	);

	const grantMediaSeat = useCallback(
		(targetUserId: string) => {
			const activeRoomId = roomIdRef.current;
			if (!activeRoomId) {
				return;
			}
			sendMediaSeatEvent({
				type: "MEDIA_SEAT_GRANT",
				roomId: activeRoomId,
				targetUserId,
			});
		},
		[sendMediaSeatEvent],
	);

	const revokeMediaSeat = useCallback(
		(targetUserId: string) => {
			const activeRoomId = roomIdRef.current;
			if (!activeRoomId) {
				return;
			}
			sendMediaSeatEvent({
				type: "MEDIA_SEAT_REVOKE",
				roomId: activeRoomId,
				targetUserId,
			});
		},
		[sendMediaSeatEvent],
	);

	const handleGhostCamToggle = useCallback(() => {
		selfSeatDefaultsRef.current = null;
		const nextEnabled = !camsEnabled;
		if (nextEnabled) primeMediaBridge(clientRef.current)?.sendMediaCommand({type: "gesture", device: "camera"});
		if (versionedMedia) {
			if (mediaV3 && nextEnabled && (!localHasMediaSeat || camerasFull)) {
				showTransientPanelNotice(!localHasMediaSeat ? "Media seat required" : "All 4 cameras are in use");
				return;
			}
			if (clientRef.current.setMediaIntent("camera", nextEnabled) === "dropped") return;
			setCamsEnabled(nextEnabled);
			enqueueRoomCameraEnabledPersistence(nextEnabled, {rememberPreference: true});
			setMediaRevision(n => n + 1);
			return;
		}
		if (nextEnabled && roomIdRef.current && roomMediaSeatLimit <= 0) {
			showTransientPanelNotice("Live media is not available in this room.");
			setPanelOpen(true);
			return;
		}

		if (nextEnabled && roomIdRef.current && !localHasMediaSeat) {
			showTransientPanelNotice(
				localMediaSeatState === "requested"
					? "Waiting for the host to approve live media."
					: "Ask the host for a live media seat before turning on camera.",
			);
			setPanelOpen(true);
			return;
		}

		clearTransientPanelNotice();
		setCamsEnabled(nextEnabled);
		enqueueRoomCameraEnabledPersistence(nextEnabled, {
			rememberPreference: true,
		});
	}, [
		camsEnabled,
		versionedMedia,
		mediaV3,
		camerasFull,
		clearTransientPanelNotice,
		enqueueRoomCameraEnabledPersistence,
		localHasMediaSeat,
		localMediaSeatState,
		roomMediaSeatLimit,
		showTransientPanelNotice,
	]);

	const ghostCamSession = useGhostCam({
		primeBridge: primeMediaBridge(clientRef.current),
		captureIntents: versionedMedia ? {
			camera: clientRef.current.media?.captureIntent("camera"),
			microphone: clientRef.current.media?.captureIntent("microphone"),
		} : undefined,
		onMediaTerminalFailure: (failure) => {
			if (!clientRef.current.releaseFailedMedia(failure.intent)) return;
			if (failure.media === "camera") {
				setCamsEnabled(false);
				enqueueRoomCameraEnabledPersistence(false);
			}
			else {
				pushToTalkHeldRef.current = false;
				dispatchVoiceSession({ type: "terminal-failure" });
			}
			setMediaRevision(n => n + 1);
		},
		cameraEnabled: camsEnabled && cameraAuthorized,
		mediaSnapshot: versionedMedia ? currentMediaSnapshot : undefined,
		cameraAuthorized,
		microphoneAuthorized,
		connected: p2pSessionActive,
		incomingP2PSignals,
		participants: visibleParticipants,
		roomId,
		roomToken,
		roomGeneration,
		sourceGeneration,
		participant,
		onCameraStatus: sendCameraStatus,
		participantAudioPreferenceScope,
		participantAudioPreferences:
			resolvedVoiceAudioPreferences.preferences.participantAudio,
		participantAudioPreferencesReady,
		sendP2PSignal,
		signalingTransportReady,
	});
	const handleVoiceModeChange = useCallback(
		(mode: "open-mic" | "push-to-talk") => {
			selfSeatDefaultsRef.current = null;
			if (
				mode === "open-mic" &&
				(!roomId || !localHasMediaSeat || !p2pSessionActive)
			) {
				showTransientPanelNotice(
					!roomId
						? "Join a room before enabling Open mic."
						: localMediaSeatState === "requested"
							? "Waiting for the host to approve live media."
							: "A live media seat is required for Open mic.",
				);
				return;
			}
			if (mode === "open-mic") primeMediaBridge(clientRef.current)?.sendMediaCommand({type: "gesture", device: "microphone"});
			if (versionedMedia && mode === "open-mic" && !clientRef.current.media?.wants("microphone")) {
				if (clientRef.current.setMediaIntent("microphone", true) === "dropped") return;
				setMediaRevision(n => n + 1);
			} else if (mediaV3 && mode === "push-to-talk" && clientRef.current.media?.wants("microphone")) {
				clientRef.current.setMediaIntent("microphone", false);
				ghostCamSession.reconcileMediaAuthority(cameraAuthorized, false);
				setMediaRevision(n => n + 1);
			}

			clearTransientPanelNotice();
			pushToTalkHeldRef.current = false;
			dispatchVoiceSession({ type: "mode", mode });
			enqueueRoomVoiceModePersistence(mode, {
				rememberPreference: true,
			});
		},
		[
			clearTransientPanelNotice,
			enqueueRoomVoiceModePersistence,
			versionedMedia,
			mediaV3,
			cameraAuthorized,
			ghostCamSession.reconcileMediaAuthority,
			localHasMediaSeat,
			localMediaSeatState,
			p2pSessionActive,
			roomId,
			showTransientPanelNotice,
		],
	);
	const handleParticipantAudioChange = useCallback(
		(targetParticipantId: string, preference: ParticipantAudioPreference) => {
			ghostCamSession.setParticipantAudioOutput(
				targetParticipantId,
				preference,
			);
			commitVoiceAudioPreferences((current) =>
				updateParticipantAudioPreference(
					current,
					targetParticipantId,
					preference,
				),
			);
		},
		[commitVoiceAudioPreferences, ghostCamSession.setParticipantAudioOutput],
	);
	const getParticipantAudioPreference = useCallback(
		(targetParticipantId: string): ParticipantAudioPreference =>
			resolvedVoiceAudioPreferences.preferences.participantAudio[
				targetParticipantId
			] ?? getDefaultParticipantAudioPreference(),
		[resolvedVoiceAudioPreferences.preferences.participantAudio],
	);
	const ghostVideos = ghostCamSession.videos;
	const cameraVideoByParticipantId = useMemo(
		() => new Map(ghostVideos.map((video) => [video.participantId, video])),
		[ghostVideos],
	);
	const renderableCameraParticipants = useMemo(
		() =>
			displayedCameraParticipants.filter((item) =>
				cameraVideoByParticipantId.has(item.id),
			),
		[cameraVideoByParticipantId, displayedCameraParticipants],
	);
	const mountedCameraParticipantIds = useMemo(
		() =>
			new Set(
				(cameraStackVisible ? renderableCameraParticipants : []).map(
					(item) => item.id,
				),
			),
		[cameraStackVisible, renderableCameraParticipants],
	);
	const voiceRailParticipants = useMemo(
		() =>
			selectVoiceRailParticipants(
				visibleParticipants,
				mountedCameraParticipantIds,
			),
		[mountedCameraParticipantIds, visibleParticipants],
	);
	const roomRailVisible = shouldRenderRoomRail({
		participantCount: voiceRailParticipants.length,
		panelOpen,
		roomActive: Boolean(roomId),
	});
	const playerBottomInsetPx = playerOverlayGeometry.safeInsets.bottomPx;
	const overlayChromePlacement = getOverlayChromePlacement(
		playerOverlayGeometry,
	);
	const overlayLayoutPreviewActive = previewOverlayLayout !== null;
	const displayLayout = useMemo(() => {
		if (previewOverlayLayout) return previewOverlayLayout;
		if (!disneyCatalog) return appliedOverlayLayout;
		const dockVideo = getDefaultOverlayLayoutDefinition().video;
		return {
			...appliedOverlayLayout,
			video: { ...dockVideo, sizeStep: appliedOverlayLayout.video.sizeStep },
		};
	}, [appliedOverlayLayout, disneyCatalog, previewOverlayLayout]);
	const overlayLayoutCameraCount = overlayLayoutPreviewActive
		? 4
		: getOverlayLayoutCameraSlotCount(
				cameraStackVisible ? renderableCameraParticipants.length : 0,
			);
	const overlayLayoutViewportHeight =
		overlayViewportSize.height || playerOverlayGeometry.viewport.heightPx;
	const overlayLayoutViewportWidth =
		overlayViewportSize.width || playerOverlayGeometry.viewport.widthPx;
	const roomRailBottomPx = getRoomRailBottomInsetPx({
		playerBottomInsetPx,
		viewportHeight: overlayLayoutViewportHeight,
	});
	const adaptiveOverlayLayoutRuntimeContext = useMemo<OverlayLayoutContext>(
		() =>
			createOverlayLayoutRuntimeContext({
				cameraCount: overlayLayoutCameraCount,
				height: overlayLayoutViewportHeight,
				playerSafeInsets: playerOverlayGeometry.safeInsets,
				safePaddingPx: 12,
				width: overlayLayoutViewportWidth,
			}),
		[
			overlayLayoutCameraCount,
			overlayLayoutViewportHeight,
			overlayLayoutViewportWidth,
			playerOverlayGeometry.safeInsets,
		],
	);
	const adaptiveOverlayLayout = useMemo(
		() =>
			resolveOverlayLayout(
				displayLayout,
				adaptiveOverlayLayoutRuntimeContext,
			),
		[adaptiveOverlayLayoutRuntimeContext, displayLayout],
	);
	const cameraInteractionCorridor = useMemo(() => {
		const controlsHiddenLayout = resolveOverlayLayout(
			displayLayout,
			createOverlayLayoutRuntimeContext({
				cameraCount: overlayLayoutCameraCount,
				height: overlayLayoutViewportHeight,
				safePaddingPx: 12,
				width: overlayLayoutViewportWidth,
			}),
		);
		const maximumControlsLayout = resolveOverlayLayout(
			displayLayout,
			createOverlayLayoutRuntimeContext({
				cameraCount: overlayLayoutCameraCount,
				height: overlayLayoutViewportHeight,
				playerSafeInsets: cameraInteractionPlayerSafeInsets,
				safePaddingPx: 12,
				width: overlayLayoutViewportWidth,
			}),
		);

		return getCameraInteractionCorridor(
			[
				adaptiveOverlayLayout.video.bounds,
				controlsHiddenLayout.video.bounds,
				maximumControlsLayout.video.bounds,
			],
			{
				height: overlayLayoutViewportHeight,
				width: overlayLayoutViewportWidth,
			},
		);
	}, [
		adaptiveOverlayLayout.video.bounds,
		displayLayout,
		cameraInteractionPlayerSafeInsets,
		overlayLayoutCameraCount,
		overlayLayoutViewportHeight,
		overlayLayoutViewportWidth,
	]);
	const cameraInteraction = useCameraInteractionLock({
		cameraRef: cameraStackRef,
		enabled:
			!disneyCatalog &&
			!overlayLayoutPreviewActive &&
			cameraStackVisible &&
			renderableCameraParticipants.length > 0,
		interactionRect: cameraInteractionCorridor,
		overlayRef: overlayRootRef,
		playerGeometry: playerOverlayGeometry,
	});
	const overlayLayoutRuntimeContext = useMemo(() => {
		if (disneyCatalog || !cameraInteraction.pinnedPlayerSafeInsets) return adaptiveOverlayLayoutRuntimeContext;
		return createOverlayLayoutRuntimeContext({
			cameraCount: overlayLayoutCameraCount,
			height: overlayLayoutViewportHeight,
			playerSafeInsets: cameraInteraction.pinnedPlayerSafeInsets,
			safePaddingPx: 12,
			width: overlayLayoutViewportWidth,
		});
	}, [adaptiveOverlayLayoutRuntimeContext, cameraInteraction.pinnedPlayerSafeInsets, disneyCatalog,
		overlayLayoutCameraCount, overlayLayoutViewportHeight, overlayLayoutViewportWidth]);
	const resolvedOverlayLayout = useMemo(
		() => overlayLayoutRuntimeContext === adaptiveOverlayLayoutRuntimeContext
			? adaptiveOverlayLayout
			: resolveOverlayLayout(displayLayout, overlayLayoutRuntimeContext),
		[adaptiveOverlayLayout, adaptiveOverlayLayoutRuntimeContext, displayLayout, overlayLayoutRuntimeContext],
	);
	const cameraControlDisabledReason =
		mediaV3 && localHasMediaSeat && camerasFull && !camsEnabled ? "All 4 cameras are in use" :
		roomMediaSeatLimit <= 0
			? "Live media is not available in this room"
			: localMediaSeatState === "requested"
				? "Waiting for the host to approve media access"
				: "Media seat required";
	const overlayCssVariables = {
		...getOverlayLayoutRuntimeStyles(resolvedOverlayLayout),
		...getRoomRailRuntimeStyles({
			height: overlayLayoutViewportHeight,
			width: overlayLayoutViewportWidth,
		}),
		"--cam-stack-height": `${resolvedOverlayLayout.video.bounds.height}px`,
		"--cam-stack-width": `${resolvedOverlayLayout.video.bounds.width}px`,
		"--mini-panel-bottom-reserve": `${overlayChromePlacement.miniPanelBottomReservePx}px`,
		"--panel-available-width": playerOverlayGeometry.panel.maxWidthPx == null ? undefined : `${playerOverlayGeometry.panel.maxWidthPx}px`,
		"--panel-available-height": playerOverlayGeometry.panel.maxHeightPx == null ? undefined : `${playerOverlayGeometry.panel.maxHeightPx}px`,
		"--mini-panel-right": `${overlayChromePlacement.miniPanelRightPx}px`,
		"--mini-panel-top": primeBrowsing ? "calc(clamp(12px, 10vh, 80px) + 40px)" : `${overlayChromePlacement.miniPanelTopPx}px`,
		"--top-bubble-right": `${overlayChromePlacement.topBubbleRightPx}px`,
		"--top-bubble-top": primeBrowsing ? "clamp(12px, 10vh, 80px)" : `${overlayChromePlacement.topBubbleTopPx}px`,
		"--room-rail-bottom": `${roomRailBottomPx}px`,
	} as CSSProperties;
	const overlayClassName = [
		"anidachi-overlay",
		playerOverlayGeometry.controlsVisible ? "player-controls-visible" : "",
	]
		.filter(Boolean)
		.join(" ");
	const liveVoiceActiveSpeakerIds = ghostCamSession.activeSpeakerIds;
	const voiceIndicatorParticipantIds = useMemo(
		() =>
			getVoiceIndicatorParticipantIds({
				localParticipantId: participant?.id ?? null,
				measuredSpeakerIds: liveVoiceActiveSpeakerIds,
				state: voiceSession,
			}),
		[liveVoiceActiveSpeakerIds, participant?.id, voiceSession],
	);
	const localLiveVoiceActive = Boolean(
		participant?.id && liveVoiceActiveSpeakerIds.includes(participant.id),
	);
	const microphonePublishingWanted = isVoiceSessionPublishing(voiceSession) && microphoneAuthorized;

	const isCurrentHost = useCallback((list = participantsRef.current) => {
		const current = participantRef.current;
		return Boolean(
			current && list.find((item) => item.id === current.id)?.role === "host",
		);
	}, []);

  const choiceSurface = window.top === window && supportsCatalogRoom(adapter.provider) &&
    (catalogRoomProvider(location.href) === adapter.provider || catalogPlayerProvider(location.href) === adapter.provider);
  const [watchOffer, setWatchOffer] = useState<string | null>(null);
  const [guestViewing] = useState(() => new GuestViewing({
    provider: () => {
      const provider = activePlayer.current?.provider;
      return supportsCatalogRoom(provider) ? provider : null;
    },
    session: () => {
      const record = storedRoomSessionRef.current;
      return record && record.roomId === roomIdRef.current && record.ownerUserId === participantRef.current?.id ? record : null;
    },
    href: () => location.href,
    playerFingerprint: () => adapterActiveRef.current && !browseMode.current ? activePlayer.current?.getFingerprint() ?? null : null,
    playerStarting: fingerprint => isHboMaxPlayerStarting(document, fingerprint),
    apply: (state, source, timing) => {
      if (source?.provider === "disneyplus") observeDisneyPlusRoomSource(document, source);
      if (source?.provider === "hbomax") observeHboMaxRoomSource(document, source);
      playbackSyncController.bindAdapter(activePlayer.current);
      void playbackSyncController.handleHostState(state, source, timing);
    },
    episodeSuccessor: () => activePlayer.current?.getEpisodeSuccessor?.(),
    playerSource: () => activePlayer.current?.getSourceDescriptor(true),
    continueEpisode: (source, record, signal) => continueGuestEpisode(document, source, record, signal),
    suspend: () => playbackSyncController.suspend(),
    persist: setRoomFollowing,
    navigate: (url, record, signal) => navigateToGuestPlayback(document, url, record, signal),
    targetChanged: setCatalogReturnUrl,
    offer: setWatchOffer,
  }));
  guestCanControlPlayer.current = () => !choiceSurface || guestViewing.together();
  useEffect(() => {
    if (!choiceSurface) return;
    const update = () => guestViewing.refresh();
    window.addEventListener("popstate", update);
    window.navigation?.addEventListener("currententrychange", update);
    document.addEventListener("yt-navigate-finish", update);
    update();
    return () => {
      window.removeEventListener("popstate", update);
      window.navigation?.removeEventListener("currententrychange", update);
      document.removeEventListener("yt-navigate-finish", update);
    };
  }, [guestViewing, choiceSurface, adapter, adapterActive, primeBrowsing]);
  useEffect(() => () => guestViewing.bind(null), [guestViewing]);

	const triggerFlameBurst = useCallback(
		(participantId: string | undefined, durationMs = 3200) => {
			if (!participantId) {
				return;
			}

			const existingTimer = flameTimersRef.current[participantId];
			if (existingTimer !== undefined) {
				window.clearTimeout(existingTimer);
			}

			setFlamingParticipantIds((current) =>
				current.includes(participantId) ? current : [...current, participantId],
			);
			flameTimersRef.current[participantId] = window.setTimeout(() => {
				delete flameTimersRef.current[participantId];
				setFlamingParticipantIds((current) =>
					current.filter((id) => id !== participantId),
				);
			}, durationMs);
		},
		[],
	);

	const enqueueLiveChatMessage = useCallback((reaction: ReactionEvent) => {
		const timerId = liveChatTimersRef.current[reaction.id];
		if (timerId !== undefined) {
			window.clearTimeout(timerId);
		}

		setLiveChatMessages((current) =>
			[
				...current.filter((item) => item.id !== reaction.id),
				{ id: reaction.id, reaction },
			].slice(-LIVE_CHAT_MAX_MESSAGES),
		);

		liveChatTimersRef.current[reaction.id] = window.setTimeout(() => {
			delete liveChatTimersRef.current[reaction.id];
			setLiveChatMessages((current) =>
				current.filter((item) => item.id !== reaction.id),
			);
		}, LIVE_CHAT_MESSAGE_TTL_MS);
	}, []);

	const recordChatHistoryMessage = useCallback((reaction: ReactionEvent) => {
		setChatHistoryMessages((current) =>
			[
				...current.filter((item) => item.id !== reaction.id),
				{ id: reaction.id, reaction },
			].slice(-CHAT_HISTORY_MAX_MESSAGES),
		);
	}, []);

	const applyDefaultHostState = useCallback(
		async (state: PlaybackState, source?: WatchSourceDescriptor) => {
			if (roomIdRef.current && roomSourceProviderRef.current === "disneyplus" &&
				source?.provider === "disneyplus" && source.videoFingerprint === state.videoFingerprint) {
				observeDisneyPlusRoomSource(document, source);
			}
			if (roomIdRef.current && roomSourceProviderRef.current === "hbomax" &&
				source?.provider === "hbomax" && source.videoFingerprint === state.videoFingerprint) {
				observeHboMaxRoomSource(document, source);
			}
			if (roomSourceProviderRef.current === "primevideo" && roomIdRef.current) {
				const target = canonicalizeRoomSourceUrl(state.sourceUrl ?? source?.sourceUrl ?? "", "primevideo");
				setCatalogReturnUrl(previous => {
					if (state.hostSurface !== "player") return null;
					if (target.ok && target.source.videoFingerprint === state.videoFingerprint) return target.source.sourceUrl;
					return previous && state.videoFingerprint === "primevideo|detail/" + previous.split("/").at(-1) ? previous : null;
				});
			}
			if (supportsCatalogReturn(roomSourceProviderRef.current) && roomIdRef.current) {
				const episode = catalogWatchSource(roomSourceProviderRef.current, state.sourceUrl ?? source?.sourceUrl ?? "");
				const inPlayer = state.hostSurface === "player" && episode && state.videoFingerprint === episode.videoFingerprint;
				setCatalogReturnUrl(inPlayer ? episode.sourceUrl : null);
				pendingCatalogPlayback.current = inPlayer && !adapterActiveRef.current
					? { roomId: roomIdRef.current, state, source } : null;
			}
			if (supportsCatalogRoom(roomSourceProviderRef.current) && roomIdRef.current) {
				catalogFollow.setRoom(roomIdRef.current);
				catalogFollow.setBrowsing(browseMode.current);
				catalogFollow.receive(state, source, (target, room, signal) =>
					followPrimeRoom(target, room, state.primePlayerVisit, signal));
				if (browseMode.current && roomClient instanceof PrimeRoomClient)
					roomClient.setBrowsingBaseline(catalogFollow.getBaseline());
			}
			if (!adapterActiveRef.current) {
				return;
			}
			await playbackSyncController.handleHostState(state, source);
		},
		[playbackSyncController, catalogFollow, roomClient],
	);

  const applyHostState = useCallback((state: PlaybackState, source?: WatchSourceDescriptor, syncGuests = false) => {
    if (choiceSurface) {
      if (roomSourceProviderRef.current === activePlayer.current?.provider) guestViewing.receive(state, source, syncGuests);
      return;
    }
    void applyDefaultHostState(state, source);
  }, [choiceSurface, guestViewing, applyDefaultHostState]);

	// Terminally end the local room session without a reconnect loop: used for
	// server-terminal errors (ROOM_FULL / SESSION_TAKEN_OVER) and for graceful
	// free-quota expiry, so the overlay settles on a clear message instead of
	// jittering between connect attempts.
	const terminateRoomSession = useCallback(
		(message: string, feedback?: RoomActionFeedback, revealPanel = true) => {
			ghostCamSession.stop();
			roomReconnectSuppressedRef.current = true;
			if (roomReconnectTimerRef.current !== null) {
				window.clearTimeout(roomReconnectTimerRef.current);
				roomReconnectTimerRef.current = null;
			}
			clientRef.current.close();
			releaseRoomTabLock();
			roomIdRef.current = null;
			setRoomId(null);
			setParticipants([]);
			setCamsEnabled(false);
			setIncomingP2PSignals([]);
			clearRoomQuotaDisplay();
			setRoomSnapshotReady(false);
			setSignalingTransportReady(null);
			roomTokenRef.current = null;
			roomShareableLinkRef.current = null;
			setRoomToken(null);
			setRoomShareableLink(null);
			setRoomCapabilities(null);
			clearStoredRoomSession();
			clearRoomHash(lobbyInvite.current);
			setAuthMessage(null);
			setRoomTerminalMessage(message || null);
			if (feedback) showRoomActionFeedback(feedback);
			announcedRoomClosingRef.current = null;
			if (revealPanel) setPanelOpen(true);
		},
		[clearRoomQuotaDisplay, clearStoredRoomSession, ghostCamSession.stop, showRoomActionFeedback],
	);

	const handleServerEvent = useCallback(
		(event: ServerEvent) => {
			logDebug("overlay.server", event.type, {
				event: roomEventDebugSnapshot(event),
				localParticipantId: participantRef.current?.id,
				isHost: isCurrentHost(),
				video: videoDebugSnapshot(adapter.video),
			});

			switch (event.type) {
				case "HOSTING_TIME_LEGACY": {
					if (hostingTimeClock.acceptLegacy(event)) renderHostingTime(n => n + 1);
					return;
				}
				case "HOSTING_TIME": {
					hostingTimeClock.checkContinuity();
					if (document.visibilityState === "hidden") hostingTimeClock.suspend({ preserveDisplay: true });
					if (hostingTimeClock.accept(event)) setRoomStartTime(null);
					renderHostingTime(n => n + 1);
					return;
				}
				case "MEDIA_SEAT_RESULT":
				case "ROOM_MEDIA_SNAPSHOT":
				case "MEDIA_INTENT_ACK":
				case "MEDIA_INTENT_ERROR": {
					const media = clientRef.current.media;
					if (media?.snapshot) {
						if (media.error) showTransientPanelNotice(media.error);
						ghostCamSession.reconcileMediaAuthority(media.canCapture("camera"), media.canCapture("microphone"), media.snapshot);
						setRoomMediaSnapshot(media.snapshot);
						if (media.snapshot.closingAt !== null) {
							const notice = JSON.stringify([authUserIdRef.current, media.snapshot.roomId, media.snapshot.roomGeneration, media.snapshot.closingAt]);
							if (announcedRoomClosingRef.current !== notice) {
								announcedRoomClosingRef.current = notice;
								setPanelOpen(true);
							}
						}
						setRoomCapabilities(media.snapshot.capabilities);
						setMediaRevision(n => n + 1);
						if (!media.wants("camera")) {
							setCamsEnabled(false);
							if (appliedMediaDefaultsSessionRef.current === storedRoomSessionRef.current?.participantSessionId) {
								enqueueRoomCameraEnabledPersistence(false);
							}
						}
						if (!media.wants("microphone")) { pushToTalkHeldRef.current = false; dispatchVoiceSession({ type: "terminal-failure" }); }
					}
					if (event.type === "MEDIA_SEAT_RESULT") void restoreSelfSeatDefaults(event);
					return;
				}
				case "ROOM_ENDED": {
					if (event.roomId !== roomIdRef.current) return;
					if (event.reason === "host_ended" && isCurrentHost()) roomClosing.begin();
					if (event.reason === "quota_exhausted") {
						if (isCurrentHost()) {
							const ended = new Date(event.endedAt);
							const resetAt = new Date(Date.UTC(ended.getUTCFullYear(), ended.getUTCMonth(), ended.getUTCDate() + 1)).toISOString();
							const free20 = hostingTimeClock.observed;
							const ownerUserId = authUserIdRef.current, loginKey = roomAuthSessionKeyRef.current;
							if (free20 && ownerUserId && loginKey) setFree20ClosedNotice({
								ownerUserId, loginKey, roomId: event.roomId, resetAt: Date.parse(resetAt),
								monotonic: performance.now(), wall: Date.now(),
								expiresAt: performance.now() + Math.max(0, Date.parse(resetAt) - event.endedAt),
							});
							showFreeQuotaNotice(resetAt, free20, !free20);
							terminateRoomSession("", undefined, !free20);
						} else {
							terminateRoomSession("The host's Free time is used up. You can join another room or create your own.");
						}
					} else if (event.reason === "capability_expired") {
						terminateRoomSession(event.hostingCutover
							? "This Free room closed because creating rooms now requires Plus or Pro. You can still join rooms for free."
							: "This room closed because the host's room access could not be renewed. You can still join rooms for free.");
					} else terminateRoomSession("", "room-closed");
					return;
				}
				case "ROOM_SNAPSHOT": {
          if (event.quota) {
            const session = storedRoomSessionRef.current;
            const local = event.participants.find(p => p.id === session?.ownerUserId);
            if (!session || local?.participantSessionId !== session.participantSessionId) return;
          }
					if (
						isStaleAuthoritativeGeneration(
							roomGenerationRef.current,
							sourceGenerationRef.current,
							event.roomGeneration,
							event.sourceGeneration,
						)
					) {
						logDebug("sync.source", "ignored stale room snapshot", {
							currentRoomGeneration: roomGenerationRef.current,
							currentSourceGeneration: sourceGenerationRef.current,
							receivedRoomGeneration: event.roomGeneration,
							receivedSourceGeneration: event.sourceGeneration,
						});
						return;
					}
					if (
						roomGenerationRef.current > 0 &&
						(roomGenerationRef.current !== event.roomGeneration ||
							sourceGenerationRef.current !== event.sourceGeneration)
					) {
						handledP2PSignalIdsRef.current.clear();
						lastSeenP2PServerSeqRef.current = 0;
						p2pSignalSequenceRef.current = 0;
						setIncomingP2PSignals([]);
						logDebug("p2p.signal", "reset on generation change", {
							fromRoomGeneration: roomGenerationRef.current,
							fromSourceGeneration: sourceGenerationRef.current,
							toRoomGeneration: event.roomGeneration,
							toSourceGeneration: event.sourceGeneration,
						});
						setRoomStartTime(null);
					}
          if (roomGenerationRef.current > 0 && roomGenerationRef.current !== event.roomGeneration) {
            authoritativeQuotaRef.current = null;
            setAuthoritativeQuota(null);
          }
					roomGenerationRef.current = event.roomGeneration;
					sourceGenerationRef.current = event.sourceGeneration;
					const currentRoomProvider = roomSourceProviderRef.current;
					const snapshotSourceProvider = event.source?.provider ?? null;
					const snapshotProvider =
						currentRoomProvider ?? snapshotSourceProvider;
					if (
						currentRoomProvider &&
						snapshotSourceProvider &&
						currentRoomProvider !== snapshotSourceProvider
					) {
						logDebug(
							"sync.source",
							"ignored conflicting room snapshot provider",
							{
								currentRoomProvider,
								snapshotSourceProvider,
								roomId: event.roomId,
							},
						);
					}
					roomSourceProviderRef.current = snapshotProvider;
					if (catalogSessionEligible && snapshotProvider === adapter.provider) confirmedPrimeRoom.current = event.roomId;
					setRoomGeneration(event.roomGeneration);
					setSourceGeneration(event.sourceGeneration);
					setRoomSourceProvider(snapshotProvider);
					setParticipants(event.participants);
					const timeSession = storedRoomSessionRef.current;
					const localTimeParticipant = event.participants.find(p => p.id === timeSession?.ownerUserId);
					const timeHost = event.participants.find(p => p.role === "host");
					if (timeSession && localTimeParticipant?.participantSessionId === timeSession.participantSessionId && timeHost) {
						hostingTimeClock.bind({ ownerUserId: timeHost.id, roomId: event.roomId, roomGeneration: event.roomGeneration });
					} else hostingTimeClock.beginTransport();
          if (event.quota) {
            const previous = authoritativeQuotaRef.current;
            const next = acceptAuthoritativeQuota(previous, event.quota, event.serverSeq);
            if (next !== previous) {
              authoritativeQuotaRef.current = next;
              setAuthoritativeQuota(next);
              quotaMeteredMsRef.current = 0;
              quotaTickAtRef.current = Date.now();
              setQuotaDisplayTick(tick => tick + 1);
            }
          } else {
            const previous = authoritativeQuotaRef.current;
            if (previous && event.serverSeq >= previous.serverSeq &&
                event.roomUsage && event.roomUsage.day >= previous.quota.day) {
              // Retain ordering fences while the new day's budget is unknown.
              authoritativeQuotaRef.current = { ...previous, serverSeq: event.serverSeq, minimumDay: event.roomUsage.day };
              setAuthoritativeQuota(null);
            }
            // The helper exists for legacy rooms too. Use negotiated or already
            // accepted v2 capabilities; an absent Free budget is still v2.
            if (!versionedMedia && !clientRef.current.media?.snapshot) {
              updateRoomUsage(event.roomUsage);
            }
          }
					if (event.capabilities) {
						setRoomCapabilities(current => current && "mediaProtocolVersion" in current ? current : event.capabilities ?? null);
					}
          if (choiceSurface) {
            const record = storedRoomSessionRef.current;
            const local = event.participants.find(p => p.id === record?.ownerUserId);
            const hostPresent = event.participants.some(p => p.role === "host" && p.connected !== false);
            guestViewing.bind(record && record.roomId === event.roomId && local?.role === "viewer" &&
              local.connected !== false && local.participantSessionId === record.participantSessionId && hostPresent ? record : null);
            if (!event.hostState) guestViewing.catalog();
          }
					setRoomSnapshotReady(true);
					playbackSyncController.setSession({
						connectionGeneration: connectionGenerationRef.current,
						isHost: isCurrentHost(event.participants),
						participantId: participantRef.current?.id ?? null,
						roomGeneration: event.roomGeneration,
						roomId: event.roomId,
						roomProvider: snapshotProvider,
						sourceGeneration: event.sourceGeneration,
					});
					if (event.hostState && !isCurrentHost(event.participants)) {
						void applyHostState(event.hostState, event.source);
					} else {
						setCatalogReturnUrl(null);
						pendingCatalogPlayback.current = null;
					}
					return;
				}
				case "SOURCE_CHANGED": {
					if (
						isStaleAuthoritativeGeneration(
							roomGenerationRef.current,
							sourceGenerationRef.current,
							event.roomGeneration,
							event.sourceGeneration,
						)
					) {
						logDebug("sync.source", "ignored stale source change", {
							currentRoomGeneration: roomGenerationRef.current,
							currentSourceGeneration: sourceGenerationRef.current,
							receivedRoomGeneration: event.roomGeneration,
							receivedSourceGeneration: event.sourceGeneration,
						});
						return;
					}
					if (
						roomGenerationRef.current > 0 &&
						(roomGenerationRef.current !== event.roomGeneration ||
							sourceGenerationRef.current !== event.sourceGeneration)
					) {
						handledP2PSignalIdsRef.current.clear();
						lastSeenP2PServerSeqRef.current = 0;
						p2pSignalSequenceRef.current = 0;
						setIncomingP2PSignals([]);
						logDebug("p2p.signal", "reset on source change", {
							fromRoomGeneration: roomGenerationRef.current,
							fromSourceGeneration: sourceGenerationRef.current,
							toRoomGeneration: event.roomGeneration,
							toSourceGeneration: event.sourceGeneration,
							source: event.source,
							previousSource: event.previousSource,
						});
						setRoomStartTime(null);
					}
					roomGenerationRef.current = event.roomGeneration;
					sourceGenerationRef.current = event.sourceGeneration;
					const sourceChangedProvider =
						roomSourceProviderRef.current ?? event.source.provider;
					if (
						roomSourceProviderRef.current &&
						roomSourceProviderRef.current !== event.source.provider
					) {
						logDebug(
							"sync.source",
							"ignored conflicting source-change provider",
							{
								currentRoomProvider: roomSourceProviderRef.current,
								receivedProvider: event.source.provider,
								roomId: event.roomId,
							},
						);
					}
					roomSourceProviderRef.current = sourceChangedProvider;
					setRoomGeneration(event.roomGeneration);
					setSourceGeneration(event.sourceGeneration);
					setRoomSourceProvider(sourceChangedProvider);
					playbackSyncController.setSession({
						connectionGeneration: connectionGenerationRef.current,
						isHost: isCurrentHost(),
						participantId: participantRef.current?.id ?? null,
						roomGeneration: event.roomGeneration,
						roomId: event.roomId,
						roomProvider: sourceChangedProvider,
						sourceGeneration: event.sourceGeneration,
					});
					if (!isCurrentHost()) {
						void applyHostState(event.hostState, event.source);
					}
					return;
				}
				case "PARTICIPANT_JOINED":
					setParticipants((current) => [
						...current.filter((item) => item.id !== event.participant.id),
						event.participant,
					]);
					return;
				case "PARTICIPANT_LEFT":
					setParticipants((current) =>
						current.filter((item) => item.id !== event.participant.id),
					);
					return;
				case "HOST_STATE":
					if (!isCurrentHost()) {
						applyHostState(event.state, undefined, event.syncGuests);
					}
					return;
				case "PLAY":
        case "PAUSE":
        case "SEEK":
          if (choiceSurface && !isCurrentHost() && !guestViewing.together()) return;
					playbackSyncController.handleRemoteCommand(event);
					return;
				case "P2P_SIGNAL": {
					if (
						event.toUserId !== participantRef.current?.id ||
						event.fromUserId === participantRef.current?.id
					) {
						return;
					}

					if (
						(roomGenerationRef.current > 0 &&
							event.roomGeneration !== roomGenerationRef.current) ||
						(sourceGenerationRef.current > 0 &&
							event.sourceGeneration !== sourceGenerationRef.current)
					) {
						logDebug("p2p.signal", "drop stale generation", {
							clientSignalId: event.clientSignalId,
							eventRoomGeneration: event.roomGeneration,
							eventSourceGeneration: event.sourceGeneration,
							roomGeneration: roomGenerationRef.current,
							sourceGeneration: sourceGenerationRef.current,
						});
						return;
					}

					if (event.serverSeq !== undefined) {
						lastSeenP2PServerSeqRef.current = Math.max(
							lastSeenP2PServerSeqRef.current,
							event.serverSeq,
						);
					}

					const dedupeKey = getIncomingP2PSignalDedupeKey(event);
					if (handledP2PSignalIdsRef.current.has(dedupeKey)) {
						logDebug("p2p.signal", "drop duplicate", {
							clientSignalId: event.clientSignalId,
							fromUserId: event.fromUserId,
							senderConnectionId: event.senderConnectionId,
							serverSeq: event.serverSeq,
						});
						return;
					}

					handledP2PSignalIdsRef.current.add(dedupeKey);
					// Bound the dedupe set so a long session can't grow it without limit
					// (it is otherwise cleared only when the room changes). Insertion
					// order is preserved, so dropping the oldest keys is safe — anything
					// that old is far beyond the 120-deep replay window below.
					pruneHandledP2PSignalIds(handledP2PSignalIdsRef.current);
					setIncomingP2PSignals((current) =>
						[
							...current,
							toIncomingP2PSignal(event, ++p2pSignalSequenceRef.current),
						].slice(-120),
					);
					return;
				}
				case "REACTION": {
					if (event.reaction.text) {
						recordChatHistoryMessage(event.reaction);
						if (chatDisplayMode === "live") {
							enqueueLiveChatMessage(event.reaction);
						}
						return;
					}
					if (!reactionsEnabled) {
						return;
					}
					if (
						event.reaction.effect === FIRE_SUPER_EFFECT ||
						event.reaction.emoji === FIRE_SUPER_REACTION_MARKER
					) {
						if (experimentalSuperReactionsEnabled) {
							triggerFlameBurst(event.reaction.userId);
						}
						return;
					}
					cueReactionParticipant(event.reaction.userId);
					setReactions((current) =>
						appendVisibleReaction(current, event.reaction),
					);
					const visibleTimerId = window.setTimeout(() => {
						reactionVisibleTimersRef.current.delete(event.reaction.id);
						setReactions((current) =>
							current.filter((item) => item.reaction.id !== event.reaction.id),
						);
					}, REACTION_VISIBLE_DURATION_MS);
					reactionVisibleTimersRef.current.set(
						event.reaction.id,
						visibleTimerId,
					);
					return;
				}
				case "ERROR":
					console.warn("[Anidachi] Room error", event.code, event.message);
					if (
						event.code === "MEDIA_SEATS_FULL" ||
						event.code === "MEDIA_SEAT_REQUIRED" ||
						event.code === "MEDIA_UNAVAILABLE"
					) {
						setCamsEnabled(false);
						enqueueRoomCameraEnabledPersistence(false);
						setAuthMessage(
							event.message ||
								"No live media seats are available in this room.",
						);
						setPanelOpen(true);
						return;
					}
					if (
						event.code === "ROOM_FULL" ||
						event.code === "SESSION_TAKEN_OVER" || event.code === "ROOM_UPDATE_REQUIRED"
					) {
						// Terminal: stop reconnecting (the server closes the socket right
						// after this event) and surface the reason instead of looping.
						// SESSION_TAKEN_OVER also prevents a reconnect ping-pong between
						// two tabs/devices of the same user (one active session).
						const fallback =
							event.code === "ROOM_FULL"
								? "This watch room is full (max 4 people)."
								: "This room was opened in another tab or device.";
						terminateRoomSession(event.message || fallback);
					}
					return;
			}
		},
		[
			adapter.id,
			adapter.video,
			applyHostState, choiceSurface, guestViewing,
			cueReactionParticipant,
			isCurrentHost,
			chatDisplayMode,
			enqueueLiveChatMessage,
			enqueueRoomCameraEnabledPersistence,
			experimentalSuperReactionsEnabled,
			playbackSyncController,
			recordChatHistoryMessage,
			restoreSelfSeatDefaults,
			reactionsEnabled,
			showTransientPanelNotice,
			terminateRoomSession,
			ghostCamSession.reconcileMediaAuthority,
			triggerFlameBurst,
      versionedMedia,
			updateRoomUsage,
		],
	);

	useEffect(() => {
		handleServerEventRef.current = handleServerEvent;
	}, [handleServerEvent]);

	const connectToRoomAsParticipant = useCallback(
		async (
			nextRoomId: string,
			activeParticipant: Participant,
			nextRoomToken: string,
			nextStoredRoomSession: RoomSessionRecord,
			admissionHandoff: RoomAdmissionHandoff | null,
			isCurrentJoin: () => boolean,
			createdRoomProvider: SourceProvider | null = null,
			createdRoomCode?: string,
		): Promise<boolean> => {
			if (!isCurrentJoin()) {
				return false;
			}

			roomReconnectSuppressedRef.current = false;
			if (roomReconnectTimerRef.current !== null) {
				window.clearTimeout(roomReconnectTimerRef.current);
				roomReconnectTimerRef.current = null;
			}

			const sameRoomReconnect = roomIdRef.current === nextRoomId;
      const priorSession = storedRoomSessionRef.current;
      if (!priorSession || !roomSessionIdentityMatches(priorSession, nextStoredRoomSession)) {
        hostingTimeClock.clear();
        authoritativeQuotaRef.current = null;
        setAuthoritativeQuota(null);
      }
      hostingTimeClock.beginTransport();
      const eventOwner = {};
      roomEventOwnerRef.current = eventOwner;
			if (!sameRoomReconnect) {
				setChatHistoryMessages([]);
				setLiveChatMessages([]);
				roomSourceProviderRef.current = createdRoomProvider;
				setRoomSourceProvider(createdRoomProvider);
				handledP2PSignalIdsRef.current.clear();
				lastSeenP2PServerSeqRef.current = 0;
				p2pSignalSequenceRef.current = 0;
				setIncomingP2PSignals([]);
			}

			setRoomSnapshotReady(false);
			setRoomMediaSnapshot(null);
			setSignalingTransportReady(null);
			if (
				nextStoredRoomSession.roomId !== nextRoomId ||
				nextStoredRoomSession.ownerUserId !== activeParticipant.id
			) {
				releaseRoomTabLock();
				throw new Error("Room admission returned a mismatched tab session");
			}
			if (!isCurrentJoin()) {
				logDebug("overlay.room", "confirmed session ignored for stale join", {
					roomId: nextRoomId,
					participantId: activeParticipant.id,
				});
				return false;
			}

			setCamsEnabled((currentCameraEnabled) =>
				getCameraEnabledForRoomConnection({
					currentCameraEnabled,
					persistedCameraEnabled: nextStoredRoomSession.cameraEnabled,
					sameRoomReconnect,
				}),
			);
			storedRoomSessionRef.current = nextStoredRoomSession;
			const login = roomAuthSessionKeyRef.current;
			const priorCode = reservedCode.current;
			const code = createdRoomCode ?? (priorCode && priorCode.login === login &&
				roomSessionIdentityMatches(nextStoredRoomSession, priorCode.session) ? priorCode.code : undefined);
			reservedCode.current = code ? { login, session: nextStoredRoomSession, code } : null;
			setStoredRoomSession(nextStoredRoomSession);
			setRoomSessionLoadedForUserId(activeParticipant.id);
			setRoomSessionLoadError(null);
			roomReconnectSuppressedRef.current = false;
			roomIdRef.current = nextRoomId;
			if (supportsCatalogRoom(createdRoomProvider)) {
				const restore = restoringBaseline.current;
				catalogFollow.setRoom(nextRoomId);
				catalogFollow.setBrowsing(browseMode.current,
					restore && roomSessionIdentityMatches(restore, nextStoredRoomSession) ? restore.browsingBaseline ?? undefined :
            ROOMS_PILOT && readLobbyRoom() === nextRoomId ? { followFirstPlay: true } : undefined);
				restoringBaseline.current = undefined;
			}
			setRoomId(nextRoomId);
			if (nextRoomToken) {
				await rememberRoomSessionRecoveryHint(
					nextRoomId,
					activeParticipant.id,
					{ canWrite: isCurrentJoin },
				);
			}
			if (!isCurrentJoin()) return false;
			if (nextRoomToken) {
				lobbyInvite.current?.consume();
				ensureRoomHash(nextRoomId);
			}
			logDebug("overlay.room", "connect requested", {
				roomId: nextRoomId,
				authenticated: true,
				participantId: activeParticipant.id,
				fingerprint: adapter.getFingerprint(),
				video: videoDebugSnapshot(adapter.video),
			});
			const timeAuthSessionKey = roomAuthSessionKeyRef.current;
			const isCurrentAttachment = () => {
				const current = storedRoomSessionRef.current;
				return roomEventOwnerRef.current === eventOwner && !!current &&
					roomSessionIdentityMatches(current, nextStoredRoomSession) &&
					roomIdRef.current === nextRoomId && participantRef.current?.id === activeParticipant.id;
			};
			clientRef.current.connect({
				...(code && clientRef.current instanceof PrimeRoomClient ? { roomCode: code } : {}),
				...(admissionHandoff ? { admissionHandoff } : {}),
				lastSeenP2PServerSeq: sameRoomReconnect
					? lastSeenP2PServerSeqRef.current
					: 0,
				participantSessionId: nextStoredRoomSession.participantSessionId,
				reconnect: sameRoomReconnect,
				roomId: nextRoomId,
				roomToken: nextRoomToken,
				participant: activeParticipant,
				videoFingerprint: adapter.getFingerprint(),
        onEvent: (event) => {
          if (!isCurrentAttachment() || ("roomId" in event && event.roomId !== nextRoomId)) return;
          if (event.type === "HOSTING_TIME" && roomAuthSessionKeyRef.current !== timeAuthSessionKey) return;
          handleServerEventRef.current(event);
        },
				onRestoredChat: reaction => {
					if (isCurrentAttachment()) recordChatHistoryMessage(reaction);
				},
				onRestoredHostingTime: scope => {
					if (isCurrentAttachment() && roomAuthSessionKeyRef.current === timeAuthSessionKey)
						hostingTimeClock.restoreNegotiation(scope);
				},
				onStatus: setRoomStatus,
				onHistoryAuthority: (authority) => {
					void watchHistoryControllerRef.current
						?.setRoomHistoryAuthority(authority)
						.catch(() => undefined);
				},
				onTerminalClose: (code) => {
					if (roomEventOwnerRef.current !== eventOwner) return;
					if (!nextRoomToken && !confirmedPrimeRoom.current) onPrimeRestoreLost?.();
					if (code === ROOM_ENDED_CLOSE_CODE) terminateRoomSession("", "room-closed");
					else terminateRoomSession(roomTerminalCloseMessage(code));
				},
				onTransportReady: ready => {
					setSignalingTransportReady(ready);
					if (roomClient instanceof PrimeRoomClient)
						roomClient.setBrowsingBaseline(browseMode.current ? catalogFollow.getBaseline() : null);
				},
			});
			return true;
		},
		[adapter, onPrimeRestoreLost, setRoomStatus, terminateRoomSession, catalogFollow, roomClient, recordChatHistoryMessage, readLobbyRoom],
	);

	const connectToExistingWebsiteRoom = useCallback(
		async (nextRoomId: string, reason: string, invitation?: PrimeLaunchHandoff) => {
			const sourceReady = () => !requiresPlayableRoomSource(adapter.provider) || !!adapter.getSourceDescriptor() ||
				(ROOMS_PILOT && browseMode.current && readLobbyRoom() === nextRoomId);
			if (!sourceReady()) return;
			const targetFingerprint = adapter.getFingerprint();
			const catalogInvite = lobbyInvite.current?.read(location.href) === nextRoomId ? lobbyInvite.current : null;
			const sameInviteSource = () => (!catalogInvite || catalogInvite.read(location.href) === nextRoomId) &&
				(!invitation || (activePlayer.current !== null && !invitation.hasDifferentRoomSource?.(activePlayer.current)));
			const skipActiveConnection = () => {
				const activeRoomId = roomIdRef.current;
				const activeStatus = statusRef.current;
				if (
					activeRoomId === nextRoomId &&
					(activeStatus === "connected" || activeStatus === "connecting")
				) {
					logDebug("overlay.room", "join skipped for active room connection", {
						reason,
						roomId: nextRoomId,
						status: activeStatus,
					});
					return true;
				}

				return false;
			};

			if (skipActiveConnection()) {
				return;
			}

			const existingJoin = roomJoinInFlightRef.current;
			if (existingJoin?.roomId === nextRoomId) {
				logDebug("overlay.room", "join skipped for in-flight room connection", {
					reason,
					roomId: nextRoomId,
				});
				return existingJoin.promise;
			}

			const joinSequence = roomJoinSequenceRef.current + 1;
			playerRoomClosedRef.current = false;
			const closeEpoch = playerCloseEpochRef.current;
			roomJoinSequenceRef.current = joinSequence;
			setRoomJoinAttempt({ roomId: nextRoomId, ownerUserId: participantRef.current?.id ?? null, sequence: joinSequence, pending: true,
				startedAt: performance.now(), presentationExpired: false });
			logDebug("overlay.room", "join started", {
				reason,
				roomId: nextRoomId,
				sequence: joinSequence,
			});

			const isCurrentJoin = () =>
				roomJoinInFlightRef.current?.sequence === joinSequence &&
				roomJoinInFlightRef.current.roomId === nextRoomId;

			const skipStaleJoin = (stage: string) => {
				if (isCurrentJoin()) {
					return false;
				}

				logDebug("overlay.room", "join skipped for stale room connection", {
					reason,
					roomId: nextRoomId,
					stage,
				});
				return true;
			};

			const joinPromise = (async () => {
				const refreshed = await refreshRoomActionIdentity(`join:${reason}`);
				if (skipStaleJoin("identity") || skipActiveConnection()) {
					return;
				}

				const activeParticipant = refreshed.participant;
				const activeAccessToken = refreshed.accessToken;
				if (!activeParticipant || !activeAccessToken) {
					setPanelOpen(true);
					setAuthMessage("Sign in to join Anidachi rooms.");
					logDebug("overlay.room", "join skipped without auth", {
						reason,
						roomId: nextRoomId,
						hasParticipant: Boolean(activeParticipant),
						hasAccessToken: Boolean(activeAccessToken),
					});
					return;
				}

				if (invitation?.verifyRoom) {
					const verified = await invitation.verifyRoom();
					if (skipStaleJoin("prime-invitation") || skipActiveConnection()) return;
					if (!sameInviteSource()) {
						invitation.consumeRoom();
						return;
					}
					if (!verified || invitation.readRoom(location.href, targetFingerprint, activeParticipant.id) !== nextRoomId) {
						invitation.consumeRoom();
						setRoomTerminalMessage("This Prime Video invitation has expired or changed. Open the room link again.");
						setPanelOpen(true);
						return;
					}
				}
				let preparedRoomSession: Awaited<
					ReturnType<typeof prepareRoomSession>
				> | null = null;
				let connected: Awaited<ReturnType<typeof connectWebsiteRoom>>;
				try {
					preparedRoomSession = await prepareRoomSession(
						activeParticipant.id,
						nextRoomId,
					);
					if (skipStaleJoin("session-prepared") || skipActiveConnection() || !sameInviteSource()) {
						await discardPreparedRoomSession(preparedRoomSession);
						if (isCurrentJoin() && !sameInviteSource()) invitation?.consumeRoom();
						return;
					}
					if (adapter.provider === "hbomax" && !sourceReady()) {
						setPlayerSourcePending(true);
						await discardPreparedRoomSession(preparedRoomSession);
						return;
					}
					connected = await connectWebsiteRoom(
						nextRoomId,
						activeAccessToken,
						preparedRoomSession,
						ROOMS_PILOT && (adapter.provider === "primevideo" || adapter.provider === "hbomax" || adapter.provider === "crunchyroll" || adapter.provider === "youtube") &&
							browseMode.current && readLobbyRoom() === nextRoomId ? adapter.provider : undefined,
					);
				} catch (error) {
					if (preparedRoomSession) {
						await discardPreparedRoomSession(preparedRoomSession).catch(
							() => undefined,
						);
					}
					if (skipStaleJoin("room-token-error")) {
						return;
					}
					throw error;
				}

				if (playerCloseEpochRef.current !== closeEpoch) {
					await requestPlayerRoomDeparture(connected.roomSession);
					return;
				}
				if (skipStaleJoin("room-token") || skipActiveConnection()) {
					return;
				}
				if (!sameInviteSource()) {
					invitation?.consumeRoom();
					await requestPlayerRoomDeparture(connected.roomSession);
					return;
				}

				roomTokenRef.current = connected.roomToken;
				setRoomToken(connected.roomToken);
				setPrivilegedRoomAuthority(connected.privilegedRoomAuthority ?? null);
				setRoomCapabilities(connected.capabilities ?? null);
				updateRoomQuota(connected.quota ?? null);
				const shareableLink = buildRoomShareableUrl(nextRoomId);
				roomShareableLinkRef.current = shareableLink;
				setRoomShareableLink(shareableLink);
				const started = await connectToRoomAsParticipant(
					nextRoomId,
					activeParticipant,
					connected.roomToken,
					connected.roomSession,
					connected.admissionHandoff ?? null,
					() =>
						isCurrentJoin() && sameInviteSource() &&
						participantRef.current?.id === activeParticipant.id,
          ROOMS_PILOT && browseMode.current && readLobbyRoom() === nextRoomId ? popupRoomProvider(location.href) : null,
				);
				if (!started && isCurrentJoin() && !sameInviteSource()) {
					invitation?.consumeRoom();
					await requestPlayerRoomDeparture(connected.roomSession);
					if (isCurrentJoin()) resetLocalRoomSession(undefined, false, connected.roomSession);
				}
			})();

			roomJoinInFlightRef.current = {
				promise: joinPromise,
				roomId: nextRoomId,
				sequence: joinSequence,
			};

			try {
				await joinPromise;
			} finally {
				if (roomJoinInFlightRef.current?.sequence === joinSequence) {
					roomJoinInFlightRef.current = null;
					setRoomJoinAttempt(current => current?.sequence === joinSequence ? { ...current, pending: false } : current);
				}
			}
		},
		[adapter, connectToRoomAsParticipant, refreshRoomActionIdentity, resetLocalRoomSession, updateRoomQuota, readLobbyRoom],
	);

	/*
	 * createAndConnectRoom owns the active room transition. If an invite auto-join
	 * is still resolving, invalidate it so it cannot connect after room creation.
	 */
	const cancelPendingRoomJoin = useCallback(() => {
		lobbyInvite.current?.consume();
		roomJoinSequenceRef.current += 1;
		roomJoinInFlightRef.current = null;
		setRoomJoinAttempt(null);
	}, []);

	const handleNativePlayerClose = useCallback((event: Event) => {
		if (!event.isTrusted) return;
		if (confirmedPrimeRoom.current && confirmedPrimeRoom.current === roomIdRef.current) {
			onPrimeClose?.();
			return;
		}
		const record = storedRoomSessionRef.current;
		const login = roomAuthSessionKeyRef.current;
		const pending = playerDepartureRef.current;
		if ((playerRoomClosedRef.current && !record) ||
			(record && pending?.login === login && roomSessionIdentityMatches(record, pending.record))) return;
		playerRoomClosedRef.current = true;
		playerCloseEpochRef.current += 1;
		cancelPendingRoomJoin();
		initialPrimeLaunchRef.current?.consumeRoom();
		initialPrimeLaunchRef.current = null;
		clearRoomHash(lobbyInvite.current);
		clearRoomSessionRecoveryHint();
		roomReconnectSuppressedRef.current = true;
		if (roomReconnectTimerRef.current !== null) {
			window.clearTimeout(roomReconnectTimerRef.current);
			roomReconnectTimerRef.current = null;
		}
		// Stop local sync/media now; storage is retired only after the background
		// has captured exact retry ownership, so clearing cannot race its lookup.
		roomEventOwnerRef.current = null;
		clientRef.current.close();
		releaseRoomTabLock();
		roomIdRef.current = null;
		setRoomId(null);
		setParticipants([]);
		setCamsEnabled(false);
		setPrivilegedRoomAuthority(null);
		// A pending create still owns its prepared record. Its late response must
		// confirm that identity so the epoch check can request exact departure.
		if (!record) return;
		const departure = { record, login };
		playerDepartureRef.current = departure;
		setRoomLeavePending(true);
		void requestPlayerRoomDeparture(record).then(() => {
			if (roomAuthSessionKeyRef.current === login && playerDepartureRef.current === departure)
				resetLocalRoomSession("", false, record);
		}).catch(error => {
			if (roomAuthSessionKeyRef.current === login && storedRoomSessionRef.current &&
				roomSessionIdentityMatches(storedRoomSessionRef.current, record)) setAuthMessage(error instanceof Error ? error.message : String(error));
			logDebug("overlay.room", "player departure failed", {message:String(error)});
		}).finally(() => {
			if (playerDepartureRef.current !== departure) return;
			playerDepartureRef.current = null;
			if (roomAuthSessionKeyRef.current !== login) return;
			setRoomLeavePending(false);
		});
	}, [cancelPendingRoomJoin, resetLocalRoomSession, onPrimeClose]);

	// Deliberately survives adapterActive=false: a confirmed close arrives during
	// suspension. Replacing the adapter unsubscribes; a missing player alone exits nothing.
	useEffect(() => adapter.subscribePlayerClose?.(handleNativePlayerClose), [adapter, handleNativePlayerClose]);

	const clearRoomReconnectTimer = useCallback(() => {
		if (roomReconnectTimerRef.current === null) {
			return;
		}

		window.clearTimeout(roomReconnectTimerRef.current);
		roomReconnectTimerRef.current = null;
	}, []);

	const showActiveRoomConflict = useCallback(
		(error: unknown): boolean => {
			if (!isActiveRoomConflictError(error)) {
				return false;
			}

			roomReconnectSuppressedRef.current = true;
			clearRoomReconnectTimer();
			setAuthMessage(
				activeRoomConflictMessage(error.activeRoom.provider, adapter.provider),
			);
			setPanelOpen(true);
			return true;
		},
		[adapter.provider, clearRoomReconnectTimer],
	);

	const scheduleRoomReconnect = useCallback(
		(reason: string) => {
			if (
				roomReconnectSuppressedRef.current ||
				roomReconnectTimerRef.current !== null
			) {
				return;
			}

			const activeRoomId = roomIdRef.current;
			if (
				!activeRoomId ||
				!participantRef.current ||
				!authAccessTokenRef.current ||
				statusRef.current === "connected" ||
				statusRef.current === "connecting"
			) {
				return;
			}

			const attempt = Math.min(roomReconnectAttemptRef.current + 1, 8);
			roomReconnectAttemptRef.current = attempt;
			const delayMs = getRoomReconnectDelayMs(attempt);
			logDebug("overlay.room", "auto reconnect scheduled", {
				attempt,
				delayMs,
				reason,
				roomId: activeRoomId,
				status: statusRef.current,
			});

			roomReconnectTimerRef.current = window.setTimeout(() => {
				roomReconnectTimerRef.current = null;

				if (roomReconnectInFlightRef.current) {
					scheduleRoomReconnect(`${reason}:busy`);
					return;
				}

				const reconnectRoomId = roomIdRef.current;
				if (
					roomReconnectSuppressedRef.current ||
					!reconnectRoomId ||
					statusRef.current === "connected" ||
					statusRef.current === "connecting"
				) {
					return;
				}

				roomReconnectInFlightRef.current = true;
				logDebug("overlay.room", "auto reconnect start", {
					attempt,
					reason,
					roomId: reconnectRoomId,
					lastSeenP2PServerSeq: lastSeenP2PServerSeqRef.current,
				});

				const reconnect = async () => {
					if (!browseMode.current) return connectToExistingWebsiteRoom(reconnectRoomId, `auto:${reason}`);
					const record = storedRoomSessionRef.current;
					const participant = participantRef.current;
					const login = roomAuthSessionKeyRef.current;
					if (!record || !participant || record.ownerUserId !== participant.id || record.roomId !== reconnectRoomId) return;
					const current = () => Boolean(activePlayer.current && !roomReconnectSuppressedRef.current &&
						roomAuthSessionKeyRef.current === login && roomIdRef.current === reconnectRoomId &&
						storedRoomSessionRef.current && roomSessionIdentityMatches(storedRoomSessionRef.current, record));
					const live = await hasLivePrimeRoomSession(record);
					if (!current()) return;
					if (live) {
						await connectToRoomAsParticipant(reconnectRoomId, participant, "", record, null, current, adapter.provider);
					} else {
						await retireUnattachedPrimeRoom(record);
						if (!current()) return;
						onPrimeRestoreLost?.();
						resetLocalRoomSession(undefined, false, record);
					}
				};
				void reconnect()
					.then(() => {
						roomReconnectAttemptRef.current = 0;
					})
					.catch((error) => {
						if (showActiveRoomConflict(error)) {
							logDebug(
								"overlay.room",
								"auto reconnect found another active room",
								{
									attemptedRoomId: reconnectRoomId,
								},
							);
							return;
						}

						// Free quota ran out — the server will keep rejecting reconnects, so
						// end gracefully instead of looping (which made the panel jitter).
						if (isQuotaExhaustedError(error)) {
							logDebug("overlay.room", "auto reconnect blocked by quota", {
								attempt,
								reason,
								roomId: reconnectRoomId,
								resetAt: error.resetAt,
							});
							// Connect reports the room host's budget, not the caller's.
							// Only a verified host may latch personal exhaustion here.
							if (isCurrentHost()) {
								showFreeQuotaNotice(error.resetAt);
								terminateRoomSession("");
							} else {
								terminateRoomSession(roomJoinUnavailableMessage(error));
								accountHostingTime.refresh();
							}
							return;
						}

						if (isTerminalRoomJoinError(error)) {
							logDebug("overlay.room", "auto reconnect terminally rejected", {
								attempt,
								reason,
								roomId: reconnectRoomId,
								status: error.status,
								code: error.code,
							});
							terminateRoomSession(roomJoinUnavailableMessage(error));
							return;
						}

						const message =
							error instanceof Error ? error.message : "Room reconnect failed";
						logDebug("overlay.room", "auto reconnect failed", {
							attempt,
							message,
							reason,
							roomId: reconnectRoomId,
						});
						if (!roomReconnectSuppressedRef.current) {
							setAuthMessage("Connection lost. Reconnecting...");
							scheduleRoomReconnect(`${reason}:retry`);
						}
					})
					.finally(() => {
						roomReconnectInFlightRef.current = false;
					});
			}, delayMs);
		},
		[
			accountHostingTime.refresh,
			connectToExistingWebsiteRoom,
			connectToRoomAsParticipant,
			onPrimeRestoreLost,
			resetLocalRoomSession,
			isCurrentHost,
			showActiveRoomConflict,
			showFreeQuotaNotice,
			terminateRoomSession,
		],
	);

	useEffect(() => {
		if (status === "closed" || status === "error") {
			scheduleRoomReconnect(status);
		}
	}, [scheduleRoomReconnect, status]);

	useEffect(() => {
		function handleOnline(): void {
			scheduleRoomReconnect("online");
		}

		function handleVisibilityChange(): void {
			if (document.visibilityState === "hidden") {
				pendingStartBalanceLogin.current = null;
				setRoomStartTime(null);
			}
			if (document.visibilityState === "visible") {
				scheduleRoomReconnect("visible");
			}
		}

		// The page is unloading or being frozen into the back/forward cache. Close
		// the socket so the Worker removes this participant promptly (no ghost
		// lingering until the keepalive pong-timeout) instead of relying on the
		// browser to tear the socket down. A real navigation discards the page; a
		// bfcache freeze resumes via pageshow/visibility below.
		function handlePageHide(): void {
			pendingStartBalanceLogin.current = null;
			setRoomStartTime(null);
			if (roomIdRef.current) {
				const client = clientRef.current;
				if (client instanceof PrimeRoomClient && hasNavigablePrimeSession()) client.detach();
				else client.close();
			}
		}

		// Restored from the back/forward cache: the overlay state survived but the
		// socket did not — reconnect to the room.
		function handlePageShow(event: PageTransitionEvent): void {
			if (event.persisted && roomIdRef.current) {
				scheduleRoomReconnect("pageshow");
			}
		}

		window.addEventListener("online", handleOnline);
		document.addEventListener("visibilitychange", handleVisibilityChange);
		window.addEventListener("pagehide", handlePageHide);
		window.addEventListener("pageshow", handlePageShow);
		return () => {
			window.removeEventListener("online", handleOnline);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
			window.removeEventListener("pagehide", handlePageHide);
			window.removeEventListener("pageshow", handlePageShow);
		};
	}, [initialPrimeRoom, scheduleRoomReconnect]);

	useEffect(() => {
		return () => {
			roomReconnectSuppressedRef.current = true;
			clearRoomReconnectTimer();
		};
	}, [clearRoomReconnectTimer]);

	useEffect(() => {
		quotaEndTriggeredRef.current = false;
	}, [roomId, roomQuota?.resetAt]);

	// Live quota countdown: accrue metered wall-clock only while the session is
	// actually burning quota, so the displayed time decreases every second
	// instead of only refreshing on reconnect/reload.
	useEffect(() => {
		if (!quotaMeteringActive) {
			quotaTickAtRef.current = null;
			return;
		}

		quotaTickAtRef.current = Date.now();
		const intervalId = window.setInterval(() => {
			const now = Date.now();
			const last = quotaTickAtRef.current ?? now;
			quotaMeteredMsRef.current += now - last;
			quotaTickAtRef.current = now;
			setQuotaDisplayTick((tick) => tick + 1);
		}, 1000);

		return () => {
			const now = Date.now();
			const last = quotaTickAtRef.current;
			if (last !== null) {
				quotaMeteredMsRef.current += now - last;
			}
			quotaTickAtRef.current = null;
			window.clearInterval(intervalId);
		};
	}, [quotaMeteringActive]);

	// Legacy hosts retain their existing quota-end path. For v2, this is only
	// a display estimate: the Worker alone sends the authoritative room end.
	useEffect(() => {
		if (
      versionedMedia ||
			!quotaMeteringActive ||
			quotaRemainingSeconds === null ||
			quotaRemainingSeconds > 0
		) {
			return;
		}
		if (quotaEndTriggeredRef.current) {
			return;
		}

		quotaEndTriggeredRef.current = true;
		const exhaustedRoomId = roomIdRef.current;
		logDebug("overlay.room", "free host quota exhausted; ending session", {
			resetAt: roomQuota?.resetAt ?? null,
			roomId: exhaustedRoomId,
		});
		if (exhaustedRoomId) {
			void (async () => {
				try {
					await requestQuotaRoomEnd(privilegedRoomContext);
					logDebug("overlay.room", "quota exhausted room ended on server", {
						roomId: exhaustedRoomId,
					});
				} catch (error) {
					logDebug("overlay.room", "quota exhausted server end failed", {
						roomId: exhaustedRoomId,
						message: error instanceof Error ? error.message : String(error),
					});
				}
			})();
		}
		showFreeQuotaNotice(roomQuota?.resetAt);
		terminateRoomSession("");
	}, [
    versionedMedia,
		quotaMeteringActive,
		quotaRemainingSeconds,
		privilegedRoomContext,
		roomQuota,
		terminateRoomSession,
	]);

	const applyParticipantIdentity = useCallback(
		(
			result: CurrentParticipantResult,
			reason: string,
			reconnectActiveRoom: boolean,
		) => {
			const activeRoomId = roomIdRef.current;
			syncAuthUserScopedState(result.tokens?.user.id ?? null, reason, roomAuthSessionKey(result.tokens));
			if (authSessionKeyRef.current !== (result.tokens?.refreshToken ?? null)) {
				setRoomTerminalMessage(null);
			}
			authSessionKeyRef.current = result.tokens?.refreshToken ?? null;
			authAccessTokenRef.current = result.tokens?.accessToken ?? null;
			participantRef.current = result.participant;
			setParticipant(result.participant);
			setAuthAuthenticated(result.authenticated);
			setAuthAccessToken(result.tokens?.accessToken ?? null);
			setAuthRevision(result.tokens?.authRevision ?? null);
			setAuthSessionKey(result.tokens?.refreshToken ?? null);
			setAccountUser(result.tokens?.user ?? null);
			setExtensionContextInvalidated(Boolean(result.requiresPageReload));
			setAuthMessage(result.message ?? null);
			if (result.authenticated) {
				roomReconnectSuppressedRef.current = false;
			} else {
				roomReconnectSuppressedRef.current = true;
				clearRoomReconnectTimer();
				roomTokenRef.current = null;
				roomShareableLinkRef.current = null;
				setRoomToken(null);
				setRoomShareableLink(null);
				setRoomCapabilities(null);
			}
			logDebug("identity", "participant ready", {
				reason,
				authenticated: result.authenticated,
				requiresPageReload: Boolean(result.requiresPageReload),
				participantId: result.participant?.id ?? null,
				displayName: result.participant?.displayName ?? null,
			});

			if (reconnectActiveRoom && activeRoomId && result.participant) {
				scheduleRoomReconnect(`identity:${reason}`);
			}
		},
		[clearRoomReconnectTimer, scheduleRoomReconnect, syncAuthUserScopedState],
	);

	const handleSignIn = useCallback(async () => {
		setAuthBusy(true);
		setAuthMessage(null);
		try {
			applyParticipantIdentity(
				await signInAndCreateParticipant(),
				"sign-in",
				true,
			);
		} catch (error) {
			setExtensionContextInvalidated(isExtensionContextInvalidatedError(error));
			setAuthMessage(authErrorMessage(error, "Sign in failed"));
		} finally {
			setAuthBusy(false);
		}
	}, [applyParticipantIdentity]);

	useEffect(() => {
		applyParticipantIdentityRef.current = applyParticipantIdentity;
	}, [applyParticipantIdentity]);

	useEffect(() => {
		let sequence = 0;
		let disposed = false;

		const refreshIdentityFromStorage = (reason: string) => {
			const currentSequence = ++sequence;
			void createCurrentParticipant().then((result) => {
				if (disposed || currentSequence !== sequence) {
					return;
				}

				applyParticipantIdentityRef.current(result, reason, true);
				setIdentityLoaded(true);
			});
		};

		const unwatch = storage.watch(AUTH_TOKENS_KEY, (nextValue, previousValue) => {
			invalidateWatchHistoryOnAuthStorageChange(watchHistoryControllerRef.current, nextValue, previousValue);
			// Retire old room callbacks synchronously. A rapid logout/login can make
			// the async identity refresh skip the intermediate signed-out result.
			const tokens = normalizeExtensionAuthTokens(nextValue);
			syncAuthUserScopedState(tokens?.user.id ?? null, "auth-storage", roomAuthSessionKey(tokens));
			refreshIdentityFromStorage("auth-storage");
		});
		return () => {
			disposed = true;
			unwatch();
		};
	}, [syncAuthUserScopedState]);

	useEffect(() => {
		if (!panelOpen || !identityLoaded) {
			return;
		}

		let cancelled = false;
		void createCurrentParticipant().then(async (result) => {
			if (cancelled) {
				return;
			}

			applyParticipantIdentityRef.current(result, "panel-open", true);
			if (result.authenticated || result.requiresPageReload) {
				return;
			}

			const adopted = await adoptWebsiteSessionWithRetry({
				initialResult: result,
				readCurrentIdentity: () => createCurrentParticipant(),
				trySilentSignIn,
				shouldContinue: () =>
					!cancelled &&
					document.visibilityState !== "hidden",
				onAttempt: (attempt) => {
					if (
						attempt.reason === "silent-miss" ||
						attempt.reason === "current-miss"
					) {
						logDebug("identity", "panel-open silent adoption retry", {
							reason: attempt.reason,
						});
					}
				},
			});
			if (
				cancelled ||
				(!adopted.result?.authenticated && !adopted.result?.requiresPageReload)
			) {
				return;
			}

			applyParticipantIdentityRef.current(
				adopted.result,
				`panel-open-${adopted.reason}`,
				true,
			);
		});

		return () => {
			cancelled = true;
		};
	}, [adapter, identityLoaded, panelOpen]);

	const createAndConnectRoom = useCallback(
		async (reason: string, expectedOwner?: string) => {
			if ((browseMode.current && !(ROOMS_PILOT && popupRoomProvider(location.href) === adapter.provider)) || initialPrimeLaunchRef.current?.waiting) return null;
			if (roomIdRef.current) {
				logDebug("overlay.room", "create skipped while room is active", {
					reason,
					roomId: roomIdRef.current,
				});
				return null;
			}

			cancelPendingRoomJoin();
			playerRoomClosedRef.current = false;
			const closeEpoch = playerCloseEpochRef.current;
			const createSequence = roomJoinSequenceRef.current;
			const isCurrentCreate = () =>
				roomJoinSequenceRef.current === createSequence;
			const refreshed = await refreshRoomActionIdentity(`create:${reason}`);
			if (!isCurrentCreate()) {
				return null;
			}
			const activeParticipant = refreshed.participant;
			const activeAccessToken = refreshed.accessToken;
      if (expectedOwner && activeParticipant?.id !== expectedOwner) return null;
			setHostingPaywallOpen(false);
			if (!activeParticipant || !activeAccessToken) {
				setPanelOpen(true);
				setAuthMessage("Sign in to create Anidachi rooms.");
				logDebug("overlay.room", "create skipped without participant", {
					reason,
				});
				return null;
			}

			// One active tab per browser (Block 4.3): don't open a second room from
			// another tab while one is already active here.
			if (!(await acquireRoomTabLock())) {
				setPanelOpen(true);
				setAuthMessage("A watch room is already open in another tab.");
				logDebug("overlay.room", "create blocked by tab lock", { reason });
				return null;
			}
			if (!isCurrentCreate()) {
				return null;
			}

			// Idempotency key survives retries of the same create attempt and is
			// cleared only on success, so a network retry reuses the same room.
			createRequestIdRef.current ??= crypto.randomUUID();
			let preparedRoomSession: Awaited<
				ReturnType<typeof prepareRoomSession>
			> | null = null;
			let created: Awaited<ReturnType<typeof createRoom>>;
			try {
				preparedRoomSession = await prepareRoomSession(
					activeParticipant.id,
					null,
				);
				if (!isCurrentCreate()) {
					await discardPreparedRoomSession(preparedRoomSession);
					return null;
				}
				// Read one coherent playing source after async identity/session work.
				// Prime can replace the episode without changing the address bar.
				const fromCatalog = browseMode.current;
				const lobbyProvider = fromCatalog && ROOMS_PILOT ? popupRoomProvider(location.href) : null;
				if (fromCatalog && (!lobbyProvider || lobbyProvider !== adapter.provider))
					throw new Error("The page changed. Open Room and choose the platform again.");
				const source = fromCatalog ? null : adapter.getSourceDescriptor();
        if (reason === "popup" && !fromCatalog && !source) throw new Error("Start the video, or create a room from the catalog.");
				if (!lobbyProvider && !source && requiresPlayableRoomSource(adapter.provider)) {
					setPlayerSourcePending(true);
					const provider = adapter.provider === "hbomax" ? "HBO Max" : "Prime Video";
					throw new Error(provider + " is loading. Try again in a moment.");
				}
				created = await createRoom(activeAccessToken, preparedRoomSession, lobbyProvider ? {
					lobbyProvider,
					...(lobbyProvider === "primevideo" && { lobbyMarketplace: primeDomainFamily(location.hostname) }),
					title: { netflix: "Netflix watchroom", disneyplus: "Disney+ watchroom", primevideo: "Prime Video watchroom", hbomax: "HBO Max watchroom", crunchyroll: "Crunchyroll watchroom", youtube: "YouTube watchroom" }[lobbyProvider],
					clientRequestId: createRequestIdRef.current,
				} : {
					sourceUrl: source?.sourceUrl ?? buildCurrentSourceUrlForInvite(),
     ...(source?.primeNavigation ? {primeNavigation:source.primeNavigation} : {}),
					videoFingerprint: source?.videoFingerprint ?? adapter.getFingerprint(),
					title: adapter.getTitle() ?? document.title,
					clientRequestId: createRequestIdRef.current,
				});
			} catch (error) {
				if (preparedRoomSession) {
					await discardPreparedRoomSession(preparedRoomSession).catch(
						() => undefined,
					);
				}
				// Account changes and superseding joins retire this operation's errors too.
				if (!isCurrentCreate()) return null;
				releaseRoomTabLock();
				// A delayed failure belongs to the login that made the request.
				// Keep cleanup above, but do not apply its offer/quota/error to a new login.
				if (authSessionKeyRef.current !== refreshed.sessionKey) return null;
				if (isHostingSubscriptionRequiredError(error)) {
					hostingDisplay.invalidate();
					accountHostingTime.invalidate();
					setHostingRequiredOwner(activeParticipant.id);
					setHostingPaywallOpen(true);
					setPanelOpen(true);
					setAuthMessage(null);
					return null;
				}
				throw error;
			}
			createRequestIdRef.current = null;
			if (playerCloseEpochRef.current !== closeEpoch) {
				await requestPlayerRoomDeparture(created.roomSession);
				return null;
			}
			if (!isCurrentCreate()) {
				return null;
			}
			clearRoomQuotaDisplay();
			updateRoomQuota(created.quota ?? null);
			setRoomCapabilities(created.capabilities ?? null);
			if (roomIdRef.current) {
				return null;
			}
			setRoomStartTime(current => current?.sessionKey === roomAuthSessionKeyRef.current ? { ...current, roomId: created.roomId } : null);

			const nextRoomToken = created.roomToken;
			const nextShareableLink =
				created.shareableLink || buildRoomShareableUrl(created.roomId);
			roomTokenRef.current = nextRoomToken;
			roomShareableLinkRef.current = nextShareableLink;
			setRoomToken(nextRoomToken);
			setRoomShareableLink(nextShareableLink);
			setPrivilegedRoomAuthority(created.privilegedRoomAuthority ?? null);
			logDebug("overlay.room", "created", {
				reason,
				roomId: created.roomId,
				reused: created.reused === true,
				authenticated: true,
				participantId: activeParticipant.id,
			});
			setRoomHash(created.roomId);
			const connected = await connectToRoomAsParticipant(
				created.roomId,
				activeParticipant,
				nextRoomToken,
				created.roomSession,
				null,
				() =>
					isCurrentCreate() &&
					participantRef.current?.id === activeParticipant.id,
				adapter.provider,
				created.roomCode,
			);
			if (connected && reason === "popup" && isCurrentCreate() && participantRef.current?.id === activeParticipant.id) {
				void chrome.runtime.sendMessage({
					type: POPUP_HOST_INTRODUCTION_MESSAGE, action: "remember", owner: activeParticipant.id, roomId: created.roomId,
				}).then(result => {
					if (result?.allowed) setPopupTourRoom(created.roomId);
				}).catch(() => {});
			}
			return connected ? created : null;
		},
		[
			adapter,
			cancelPendingRoomJoin,
			clearRoomQuotaDisplay,
			connectToRoomAsParticipant,
			refreshRoomActionIdentity,
			updateRoomQuota,
		],
	);

	useEffect(() => {
		let cancelled = false;
		void createCurrentParticipant({ fast: true }).then(async (result) => {
			if (cancelled) {
				return;
			}

			applyParticipantIdentityRef.current(result, "initial-load", false);
			setIdentityLoaded(true);

			// The guest may have just signed in on the website (cookie session) — for
			// example after opening a shared room link — without ever connecting the
			// extension. Pick that session up silently so the overlay reflects the
			// account (and auto-joins a pending invite) without a manual "Sign in"
			// click or a page reload.
			if (result.authenticated || result.requiresPageReload) {
				return;
			}

			const adopted = await adoptWebsiteSessionWithRetry({
				initialResult: result,
				readCurrentIdentity: () => createCurrentParticipant(),
				trySilentSignIn,
				shouldContinue: () =>
					!cancelled &&
					document.visibilityState !== "hidden",
				onAttempt: (attempt) => {
					if (
						attempt.reason === "silent-miss" ||
						attempt.reason === "current-miss"
					) {
						logDebug("identity", "initial silent adoption retry", {
							reason: attempt.reason,
						});
					}
				},
			});
			if (
				cancelled ||
				(!adopted.result?.authenticated && !adopted.result?.requiresPageReload)
			) {
				return;
			}

			logDebug("identity", "silent website session adopted", {
				participantId: adopted.result.participant?.id ?? null,
				reason: adopted.reason,
			});
			applyParticipantIdentityRef.current(adopted.result, adopted.reason, true);
			setIdentityLoaded(true);
		});
		return () => {
			cancelled = true;
			activePlayer.current = null;
			roomJoinInFlightRef.current = null;
			const client = clientRef.current;
			if (client instanceof PrimeRoomClient && preservePrimeRoomOnUnmount?.() && hasNavigablePrimeSession()) client.detach();
			else client.close();
			releaseRoomTabLock();
		};
	}, []);

	useEffect(() => {
		const currentUserId = participant?.id ?? null;
		if (initialPrimeRoom) {
			// A live lookup allows attachment only. Never route this path to HTTP
			// admission, even if the session ended while the document was loading.
			if (primeRestoreAttempted.current || !identityLoaded || roomSessionLoadedForUserId !== currentUserId) return;
			primeRestoreAttempted.current = true;
			const retireFailedRestore = () => {
				void retireUnattachedPrimeRoom(initialPrimeRoom).catch(() => undefined);
				onPrimeRestoreLost?.();
			};
			if (!authAuthenticated || !participant || !storedRoomSession || !roomSessionIdentityMatches(storedRoomSession, initialPrimeRoom)) {
				retireFailedRestore();
				return;
			}
			const login = roomAuthSessionKeyRef.current;
			const generation = authGenerationRef.current;
			const current = () => Boolean(activePlayer.current && !playerRoomClosedRef.current &&
				authGenerationRef.current === generation && roomAuthSessionKeyRef.current === login &&
				participantRef.current?.id === initialPrimeRoom.ownerUserId && storedRoomSessionRef.current &&
				roomSessionIdentityMatches(storedRoomSessionRef.current, initialPrimeRoom));
			void (async () => {
				if (!await hasLivePrimeRoomSession(initialPrimeRoom) || !current()) return false;
				if (!await acquireRoomTabLock()) return false;
				if (!current()) {
					if (!roomIdRef.current) releaseRoomTabLock();
					return false;
				}
				setPrivilegedRoomAuthority(initialPrimeRoom.privilegedRoomAuthority ?? null);
				return connectToRoomAsParticipant(initialPrimeRoom.roomId, participant, "", storedRoomSession, null, current, adapter.provider);
			})().catch(() => false).then(attached => {
				if (!attached && activePlayer.current) retireFailedRestore();
			});
			return;
		}
		if (
			playerRoomClosedRef.current ||
			!identityLoaded ||
			(requiresPlayableRoomSource(adapter.provider) && !adapter.getSourceDescriptor() &&
				!(ROOMS_PILOT && browseMode.current && readLobbyRoom())) ||
			roomSessionLoadedForUserId !== currentUserId ||
			roomId ||
			roomIdRef.current
		) {
			return;
		}

		const hashRoomId = (primeLaunchSuppressed ? null : getRoomIdFromHash() ?? lobbyInvite.current?.read(location.href)) ?? capturedPrimeRoomId;
		const persistedRoomId =
			storedRoomSession?.ownerUserId === currentUserId &&
			capturedPrimeRestoreOwnerRef.current !== currentUserId
				? storedRoomSession.roomId
				: null;
		const initialRoomId = hashRoomId ?? (primeRoomRestoreSuppressed ? null : persistedRoomId);
		if (initialRoomId) {
			if (!participant) {
				setAuthMessage("Sign in to join Anidachi rooms.");
				setPanelOpen(true);
				return;
			}
			// Consuming launch A must not expose an older persisted B on rerender.
			if (capturedPrimeRoomId === initialRoomId) capturedPrimeRestoreOwnerRef.current = currentUserId;
			const launch = initialPrimeLaunchRef.current;
			const invitation = capturedPrimeRoomId === initialRoomId && launch?.verifyRoom ? launch : undefined;
			const login = roomAuthSessionKeyRef.current;
			if (invitation) {
				if (attemptedPrimeInviteRef.current === invitation) return;
				attemptedPrimeInviteRef.current = invitation;
			} else {
				launch?.consumeRoom();
			}

			void connectToExistingWebsiteRoom(
				initialRoomId,
				hashRoomId ? "hash" : "persisted",
				invitation,
			).then(() => {
				// Confirmed HTTP admission has installed a durable tab session for reconnect.
				if (activePlayer.current && roomIdRef.current === initialRoomId && roomAuthSessionKeyRef.current === login) invitation?.consumeRoom();
				else if (invitation && attemptedPrimeInviteRef.current === invitation) attemptedPrimeInviteRef.current = null;
			}).catch((error) => {
				if (invitation && (!activePlayer.current || initialPrimeLaunchRef.current !== invitation || playerRoomClosedRef.current ||
					roomAuthSessionKeyRef.current !== login)) return;
				if (showActiveRoomConflict(error)) {
					lobbyInvite.current?.consume();
					invitation?.consumeRoom();
					logDebug("overlay.room", "initial join found another active room", {
						attemptedRoomId: initialRoomId,
					});
					return;
				}

				// Quota is exhausted — drop the stale room pointer so reloads stop
				// re-attempting a join that can only fail, and show why.
				if (isQuotaExhaustedError(error)) {
					invitation?.consumeRoom();
					logDebug("overlay.room", "initial join blocked by quota", {
						roomId: initialRoomId,
						resetAt: error.resetAt,
					});
					clearStoredRoomSession();
					clearRoomHash(lobbyInvite.current);
					releaseRoomTabLock();
					setAuthMessage(null);
					setRoomTerminalMessage(roomJoinUnavailableMessage(error));
					// Admission has not established our role. Re-read our account
					// instead of assigning the room host's exhausted quota to us.
					accountHostingTime.refresh();
					setPanelOpen(true);
					return;
				}

				if (isTerminalRoomJoinError(error)) {
					invitation?.consumeRoom();
					logDebug("overlay.room", "initial join terminally rejected", {
						roomId: initialRoomId,
						status: error.status,
						code: error.code,
					});
					clearStoredRoomSession();
					clearRoomHash(lobbyInvite.current);
					releaseRoomTabLock();
					setAuthMessage(null);
					setRoomTerminalMessage(roomJoinUnavailableMessage(error));
					setPanelOpen(true);
					return;
				}

				const message =
					error instanceof Error ? error.message : "Failed to join room";
				logDebug("overlay.room", "initial join failed", {
					roomId: initialRoomId,
					message,
				});
				setAuthMessage(message);
				if (invitation) setFailedPrimeInvite(invitation);
				setPanelOpen(true);
			});
			// Restoring a room may re-enter this effect while admission is pending.
			// Never close controls the user opened during that handoff.
			if (shouldOpenPanelForInitialRoom(hashRoomId, persistedRoomId)) setPanelOpen(true);
		}
	}, [
		accountHostingTime.refresh,
		adapter,
		playerSourcePending,
		primeRoomRestoreSuppressed,
		capturedPrimeRoomId,
		failedPrimeInvite,
		clearStoredRoomSession,
		connectToExistingWebsiteRoom,
		connectToRoomAsParticipant,
		initialPrimeRoom,
		onPrimeRestoreLost,
		authAuthenticated,
		identityLoaded,
		participant,
		roomId,
		roomSessionLoadedForUserId,
		showActiveRoomConflict,
		storedRoomSession,
	]);

	useActiveAdapterPlayback({
		active: adapterActive && (!choiceSurface || !roomId || isHost || guestViewing.together()),
		adapter,
		controller: playbackSyncController,
	});
	useEffect(() => () => {
		clearDisneyPlusRoomSource(document);
		clearHboMaxRoomSource(document);
	}, [roomId]);
	useEffect(() => {
		const pending = pendingCatalogPlayback.current;
		if (choiceSurface || !supportsCatalogReturn(adapter.provider) || !adapterActive || !pending || !roomSnapshotReady || !isConnected || isHost) return;
		pendingCatalogPlayback.current = null;
		if (pending.roomId === roomId && pending.state.videoFingerprint === adapter.getFingerprint()) {
			if (pending.source?.provider === "disneyplus" && pending.source.videoFingerprint === pending.state.videoFingerprint) {
				observeDisneyPlusRoomSource(document, pending.source);
			}
			if (pending.source?.provider === "hbomax" && pending.source.videoFingerprint === pending.state.videoFingerprint) {
				observeHboMaxRoomSource(document, pending.source);
			}
			void playbackSyncController.handleHostState(pending.state, pending.source);
		}
	}, [adapter, adapterActive, roomId, roomSnapshotReady, isConnected, isHost, playbackSyncController, choiceSurface]);

	const handleCreateRoom = async (reason: "manual" | "popup" = "manual", expectedOwner?: string) => {
		if ((browseMode.current && !(ROOMS_PILOT && popupRoomProvider(location.href) === adapter.provider)) || roomCreatePending || initialPrimeLaunchRef.current?.waiting || canRetryPrimeInvite) {
			return;
		}

		if (extensionContextInvalidated) {
			setAuthMessage(EXTENSION_CONTEXT_INVALIDATED_MESSAGE);
			return;
		}

		if (!participant) {
			logDebug("overlay.room", "create skipped without participant");
			return;
		}

		clearRoomActionFeedback();
		const capturedAt = performance.now();
		pendingStartBalanceLogin.current = accountHostingTime.remainingSeconds === null ? roomAuthSessionKeyRef.current : null;
		setRoomStartTime(accountHostingTime.remainingSeconds !== null && accountHostingTime.displayExpiresAt !== null ? {
			seconds: accountHostingTime.remainingSeconds, capturedAt, wall: Date.now(),
			expiresAt: accountHostingTime.displayExpiresAt,
			sessionKey: roomAuthSessionKeyRef.current, roomId: null,
		} : null);
		setRoomCreatePending(true);
		setRoomStartPending(true);
		setPanelOpen(true);
		setAuthMessage(null);
		try {
			await waitForOverlayPaint();
			const created = await createAndConnectRoom(reason, expectedOwner);
			if (!created) setRoomStartPending(false);
		} catch (error) {
			if (showActiveRoomConflict(error)) {
				logDebug("overlay.room", "create found another active room");
				return;
			}

			if (isQuotaExhaustedError(error)) {
				logDebug("overlay.room", "create blocked by quota", {
					resetAt: error.resetAt,
				});
				showFreeQuotaNotice(error.resetAt);
				return;
			}

			const message = authErrorMessage(error, "Failed to create room");
			logDebug("overlay.room", "manual create failed", { message });
			setExtensionContextInvalidated(isExtensionContextInvalidatedError(error));
			setAuthMessage(message);
		} finally {
			setRoomCreatePending(false);
		}
	};

	useEffect(() => {
    if (!popupCreate || !ROOMS_PILOT || adapter.provider !== popupCreate.provider || !identityLoaded ||
      roomSessionLoadedForUserId !== (participant?.id ?? null)) return;
    if (getPopupCreate() !== popupCreate) return;
    setPopupCreate(null);
    if (popupCreate.owner !== participant?.id || roomIdRef.current || popupCreate.expires <= Date.now() || popupCreate.path !== location.pathname) return;
    void handleCreateRoom("popup", popupCreate.owner);
  }, [popupCreate, identityLoaded, participant?.id, roomSessionLoadedForUserId, adapter.provider]);

	const handleEndRoom = async (event: ReactMouseEvent<HTMLButtonElement>) => {
		if (!isTrustedOverlayActionEvent(event)) {
			return;
		}
		if (roomEndPending) {
			return;
		}

		clearRoomActionFeedback();
		clearRoomEndConfirmation();
		setRoomEndPending(true);
		roomClosing.begin();
		const endingLogin = roomAuthSessionKeyRef.current;
		try {
			const activeRoomId = roomIdRef.current;
			if (!activeRoomId || !isHost) {
				return;
			}

			await runOverlayPrivilegedAction(
				event,
				"end-room",
				privilegedRoomContext,
				() => {
					// ROOM_ENDED can already have returned this panel to idle while
					// the end request was still settling. Its successful response is
					// the point to replace that early read, never a newer login/room.
					if (roomAuthSessionKeyRef.current !== endingLogin ||
						(roomIdRef.current !== null && roomIdRef.current !== activeRoomId)) return;
					setRoomSettlementRevision(revision => revision + 1);
					roomReconnectSuppressedRef.current = true;
					clearRoomReconnectTimer();
					clientRef.current.close();
					releaseRoomTabLock();
					roomIdRef.current = null;
					setRoomId(null);
					setPrivilegedRoomAuthority(null);
					setParticipants([]);
					setCamsEnabled(DEFAULT_LOCAL_CAMERA_ENABLED);
					clearRoomQuotaDisplay();
					setRoomCapabilities(null);
					roomTokenRef.current = null;
					roomShareableLinkRef.current = null;
					setRoomToken(null);
					setRoomShareableLink(null);
					clearStoredRoomSession();
					clearRoomHash(lobbyInvite.current);
					setAuthMessage(null);
					showRoomActionFeedback("room-closed");
					logDebug("overlay.room", "ended by host", { roomId: activeRoomId });
				},
			);
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Failed to end room";
			logDebug("overlay.room", "end failed", {
				roomId: roomIdRef.current,
				message,
			});
			setAuthMessage(message);
		} finally {
			setRoomEndPending(false);
			if (roomIdRef.current !== null && roomAuthSessionKeyRef.current === endingLogin) roomClosing.cancel();
		}
	};

	const handleRequestEndRoom = async (
		event: ReactMouseEvent<HTMLButtonElement>,
	) => {
		if (!isTrustedOverlayActionEvent(event)) {
			return;
		}
		if (roomEndPending || !roomId || !isHost) {
			return;
		}

		if (shouldConfirmRoomEnd(participantCount) && !roomEndConfirmationPending) {
			setRoomEndConfirmationPending(true);
			if (roomEndConfirmationTimerRef.current !== null) {
				window.clearTimeout(roomEndConfirmationTimerRef.current);
			}
			roomEndConfirmationTimerRef.current = window.setTimeout(() => {
				roomEndConfirmationTimerRef.current = null;
				setRoomEndConfirmationPending(false);
			}, ROOM_END_CONFIRMATION_DURATION_MS);
			return;
		}

		await handleEndRoom(event);
	};

	const handleLeaveRoom = async () => {
		const expectedUserId = participant?.id;
		if (roomLeavePending || !roomId || !expectedUserId || isHost) {
			return;
		}

		clearRoomActionFeedback();
		setRoomLeavePending(true);
		setPanelOpen(true);
		setAuthMessage(null);
		roomReconnectSuppressedRef.current = true;
		clearRoomReconnectTimer();
		try {
			const activeRoomId = roomIdRef.current;
			if (!activeRoomId || isCurrentHost()) {
				return;
			}
			const departingSession = storedRoomSessionRef.current;
			if (
				!departingSession ||
				departingSession.roomId !== activeRoomId ||
				departingSession.ownerUserId !== expectedUserId
			) {
				throw new Error(
					"Could not verify this room session. Please try again.",
				);
			}

			let departureApplied = false;
			roomLeaving.begin();
			const outcome = await confirmExplicitRoomDeparture({
				roomSession: departingSession,
				cancelPendingJoin: cancelPendingRoomJoin,
				requestDeparture: async () => {
					await waitForOverlayPaint();
					return requestCurrentRoomDeparture(departingSession);
				},
				getCurrentRoomSession: () => storedRoomSessionRef.current,
				onConfirmed: (confirmedSession) => {
					departureApplied = resetLocalRoomSession(
						undefined,
						true,
						confirmedSession,
					);
				},
			});
			if (!departureApplied) {
				roomReconnectSuppressedRef.current = false;
				logDebug("overlay.room", "old leave acknowledgement ignored", {
					roomId: activeRoomId,
					outcome,
				});
				return;
			}
			showRoomActionFeedback("room-left");
			logDebug("overlay.room", "left by guest", {
				roomId: activeRoomId,
				outcome,
			});
		} catch (error) {
			roomReconnectSuppressedRef.current = false;
			const message =
				error instanceof Error
					? error.message
					: "Could not leave the room. Please try again.";
			logDebug("overlay.room", "leave failed", {
				roomId: roomIdRef.current,
				message,
			});
			setAuthMessage(message);
			if (statusRef.current === "closed" || statusRef.current === "error") {
				scheduleRoomReconnect("leave-failed");
			}
		} finally {
			setRoomLeavePending(false);
			if (roomIdRef.current !== null) roomLeaving.cancel();
		}
	};

	const reloadPage = useCallback(() => {
		window.location.reload();
	}, []);

	const reservation = reservedCode.current;
	const initialRoomCode = isConnected && roomSnapshotReady && storedRoomSession && reservation &&
		reservation.login === roomAuthSessionKeyRef.current && roomId === reservation.session.roomId &&
		roomSessionIdentityMatches(storedRoomSession, reservation.session) ? reservation.code : undefined;
	const loadRoomCode = useCallback(async () => {
		const owner = authUserIdRef.current;
		const generation = authGenerationRef.current;
		const current = () => owner && roomId && roomIdRef.current === roomId &&
			authUserIdRef.current === owner && authGenerationRef.current === generation;
		if (!current() || !roomId) throw new Error("No active room");
		if (clientRef.current instanceof PrimeRoomClient) {
			const session = storedRoomSessionRef.current;
			if (!session || session.roomId !== roomId || session.ownerUserId !== owner) throw new Error("Room changed");
			const code = await readLiveRoomCode(roomId, session.participantSessionId);
			if (!current() || storedRoomSessionRef.current?.participantSessionId !== session.participantSessionId)
				throw new Error("Room changed");
			return code;
		}
		// Reading a code must never reset the room or clear its existing link.
		const { tokens } = await createCurrentParticipant({ requireVerified: true });
		if (!tokens || !current() || tokens.user.id !== owner ||
			roomAuthSessionKey(tokens) !== roomAuthSessionKeyRef.current) {
			throw new Error("Room changed");
		}
		const code = await requestRoomCode(tokens.accessToken, roomId);
		if (!current()) throw new Error("Room changed");
		return code;
	}, [roomId]);

	const copyInvite = async (code?: string) => {
		if (!roomId) {
			logDebug("overlay.invite", "copy skipped without room");
			return false;
		}

		const invite = ROOMS_PILOT && popupRoomProvider(location.href) === adapter.provider ? popupRoomInvite(roomId, popupRoomProvider(location.href)) :
			roomShareableLinkRef.current ?? buildRoomShareableUrl(roomId);
		const copied = await copyRoomInviteText(
			code ?? invite,
			async (text) => {
				if (!navigator.clipboard) {
					throw new Error("Clipboard API unavailable");
				}
				await navigator.clipboard.writeText(text);
			},
			fallbackCopy,
		);
		if (!copied) {
			logDebug("overlay.invite", "copy failed", { roomId });
			return false;
		}

		logDebug("overlay.invite", "copied", { roomId, kind: code ? "code" : "link" });
		return true;
	};

	const loadInviteTargetsForRoom = useCallback(async () => {
		const activeRoomId = roomIdRef.current;
		const targetsEpoch = ++inviteTargetsRequestEpochRef.current;
		setInviteTargetsLoading(true);
		clearInviteNotice();
		if (!activeRoomId) {
			setPanelOpen(true);
			showInviteNotice("Create a room before inviting friends.", "error");
			setInviteTargetsLoading(false);
			return;
		}
		const statusRequestEpoch = ++inviteStatusRequestEpochRef.current;
		let requestOwnerUserId = authUserIdRef.current;
		let requestAccountGeneration = authGenerationRef.current;
		const isCurrentAccount = () =>
			requestOwnerUserId !== null &&
			authUserIdRef.current === requestOwnerUserId &&
			authGenerationRef.current === requestAccountGeneration;

		try {
			const refreshed = await refreshRoomActionIdentity("invite-targets");
			const { accessToken, accountGeneration, ownerUserId } = refreshed;
			if (!isCurrentAccount() || roomIdRef.current !== activeRoomId) return;
			requestOwnerUserId = ownerUserId;
			requestAccountGeneration = accountGeneration;
			const isCurrent = () =>
				isCurrentAccount() &&
				roomIdRef.current === activeRoomId;
			if (!accessToken) {
				if (roomIdRef.current === activeRoomId && authGenerationRef.current === accountGeneration) {
					showInviteNotice("Sign in to invite friends.", "error");
					setInviteTargetsLoading(false);
				}
				return;
			}
			if (!isCurrent()) return;

			const [targets, inviteResult] = await Promise.all([
				listInviteTargets(accessToken),
				listRoomInvites(accessToken, activeRoomId)
					.then((invites) => ({ ok: true as const, invites }))
					.catch((error: unknown) => ({ ok: false as const, error })),
			]);
			if (!isCurrent()) return;
			if (inviteTargetsRequestEpochRef.current === targetsEpoch) setInviteTargets(targets);
			if (
				inviteResult.ok &&
				isCurrent() &&
				inviteStatusRequestEpochRef.current === statusRequestEpoch
			) {
				setInviteTargetStatuses(
					roomInviteTargetStatuses(inviteResult.invites.sent, activeRoomId),
				);
			} else if (
				!inviteResult.ok &&
				isCurrent() &&
				inviteStatusRequestEpochRef.current === statusRequestEpoch
			) {
				showInviteNotice(
					"Could not refresh invite status. Showing the latest available status.",
					"error",
				);
				logDebug("overlay.invite", "status refresh failed", {
					roomId: activeRoomId,
					message: authErrorMessage(
						inviteResult.error,
						"Failed to load invite status",
					),
				});
			}
			logDebug("overlay.invite", "targets loaded", {
				friendCount: targets.friends.length,
				groupCount: targets.groups.length,
			});
		} catch (error) {
			if (!isCurrentAccount() || roomIdRef.current !== activeRoomId || inviteTargetsRequestEpochRef.current !== targetsEpoch) return;
			const message = authErrorMessage(error, "Failed to load invite targets");
			showInviteNotice(message, "error");
			logDebug("overlay.invite", "targets failed", { message });
		} finally {
			if (isCurrentAccount() && roomIdRef.current === activeRoomId && inviteTargetsRequestEpochRef.current === targetsEpoch) {
				setInviteTargetsLoading(false);
			}
		}
	}, [clearInviteNotice, refreshRoomActionIdentity, showInviteNotice]);

	const refreshInviteStatusesForRoom = useCallback(async () => {
		const activeRoomId = roomIdRef.current;
		if (!activeRoomId) return;
		const statusRequestEpoch = ++inviteStatusRequestEpochRef.current;
		try {
			const refreshed = await refreshRoomActionIdentity(
				"invite-status-membership-change",
			);
			const { accessToken, accountGeneration, ownerUserId } = refreshed;
			const isCurrent = () =>
				ownerUserId !== null &&
				authUserIdRef.current === ownerUserId &&
				authGenerationRef.current === accountGeneration &&
				roomIdRef.current === activeRoomId;
			if (!accessToken || !isCurrent()) return;

			const invites = await listRoomInvites(accessToken, activeRoomId);
			if (
				!isCurrent() ||
				inviteStatusRequestEpochRef.current !== statusRequestEpoch
			)
				return;
			setInviteTargetStatuses(
				roomInviteTargetStatuses(invites.sent, activeRoomId),
			);
			logDebug("overlay.invite", "status refreshed after membership changed", {
				roomId: activeRoomId,
			});
		} catch (error) {
			logDebug("overlay.invite", "membership status refresh failed", {
				roomId: activeRoomId,
				message: authErrorMessage(error, "Failed to refresh invite status"),
			});
		}
	}, [refreshRoomActionIdentity]);

	const toggleInvitePanel = useCallback(() => {
		if (invitePanelOpen) {
			setInvitePanelOpen(false);
			return;
		}

		setInvitePanelOpen(true);
	}, [invitePanelOpen]);

	useEffect(() => {
		const previous = inviteStatusMembershipRef.current;
		const current = {
			roomId,
			ready: roomSnapshotReady,
			userIdentity: participants.map((participant) => participant.id).sort().join("\u0000"),
		};

		if (previous.roomId !== roomId) {
			inviteStatusMembershipRef.current = current;
			return;
		}

		if (!invitePanelOpen) return;
		inviteStatusMembershipRef.current = current;

		if (!roomId || current.userIdentity === previous.userIdentity) {
			return;
		}

		void refreshInviteStatusesForRoom();
	}, [
		invitePanelOpen,
		isHost,
		participants,
		refreshInviteStatusesForRoom,
		roomId,
		roomSnapshotReady,
	]);

	const sendInviteToTarget = useCallback(
		async (
			targetKey: string,
			label: string,
			input: Pick<CreateRoomInviteInput, "recipientUserIds" | "groupId">,
			recipientIds: string[],
		) => {
			if (!roomIdRef.current || !inviteMembershipReady || !recipientIds.length)
				return;
			const occupied = new Set(
				[...inviteSendLocksRef.current.values()].flatMap(
					(lock) => lock.recipients,
				),
			);
			if (
				inviteSendLocksRef.current.has(targetKey) ||
				recipientIds.some((id) => occupied.has(id))
			)
				return;
			const lock = { id: crypto.randomUUID(), recipients: recipientIds };
			inviteSendLocksRef.current.set(targetKey, lock);
			setInviteSendingTargets((previous) =>
				new Map(previous).set(targetKey, recipientIds),
			);
			setInviteFailedTargets((previous) => {
				const next = new Set(previous);
				next.delete(targetKey);
				return next;
			});
			clearInviteNotice();
			const activeRoomId = roomIdRef.current;
			const initialOwner = authUserIdRef.current;
			const initialGeneration = authGenerationRef.current;
			const isCurrent = () =>
				authUserIdRef.current === initialOwner &&
				authGenerationRef.current === initialGeneration &&
				roomIdRef.current === activeRoomId &&
				inviteSendLocksRef.current.get(targetKey) === lock;
			try {
				const { accessToken, ownerUserId } =
					await refreshRoomActionIdentity("send-invite");
				if (!isCurrent()) return;
				if (!accessToken || !ownerUserId)
					throw new Error("Sign in to invite friends.");
				const requestKey = `${ownerUserId}:${activeRoomId}:${targetKey}`;
				const clientActionId =
					inviteActionIdsRef.current.get(requestKey) ?? crypto.randomUUID();
				inviteActionIdsRef.current.set(requestKey, clientActionId);
				const result = await createRoomInvite(accessToken, {
					roomId: activeRoomId,
					clientActionId,
					...input,
				});
				if (!isCurrent()) return;
				if (inviteActionIdsRef.current.get(requestKey) === clientActionId)
					inviteActionIdsRef.current.delete(requestKey);
				inviteStatusRequestEpochRef.current += 1;
				setInviteTargetStatuses((current) =>
					mergeRoomInviteTargetStatus(current, targetKey, result.invite),
				);
				void refreshInviteStatusesForRoom();
				showInviteNotice(
					result.created
						? `Invite sent to ${label}. Waiting for a response.`
						: `An invite for ${label} already exists in this room.`,
					result.created ? "success" : "info",
				);
			} catch (error) {
				if (!isCurrent()) return;
				setInviteFailedTargets((previous) => new Set(previous).add(targetKey));
				showInviteNotice(
					authErrorMessage(error, "Could not send invitation. Try again."),
					"error",
				);
			} finally {
				if (inviteSendLocksRef.current.get(targetKey) === lock) {
					inviteSendLocksRef.current.delete(targetKey);
					setInviteSendingTargets((previous) => {
						const next = new Map(previous);
						next.delete(targetKey);
						return next;
					});
				}
			}
		},
		[
			clearInviteNotice,
			inviteMembershipReady,
			refreshInviteStatusesForRoom,
			refreshRoomActionIdentity,
			showInviteNotice,
		],
	);

	const sendDirectInvite = useCallback(
		(friend: FriendListItem) => {
			const ids = roomInviteEligibleRecipientIds(
				[friend.user.userId],
				inviteTargetStatuses,
				new Set(participants.map((person) => person.id)),
			);
			if (ids.length)
				void sendInviteToTarget(
					`friend:${friend.user.userId}`,
					friend.user.displayName,
					{ recipientUserIds: ids },
					ids,
				);
		},
		[inviteTargetStatuses, participants, sendInviteToTarget],
	);
	const sendGroupInvite = useCallback(
		(group: FriendGroup) => {
			const ids = roomInviteEligibleRecipientIds(
				group.members.map((member) => member.user.userId),
				inviteTargetStatuses,
				new Set(participants.map((person) => person.id)),
			);
			if (ids.length)
				void sendInviteToTarget(
					`group:${group.id}`,
					group.name,
					{ groupId: group.id },
					ids,
				);
		},
		[inviteTargetStatuses, participants, sendInviteToTarget],
	);

	const capsuleFriendLinkScope = `${accountUser?.id ?? ""}:${authGenerationRef.current}:${roomId ?? ""}`;
	const capsuleFriendLinkCache = useMemo(createCapsuleFriendLinkCache, [
		capsuleFriendLinkScope,
	]);

	const createCapsuleFriendLink = useCallback(async () => {
		const owner = authUserIdRef.current;
		const generation = authGenerationRef.current;
		const room = roomIdRef.current;
		const current = () =>
			owner !== null &&
			authUserIdRef.current === owner &&
			authGenerationRef.current === generation &&
			roomIdRef.current === room;
		const identity = await refreshRoomActionIdentity("create-friend-link");
		if (
			!current() ||
			!identity.accessToken ||
			!identity.ownerUserId ||
			identity.ownerUserId !== owner
		)
			throw new Error("Account changed. Open Add friend again.");
		const link = await createFriendInviteLink(
			identity.accessToken,
			identity.ownerUserId,
		);
		if (!current()) throw new Error("Account changed. Open Add friend again.");
		return link;
	}, [refreshRoomActionIdentity]);

	useEffect(() => {
		if (!invitePanelOpen || !panelOpen || !roomId || !accountUser?.id) return;
		let disposed = false;
		let refreshing = false;
		const refresh = () => {
			if (disposed || refreshing || document.visibilityState === "hidden")
				return;
			refreshing = true;
			void loadInviteTargetsForRoom().finally(() => {
				refreshing = false;
			});
		};
		refresh();
		// Only an open, visible window refreshes. No background room/inbox polling.
		const timer = window.setInterval(refresh, 30_000);
		window.addEventListener("focus", refresh);
		window.addEventListener("online", refresh);
		document.addEventListener("visibilitychange", refresh);
		let signature: string | null = null;
		const unsubscribe = subscribeToAccountInboxForUser(
			accountUser.id,
			(inbox) => {
				const next = accountInboxSocialSignature(inbox);
				if (next === signature) return;
				signature = next;
				refresh();
			},
		);
		return () => {
			disposed = true;
			window.clearInterval(timer);
			unsubscribe();
			window.removeEventListener("focus", refresh);
			window.removeEventListener("online", refresh);
			document.removeEventListener("visibilitychange", refresh);
		};
	}, [
		invitePanelOpen,
		panelOpen,
		roomId,
		accountUser?.id,
		loadInviteTargetsForRoom,
	]);

	const saveDiagnostics = async (mode: DiagnosticMode) => {
		setDiagnosticStatus(`Saving ${mode}...`);
		try {
			const p2pDiagnostics = await ghostCamSession.getDiagnostics();
			const voiceDiagnostics = {
				mode: voiceSession.mode,
				microphoneStatus: ghostCamSession.microphoneStatus,
				microphonePublishingWanted,
				localSpeaking: localLiveVoiceActive,
				p2p: p2pDiagnostics,
			};
			logDebug("debug", "diagnostics save requested", {
				mode,
				entries: getDebugEntryCount(),
				roomId,
				status,
				video: videoDebugSnapshot(adapter.video),
				voice: voiceDiagnostics,
			});

			const pageDebugText =
				mode === "light" ? getCompactDebugLogText() : getDebugLogText();
			const pageDebug = JSON.parse(pageDebugText) as unknown;
			const response = await saveDiagnosticsFromPage(mode, {
				mode,
				url: location.href,
				visibilityState: document.visibilityState,
				adapterId: adapter.id,
				roomId,
				status,
				hasParticipant: Boolean(participant),
				participantId: participant?.id,
				video: videoDebugSnapshot(adapter.video),
				voice: voiceDiagnostics,
				pageDebug,
			});

			if (!response.ok) {
				setDiagnosticStatus(response.error);
				return;
			}

			setDebugEntriesCount(getDebugEntryCount());
			setDiagnosticStatus(
				`Save dialog opened for ${response.filename ?? `${mode} diagnostics`}`,
			);
		} catch (error) {
			logDebug("debug", "diagnostics save failed", {
				errorName: error instanceof Error ? error.name : "UnknownError",
				mode,
			});
			setDiagnosticStatus("Could not save diagnostics. Try again.");
		}
	};

	const clearDebug = async () => {
		clearDebugLog();
		await clearDiagnosticsFromPage().catch(() => undefined);
		setDiagnosticStatus(null);
		setDebugEntriesCount(getDebugEntryCount());
		setDiagnosticStatus("Logs cleared");
	};

	const sendReaction = useCallback(
		(emoji: string, text?: string, effect?: ReactionEvent["effect"]) => {
			if (!roomId || !participant) {
				logDebug("reaction", "send skipped", {
					hasRoom: Boolean(roomId),
					hasParticipant: Boolean(participant),
					emoji,
					effect,
					text,
				});
				return;
			}

			const reaction: ReactionEvent = {
				id: crypto.randomUUID(),
				userId: participant.id,
				roomId,
				...(emoji ? { emoji } : {}),
				...(effect ? { effect } : {}),
				...(text ? { text } : {}),
				videoTime: adapter.getCurrentTime(),
				createdAt: Date.now(),
			};

			logDebug("reaction", "send", {
				emoji,
				effect,
				text,
				videoTime: reaction.videoTime,
				userId: participant.id,
			});
			if (effect === FIRE_SUPER_EFFECT) {
				triggerFlameBurst(participant.id);
			}
			clientRef.current.send({ type: "REACTION", roomId, reaction });
		},
		[adapter, participant, roomId, triggerFlameBurst],
	);

	const cancelFireHold = useCallback((reason: string) => {
		const hold = fireHoldRef.current;
		if (!hold) {
			return;
		}

		window.clearTimeout(hold.delayTimerId);
		window.clearTimeout(hold.readyTimerId);
		hold.cleanup();
		fireHoldRef.current = null;
		setFireCharge(null);
		logDebug("reaction.fire", "hold cancelled", {
			reason,
			participantId: hold.participantId,
			heldMs: Date.now() - hold.startedAt,
		});
	}, []);

	useEffect(() => {
		if (reactionsEnabled) {
			return;
		}

		cancelFireHold("reactions-disabled");
		setReactions([]);
		for (const timerId of reactionVisibleTimersRef.current.values()) {
			window.clearTimeout(timerId);
		}
		reactionVisibleTimersRef.current.clear();
		for (const timerId of reactionIdentityCueTimersRef.current.values()) {
			window.clearTimeout(timerId);
		}
		reactionIdentityCueTimersRef.current.clear();
		setReactionCueParticipantIds(new Set());
	}, [cancelFireHold, reactionsEnabled]);

	const finishFireHold = useCallback(
		(reason: string) => {
			const hold = fireHoldRef.current;
			if (!hold) {
				return;
			}

			const heldMs = Date.now() - hold.startedAt;
			window.clearTimeout(hold.delayTimerId);
			window.clearTimeout(hold.readyTimerId);
			hold.cleanup();
			fireHoldRef.current = null;
			setFireCharge(null);

			if (heldMs < FIRE_SUPER_DELAY_MS) {
				logDebug("reaction.fire", "short fire reaction released", {
					reason,
					participantId: hold.participantId,
					heldMs,
				});
				sendReaction(FIRE_REACTION_EMOJI);
				return;
			}

			if (heldMs < FIRE_SUPER_TOTAL_MS) {
				logDebug("reaction.fire", "hold released before charged", {
					reason,
					participantId: hold.participantId,
					heldMs,
				});
				return;
			}

			logDebug("reaction.fire", "super reaction released", {
				reason,
				participantId: hold.participantId,
				heldMs,
			});
			sendReaction(FIRE_SUPER_REACTION_MARKER, undefined, FIRE_SUPER_EFFECT);
		},
		[sendReaction],
	);

	const beginFireHold = useCallback(
		(source: "hotkey" | "pointer", cleanup: () => void = () => undefined) => {
			if (!roomId || !participant) {
				logDebug("reaction.fire", "hold skipped", {
					hasRoom: Boolean(roomId),
					hasParticipant: Boolean(participant),
					source,
				});
				return false;
			}
			if (!experimentalSuperReactionsEnabled) {
				logDebug(
					"reaction.fire",
					"hold skipped because experiment is disabled",
					{ source },
				);
				return false;
			}

			cancelFireHold("restart");

			const participantId = participant.id;
			const startedAt = Date.now();
			const delayTimerId = window.setTimeout(() => {
				setFireCharge({ participantId, phase: "charging" });
			}, FIRE_SUPER_DELAY_MS);
			const readyTimerId = window.setTimeout(() => {
				setFireCharge({ participantId, phase: "ready" });
			}, FIRE_SUPER_TOTAL_MS);

			fireHoldRef.current = {
				cleanup,
				delayTimerId,
				participantId,
				readyTimerId,
				startedAt,
			};
			logDebug("reaction.fire", "hold started", { participantId, source });
			return true;
		},
		[cancelFireHold, experimentalSuperReactionsEnabled, participant, roomId],
	);

	const startPushToTalk = useCallback(() => {
		selfSeatDefaultsRef.current = null;
		if (voiceSession.mode !== "push-to-talk" || !roomId) {
			return;
		}
		if (!localHasMediaSeat) {
			setAuthMessage(
				localMediaSeatState === "requested"
					? "Waiting for the host to approve live media."
					: "Ask the host for a live media seat before using push to talk.",
			);
			setPanelOpen(true);
			return;
		}
		primeMediaBridge(clientRef.current)?.sendMediaCommand({type: "gesture", device: "microphone"});
		if (versionedMedia && !clientRef.current.media?.wants("microphone")) {
			if (clientRef.current.setMediaIntent("microphone", true) === "dropped") return;
			setMediaRevision(n => n + 1);
		}

		pushToTalkHeldRef.current = true;
		dispatchVoiceSession({ type: "push-to-talk", held: true });
	}, [localHasMediaSeat, localMediaSeatState, roomId, voiceSession.mode, versionedMedia]);

	const stopPushToTalk = useCallback(() => {
		if (voiceSession.mode !== "push-to-talk") return;
		pushToTalkHeldRef.current = false;
		// Cancel an unacknowledged first press. An acknowledged PTT microphone
		// retains the existing short, disabled warm-track reuse between presses.
		if (mediaV3 && clientRef.current.media?.wants("microphone") && !clientRef.current.media.canCapture("microphone")) {
			clientRef.current.setMediaIntent("microphone", false);
			ghostCamSession.reconcileMediaAuthority(cameraAuthorized, false);
			setMediaRevision(n => n + 1);
		}
		void ghostCamSession.setMicrophonePublishing(false, "warm");
		dispatchVoiceSession({ type: "push-to-talk", held: false });
	}, [ghostCamSession.setMicrophonePublishing, ghostCamSession.reconcileMediaAuthority, cameraAuthorized, mediaV3, voiceSession.mode]);

	const stopMicrophoneForUnmount = useCallback(() => {
		pushToTalkHeldRef.current = false;
		void ghostCamSession.setMicrophonePublishing(false, "immediate");
	}, [ghostCamSession.setMicrophonePublishing]);

	useEffect(() => {
		if (primeMediaBridge(clientRef.current) && (!p2pSessionActive || !participantAudioPreferencesReady ||
			!activeVoiceRoomSession || hydratedVoiceParticipantSessionRef.current !== activeVoiceRoomSession.participantSessionId ||
			(hydratingVoiceModeRef.current !== null && hydratingVoiceModeRef.current !== voiceSession.mode))) return;
		const publicationKey = `${microphonePublishingWanted}:${voiceSession.mode}:${microphoneAuthorized}:${clientRef.current.media?.captureIntent("microphone")?.requestId ?? "legacy"}`;
		if (microphonePublicationRef.current === publicationKey) {
			return;
		}

		microphonePublicationRef.current = publicationKey;
		void ghostCamSession.setMicrophonePublishing(
			microphonePublishingWanted,
			voiceSession.release,
			voiceSession.mode,
		);
	}, [
		ghostCamSession.setMicrophonePublishing,
		p2pSessionActive,
		participantAudioPreferencesReady,
		activeVoiceRoomSession,
		microphonePublishingWanted,
		microphoneAuthorized,
		clientRef.current.media?.captureIntent("microphone")?.requestId,
		voiceSession.mode,
		voiceSession.release,
	]);

	useEffect(() => {
		if (!ghostCamSession.microphoneTerminalFailure) {
			return;
		}

		pushToTalkHeldRef.current = false;
		dispatchVoiceSession({ type: "terminal-failure" });
	}, [ghostCamSession.microphoneTerminalFailure]);

	const unlockLiveVoicePlayback = useCallback(() => {
		void ghostCamSession.unlockAudio();
	}, [ghostCamSession.unlockAudio]);

	const openMessageComposer = useCallback(() => {
		activateMessageComposerGuard();

		if (!roomId) {
			deactivateMessageComposerGuard();
			return;
		}

		if (pushToTalkHeldRef.current) stopPushToTalk();
		setPanelOpen(false);
		setMessageComposerOpen(true);
		setMessageComposerEmojiOpen(false);
		window.requestAnimationFrame(() => {
			messageComposerInputRef.current?.focus({ preventScroll: true });
		});
	}, [activateMessageComposerGuard, deactivateMessageComposerGuard, roomId, stopPushToTalk]);

	const blurMessageComposerInput = useCallback(() => {
		const input = messageComposerInputRef.current;
		if (input && (input.getRootNode() as Document | ShadowRoot).activeElement === input) {
			input.blur();
		}
	}, []);

	const closeMessageComposer = useCallback(() => {
		keepPlayerQuietAfterComposer();
		blurMessageComposerInput();
		setMessageComposerOpen(false);
		setMessageComposerEmojiOpen(false);
		setMessageComposerText("");
	}, [blurMessageComposerInput, keepPlayerQuietAfterComposer]);

	const insertComposerEmoji = useCallback(
		(emoji: string) => {
			const input = messageComposerInputRef.current;
			const selectionStart =
				input?.selectionStart ?? messageComposerText.length;
			const selectionEnd = input?.selectionEnd ?? selectionStart;
			const before = messageComposerText.slice(0, selectionStart);
			const after = messageComposerText.slice(selectionEnd);
			const prefix = before && !/\s$/.test(before) ? " " : "";
			const suffix = after && !/^\s/.test(after) ? " " : "";
			const insertion = `${prefix}${emoji}${suffix}`;
			const nextText = `${before}${insertion}${after}`.slice(0, 140);
			const nextCaret = Math.min(
				before.length + insertion.length,
				nextText.length,
			);

			setMessageComposerText(nextText);
			window.requestAnimationFrame(() => {
				const nextInput = messageComposerInputRef.current;
				nextInput?.focus({ preventScroll: true });
				nextInput?.setSelectionRange(nextCaret, nextCaret);
			});
		},
		[messageComposerText],
	);

	const submitMessageComposer = useCallback(
		(event?: FormEvent<HTMLFormElement>) => {
			if (event) {
				event.preventDefault();
				event.stopPropagation();
				event.nativeEvent.stopImmediatePropagation();
			}
			const text = messageComposerText.trim();
			if (!text) {
				closeMessageComposer();
				return;
			}
			if (!roomId) return;

			sendReaction("", text);
			keepPlayerQuietAfterComposer();
			blurMessageComposerInput();
			setMessageComposerText("");
			setMessageComposerOpen(false);
			setMessageComposerEmojiOpen(false);
		},
		[
			blurMessageComposerInput,
			closeMessageComposer,
			keepPlayerQuietAfterComposer,
			messageComposerText,
			roomId,
			sendReaction,
		],
	);

	const handleMessageComposerKeyDown = useCallback(
		(event: ReactKeyboardEvent<HTMLInputElement>) => {
			event.stopPropagation();
			event.nativeEvent.stopImmediatePropagation();

			if (
				event.key === "Escape" && !isFullscreenActive() &&
				!event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229
			) {
				event.preventDefault();
				closeMessageComposer();
				return;
			}

			if (event.key === "Enter" && !event.shiftKey) {
				if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
					return;
				}
				event.preventDefault();
				if (!event.repeat) submitMessageComposer();
			}
		},
		[closeMessageComposer, submitMessageComposer],
	);

	useEffect(() => {
		const handleShortcut = () => {
			if (messageComposerOpen) {
				closeMessageComposer();
				return;
			}

			openMessageComposer();
		};

		window.addEventListener(
			ANIDACHI_MESSAGE_COMPOSER_SHORTCUT_EVENT,
			handleShortcut,
		);

		return () => {
			window.removeEventListener(
				ANIDACHI_MESSAGE_COMPOSER_SHORTCUT_EVENT,
				handleShortcut,
			);
		};
	}, [closeMessageComposer, messageComposerOpen, openMessageComposer]);

	useEffect(() => {
		if (!messageComposerOpen) {
			return;
		}

		const handleSubmit = () => {
			// The early guard also receives Enter from controls in our closed shadow.
			// Activate the focused control, rather than submitting a draft from Close.
			const form = messageComposerFormRef.current;
			const focused = (form?.getRootNode() as Document | ShadowRoot | undefined)?.activeElement;
			if (
				focused instanceof HTMLButtonElement &&
				Array.from(form?.querySelectorAll("button") ?? []).includes(focused)
			) {
				focused.click();
				return;
			}
			submitMessageComposer();
		};

		window.addEventListener(ANIDACHI_MESSAGE_COMPOSER_DISMISS_EVENT, closeMessageComposer);

		window.addEventListener(
			ANIDACHI_MESSAGE_COMPOSER_SUBMIT_EVENT,
			handleSubmit,
		);

		return () => {
			window.removeEventListener(ANIDACHI_MESSAGE_COMPOSER_DISMISS_EVENT, closeMessageComposer);
			window.removeEventListener(
				ANIDACHI_MESSAGE_COMPOSER_SUBMIT_EVENT,
				handleSubmit,
			);
		};
	}, [closeMessageComposer, messageComposerOpen, submitMessageComposer]);

	useEffect(() => {
		const state = () => ({
			requireTrustedVoiceKey: Boolean(primeMediaBridge(clientRef.current)),
			experimentalSuperReactionsEnabled,
			messageComposerOpen,
			panelOpen,
			reactionsEnabled,
			reactionShortcuts: reactionShortcuts.assignments,
			roomActive: Boolean(roomId),
			voiceMode: voiceSession.mode,
		});

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.isComposing || event.keyCode === 229) return;
			if (isWithinOverlayHotkeyBoundary(event)) {
				return;
			}

			if (
				messageComposerOpen && isEscapeKey(event) && !isFullscreenActive() &&
				!event.isComposing && event.keyCode !== 229
			) {
				event.preventDefault();
				event.stopImmediatePropagation();
				closeMessageComposer();
				return;
			}

			if (messageComposerOpen && isMessageComposerShortcut(event)) {
				event.preventDefault();
				event.stopImmediatePropagation();
				closeMessageComposer();
				return;
			}

			if (
				isMessageComposerShortcut(event) &&
				!isKeyboardEditableTarget(event)
			) {
				event.preventDefault();
				event.stopImmediatePropagation();
				openMessageComposer();
				return;
			}

			const hotkeyState = state();
			const action = getHotkeyAction(event, hotkeyState);
			const capturesReactionShortcut = shouldCaptureReactionShortcutEvent(
				event,
				hotkeyState,
			);
			if (!action && !capturesReactionShortcut) {
				return;
			}

			event.preventDefault();
			event.stopImmediatePropagation();

			if (!action) {
				return;
			}

			if (action.type === "fire-start") {
				beginFireHold("hotkey");
			} else if (action.type === "message-composer-open") {
				openMessageComposer();
			} else if (action.type === "voice-start") {
				startPushToTalk();
			} else if (action.type === "reaction") {
				sendReaction(action.emoji);
			}
		};

		const handleKeyUp = (event: KeyboardEvent) => {
			if (
				isPushToTalkReleaseEvent(event, {
					held: pushToTalkHeldRef.current,
					voiceMode: voiceSession.mode,
				})
			) {
				event.preventDefault();
				event.stopImmediatePropagation();
				stopPushToTalk();
				return;
			}

			if (
				isFireReactionReleaseEvent(event, {
					held: fireHoldRef.current !== null,
					reactionShortcuts: reactionShortcuts.assignments,
				})
			) {
				event.preventDefault();
				event.stopImmediatePropagation();
				finishFireHold("hotkey-up");
				return;
			}

			if (isWithinOverlayHotkeyBoundary(event)) {
				return;
			}

			if (
				messageComposerOpen && isEscapeKey(event) && !isFullscreenActive() &&
				!event.isComposing && event.keyCode !== 229
			) {
				event.preventDefault();
				event.stopImmediatePropagation();
				return;
			}

			const hotkeyState = state();
			const action = getHotkeyAction(event, hotkeyState);
			const capturesReactionShortcut = shouldCaptureReactionShortcutEvent(
				event,
				hotkeyState,
			);
			if (
				!capturesReactionShortcut &&
				(!action ||
					(action.type !== "voice-stop" && action.type !== "fire-stop"))
			) {
				return;
			}

			event.preventDefault();
			event.stopImmediatePropagation();
			if (!action) {
				return;
			}
			if (action.type === "fire-stop") {
				finishFireHold("hotkey-up");
			} else {
				stopPushToTalk();
			}
		};

		const handleBlur = () => {
			cancelFireHold("window-blur");
			if (shouldStopVoiceTalkOnWindowBlur(voiceSession.mode)) {
				stopPushToTalk();
			}
		};

		const handleVisibilityChange = () => {
			if (
				document.visibilityState === "hidden" &&
				voiceSession.mode === "push-to-talk"
			) {
				stopPushToTalk();
			}
		};

		const releaseKeyboardHandlers = registerOverlayKeyboardHandlers({
			keydown: handleKeyDown,
			keyup: handleKeyUp,
		});
		window.addEventListener("blur", handleBlur);
		document.addEventListener("visibilitychange", handleVisibilityChange);

		return () => {
			releaseKeyboardHandlers();
			window.removeEventListener("blur", handleBlur);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, [
		beginFireHold,
		cancelFireHold,
		closeMessageComposer,
		experimentalSuperReactionsEnabled,
		finishFireHold,
		messageComposerOpen,
		openMessageComposer,
		panelOpen,
		reactionsEnabled,
		reactionShortcuts.assignments,
		roomId,
		sendReaction,
		startPushToTalk,
		stopPushToTalk,
		voiceSession.mode,
	]);

	useOverlayUnmountCleanup({
		stopMicrophonePublication: stopMicrophoneForUnmount,
	});

	const primaryRoomActionKind = getPrimaryRoomActionKind({
		isHost,
		roomExists: Boolean(roomId),
	});
	const primaryRoomActionLabel = getPrimaryRoomActionLabel({
		feedback: roomActionFeedback,
		isHost,
		roomCreatePending,
		roomEndConfirmationPending,
		roomEndPending,
		roomExists: Boolean(roomId),
		roomLeavePending,
	});
	const free20QuotaNotice = accountHostingTime.exhausted && accountUser ? {
		ownerUserId: accountUser.id,
		kind: accountHostingTime.error && !accountHostingTime.busy && !accountHostingTime.status ? "unavailable" as const : "exhausted" as const,
		remainingSeconds: accountHostingTime.resetSeconds,
	} : null;
	const displayedQuotaNotice = accountHostingTime.mode === "legacy" ? freeQuotaNotice.state : free20QuotaNotice;
	const refreshDisplayedQuota = accountHostingTime.mode === "legacy" ? freeQuotaNotice.retry : accountHostingTime.refresh;
	// Resolving an invite/restored session is not the idle hosting screen. Keep
	// personal quota out of that handoff, including before HTTP admission starts.
	const currentJoinAttempt = roomJoinAttempt?.ownerUserId === (participant?.id ?? null) ? roomJoinAttempt : null;
	const joiningRoom = !roomCreatePending && !roomStartPending && !roomExitPending && (
		(!roomId && (
			(!identityLoaded && Boolean(initialRoomTarget)) ||
			(authAuthenticated && (
				(roomSessionLoadedForUserId !== participant?.id && !roomActionMessage) ||
				Boolean(initialRoomTarget && !roomActionMessage && currentJoinAttempt?.roomId !== initialRoomTarget) ||
				Boolean(currentJoinAttempt?.pending)
			))
		)) ||
		Boolean(roomId && currentJoinAttempt?.roomId === roomId && !currentJoinAttempt.presentationExpired &&
			!roomSnapshotReady && !participants.length && status !== "closed" && status !== "error")
	);
	const quotaExhausted = !joiningRoom && !initialPrimeLaunchRef.current?.waiting && !canRetryPrimeInvite && !roomExitPending && !roomId && (
		accountHostingTime.mode === "legacy" ? displayedQuotaNotice?.kind === "exhausted" : accountHostingTime.exhausted
	);
	const panelPlan = authAuthenticated
		? accountHostingTime.mode === "legacy" ? hostingDisplay.presentationPlanCode : accountHostingTime.presentationPlanCode
		: null;
	const planReadFailed = accountHostingTime.mode === "legacy" ? hostingDisplay.state.error : accountHostingTime.error;
	// Unknown is not Free. Preserve the last confirmed same-login appearance
	// through revalidation/expiry, without retaining seconds or granting access.
	// Fresh account/room observations still own every numeric timer and admission.
	const hasFreeTimePresentation = accountHostingTime.presentationPlanCode === "free";
	const idleTimePending = authAuthenticated && accountHostingTime.mode !== "legacy" &&
		hasFreeTimePresentation && accountHostingTime.remainingSeconds === null;
	const closedNoticeValid = Boolean(free20ClosedNotice && authAuthenticated &&
		free20ClosedNotice.ownerUserId === accountUser?.id && free20ClosedNotice.loginKey === roomAuthSessionKeyRef.current &&
		!roomId && !joiningRoom && !roomCreatePending &&
		accountHostingTime.status?.access.kind !== "confirmed_unlimited" &&
		(accountHostingTime.status?.period.resetAt ?? 0) <= free20ClosedNotice.resetAt &&
		performance.now() < free20ClosedNotice.expiresAt &&
		Math.abs(Date.now() - free20ClosedNotice.wall - (performance.now() - free20ClosedNotice.monotonic)) <= 2_000);
	useEffect(() => {
		if (!free20ClosedNotice) return;
		if (!closedNoticeValid) { setFree20ClosedNotice(null); return; }
		const timer = setTimeout(() => setFree20ClosedNotice(null), Math.max(0, free20ClosedNotice.expiresAt - performance.now()));
		const resume = () => {
			const mono = performance.now();
			if (mono < free20ClosedNotice.monotonic || mono >= free20ClosedNotice.expiresAt ||
				Math.abs(Date.now() - free20ClosedNotice.wall - (mono - free20ClosedNotice.monotonic)) > 2_000) setFree20ClosedNotice(null);
		};
		window.addEventListener("focus", resume);
		window.addEventListener("pageshow", resume);
		document.addEventListener("visibilitychange", resume);
		return () => {
			clearTimeout(timer);
			window.removeEventListener("focus", resume);
			window.removeEventListener("pageshow", resume);
			document.removeEventListener("visibilitychange", resume);
		};
	}, [free20ClosedNotice, closedNoticeValid]);
	const capsuleNoticeKind = closedNoticeValid ? "closed" : free20Warning.visible ? "warning" : null;
	const capsuleNoticeKey = capsuleNoticeKind === "closed"
		? JSON.stringify(["closed", free20ClosedNotice!.loginKey, free20ClosedNotice!.roomId, free20ClosedNotice!.resetAt])
		: capsuleNoticeKind === "warning" ? JSON.stringify(["warning", roomAuthSessionKeyRef.current, roomId, roomGeneration, liveHostingTime?.snapshot.period.utcDay]) : null;
	const capsuleNotice = useCapsuleNoticePresentation({
		noticeKey: capsuleNoticeKey, bubbleVisible: topBubbleReveal.bubbleVisible || panelOpen,
		onDismiss: reason => { if (capsuleNoticeKind === "closed") setFree20ClosedNotice(null); else free20Warning.dismiss(reason); },
	});
	const isolatePlayerPointer = adapter.provider === "primevideo" || (adapter.provider === "hbomax" && !primeBrowsing) || disneyPlayer;
	const guardedPanelOpen = panelOpen && isolatePlayerPointer;
	const guestPlayerUrl = supportsCatalogRoom(adapter.provider) && roomId && roomSnapshotReady && isConnected &&
		currentParticipant?.role === "viewer" && currentParticipant.connected !== false &&
		storedRoomSession?.participantSessionId && currentParticipant.participantSessionId === storedRoomSession.participantSessionId &&
		participants.some(p => p.role === "host" && p.connected !== false) ? catalogReturnUrl : null;
	const catalogReturnTarget = !choiceSurface && primeBrowsing && !capsuleNotice.open ? guestPlayerUrl : null;
	useLayoutEffect(() => {
		const root = overlayRootRef.current, pill = topBubbleRef.current, dock = catalogDockRef.current;
		if (primeBrowsing && !capsuleNotice.present && root && pill && dock) {
			return attachCatalogPillDrag(root, pill, dock, catalogPillPlacement(adapter.provider));
		}
	}, [primeBrowsing, capsuleNotice.present, adapter.provider]);
	const guestSessionId = storedRoomSession?.participantSessionId;
	const disneyReturn = useMemo(() => {
		const playback = adapter.provider === "disneyplus" && guestPlayerUrl && disneyPlusWatchId(guestPlayerUrl);
		return playback && roomId && guestSessionId ? { roomId, sessionId: guestSessionId, playback } : null;
	}, [adapter.provider, guestPlayerUrl, roomId, guestSessionId]);
	const returnController = useRef<AbortController | null>(null);
	const disneyPath = disneyReturn ? location.pathname : "";
	const disneyReturnVideo = disneyReturn && adapterActive && !primeBrowsing ? adapter.video : null;
	useLayoutEffect(() => {
		if (!disneyReturn) return;
		const controller = new AbortController();
		returnController.current = controller;
		void finishDisneyRoomReturn(document, disneyReturn, controller.signal, disneyReturnVideo);
		return () => { controller.abort(); returnController.current = null; };
	}, [disneyReturn, disneyPath, disneyReturnVideo]);
	function backToCatalogVideo() {
		if (!catalogReturnTarget || !roomId) return;
		if (adapter.provider === "primevideo") {
			void returnToPrimePlayer(roomId, catalogReturnTarget).catch(() => false);
			return;
		}
		const destination = catalogWatchDestination(catalogReturnTarget, location.href, renderedHboMaxWatchUrl(document, catalogReturnTarget));
		if (disneyReturn && returnController.current) {
			void returnToDisneyPlayer(document, destination, disneyReturn, returnController.current.signal);
		} else {
			window.location.assign(destination);
		}
	}
	useLayoutEffect(() => {
		if (!capsuleNotice.present && !guardedPanelOpen && !catalogReturnTarget) return;
		const bubble = topBubbleRef.current, root = overlayRootRef.current;
		if (!bubble || !root) return;
		const panel = guardedPanelOpen ? miniPanelRef.current : null;
		const measure = () => {
			const width = bubble.offsetWidth;
			if (width > 0) root.style.setProperty("--capsule-width", `${width}px`);
			if (panel) root.style.setProperty("--open-panel-height", `${panel.offsetHeight}px`);
		};
		measure();
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
		observer?.observe(bubble);
		if (panel) observer?.observe(panel);
		return () => {
			observer?.disconnect();
			root.style.removeProperty("--capsule-width");
			root.style.removeProperty("--open-panel-height");
		};
	}, [capsuleNotice.present, guardedPanelOpen, catalogReturnTarget]);
	const accountDisplayName =
		accountUser?.displayName ??
		participant?.displayName ??
		(identityLoaded ? "Sign in to Anidachi" : "Checking account");
	const accountAvatarLabel =
		accountUser?.displayName ??
		participant?.displayName ??
		(identityLoaded ? "A" : "...");
	const accountHelperText = identityLoaded
		? "Create rooms and invite friends"
		: "Checking account...";

	return (
		<div
			className={overlayClassName}
			data-prime-browsing={primeBrowsing || undefined}
			data-disney-catalog={disneyCatalog || undefined}
			data-introduction-active={introductionActive || undefined}
			onPointerDownCapture={
				introductionActive ? undefined : unlockLiveVoicePlayback
			}
			ref={overlayRootRef}
			style={overlayCssVariables}
		>
			<style>{overlayStyles}</style>
			{ghostCamSession.permissionRequests?.map(request => <PrimeDevicePermissionPrompt key={request.ticket} {...request} />)}
			<PlayerOnboarding
				adapter={adapter}
				popupHostId={ROOMS_PILOT && isHost && isConnected && roomSnapshotReady ? participant?.id : undefined}
				popupTourRoom={popupTourRoom}
				showCatalogTip={ROOMS_PILOT &&
					["netflix", "primevideo", "disneyplus", "hbomax", "crunchyroll", "youtube"].includes(adapter.provider)}
				ready={(adapterActive || (primeBrowsing && !!roomId)) && identityLoaded && !extensionContextInvalidated}
				canStart={() =>
					roomSessionLoadedForUserId === (participant?.id ?? null) &&
					!roomIdRef.current && !storedRoomSessionRef.current &&
					!getRoomIdFromHash() && !capturedPrimeRoomId && !personalResumeIntentRef.current &&
					!panelOpen && !roomCreatePending
				}
				roomId={roomId}
				resource={currentResourceEntry}
				accountPlan={
					!identityLoaded ? undefined : authAuthenticated ? accountUser?.plan ?? "free" : null
				}
				hosting={hostingDisplay.state}
				accountHostingTime={accountHostingTime}
				onRefreshHosting={accountHostingTime.mode === "legacy" ? hostingDisplay.refresh : accountHostingTime.refresh}
				onActiveChange={setIntroductionActive}
			/>
			<div
				className={[
					"top-bubble-reveal",
					panelOpen ? "panel-open" : "",
					capsuleNotice.present ? "free20-notice-present" : "",
					capsuleNotice.revealCapsule ? "free20-notice-reveal" : "",
					topBubbleReveal.bubbleVisible ? "bubble-visible" : "",
					topBubbleReveal.edgeGlowVisible ? "edge-glow" : "",
				]
					.filter(Boolean)
					.join(" ")}
				{...(guardedPanelOpen ? overlayPointerBoundaryProps : {})}
			>
				<span className="top-bubble-edge-glow" aria-hidden="true" />
				{primeBrowsing && <span className="catalog-pill-dock" ref={catalogDockRef} aria-hidden="true"><i /><i /></span>}
				{catalogReturnTarget && (
					<button type="button" className="catalog-return-to-video"
						onClick={backToCatalogVideo}>
						<Play size={12} fill="currentColor" aria-hidden="true" />
						<span className="catalog-return-label">Back to video</span>
					</button>
				)}
				{capsuleNotice.present && capsuleNoticeKind ? <Free20WarningNotice
					kind={capsuleNoticeKind} remainingSeconds={capsuleNoticeKind === "warning" ? liveHostingTime?.remainingSeconds ?? null : null}
					open={capsuleNotice.open} onDismiss={capsuleNotice.dismiss} restoreFocus={() => topBubbleRef.current?.focus()} /> : null}
        {choiceSurface && watchOffer && roomId && isConnected && roomSnapshotReady &&
          currentParticipant?.role === "viewer" && !capsuleNotice.present &&
          participants.some(p => p.role === "host" && p.connected !== false) &&
          <WatchTogetherTab key={watchOffer} returning={guestViewing.returning} onJoin={() => void guestViewing.join()} />}
				<button
					aria-controls="anidachi-mini-panel"
					aria-expanded={panelOpen}
					aria-label={`${panelOpen ? "Close" : "Open"} Anidachi controls`}
					className="top-bubble"
					onBlur={topBubbleReveal.handleBubbleBlur}
					onFocus={topBubbleReveal.handleBubbleFocus}
					ref={topBubbleRef}
					type="button"
					onClick={(event) => {
						if (event.detail > 0) {
							event.currentTarget.blur();
						}
						setPanelOpen((value) =>
							roomCreatePending || roomEndPending || roomLeavePending
								? true
								: !value,
						);
					}}
				>
					<AnidachiLogoMark className="top-bubble-logo" size={24} />
					<span
						className={`sync-dot ${isConnected ? "connected" : catchUp ? "warning" : ""}`}
					/>
					<span className="bubble-count">{participantCount}</span>
				</button>
			</div>

			{guardedPanelOpen && (
				<div aria-hidden="true" className="panel-pointer-guard" {...overlayPointerBoundaryProps} />
			)}
			{panelOpen ? (
				<section
					className="mini-panel"
					data-guarded-panel={guardedPanelOpen || undefined}
					id="anidachi-mini-panel"
					aria-label="Anidachi controls"
					ref={miniPanelRef}
					{...overlayInteractionBoundaryProps}
				>
					<div className="panel-header">
						<div className="panel-account">
							<a className="mini-avatar panel-account-avatar panel-account-link" href={new URL("/account", WEB_HTTP_BASE).href} target="_blank" rel="noopener noreferrer" aria-label="Open your account in a new tab" title="Open your account">
								{identityLoaded ? initials(accountAvatarLabel) : null}
							</a>
							<div className="panel-account-copy">
								<PanelAccountTitle
									displayName={accountDisplayName}
									plan={panelPlan}
									loading={!identityLoaded || (authAuthenticated && panelPlan === null && !planReadFailed)}
									loadingIdentity={!identityLoaded}
								/>
								<div className="panel-account-secondary">
								{panelPlan === "free" && !quotaExhausted ? <ProfilePlansLink /> : null}
								{roomId && !mediaV3 && !joiningRoom ? (
									<div className="panel-room-summary">
										<span>{mediaSeatSummaryText}</span>
									</div>
								) : identityLoaded && !authAuthenticated ? (
									<div className="panel-account-helper">
										{accountHelperText}
									</div>
								) : null}
								</div>
							</div>
						</div>
						<div className="panel-header-actions">
							{accountHostingTime.mode === "legacy" && quotaExhausted && displayedQuotaNotice?.kind === "exhausted" && displayedQuotaNotice.remainingSeconds !== null ? <span role="timer" aria-label="Free time used up" aria-live="off"><PanelTimeCounter seconds={0} /></span> : null}
							{identityLoaded && !authAuthenticated ? (
								<button
									className="button compact panel-sign-in-button"
									type="button"
									onClick={handleSignIn}
									disabled={
										authBusy || !identityLoaded || extensionContextInvalidated
									}
								>
									Sign in
								</button>
							) : null}
							{roomId && currentParticipant && !joiningRoom ? (
								<PanelMediaControls
									cameraEnabled={camsEnabled}
									cameraDisabled={!liveMediaAvailable}
									cameraDisabledReason={cameraControlDisabledReason}
									onCameraToggle={handleGhostCamToggle}
									voiceMode={voiceSession.mode}
									onVoiceModeChange={handleVoiceModeChange}
									microphoneDisabled={
											voiceSession.mode !== "open-mic" &&
											(!localHasMediaSeat || !p2pSessionActive)
										}
									microphoneDisabledReason={
											!p2pSessionActive
												? "Connecting to room"
												: localMediaSeatState === "requested"
													? "Waiting for the host to approve media access"
													: "Media seat required"
										}
									microphoneStatus={ghostCamSession.microphoneStatus}
									microphoneFeedback={ghostCamSession.voiceMessage}
								/>
							) : null}
						</div>
					</div>

					{roomId && ghostCamSession.voiceMessage ? (
						<p className="panel-media-feedback" role="status">
							{ghostCamSession.voiceMessage}
						</p>
					) : null}

					{quotaExhausted ? <>
						<FreeQuotaNotice state={displayedQuotaNotice!} onRetry={refreshDisplayedQuota} compact
							dailyFree={accountHostingTime.mode === "free20"} renewal={accountHostingTime.renewal} />
						<div className="panel-actions room-empty"><a className="button primary panel-primary-action panel-limit-plans" href={new URL("/pricing", WEB_HTTP_BASE).href} target="_blank" rel="noopener noreferrer">View plans<ArrowUpRight size={15} aria-hidden="true" /></a></div>
					</> : <PanelRoomActions key={roomAuthSessionKeyRef.current ?? "anonymous"}
						scopeKey={`${roomAuthSessionKeyRef.current}:${roomGeneration}:${sourceGeneration}:${connectionGenerationRef.current}:${isConnected}`}
						roomId={roomId} roomReady={isConnected && roomSnapshotReady} isHost={isHost} label={primaryRoomActionLabel}
						closing={roomExitPending} closingLabel={roomLeaving.closing ? "Leaving room" : "Closing room"}
						joining={joiningRoom}
						checkingPrime={initialPrimeLaunchRef.current?.waiting}
						onRetryJoin={canRetryPrimeInvite ? () => {
							attemptedPrimeInviteRef.current = null;
							setAuthMessage(null);
							setFailedPrimeInvite(null);
						} : undefined}
						connectionStalled={Boolean(roomId && !inviteMembershipReady && !roomCreatePending && !roomStartPending && !joiningRoom)}
						creating={roomStartPending || roomCreatePending} idleTimePending={idleTimePending}
						reserveFreeTimerSlot={authAuthenticated && (accountHostingTime.presentationPlanCode ?? accountUser?.plan) === "free"}
						idleTimeUnavailable={((hasFreeTimePresentation || accountHostingTime.mode === "legacy") && (roomClosing.unavailable || roomLeaving.unavailable)) || (idleTimePending && accountHostingTime.error && !accountHostingTime.busy)}
						onRetryHosting={accountHostingTime.refresh}
						startingTime={roomStartTime?.sessionKey === roomAuthSessionKeyRef.current &&
							(roomId ? roomStartTime.roomId === roomId : roomCreatePending) ? roomStartTime : null}
						roomStartInterrupted={!roomCreatePending && (status === "closed" || status === "error")}
						disabled={!participant || extensionContextInvalidated || roomCreatePending || roomEndPending || roomLeavePending || (!roomId && playerSourcePending)}
						busy={roomCreatePending || roomEndPending || roomLeavePending} confirming={roomEndConfirmationPending}
						remainingSeconds={roomId ? (isConnected && isHost ? (hostingTimeClock.observed ? liveHostingTime?.remainingSeconds ?? null : quotaRemainingSeconds) : null) : (accountHostingTime.mode === "legacy" ? freeQuotaNotice.availableSeconds : accountHostingTime.remainingSeconds)}
						awaitingHostingTime={isHost && !legacyQuotaEnabled && hasFreeTimePresentation && (!liveHostingTime || liveHostingTime.snapshot.access.kind === "unknown")}
						retainIdleTimeWhileConnecting={accountHostingTime.mode === "legacy" && !hostingTimeClock.observed}
						onPrimaryAction={primaryRoomActionKind === "leave" ? handleLeaveRoom : primaryRoomActionKind === "end" ? handleRequestEndRoom : () => handleCreateRoom()}
						initialRoomCode={initialRoomCode} preloadRoomCode={roomClient instanceof PrimeRoomClient && isConnected && roomSnapshotReady}
						loadRoomCode={loadRoomCode} onCopyInvite={copyInvite} onSync={() => playbackSyncController.broadcastHostState()}
						onToggleInvite={toggleInvitePanel} inviteOpen={invitePanelOpen} inviteDisabled={!authAuthenticated}
						syncDisabled={!isConnected || !roomSnapshotReady || extensionContextInvalidated || playerSourcePending}
					/>}
					{transientPanelNotice ? (
						<div
							aria-live="polite"
							className="auth-notice panel-action-notice"
							role="status"
						>
							<span>{transientPanelNotice}</span>
						</div>
					) : null}
					{!joiningRoom && !roomExitPending && !roomId && panelOpen && hostingPaywallOpen && hostingRequiredOwner === accountUser?.id ? (
						<HostingPaywall key={`${hostingRequiredOwner}:${authGenerationRef.current}`} state={hostingDisplay.state} onRefresh={hostingDisplay.refresh} onClose={() => setHostingPaywallOpen(false)} />
					) : null}
					{!joiningRoom && !roomExitPending && !quotaExhausted && !roomId && hostingRequiredOwner !== accountUser?.id && displayedQuotaNotice ? <FreeQuotaNotice state={displayedQuotaNotice} onRetry={refreshDisplayedQuota} /> : null}
					{roomActionMessage ? (
						<div className="auth-notice">
							<span>{roomActionMessage}</span>
							{extensionContextInvalidated ? (
								<button
									className="button compact"
									type="button"
									onClick={reloadPage}
								>
									Reload page
								</button>
							) : null}
						</div>
					) : null}

          {roomId && authAuthenticated ? <CapsuleFriendsPanel
            key={capsuleFriendLinkScope}
            open={invitePanelOpen} linkCache={capsuleFriendLinkCache} targets={inviteTargets} loading={inviteTargetsLoading}
            statuses={inviteTargetStatuses} participants={participants} membershipReady={inviteMembershipReady}
            sending={inviteSendingTargets} failedTargets={inviteFailedTargets} notice={inviteNotice}
            onRefresh={() => { void loadInviteTargetsForRoom(); }} onClose={() => setInvitePanelOpen(false)}
            onSendFriend={sendDirectInvite} onSendGroup={sendGroupInvite} onCreateLink={createCapsuleFriendLink}
          /> : null}

					{playerSourcePending && adapterActive ? (
						<div className="playback-sync-notice" role="status">
							<span>{adapter.provider === "hbomax" ? "Waiting for HBO Max playback…" : "Waiting for Prime Video title information…"}</span>
						</div>
					) : null}
					{currentResourceEntry ? (
						<div className="panel-sync-card">
							<CurrentResourcePanel entry={currentResourceEntry} />
						</div>
					) : null}
					{playbackSyncNotice ? (
						<div className="playback-sync-notice" role="status">
							<span>{playbackSyncNotice}</span>
							{resumeSyncRequired ? (
								<button
									className="playback-sync-resume"
									onClick={() => playbackSyncController.resumeFromUserGesture()}
									type="button"
								>
									Resume sync
								</button>
							) : null}
						</div>
					) : null}

					<div className="panel-people-reveal" data-visible={Boolean(!joiningRoom && roomId && (!versionedMedia || (roomSnapshotReady && mediaReady)) && visibleParticipants.length)}><div>
					{!joiningRoom && roomId && (!versionedMedia || (roomSnapshotReady && mediaReady)) && visibleParticipants.length ? (
						<RoomPeopleSection
							expanded={expandedPeopleRoomId === roomId}
							onExpandedChange={(expanded) => setExpandedPeopleRoomId(expanded ? roomId : null)}
							mediaSnapshot={versionedMedia ? currentMediaSnapshot : undefined}
							mediaProtocolVersion={mediaProtocolVersion === 1 ? undefined : mediaProtocolVersion}
							onSetMediaSeat={handleSetMediaSeat}
							seatControls={clientRef.current.media?.seatControls}
							microphoneReady={microphoneAuthorized && versionedMedia}
							onMicrophoneReadyChange={(enabled) => {
								if (enabled) primeMediaBridge(clientRef.current)?.sendMediaCommand({type: "gesture", device: "microphone"});
								clientRef.current.setMediaIntent("microphone", enabled);
								if (!enabled) {
									ghostCamSession.reconcileMediaAuthority(cameraAuthorized, false);
									dispatchVoiceSession({ type: "terminal-failure" });
								}
								setMediaRevision(n => n + 1);
							}}
							onRevokeGrant={(targetParticipantSessionId, media) => {
								if (currentMediaSnapshot) clientRef.current.send({ type: "REVOKE_MEDIA_GRANT", roomId: currentMediaSnapshot.roomId, roomGeneration: currentMediaSnapshot.roomGeneration, targetParticipantSessionId, media, requestId: crypto.randomUUID() });
							}}
							currentParticipantId={currentParticipant?.id ?? null}
							liveVoiceActiveSpeakerIds={voiceIndicatorParticipantIds}
							maxMediaSeats={roomMediaSeatLimit}
							occupiedMediaSeatCount={occupiedMediaSeatCount}
							onCancelMediaSeatRequest={cancelMediaSeatRequest}
							onGrantMediaSeat={grantMediaSeat}
							onRequestMediaSeat={requestMediaSeat}
							onRevokeMediaSeat={revokeMediaSeat}
							participants={visibleParticipants}
							roomPeopleCountText={roomPeopleCountText}
						/>
					) : null}
					</div></div>

					<div className="settings-surface">
						<div className="section-title settings-section-title">
							<Settings2
								aria-hidden="true"
								className="section-title-icon settings-section-title-icon"
								size={15}
								strokeWidth={1.8}
							/>
							<span className="settings-section-title-label">Settings</span>
						</div>
						<div className="settings-shell">
							<div
								className={[
									"settings-category-rail",
									settingsRailOverflow.left ? "can-scroll-left" : "",
									settingsRailOverflow.right ? "can-scroll-right" : "",
									settingsRailDragging ? "dragging" : "",
								]
									.filter(Boolean)
									.join(" ")}
							>
								<div
									aria-label="Settings sections"
									className="settings-category-scroll"
									data-active-category={settingsPanelCategory}
									onClickCapture={handleSettingsCategoryClickCapture}
									onLostPointerCapture={handleSettingsCategoryPointerEnd}
									onPointerCancel={handleSettingsCategoryPointerEnd}
									onPointerDown={handleSettingsCategoryPointerDown}
									onPointerMove={handleSettingsCategoryPointerMove}
									onPointerUp={handleSettingsCategoryPointerEnd}
									onScroll={updateSettingsRailOverflow}
									onWheel={handleSettingsCategoryWheel}
									ref={settingsCategoryScrollRef}
									role="tablist"
								>
									{SETTINGS_PANEL_CATEGORIES.map((category) => (
										<button
											aria-selected={settingsPanelCategory === category.id}
											className={`settings-category-tab${
												settingsPanelCategory === category.id ? " active" : ""
											}`}
											key={category.id}
											onClick={() => setSettingsPanelCategory(category.id)}
											ref={(node) => {
												settingsCategoryButtonRefs.current[category.id] = node;
											}}
											role="tab"
											type="button"
										>
											{category.label}
										</button>
									))}
								</div>
							</div>

							<div className="settings-panel" role="tabpanel">
								{settingsPanelCategory === "layout" ? (
									<OverlayLayoutEditor
										appliedLayout={appliedOverlayLayout}
										chatDisplayMode={chatDisplayMode}
										layoutContext={overlayLayoutRuntimeContext}
										onApply={handleOverlayLayoutApply}
										onChatDisplayModeChange={handleChatDisplayModeChange}
										onPreviewChange={handleOverlayLayoutPreviewChange}
									/>
								) : null}

								{settingsPanelCategory === "reactions" ? (
									<div className="settings-panel-stack reaction-settings-panel">
										<div className="settings-toggle-row">
											<div className="settings-toggle-heading">
												<span className="settings-toggle-switch-label">
													Quick reactions
												</span>
												<span className="settings-help">
													<button
														aria-describedby={quickReactionsHelpId}
														aria-label="About quick reactions"
														className="settings-help-trigger"
														type="button"
													>
														<CircleHelp
															aria-hidden="true"
															size={14}
															strokeWidth={1.8}
														/>
													</button>
													<span
														className="settings-help-tooltip"
														id={quickReactionsHelpId}
														role="tooltip"
													>
														Assign emojis to keys 1–0. Press a number during a
														room to send a quick reaction.
													</span>
												</span>
											</div>
											<button
												aria-checked={reactionsEnabled}
												aria-label="Quick reactions"
												className="settings-toggle-switch"
												data-state={reactionsEnabled ? "on" : "off"}
												onClick={handleReactionsEnabledToggle}
												role="switch"
												type="button"
											>
												<span className="settings-toggle-switch-state">
													<span
														aria-hidden="true"
														className="settings-toggle-switch-track"
													>
														<span className="settings-toggle-switch-thumb" />
													</span>
												</span>
											</button>
										</div>
										{reactionsEnabled ? (
											<>
												<ReactionShortcutEditor
													assignments={reactionShortcuts.assignments}
													onAssign={reactionShortcuts.assign}
												/>
												{reactionShortcuts.error ? (
													<p className="reaction-shortcut-status" role="status">
														{reactionShortcuts.error}
													</p>
												) : null}
											</>
										) : null}
									</div>
								) : null}

								{settingsPanelCategory === "interface" ? (
									<InterfaceSettingsPanel
										error={interfacePreferences.error}
										onChange={interfacePreferences.update}
										preferences={interfacePreferences.preferences}
										ready={interfacePreferences.ready}
										saving={interfacePreferences.saving}
									/>
								) : null}

								{settingsPanelCategory === "room" ? (
									<RoomDefaultsSettingsPanel
										error={roomJoinDefaults.error}
										onChange={roomJoinDefaults.update}
										preferences={roomJoinDefaults.preferences}
										ready={roomJoinDefaults.ready}
										saving={roomJoinDefaults.saving}
									/>
								) : null}

								{settingsPanelCategory === "debug" ? (
									<div className="settings-panel-stack">
										<div className="debug-box">
											<div className="debug-line">
												<span>Build</span>
												<strong>{ANIDACHI_BUILD_ID}</strong>
											</div>
											<div className="debug-line">
												<span>Adapter</span>
												<strong>{adapter.id}</strong>
											</div>
											<div className="debug-line">
												<span>Media</span>
												<strong>P2P</strong>
											</div>
											<div className="debug-line">
												<span>Seats</span>
												<strong>{mediaSeatText}</strong>
											</div>
											<div className="debug-line">
												<span>Logs</span>
												<strong>{debugEntriesCount}</strong>
											</div>
											<div className="debug-actions">
												<button
													className="button"
													type="button"
													onClick={() => saveDiagnostics("light")}
												>
													Save light
												</button>
												<button
													className="button"
													type="button"
													onClick={() => saveDiagnostics("full")}
												>
													Save full
												</button>
												<button
													className="button"
													type="button"
													onClick={clearDebug}
												>
													Clear
												</button>
											</div>
											{diagnosticStatus ? (
												<div className="debug-status" title={diagnosticStatus}>
													{diagnosticStatus}
												</div>
											) : null}
										</div>
										<div className="footnote">
											Debug logging is temporarily always on. Media transport is
											P2P-only.
										</div>
									</div>
								) : null}
							</div>
						</div>
					</div>

				</section>
			) : null}

			{overlayLayoutPreviewActive ? (
				<OverlayLayoutGhostPreview
					layout={resolvedOverlayLayout}
					occupiedCameraSlots={
						cameraStackVisible ? renderableCameraParticipants.length : 0
					}
					showChatPlaceholder={!liveChatVisible}
				/>
			) : null}

			{messageComposerOpen && roomId && !disneyPlayer ? (
				<div
					aria-hidden="true"
					className="message-composer-shield"
					{...overlayInteractionBoundaryProps}
				/>
			) : null}

			{messageComposerOpen && roomId ? (
				<form
					className="message-composer"
					data-player-toolbar={disneyPlayer || undefined}
					{...overlayInteractionBoundaryProps}
					onFocus={stopNativeEvent}
					onBlur={stopNativeEvent}
					onKeyPress={stopNativeEvent}
					onSubmit={submitMessageComposer}
					ref={messageComposerFormRef}
				>
					<div className="message-composer-emoji">
						<button
							aria-expanded={messageComposerEmojiOpen}
							aria-label="Choose emoji"
							className="message-composer-emoji-button"
							onClick={() => setMessageComposerEmojiOpen((value) => !value)}
							type="button"
						>
							<SmilePlus size={17} strokeWidth={2.2} />
						</button>
						{messageComposerEmojiOpen ? (
							<div className="message-composer-emoji-popover">
								{ANIDACHI_EMOJI_CATALOG.map((emoji) => (
									<button
										key={emoji}
										onClick={() => insertComposerEmoji(emoji)}
										type="button"
									>
										{emoji}
									</button>
								))}
							</div>
						) : null}
					</div>
					<input
						aria-label="Anidachi message"
						maxLength={140}
						onChange={(event) =>
							setMessageComposerText(event.currentTarget.value)
						}
						onKeyDown={handleMessageComposerKeyDown}
						onKeyUp={stopNativeEvent}
						placeholder="Type a quick reaction"
						ref={messageComposerInputRef}
						type="text"
						value={messageComposerText}
					/>
					<button
						aria-label="Send message"
						className="message-composer-send"
						disabled={!messageComposerText.trim()}
						type="submit"
					>
						<SendHorizontal size={15} />
					</button>
					<button
						aria-label="Close message"
						className="message-composer-close"
						onClick={closeMessageComposer}
						title={
							navigator.platform.startsWith("Mac")
								? "Close without sending (⌥ Option + C)"
								: "Close without sending (Alt + C)"
						}
						type="button"
					>
						<X size={16} />
					</button>
				</form>
			) : null}

			{socialVisible ? (
				<>
					{cameraStackVisible && renderableCameraParticipants.length ? (
						<div className="cam-stack" ref={cameraStackRef}>
							{renderableCameraParticipants.map((item) => {
								const video = cameraVideoByParticipantId.get(item.id);
								if (!video) {
									return null;
								}

								return (
									<CameraBubble
										key={item.id}
										participant={item}
										video={video}
										audioPreference={
											item.id === participant?.id
												? null
												: getParticipantAudioPreference(item.id)
										}
										fireChargePhase={
											fireCharge?.participantId === item.id
												? fireCharge.phase
												: null
										}
										flaming={flamingParticipantIds.includes(item.id)}
										onAudioPreferenceChange={(preference) =>
											handleParticipantAudioChange(item.id, preference)
										}
										speaking={voiceIndicatorParticipantIds.includes(item.id)}
									/>
								);
							})}
						</div>
					) : null}

					{roomRailVisible ? (
						<RoomRail
							isolatePlayerPointer={isolatePlayerPointer}
							mediaSnapshot={versionedMedia ? currentMediaSnapshot : undefined}
							activeParticipantId={participant?.id}
							getParticipantAudioPreference={getParticipantAudioPreference}
							onParticipantAudioChange={handleParticipantAudioChange}
							participants={voiceRailParticipants}
							reactionCueParticipantIds={reactionCueParticipantIds}
							speakingParticipantIds={voiceIndicatorParticipantIds}
							visibilityMode={
								interfacePreferences.ready ? interfacePreferences.preferences.participantPillVisibility : "smart"
							}
						/>
					) : null}

					{liveChatVisible ? (
						<LiveChatColumn
							layoutPreviewActive={overlayLayoutPreviewActive}
							mode={chatDisplayMode}
							messages={displayedChatMessages}
							maxLiveMessages={resolvedOverlayLayout.chat.effectiveMaxMessages}
							participants={participants}
							fallbackParticipantId={participant?.id}
						/>
					) : null}

					{reactions.map(({ laneIndex, reaction }) => (
						<ReactionPop
							key={reaction.id}
							fallbackParticipantIndex={Math.max(
								0,
								participants.findIndex((item) => item.id === reaction.userId),
							)}
							fallbackParticipantId={participant?.id}
							laneIndex={laneIndex}
							overlayRef={overlayRootRef}
							participants={participants}
							reaction={reaction}
						/>
					))}

					{catchUp ? (
						<div className="catch-up">
							{Math.abs(catchUp.drift).toFixed(1)}s out of sync
							<button
								className="button primary"
								type="button"
								onClick={() => {
									logDebug("sync.catchup", "clicked", {
										expectedTime: catchUp.expectedTime,
										drift: catchUp.drift,
										video: videoDebugSnapshot(adapter.video),
									});
									playbackSyncController.catchUpFromUserGesture();
								}}
							>
								Catch up
							</button>
						</div>
					) : null}
				</>
			) : null}
		</div>
	);
}

function CameraBubble({
	participant,
	video,
	audioPreference,
	fireChargePhase,
	flaming,
	onAudioPreferenceChange,
	speaking,
}: {
	participant: Participant;
	video: CameraBubbleVideo;
	audioPreference: ParticipantAudioPreference | null;
	fireChargePhase: FireChargePhase | null;
	flaming: boolean;
	onAudioPreferenceChange: (preference: ParticipantAudioPreference) => void;
	speaking: boolean;
}) {
	const ref = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!ref.current || "persistent" in video) {
			return;
		}

		void attachAndPlayVideoElement(ref.current, video.element).catch(
			(error) => {
				logDebug("p2p.video", "attached video playback failed", {
					error: error instanceof Error ? error.message : String(error),
					participantId: participant.id,
					paused: video.element.paused,
					readyState: video.element.readyState,
				});
			},
		);
	}, [participant.id, video]);

	return (
		<div
			className={`cam-bubble ${flaming ? "flame-active" : ""} ${
				speaking ? "speaking" : ""
			}`}
			data-participant-id={participant.id}
			title={participant.displayName}
			{...overlayHotkeyBoundaryProps}
			{...overlayInteractionBoundaryProps}
		>
			<div className="cam-media" ref={ref}>{"persistent" in video && <PrimeCameraTile key={video.revision} participantId={video.participantId} fallback={initials(participant.displayName)} />}</div>
			{flaming ? (
				<svg
					aria-hidden="true"
					className="nuke-burst"
					focusable="false"
					viewBox="0 0 120 150"
				>
					<g className="nuke-shockwave">
						<ellipse cx="60" cy="116" rx="18" ry="5" />
					</g>
					<g className="nuke-fireball">
						<circle className="nuke-fireball-halo" cx="60" cy="112" r="29" />
						<circle className="nuke-fireball-core" cx="60" cy="112" r="17" />
						<circle className="nuke-fireball-white" cx="55" cy="106" r="7" />
					</g>
					<g className="nuke-stem">
						<path
							className="nuke-stem-smoke"
							d="M55 126 C48 111 51 96 57 84 C62 72 62 61 58 49 C68 61 70 76 65 89 C61 101 66 114 73 128 Z"
						/>
						<ellipse
							className="nuke-stem-glow"
							cx="61"
							cy="101"
							rx="8"
							ry="26"
						/>
					</g>
					<g className="nuke-cap">
						<ellipse
							className="nuke-cap-shadow"
							cx="60"
							cy="69"
							rx="36"
							ry="21"
						/>
						<circle
							className="nuke-cap-puff puff-left"
							cx="34"
							cy="62"
							r="16"
						/>
						<circle
							className="nuke-cap-puff puff-mid-left"
							cx="49"
							cy="52"
							r="19"
						/>
						<circle
							className="nuke-cap-puff puff-mid-right"
							cx="70"
							cy="51"
							r="21"
						/>
						<circle
							className="nuke-cap-puff puff-right"
							cx="89"
							cy="64"
							r="17"
						/>
						<ellipse
							className="nuke-cap-core"
							cx="61"
							cy="68"
							rx="33"
							ry="17"
						/>
						<ellipse className="nuke-cap-ring" cx="61" cy="76" rx="29" ry="8" />
					</g>
					<g className="nuke-sparks">
						{NUKE_SPARKS.map((spark) => (
							<circle
								className={`nuke-spark spark-${spark}`}
								cx="60"
								cy="114"
								key={spark}
								r="1.8"
							/>
						))}
					</g>
				</svg>
			) : null}
			{fireChargePhase ? (
				<svg
					aria-hidden="true"
					className={`super-ring ${fireChargePhase}`}
					focusable="false"
					viewBox="0 0 100 100"
				>
					<circle
						className="super-ring-track"
						cx="50"
						cy="50"
						r="46"
						pathLength={100}
					/>
					<circle
						className="super-ring-progress"
						cx="50"
						cy="50"
						r="46"
						pathLength={100}
					/>
				</svg>
			) : null}
			{speaking ? (
				<span className="mic-dot" aria-hidden="true">
					<Mic size={11} strokeWidth={2.5} />
				</span>
			) : null}
			{audioPreference ? (
				<ParticipantAudioContourControl
					displayName={participant.displayName}
					onChange={onAudioPreferenceChange}
					preference={audioPreference}
				/>
			) : null}
		</div>
	);
}

function LiveChatColumn({
	layoutPreviewActive,
	mode,
	messages,
	maxLiveMessages,
	participants,
	fallbackParticipantId,
}: {
	layoutPreviewActive: boolean;
	mode: ChatDisplayMode;
	messages: LiveChatMessage[];
	maxLiveMessages: number;
	participants: Participant[];
	fallbackParticipantId?: string;
}) {
	const scrollRef = useRef<HTMLDivElement | null>(null);
	const renderedMode = layoutPreviewActive ? "live" : mode;
	const visibleMessages =
		renderedMode === "history"
			? messages.slice(-CHAT_HISTORY_MAX_MESSAGES)
			: messages.slice(-maxLiveMessages);
	const latestMessageId = visibleMessages.at(-1)?.id;

	useEffect(() => {
		const element = scrollRef.current;
		if (!element) {
			return;
		}

		const distanceFromBottom =
			element.scrollHeight - element.scrollTop - element.clientHeight;
		if (distanceFromBottom < 70 || messages.length <= 1) {
			element.scrollTop = element.scrollHeight;
		}
	}, [latestMessageId, messages.length, renderedMode]);

	return (
		<div
			className={`live-chat-column ${renderedMode}${
				layoutPreviewActive ? " layout-chat-preview-shell" : ""
			}`}
			aria-live="polite"
			onMouseMove={stopNativeEvent}
			onPointerDown={stopNativeEvent}
			onPointerMove={stopNativeEvent}
			onPointerOver={stopNativeEvent}
			onPointerUp={stopNativeEvent}
			ref={scrollRef}
			role="log"
		>
			{visibleMessages.map((message) => {
				const participant = participants.find(
					(item) => item.id === message.reaction.userId,
				);
				const isFallback =
					message.reaction.userId === fallbackParticipantId && !participant;
				const displayName =
					participant?.displayName ?? (isFallback ? "You" : "Friend");
				const style = {
					"--chat-name-color": getLiveChatNameColor(message.reaction.userId),
				} as CSSProperties;

				return (
					<div className="live-chat-message" key={message.id} style={style}>
						<span className="live-chat-name">{displayName}</span>
						<span className="live-chat-text">{message.reaction.text}</span>
					</div>
				);
			})}
		</div>
	);
}

function getLiveChatNameColor(userId: string): string {
	let hash = 0;
	for (let index = 0; index < userId.length; index += 1) {
		hash = (hash * 31 + userId.charCodeAt(index)) >>> 0;
	}

	return LIVE_CHAT_NAME_COLORS[hash % LIVE_CHAT_NAME_COLORS.length];
}

type P2PSignalServerEvent = Extract<ServerEvent, { type: "P2P_SIGNAL" }>;

function createClientSignalId(): string {
	return `p2p-signal-${crypto.randomUUID()}`;
}

function getIncomingP2PSignalDedupeKey(event: P2PSignalServerEvent): string {
	return `${event.fromUserId}:${event.senderConnectionId}:${event.clientSignalId}`;
}

const HANDLED_P2P_SIGNAL_ID_CAP = 600;

/** Keeps the P2P-signal dedupe set bounded within a long-lived room session. */
function pruneHandledP2PSignalIds(handled: Set<string>): void {
	if (handled.size <= HANDLED_P2P_SIGNAL_ID_CAP) {
		return;
	}

	const overflow = handled.size - HANDLED_P2P_SIGNAL_ID_CAP;
	let removed = 0;
	for (const key of handled) {
		handled.delete(key);
		removed += 1;
		if (removed >= overflow) {
			break;
		}
	}
}

function toIncomingP2PSignal(
	event: P2PSignalServerEvent,
	sequence: number,
): IncomingP2PSignal {
	const incoming: IncomingP2PSignal = {
		clientSignalId: event.clientSignalId,
		fromUserId: event.fromUserId,
		senderConnectionId: event.senderConnectionId,
		...(event.senderMediaSessionId
			? { senderMediaSessionId: event.senderMediaSessionId }
			: {}),
		sequence,
		signal: event.signal,
	};

	if (event.roomGeneration !== undefined) {
		incoming.roomGeneration = event.roomGeneration;
	}
	if (event.serverSeq !== undefined) {
		incoming.serverSeq = event.serverSeq;
	}
	if (event.sourceGeneration !== undefined) {
		incoming.sourceGeneration = event.sourceGeneration;
	}

	return incoming;
}

function normalizeChatDisplayMode(value: unknown): ChatDisplayMode {
	return value === "history" ? "history" : DEFAULT_CHAT_DISPLAY_MODE;
}

function normalizeOverlayViewportDimension(value: number): number {
	return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

function isMessageComposerShortcut(event: KeyboardEvent): boolean {
	return event.type === "keydown" && isMessageComposerShortcutEvent(event);
}

function isEscapeKey(event: KeyboardEvent): boolean {
	return event.key === "Escape" || event.key === "Esc";
}

function isFullscreenActive(): boolean {
	return Boolean(document.fullscreenElement);
}

function isKeyboardEditableTarget(event: KeyboardEvent): boolean {
	const path = event.composedPath();
	return path.some(
		(target) =>
			target instanceof HTMLElement && isKeyboardEditableElement(target),
	);
}

function isKeyboardEditableElement(element: HTMLElement): boolean {
	const tagName = element.tagName.toLowerCase();
	return (
		tagName === "input" ||
		tagName === "textarea" ||
		tagName === "select" ||
		element.isContentEditable ||
		element.getAttribute("role") === "textbox"
	);
}

function getRoomIdFromHash(): string | null {
	const params = new URLSearchParams(location.hash.replace(/^#/, ""));
	return params.get("anidachiRoom");
}

function clearRoomHash(invite?: ReturnType<typeof captureHboLobbyInvite>): void {
	invite?.consume();
	const params = new URLSearchParams(location.hash.replace(/^#/, ""));
	if (!params.has("anidachiRoom")) {
		return;
	}

	params.delete("anidachiRoom");
	const hash = params.toString();
	history.replaceState(
		null,
		"",
		`${location.pathname}${location.search}${hash ? `#${hash}` : ""}`,
	);
}

function roomJoinUnavailableMessage(error: { status?: number }): string {
  if (isQuotaExhaustedError(error)) {
    return "The host's Free time is used up. You can join another room or create your own.";
  }
  if (isHostingSubscriptionRequiredError(error)) {
    return "This room needs a host with Plus or Pro. You can join another paid host’s room for free.";
  }
  if (error.status === 426) return "Update Anidachi to join this room.";
	if (error.status === 404) {
		return "This watch room is no longer available.";
	}

	return "This watch room is not available for this account.";
}

function roomTerminalCloseMessage(code: number): string {
	if (code === ROOM_SESSION_TAKEN_OVER_CLOSE_CODE) {
		return "This room was opened in another tab or device.";
	}
	if (code === ROOM_FULL_CLOSE_CODE) {
		return "This watch room is full.";
	}
	return "Watch room ended.";
}

function activeRoomConflictMessage(
	provider: SourceProvider | null,
	currentProvider: VideoAdapter["provider"],
): string {
	if (!provider || provider === currentProvider) {
		return ACTIVE_ROOM_CONFLICT_MESSAGE;
	}
	if (provider === "youtube") {
		return "You already have an active watch room on YouTube.";
	}
	if (provider === "crunchyroll") {
		return "You already have an active watch room on Crunchyroll.";
	}
	return "You already have an active watch room on another supported site.";
}

function shouldOpenPanelForInitialRoom(
	hashRoomId: string | null,
	persistedRoomId: string | null,
) {
	return Boolean(hashRoomId && hashRoomId !== persistedRoomId);
}

function ensureRoomHash(roomId: string): void {
	if (getRoomIdFromHash() !== roomId) {
		setRoomHash(roomId);
	}
}

function setRoomHash(roomId: string): void {
	const params = new URLSearchParams(location.hash.replace(/^#/, ""));
	params.set("anidachiRoom", roomId);
	history.replaceState(
		null,
		"",
		`${location.pathname}${location.search}#${params.toString()}`,
	);
}

function buildCurrentSourceUrlForInvite(): string {
	const url = new URL(location.href);
	const params = new URLSearchParams(url.hash.replace(/^#/, ""));
	params.delete("anidachiRoom");
	url.hash = params.toString();
	return url.toString();
}

function isStaleAuthoritativeGeneration(
	currentRoomGeneration: number,
	currentSourceGeneration: number,
	receivedRoomGeneration: number,
	receivedSourceGeneration: number,
): boolean {
	return (
		receivedRoomGeneration < currentRoomGeneration ||
		(receivedRoomGeneration === currentRoomGeneration &&
			receivedSourceGeneration < currentSourceGeneration)
	);
}

function fallbackCopy(text: string): boolean {
	const input = document.createElement("textarea");
	input.value = text;
	input.style.position = "fixed";
	input.style.left = "-9999px";
	document.body.append(input);
	input.select();
	try {
		return document.execCommand("copy");
	} finally {
		input.remove();
	}
}

function initials(name: string): string {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");
}

function stopNativeEvent(event: SyntheticEvent<HTMLElement>) {
	event.stopPropagation();
	event.nativeEvent.stopImmediatePropagation();
}
