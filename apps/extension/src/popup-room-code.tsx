import { websiteForViewer } from "./i18n/website";
import { systemNotice } from "./i18n/feedback";
import { roomText } from "./i18n/room";
import {
	RoomCodeSchema,
	roomCodeDigits,
	roomCodeInvitePath,
} from "@anidachi/protocol";
import {
	ArrowRight,
	Check,
	Copy,
	Link2,
	LoaderCircle,
	Ticket,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { WEB_HTTP_BASE } from "./constants";
import { readLiveRoomCode } from "./live-room-code";

export function PopupRoomCode({ onFocus }: { onFocus?: () => void }) {
	const [digits, setDigits] = useState("");
	const [focused, setFocused] = useState(false);
	const [selection, select] = useState([0, 0]);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const request = useRef<AbortController | null>(null);
	useEffect(() => () => request.current?.abort(), []);

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (request.current || !RoomCodeSchema.safeParse(digits).success) return;
		const controller = new AbortController();
		request.current = controller;
		setBusy(true);
		setError("");
		const timeout = setTimeout(() => controller.abort(), 8000);
		try {
			const response = await fetch(new URL("/api/room-code", WEB_HTTP_BASE), {
				method: "POST",
				credentials: "include",
				cache: "no-store",
				redirect: "error",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ code: digits }),
				signal: controller.signal,
			});
			if (response.status === 404 || response.status === 400) {
				setError(roomText().checkCode);
				return;
			}
			if (response.status === 429) {
				setError(roomText().tooMany);
				return;
			}
			if (!response.ok) throw new Error("Unavailable");
			const path = roomCodeInvitePath(await response.json());
			if (controller.signal.aborted) throw new Error("Cancelled");
			await chrome.tabs.create({ url: websiteForViewer(new URL(path, WEB_HTTP_BASE)) });
			window.close();
		} catch {
			setError(roomText().inviteFailed);
		} finally {
			clearTimeout(timeout);
			request.current = null;
			setBusy(false);
		}
	}

	return (
		<form className="room-code-entry" onSubmit={submit}>
			<div className="room-code-ticket">
				<label className="room-code-field">
					<Ticket size={23} aria-hidden />
					{!focused && !digits && (
						<span className="room-code-placeholder" aria-hidden>
							{roomText().enterCode}
						</span>
					)}
					<input
						type="text"
						enterKeyHint="go"
						spellCheck={false}
						inputMode="numeric"
						autoComplete="off"
						aria-label={roomText().sixDigits}
						aria-describedby={error ? "room-code-error" : undefined}
						title={roomText().enterCode}
						aria-invalid={!!error}
						readOnly={busy}
						value={digits}
						onFocus={() => {
							setFocused(true);
							onFocus?.();
						}}
						onBlur={() => setFocused(false)}
						onSelect={(e) =>
							select([
								e.currentTarget.selectionStart ?? 0,
								e.currentTarget.selectionEnd ?? 0,
							])
						}
						onPaste={(e) => {
							if (busy) return;
							const pasted = roomCodeDigits(e.clipboardData.getData("text"));
							if (pasted?.length !== 6) return;
							e.preventDefault();
							setDigits(pasted);
							setError("");
							select([6, 6]);
						}}
						onChange={(e) => {
							const value = roomCodeDigits(e.target.value);
							if (value === null) {
								setDigits("");
								select([0, 0]);
								setError(roomText().exactDigits);
								return;
							}
							setDigits(value);
							setError("");
							const pos = Math.min(
								e.target.selectionStart ?? value.length,
								value.length,
							);
							select([pos, pos]);
						}}
						onClick={(e) => {
							const target = e.currentTarget;
							if (!e.detail || target.selectionStart !== target.selectionEnd)
								return;
							const cells =
								target.parentElement!.querySelectorAll(".room-code-cell");
							const index = Array.from(cells).findIndex(
								(cell) => e.clientX < cell.getBoundingClientRect().right,
							);
							const pos =
								index < 0 ? digits.length : Math.min(index, digits.length);
							const end = Math.min(pos + 1, digits.length);
							target.setSelectionRange(pos, end);
							select([pos, end]);
						}}
					/>
					{Array.from({ length: 6 }, (_, i) => (
						<span
							key={i}
							aria-hidden
							className="room-code-cell"
							data-visible={focused || !!digits}
							data-current={
								focused &&
								(selection[0] === selection[1]
									? i === Math.min(selection[0], 5)
									: i >= selection[0] && i < selection[1])
							}
						>
							{digits[i] ?? <i />}
						</span>
					))}
				</label>
				<button
					type="submit"
					aria-label={busy ? roomText().openingInvite : roomText().openInvite}
					title={roomText().openInvite}
					disabled={busy || digits.length !== 6}
				>
					{busy ? (
						<LoaderCircle size={20} aria-hidden />
					) : (
						<ArrowRight size={21} aria-hidden />
					)}
				</button>
			</div>
			{error && (
				<p id="room-code-error" role="alert">
					{systemNotice(error)}
				</p>
			)}
		</form>
	);
}

export function PopupRoomShare({
	roomId,
	invite,
	participantSessionId,
	tabId,
	initialCode,
}: {
	roomId: string;
	invite: string;
	participantSessionId: string;
	tabId: number;
	initialCode: string | null;
}) {
	const cached = RoomCodeSchema.safeParse(initialCode).data;
	const [fetched, setDigits] = useState<string | null | undefined>();
	const digits = cached ?? fetched;
	const [attempt, retry] = useState(0);
	const [result, setResult] = useState<"code" | "link" | "error" | null>(null);
	const latestCopy = useRef(0);

	useEffect(() => {
		if (cached) return;
		let current = true;
		setDigits(undefined);
		void readLiveRoomCode(roomId, participantSessionId, tabId).then(
			(code) => {
				if (current) setDigits(code);
			},
			() => {
				if (current) setDigits(null);
			},
		);
		return () => {
			current = false;
		};
	}, [cached, roomId, participantSessionId, tabId, attempt]);

	useEffect(() => {
		if (!result) return;
		const timer = setTimeout(
			() => setResult(null),
			result === "error" ? 3000 : 1600,
		);
		return () => clearTimeout(timer);
	}, [result]);

	async function copy(kind: "code" | "link", value: string) {
		const operation = ++latestCopy.current;
		setResult(null);
		try {
			await navigator.clipboard.writeText(value);
			if (operation === latestCopy.current) setResult(kind);
		} catch {
			if (operation === latestCopy.current) setResult("error");
		}
	}

	const formatted = digits ? `${digits.slice(0, 3)} ${digits.slice(3)}` : "";
	return (
		<>
			<div className="room-code-share">
				<span>{roomText().yourCode}</span>
				{digits ? (
					<button
						className="room-code-copy"
						type="button"
						title={roomText().copyCode}
						aria-label={roomText().copyDigits(formatted)}
						onClick={() => void copy("code", digits)}
					>
						{formatted}
						{result === "code" ? (
							<Check size={17} aria-hidden />
						) : (
							<Copy size={16} aria-hidden />
						)}
					</button>
				) : digits === null ? (
					<button
						className="room-code-retry"
						type="button"
						onClick={() => retry((value) => value + 1)}
					>
						{roomText().codeRetry}
					</button>
				) : (
					<span className="room-code-loading" role="status">
						{roomText().loading}
					</span>
				)}
			</div>
			<button
				className="rooms-primary room-link-copy"
				type="button"
				onClick={() => void copy("link", invite)}
			>
				{result === "link" ? (
					<>
						<Check size={17} aria-hidden />
						{roomText().linkCopied}
					</>
				) : (
					<>
						<Link2 size={17} aria-hidden />
						{roomText().copyLink}
					</>
				)}
			</button>
			<div
				role="status"
				className={result === "error" ? "room-copy-error" : "popup-sr-only"}
			>
				{result === "error"
					? roomText().copyFailed
					: result === "code"
						? roomText().codeCopied
						: result === "link"
							? roomText().inviteCopied
							: ""}
			</div>
		</>
	);
}
