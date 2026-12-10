import { failureText, systemNotice } from "./i18n/feedback";
import { roomText } from "./i18n/room";
import {
	RoomLobbyProviderSchema,
	type RoomLobbyProvider,
} from "@anidachi/protocol";
import { useEffect, useRef, useState } from "react";
import { PopupRoomCode, PopupRoomShare } from "./popup-room-code";
import { ProviderLogo } from "./provider-logo";
import { ROOM_LAUNCH_MESSAGE } from "./popup-room-launch";

export type RoomsState = {
	here: RoomLobbyProvider | null;
	room: {
		roomId: string;
		participantSessionId: string;
		code: string | null;
		provider: string;
		here: boolean;
		tabId: number;
		invite: string;
	} | null;
};
export const platformLabels: Record<string, string> = {
	disneyplus: "Disney+",
	hbomax: "HBO Max",
	primevideo: "Prime Video",
	netflix: "Netflix",
	youtube: "YouTube",
	crunchyroll: "Crunchyroll",
};

export function RoomsCard({
	state,
	selected,
	onSelect,
	onAction,
	label,
	disabled,
	error,
}: {
	state: RoomsState | null;
	selected: RoomLobbyProvider | null;
	onSelect: (provider: RoomLobbyProvider) => void;
	onAction: () => void;
	label: string;
	disabled: boolean;
	error: string;
}) {
	const active = state?.room?.provider;

	const [open, setOpen] = useState(false);
	const picker = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	useEffect(() => {
		if (!open) return;
		const outside = (event: PointerEvent) => {
			if (
				event.target instanceof Node &&
				!picker.current?.contains(event.target)
			)
				setOpen(false);
		};
		document.addEventListener("pointerdown", outside);
		return () => document.removeEventListener("pointerdown", outside);
	}, [open]);

	return (
		<section className="rooms-card" aria-label={roomText().watchRoom}>
			{active ? (
				<div className="rooms-provider rooms-heading">
					<ProviderLogo
						provider={active}
						label={platformLabels[active] ?? roomText().watchRoom}
					/>
					<strong>{platformLabels[active] ?? roomText().watchRoom}</strong>
					<span className="rooms-status">{roomText().activeRoom}</span>
				</div>
			) : (
				<div
					className="rooms-picker"
					ref={picker}
					data-open={open}
					onBlur={(event) => {
						if (!event.currentTarget.contains(event.relatedTarget))
							setOpen(false);
					}}
					onKeyDown={(event) => {
						if (event.key === "Escape" && open) {
							event.preventDefault();
							setOpen(false);
							trigger.current?.focus();
						}
					}}
				>
					<button
						type="button"
						className="rooms-provider rooms-heading rooms-trigger"
						ref={trigger}
						aria-label={
							selected
								? roomText().choosePlatformLabel(platformLabels[selected])
								: roomText().choosePlatform
						}
						aria-expanded={open}
						aria-controls="rooms-platforms"
						disabled={!state || (disabled && selected !== null)}
						onClick={() => setOpen((value) => !value)}
					>
						{selected && (
							<ProviderLogo
								provider={selected}
								label={platformLabels[selected]}
							/>
						)}
						<strong>
							{selected ? platformLabels[selected] : roomText().choosePlatform}
						</strong>
						<span aria-hidden="true" className="rooms-chevron" />
					</button>
					<div className="rooms-reveal" inert={!open}>
						<div>
							<div id="rooms-platforms" role="group" aria-label={roomText().platforms}>
								{RoomLobbyProviderSchema.options.map((provider) => (
									<button
										key={provider}
										type="button"
										className="rooms-provider rooms-option"
										aria-pressed={provider === selected}
										onClick={() => {
											onSelect(provider);
											setOpen(false);
											trigger.current?.focus();
										}}
									>
										<ProviderLogo
											provider={provider}
											label={platformLabels[provider]}
										/>
										<span>{platformLabels[provider]}</span>
										{selected === provider && (
											<span className="rooms-check" aria-hidden="true">
												✓
											</span>
										)}
									</button>
								))}
							</div>
						</div>
					</div>
				</div>
			)}

			{state?.room && (
				<PopupRoomShare
					key={JSON.stringify([state.room.roomId, state.room.participantSessionId])}
					roomId={state.room.roomId}
					invite={state.room.invite}
					participantSessionId={state.room.participantSessionId}
					tabId={state.room.tabId}
					initialCode={state.room.code}
				/>
			)}
			{!state?.room?.here && (
				<button
					className={state?.room ? "rooms-return" : "rooms-primary"}
					type="button"
					disabled={disabled}
					onClick={onAction}
				>
					{label}
				</button>
			)}
			{error && <p role="alert">{systemNotice(error)}</p>}
		</section>
	);
}

export function PopupRooms({
	owner,
	checking = false,
	onCodeFocus,
	onSignIn,
}: {
	owner: string | null;
	checking?: boolean;
	onCodeFocus?: () => void;
	onSignIn: () => void;
}) {
	const [editingCode, setEditingCode] = useState(false);
	const [state, setState] = useState<RoomsState | null>(null);
	const [selected, select] = useState<RoomLobbyProvider | null>(null);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [revision, refresh] = useState(0);
	useEffect(() => {
		if (!owner) return;
		let current = true;
		chrome.runtime
			.sendMessage({ type: ROOM_LAUNCH_MESSAGE, action: "state", owner })
			.then((result) => {
				if (!current) return;
				if (!result || result.error)
					throw new Error(
						result?.error || roomText().detailsFailed,
					);
				setState(result);
				select(result.here);
				setError("");
			})
			.catch((e: Error) => {
				if (current) setError(failureText(e, roomText().detailsFailed));
			});
		return () => {
			current = false;
		};
	}, [owner, revision]);
	const act = async () => {
		if (checking) return;
		if (!owner) return onSignIn();
		if (!state) {
			refresh((value) => value + 1);
			return;
		}
		if (busy) return;
		setBusy(true);
		setError("");
		try {
			const result = await chrome.runtime.sendMessage({
				type: ROOM_LAUNCH_MESSAGE,
				action: "open",
				provider: selected,
				owner,
			});
			if (!result?.ok)
				throw new Error(result?.error || roomText().openError);
			window.close();
		} catch (e) {
			setError(failureText(e, roomText().openFailed));
		} finally {
			setBusy(false);
		}
	};
	let label = roomText().create;
	if (!owner && !checking) label = roomText().signIn;
	else if (!state && error) label = roomText().retry;
	else if (busy) label = roomText().opening;
	else if (state?.room) label = roomText().returnRoom;
	return (
		<>
			<RoomsCard
				state={state}
				selected={selected}
				onSelect={select}
				onAction={() => void act()}
				label={label}
				disabled={
					checking ||
					busy ||
					Boolean(owner && !state?.room && !selected && (state || !error))
				}
				error={systemNotice(error)}
			/>
			{!state?.room && (editingCode || !owner || state || error) && (
				<PopupRoomCode onFocus={() => {
					setEditingCode(true);
					onCodeFocus?.();
				}} />
			)}
		</>
	);
}
