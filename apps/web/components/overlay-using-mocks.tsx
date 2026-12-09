"use client";
import { usePreviewText } from "./extension-preview-language";

import { RoomShareExample } from "./room-share-example";
import { useState } from "react";
import { RefreshCw, SendHorizontal, SmilePlus, UserPlus } from "lucide-react";
import type {
	InviteTargets,
	Participant,
	RoomMediaV3Snapshot,
} from "@anidachi/protocol";
import { CapsuleFriendsPanel } from "../../extension/src/capsule-friends-panel";
import { PanelMediaControls } from "../../extension/src/panel-media-controls";
import { RoomDefaultsSettingsPanel } from "../../extension/src/overlay-room-defaults";
import { RoomPeopleSection } from "../../extension/src/overlay-room-media-controls";
import { ReactionShortcutEditor } from "../../extension/src/reaction-shortcut-editor";
import { DEFAULT_REACTION_SHORTCUTS } from "../../extension/src/reaction-shortcuts";
import {
	getDefaultRoomJoinDefaults,
	updateRoomJoinDefaults,
} from "../../extension/src/room-media-defaults";
import type { VoiceMode } from "../../extension/src/media-types";
import {
	ExtensionExampleFrame,
	ExtensionSettingsExample,
} from "./extension-example-frame";
import { OverlayInterfaceShowcase } from "./overlay-interface-preview";
import { OverlayLayoutShowcase } from "./overlay-layout-preview";

const noop = () => {};

// Controls embedded in OverlayApp have no standalone component. These static
// fragments use its markup and the imported production stylesheet, not a redraw.
function RoomActions({
	highlight,
	friendsOpen = false,
	onSelect,
}: {
	highlight: "copy" | "friends";
	/** Matches the open state, so the friends panel can anchor its pointer to this button. */
	friendsOpen?: boolean;
	onSelect?: (friends: boolean) => void;
}) {
	const t = usePreviewText();
	return (
		<div className="panel-actions room-active">
			<button
				type="button"
				className="button primary panel-primary-action room-exit"
				inert
			>
				{t("End room")}
			</button>
			<div className="panel-action-icons">
				<RoomShareExample
					open={highlight === "copy" && !friendsOpen}
					onShowCode={onSelect && (() => onSelect(false))}
				/>
				<button
					type="button"
					className={`panel-icon-action${highlight === "friends" ? " example-highlight" : ""}`}
					data-friends-toggle=""
					onClick={() => onSelect?.(true)}
					aria-expanded={friendsOpen}
					aria-label={
						friendsOpen
							? t("Close friends and groups")
							: t("Invite friends and groups")
					}
				>
					<UserPlus size={14} />
				</button>
				<button
					type="button"
					className="panel-icon-action"
					inert
					aria-label={t("Sync now")}
				>
					<RefreshCw size={14} />
				</button>
			</div>
		</div>
	);
}

function ExampleCapsule() {
	return (
		<div className="top-bubble-reveal bubble-visible">
			<button type="button" className="top-bubble example-highlight">
				<img
					src="/Anidachi_logo.webp"
					alt=""
					width={24}
					height={24}
					className="top-bubble-logo"
				/>
				<span className="sync-dot connected" />
				<span className="bubble-count">1</span>
			</button>
		</div>
	);
}

export function OverlayBubbleMock() {
	const t = usePreviewText();
	return (
		<ExtensionExampleFrame label={t("Player capsule example")}>
			<div className="example-stage example-static" inert aria-hidden="true">
				<ExampleCapsule />
				<span className="example-player-label">{t("Video player")}</span>
			</div>
		</ExtensionExampleFrame>
	);
}

export function OverlayCreateRoomMock({
	fromCapsule = false,
}: {
	fromCapsule?: boolean;
}) {
	const t = usePreviewText();
	return (
		<ExtensionExampleFrame
			label={
				fromCapsule
					? t("AniDachi capsule with Create room")
					: t("Create room and copy invite example")
			}
		>
			<div className="example-stack example-static" inert aria-hidden="true">
				{fromCapsule && <ExampleCapsule />}
				<div className="mini-panel">
					<div className="panel-header">
						<div className="panel-account">
							<span className="mini-avatar panel-account-avatar">A</span>
							<div className="panel-account-copy">
								<div className="panel-account-title-row">
									<strong className="panel-account-name">Alex</strong>
									<span className="plan-badge plus">Plus</span>
								</div>
							</div>
						</div>
					</div>
					<div className="panel-actions room-empty">
						<button
							type="button"
							className="button primary panel-primary-action"
						>
							{t("Create room")}
						</button>
					</div>
				</div>
				{!fromCapsule && (
					<div className="mini-panel example-code-open">
						<RoomActions highlight="copy" />
					</div>
				)}
			</div>
		</ExtensionExampleFrame>
	);
}

/** Sample invite targets for the example; the panel is the extension's own component. */
const exampleTime = "2026-11-01T12:00:00.000Z";
const exampleInviteTargets: InviteTargets = {
	friends: [
		{
			friendshipId: "6f1c2a4e-0b7d-4c1e-9a52-3d8e1f0a7b21",
			user: {
				userId: "2b7e9c41-5d3a-4f8e-b1c6-7a0d9e2f4c13",
				handle: null,
				displayName: "Alex",
				avatarUrl: null,
			},
			status: "accepted",
			direction: "mutual",
			requestedAt: exampleTime,
			respondedAt: exampleTime,
			updatedAt: exampleTime,
		},
	],
	groups: [
		{
			id: "9d4a7b12-3e6c-4f0a-8b5d-1c2e3f4a5b6c",
			name: "Alex & Emma",
			archivedAt: null,
			createdAt: exampleTime,
			updatedAt: exampleTime,
			members: ["a1", "a2", "a3", "a4"].map((suffix, index) => ({
				user: {
					userId: `0e8f7a6b-5c4d-4e3f-9a1b-2c3d4e5f60${index}${suffix.slice(1)}`,
					handle: null,
					displayName: `Member ${index + 1}`,
					avatarUrl: null,
				},
				addedAt: exampleTime,
			})),
		},
	],
};

export function OverlayInviteMock() {
	const t = usePreviewText();
	const [friendsOpen, setFriendsOpen] = useState(false);
	return (
		<ExtensionExampleFrame label={t("Friends and groups invitation example")}>
			<div
				className={friendsOpen ? "mini-panel" : "mini-panel example-code-open"}
			>
				<RoomActions
					highlight={friendsOpen ? "friends" : "copy"}
					friendsOpen={friendsOpen}
					onSelect={setFriendsOpen}
				/>
				<div inert>
					<CapsuleFriendsPanel
						open={friendsOpen}
						targets={exampleInviteTargets}
						loading={false}
						statuses={new Map()}
						participants={[]}
						membershipReady
						sending={new Map()}
						failedTargets={new Set()}
						notice={null}
						onRefresh={noop}
						onClose={noop}
						onSendFriend={noop}
						onSendGroup={noop}
						onCreateLink={() => Promise.reject(new Error("Example only"))}
					/>
				</div>
			</div>
		</ExtensionExampleFrame>
	);
}

const participants: Participant[] = [
	{
		id: "example-host",
		participantSessionId: "example-host-session",
		displayName: "Alex",
		role: "host",
		cameraEnabled: false,
		mediaSeat: "none",
		syncStatus: "synced",
		lastSeenAt: 1,
	},
	{
		id: "example-guest",
		participantSessionId: "example-guest-session",
		displayName: "Emma",
		role: "viewer",
		cameraEnabled: false,
		mediaSeat: "none",
		syncStatus: "synced",
		lastSeenAt: 1,
	},
];
const initialMedia: RoomMediaV3Snapshot = {
	type: "ROOM_MEDIA_SNAPSHOT",
	roomId: "example-only",
	roomGeneration: 1,
	snapshotSequence: 1,
	closingAt: null,
	capabilities: {
		mediaProtocolVersion: 3,
		hostPlanCode: "plus",
		maxParticipants: 6,
		maxMediaSeats: 6,
		maxCameras: 4,
		capabilityRevision: 1,
		capabilitiesValidUntil: "2099-01-01T00:00:00Z",
	},
	participants: participants.map((person, index) => ({
		participantSessionId: person.participantSessionId!,
		mediaSeatGranted: index === 0,
		seatRevision: 0,
		cameraGranted: false,
		microphoneGranted: false,
		cameraIntentSequence: 0,
		microphoneIntentSequence: 0,
		cameraRevocationEpoch: 0,
		microphoneRevocationEpoch: 0,
	})),
};

export function OverlaySeatsMock() {
	const t = usePreviewText();
	const [snapshot, setSnapshot] = useState(initialMedia);
	return (
		<ExtensionExampleFrame label={t("Media seats example")}>
			<div className="mini-panel">
				<RoomPeopleSection
					expanded={false}
					onExpandedChange={noop}
					mediaSnapshot={snapshot}
					mediaProtocolVersion={3}
					onSetMediaSeat={(id, granted) =>
						setSnapshot((current) => ({
							...current,
							participants: current.participants.map((person) => ({
								...person,
								mediaSeatGranted:
									person.participantSessionId ===
									participants.find((item) => item.id === id)
										?.participantSessionId
										? granted
										: person.mediaSeatGranted,
							})),
						}))
					}
					currentParticipantId="example-host"
					liveVoiceActiveSpeakerIds={[]}
					maxMediaSeats={6}
					occupiedMediaSeatCount={
						snapshot.participants.filter((person) => person.mediaSeatGranted)
							.length
					}
					onCancelMediaSeatRequest={noop}
					onGrantMediaSeat={noop}
					onRequestMediaSeat={noop}
					onRevokeMediaSeat={noop}
					participants={participants}
					roomPeopleCountText={t("{0}/6 in room", 2)}
				/>
			</div>
		</ExtensionExampleFrame>
	);
}

export function OverlayReactionsMock() {
	const t = usePreviewText();
	const [enabled, setEnabled] = useState(true);
	const [assignments, setAssignments] = useState<readonly string[]>(
		DEFAULT_REACTION_SHORTCUTS,
	);
	return (
		<ExtensionSettingsExample active="reactions">
			<div className="settings-panel-stack reaction-settings-panel">
				<div className="settings-toggle-row">
					<span className="settings-toggle-switch-label">
						{t("Quick reactions")}
					</span>
					<button
						type="button"
						role="switch"
						aria-label={t("Quick reactions")}
						aria-checked={enabled}
						className="settings-toggle-switch"
						data-state={enabled ? "on" : "off"}
						onClick={() => setEnabled(!enabled)}
					>
						<span className="settings-toggle-switch-state">
							<span className="settings-toggle-switch-track" aria-hidden="true">
								<span className="settings-toggle-switch-thumb" />
							</span>
						</span>
					</button>
				</div>
				{enabled && (
					<ReactionShortcutEditor
						assignments={assignments}
						onAssign={(index, emoji) =>
							setAssignments((current) =>
								current.map((item, i) => (i === index ? emoji : item)),
							)
						}
					/>
				)}
			</div>
		</ExtensionSettingsExample>
	);
}

export function OverlayMessageMock() {
	const t = usePreviewText();
	return (
		<ExtensionExampleFrame label={t("Message field example")} width="composer">
			<div className="example-composer example-static" inert aria-hidden="true">
				<div className="message-composer">
					<div className="message-composer-emoji">
						<button
							type="button"
							className="message-composer-emoji-button"
							aria-label={t("Choose emoji")}
						>
							<SmilePlus size={17} strokeWidth={2.2} />
						</button>
					</div>
					<input
						aria-label={t("Anidachi message")}
						type="text"
						value={t("That scene was amazing!")}
						readOnly
						maxLength={140}
					/>
					<button
						type="button"
						className="message-composer-send"
						aria-label={t("Send message")}
					>
						<SendHorizontal size={15} />
					</button>
				</div>
				<p className="example-shortcut">
					<kbd>Enter</kbd> {t("to open ·")} <kbd>Enter</kbd> {t("to send")}
				</p>
			</div>
		</ExtensionExampleFrame>
	);
}

export function OverlayLayoutMock() {
	return (
		<ExtensionSettingsExample active="layout">
			<OverlayLayoutShowcase />
		</ExtensionSettingsExample>
	);
}

/** Real media buttons, controlled only by local example state. No device capture. */
export function OverlayMediaMock() {
	const t = usePreviewText();
	const [mode, setMode] = useState<VoiceMode>("push-to-talk");
	const [cameraEnabled, setCameraEnabled] = useState(false);
	return (
		<ExtensionExampleFrame label={t("Microphone and camera example")}>
			<div className="mini-panel example-media-panel">
				<div className="panel-header">
					<div className="panel-account">
						<span className="mini-avatar panel-account-avatar">A</span>
						<div className="panel-account-copy">
							<div className="panel-account-title-row">
								<strong className="panel-account-name">Alex</strong>
								<span className="plan-badge plus">Plus</span>
							</div>
						</div>
					</div>
					<div className="panel-header-actions">
						<PanelMediaControls
							cameraEnabled={cameraEnabled}
							voiceMode={mode}
							onCameraToggle={() => setCameraEnabled((value) => !value)}
							onVoiceModeChange={setMode}
						/>
					</div>
				</div>
			</div>
		</ExtensionExampleFrame>
	);
}

export function OverlayInterfaceMock() {
	return (
		<ExtensionSettingsExample active="interface">
			<OverlayInterfaceShowcase />
		</ExtensionSettingsExample>
	);
}

export function OverlayRoomMock() {
	const [preferences, setPreferences] = useState(getDefaultRoomJoinDefaults);
	return (
		<ExtensionSettingsExample active="room">
			<RoomDefaultsSettingsPanel
				preferences={preferences}
				ready
				saving={false}
				error={null}
				onChange={(patch) =>
					setPreferences((current) => updateRoomJoinDefaults(current, patch))
				}
			/>
		</ExtensionSettingsExample>
	);
}
