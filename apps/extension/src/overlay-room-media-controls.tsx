import { currentLocale } from "./i18n/locale";
import { mediaText } from "./i18n/media";
import type {
	Participant,
	RoomMediaSnapshot,
	RoomMediaKind,
} from "@anidachi/protocol";
import {
	ChevronDown,
	CircleCheck,
	CircleMinus,
	CirclePlus,
	Headphones,
	Mic,
	Radio,
	UsersRound,
	Video,
	VideoOff,
	X,
} from "lucide-react";
import { useId, type ReactNode } from "react";
import type { MediaSeatControlState } from "./room-media-session";

export interface RoomPeopleSectionProps {
	expanded: boolean;
	onExpandedChange: (expanded: boolean) => void;
	mediaSnapshot?: RoomMediaSnapshot | null;
	mediaProtocolVersion?: 2 | 3;
	onSetMediaSeat?: (userId: string, enabled: boolean) => void;
	seatControls?: ReadonlyMap<string, MediaSeatControlState>;
	microphoneReady?: boolean;
	onMicrophoneReadyChange?: (enabled: boolean) => void;
	onRevokeGrant?: (sessionId: string, media: RoomMediaKind) => void;
	currentParticipantId: string | null;
	liveVoiceActiveSpeakerIds: string[];
	maxMediaSeats: number;
	occupiedMediaSeatCount: number;
	onCancelMediaSeatRequest: (participantId: string) => void;
	onGrantMediaSeat: (participantId: string) => void;
	onRequestMediaSeat: (participantId: string) => void;
	onRevokeMediaSeat: (participantId: string) => void;
	participants: Participant[];
	roomPeopleCountText: string;
}

export function RoomPeopleSection({
	expanded,
	onExpandedChange,
	mediaSnapshot,
	mediaProtocolVersion,
	onSetMediaSeat,
	seatControls,
	microphoneReady,
	onMicrophoneReadyChange,
	onRevokeGrant,
	currentParticipantId,
	liveVoiceActiveSpeakerIds,
	maxMediaSeats,
	occupiedMediaSeatCount,
	onCancelMediaSeatRequest,
	onGrantMediaSeat,
	onRequestMediaSeat,
	onRevokeMediaSeat,
	participants,
	roomPeopleCountText,
}: RoomPeopleSectionProps) {
	const orderedParticipants = orderRoomParticipants(
		participants,
		currentParticipantId,
	);
	const currentParticipant = participants.find(
		(item) => item.id === currentParticipantId,
	);
	const currentUserIsHost = currentParticipant?.role === "host";
	const mediaV3 = mediaProtocolVersion === 3 || mediaSnapshot?.capabilities.mediaProtocolVersion === 3;
	const seatsUsed = mediaV3 ? mediaSnapshot?.participants.filter(p => "mediaSeatGranted" in p && p.mediaSeatGranted).length ?? 0 : occupiedMediaSeatCount;
	const seatsLimit = mediaSnapshot && "maxMediaSeats" in mediaSnapshot.capabilities ? mediaSnapshot.capabilities.maxMediaSeats : maxMediaSeats;
	const capacityCount = mediaSnapshot && !mediaV3
		? mediaSnapshot.participants.filter(p => p.microphoneGranted).length : seatsUsed;
	const capacityLimit = mediaSnapshot && "maxMicrophones" in mediaSnapshot.capabilities
		? mediaSnapshot.capabilities.maxMicrophones : seatsLimit;
	const capacityLabel = mediaSnapshot && !mediaV3 ? mediaText().microphones : mediaText().seatsLabel;
	const cameraCount = mediaSnapshot?.participants.filter(p => p.cameraGranted).length ?? 0;
	const mediaSeatsFull = seatsUsed >= seatsLimit;
	const showFullSeatReason = mediaV3 && currentUserIsHost && mediaSeatsFull && participants.some(item =>
		!mediaSnapshot?.participants.some(p => p.participantSessionId === item.participantSessionId && "mediaSeatGranted" in p && p.mediaSeatGranted),
	);
	const fullReasonId = useId();
	const extraParticipantsId = useId();
	const extraCount = Math.max(0, orderedParticipants.length - 2);
	const hasMore = extraCount > 0;
	const participantRows = orderedParticipants.map((item) => {
		const isSpeaking = liveVoiceActiveSpeakerIds.includes(item.id);
		const isSelf = item.id === currentParticipantId;
		const isHost = item.role === "host";
		const identityLabel = isHost ? (
			<span className="room-people-role">{mediaText().host}</span>
		) : isSelf ? (
			<span className="room-people-you">{mediaText().you}</span>
		) : null;
		const grant = mediaSnapshot?.participants.find(
			(p) => p.participantSessionId === item.participantSessionId,
		);
		const hasSeat = Boolean(grant && "mediaSeatGranted" in grant && grant.mediaSeatGranted);
		const seatControl = seatControls?.get(item.id);
		const mediaAction =
			mediaV3 ? (
				currentUserIsHost ? <button
					className={`room-media-seat-control ${hasSeat ? "active" : "inactive"}`}
					type="button"
					aria-pressed={hasSeat}
					aria-label={mediaText().seatAction(hasSeat ? mediaText().revoke : mediaText().grant, item.displayName)}
					title={mediaText().seatFor(hasSeat ? mediaText().revoke : mediaText().grant)}
					aria-describedby={!hasSeat && mediaSeatsFull ? fullReasonId : undefined}
					disabled={!grant || seatControl?.pending || (!hasSeat && mediaSeatsFull)}
					onClick={() => onSetMediaSeat?.(item.id, !hasSeat)}
				><Radio aria-hidden="true" size={15} /></button> :
				<span className={`room-media-seat-control ${hasSeat ? "active" : "inactive"}`} role="img" aria-label={`${hasSeat ? mediaText().seat : mediaText().listener}: ${item.displayName}`}><Radio aria-hidden="true" size={15} /></span>
			) : mediaSnapshot !== undefined ? (
				currentUserIsHost && grant ? (
					<span>
						{(["camera", "microphone"] as const).map((media) =>
							grant[`${media}Granted`] ? (
								<button
									className="button secondary"
									key={media}
									type="button"
									onClick={() =>
										onRevokeGrant?.(grant.participantSessionId, media)
									}
								>
									{media === "camera" ? mediaText().revokeCamera : mediaText().revokeMicrophone}
								</button>
							) : null,
						)}
					</span>
				) : null
			) : (
				getMediaAction({
					currentUserIsHost,
					isSelf,
					item,
					maxMediaSeats,
					mediaSeatsFull,
					onCancelMediaSeatRequest,
					onGrantMediaSeat,
					onRequestMediaSeat,
					onRevokeMediaSeat,
				})
			);

		return (
			<div className="room-people-entry" key={item.id}>
				<div
					className={[
						"room-people-row",
						isHost ? "host" : "",
						isSelf ? "self" : "",
						isSpeaking ? "speaking" : "",
					]
						.filter(Boolean)
						.join(" ")}
				>
					<div className="room-people-main">
						<span className="mini-avatar room-people-avatar">
							{participantInitials(item.displayName)}
						</span>
						<span className="room-people-copy">
							<span className="room-people-name-row">
								<span className="room-people-name" title={item.displayName}>
									{item.displayName}
								</span>
								{mediaV3 ? identityLabel : null}
							</span>
							<span className="room-people-status" role={mediaV3 && seatControl?.error ? "alert" : mediaV3 && seatControl?.pending ? "status" : undefined} title={seatControl?.error}>
								{mediaV3 && seatControl?.error ? seatControl.error : mediaV3 && seatControl?.pending ? mediaText().updating : item.connected === false
									? mediaText().reconnecting
									: mediaV3 ? <ParticipantStatus cameraEnabled={item.cameraEnabled} speaking={isSpeaking} listening={!hasSeat} />
									: mediaSnapshot !== undefined
										? `${item.cameraEnabled ? mediaText().cameraOn : grant?.cameraGranted ? mediaText().cameraGranted : mediaText().cameraOff} · ${isSpeaking ? mediaText().speaking : grant?.microphoneGranted ? mediaText().micReady : mediaText().listening}`
										: participantMediaStatus(item)}
							</span>
						</span>
					</div>
					{identityLabel || mediaAction ? (
						<div
							className={`room-people-side ${!mediaV3 && identityLabel ? "identity" : "action"}`}
						>
							{!mediaV3 ? identityLabel : null}
							{mediaAction}
						</div>
					) : null}
				</div>
			</div>
		);
	});

	return (
		<section className="room-people-section" aria-label={mediaText().participants}>
			<div className="section-title room-people-heading">
				<span className="room-people-heading-label">
					<UsersRound
						aria-hidden="true"
						className="section-title-icon room-people-heading-icon"
						size={15}
						strokeWidth={1.8}
					/>
					<span>{mediaText().people}</span>
					<span className="room-people-count" role="img" aria-label={roomPeopleCountText} title={roomPeopleCountText}>{roomPeopleCountText.replace(/\s+in room$/, "")}</span>
				</span>
				{mediaSnapshot ? <span className="room-people-capacities">
					<span className="room-people-capacity" role="img" aria-label={`${capacityCount}/${capacityLimit} ${capacityLabel}`} title={`${capacityCount}/${capacityLimit} ${capacityLabel}`}>
						<Headphones aria-hidden="true" size={12} /><span>{capacityCount}/{capacityLimit}</span>
					</span>
					<span className="room-people-capacity" role="img" aria-label={mediaText().cameraCount(cameraCount, mediaSnapshot.capabilities.maxCameras)} title={mediaText().cameraCount(cameraCount, mediaSnapshot.capabilities.maxCameras)}>
						<Video aria-hidden="true" size={12} /><span>{cameraCount}/{mediaSnapshot.capabilities.maxCameras}</span>
					</span>
				</span> : null}
			</div>
			{mediaSnapshot !== undefined ? (
				<div className="room-media-grants">
					{!mediaSnapshot ? <p className="room-people-status">{mediaText().waitingPermissions}</p> : null}
					{!mediaV3 ? <button
						className="button secondary"
						type="button"
						disabled={!mediaSnapshot}
						onClick={() => onMicrophoneReadyChange?.(!microphoneReady)}
					>
						{microphoneReady ? mediaText().disableMic : mediaText().enableMic}
					</button> : null}
					{!mediaV3 && microphoneReady ? (
						<p className="room-people-status">
							{mediaText().micReadyHold}
						</p>
					) : null}
					{showFullSeatReason ? <p className="room-media-seat-notice" id={fullReasonId}>{mediaText().allSeatsUsed}</p> : null}
					{mediaSnapshot?.closingAt ? (
						<p role="status">
							{mediaText().closingAt}{" "}
							<time dateTime={new Date(mediaSnapshot.closingAt).toISOString()}>{new Date(mediaSnapshot.closingAt).toLocaleTimeString(currentLocale() === "en" ? undefined : currentLocale())}</time>.
						</p>
					) : null}
				</div>
			) : null}
			<div className="room-people-list">
				{participantRows.slice(0, 2)}
				{hasMore ? (
					<div
						className="room-people-extra"
						id={extraParticipantsId}
						data-expanded={expanded}
						aria-hidden={!expanded}
						inert={!expanded}
					>
						<div role="group" className="room-people-extra-scroll" tabIndex={expanded ? 0 : -1} aria-label={mediaText().moreParticipants}>
							{participantRows.slice(2)}
						</div>
					</div>
				) : null}
				{hasMore ? (
					<button
						className="room-people-toggle"
						type="button"
						aria-expanded={expanded}
						aria-controls={extraParticipantsId}
						aria-label={expanded ? mediaText().fewerParticipants : mediaText().showParticipants(extraCount)}
						onClick={() => onExpandedChange(!expanded)}
					>
						<span>{expanded ? mediaText().less : mediaText().showMore(extraCount)}</span>
						<ChevronDown aria-hidden="true" size={14} />
					</button>
				) : null}
			</div>
		</section>
	);
}

export function orderRoomParticipants(
	participants: Participant[],
	currentParticipantId: string | null,
): Participant[] {
	return participants
		.map((participant, index) => ({ index, participant }))
		.sort((left, right) => {
			const rankDifference =
				participantOrderRank(left.participant, currentParticipantId) -
				participantOrderRank(right.participant, currentParticipantId);
			return rankDifference || left.index - right.index;
		})
		.map(({ participant }) => participant);
}

function participantOrderRank(
	participant: Participant,
	currentParticipantId: string | null,
) {
	if (participant.role === "host") return 0;
	if (participant.id === currentParticipantId) return 1;
	return 2;
}

function participantInitials(displayName: string): string {
	const parts = displayName.trim().split(/\s+/).filter(Boolean);
	return (
		parts
			.slice(0, 2)
			.map((part) => part[0]?.toUpperCase() ?? "")
			.join("") || "A"
	);
}

function participantMediaStatus(participant: Participant): ReactNode {
	if (participant.mediaSeat === "requested") return mediaText().requested;
	if (participant.mediaSeat !== "joined") return mediaText().chatOnly;
	return <ParticipantStatus cameraEnabled={participant.cameraEnabled} />;
}

function ParticipantStatus({ cameraEnabled, speaking = false, listening = false }: { cameraEnabled: boolean; speaking?: boolean; listening?: boolean }) {
	const Icon = speaking ? Mic : cameraEnabled ? Video : listening ? Headphones : VideoOff;
	const label = speaking ? mediaText().speaking : cameraEnabled ? mediaText().cameraOn : listening ? mediaText().listening : mediaText().cameraOff;
	return <span className="room-people-status-detail" data-active={speaking || cameraEnabled}>
		<Icon aria-hidden="true" size={11} /><span>{label}</span>
	</span>;
}

interface MediaActionInput {
	currentUserIsHost: boolean;
	isSelf: boolean;
	item: Participant;
	maxMediaSeats: number;
	mediaSeatsFull: boolean;
	onCancelMediaSeatRequest: (participantId: string) => void;
	onGrantMediaSeat: (participantId: string) => void;
	onRequestMediaSeat: (participantId: string) => void;
	onRevokeMediaSeat: (participantId: string) => void;
}

function getMediaAction({
	currentUserIsHost,
	isSelf,
	item,
	maxMediaSeats,
	mediaSeatsFull,
	onCancelMediaSeatRequest,
	onGrantMediaSeat,
	onRequestMediaSeat,
	onRevokeMediaSeat,
}: MediaActionInput): ReactNode {
	if (isSelf) {
		if (item.mediaSeat === "requested") {
			return (
				<button
					className="room-people-action"
					onClick={() => onCancelMediaSeatRequest(item.id)}
					type="button"
				>
					<X aria-hidden="true" size={11} />
					{mediaText().cancel}
				</button>
			);
		}
		if (item.mediaSeat === "none") {
			return (
				<button
					className="room-people-action"
					disabled={maxMediaSeats <= 0}
					onClick={() => onRequestMediaSeat(item.id)}
					type="button"
				>
					<CirclePlus aria-hidden="true" size={11} />
					{mediaText().request}
				</button>
			);
		}
		return null;
	}

	if (!currentUserIsHost) return null;

	if (item.mediaSeat === "joined") {
		return (
			<button
				className="room-people-action"
				onClick={() => onRevokeMediaSeat(item.id)}
				type="button"
			>
				<CircleMinus aria-hidden="true" size={11} />
				{mediaText().remove}
			</button>
		);
	}

	return (
		<button
			className="room-people-action"
			disabled={maxMediaSeats <= 0 || mediaSeatsFull}
			onClick={() => onGrantMediaSeat(item.id)}
			type="button"
		>
			{item.mediaSeat === "requested" ? (
				<>
					<CircleCheck aria-hidden="true" size={11} />
					{mediaText().accept}
				</>
			) : (
				<>
					<CirclePlus aria-hidden="true" size={11} />
					{mediaText().giveSeat}
				</>
			)}
		</button>
	);
}
