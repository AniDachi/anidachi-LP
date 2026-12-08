import {
	RoomCodeSchema,
	roomCodeDigits,
	roomCodeInvitePath,
} from "@anidachi/protocol";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { WEB_HTTP_BASE } from "./constants";

export function PopupRoomCode() {
	const [digits, setDigits] = useState("");
	const [focused, setFocused] = useState(false);
	const [selection, select] = useState([0, 0]);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const request = useRef<AbortController | null>(null);
	useEffect(() => () => request.current?.abort(), []);

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (
			request.current ||
			!RoomCodeSchema.safeParse(digits).success
		)
			return;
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
				setError("Check the code. The room may have closed.");
				return;
			}
			if (response.status === 429) {
				setError("Too many attempts. Please try again later.");
				return;
			}
			if (!response.ok) throw new Error("Unavailable");
			const path = roomCodeInvitePath(await response.json());
			if (controller.signal.aborted) throw new Error("Cancelled");
			await chrome.tabs.create({ url: new URL(path, WEB_HTTP_BASE).href });
			window.close();
		} catch {
			setError("Could not open the invitation. Please try again.");
		} finally {
			clearTimeout(timeout);
			request.current = null;
			setBusy(false);
		}
	}

	return (
		<form className="room-code-entry" onSubmit={submit}>
			<div className="room-code-field">
				<input
					type="text"
					enterKeyHint="go"
					spellCheck={false}
					inputMode="numeric"
					autoComplete="off"
					aria-label="Six-digit room code"
					title="Enter room code"
					aria-invalid={!!error}
					readOnly={busy}
					value={digits}
					onFocus={() => setFocused(true)}
					onBlur={() => setFocused(false)}
					onSelect={(e) =>
						select([
							e.currentTarget.selectionStart ?? 0,
							e.currentTarget.selectionEnd ?? 0,
						])
					}
					onChange={(e) => {
						const value = roomCodeDigits(e.target.value);
						if (value === null) {
							setDigits("");
							select([0, 0]);
							setError("Enter exactly six digits.");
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
						target.setSelectionRange(pos, Math.min(pos + 1, digits.length));
					}}
				/>
				{Array.from({ length: 6 }, (_, i) => (
					<span
						key={i}
						aria-hidden
						className="room-code-cell"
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
			</div>
			<button
				type="submit"
				disabled={busy || digits.length !== 6}
			>
				{busy ? "Opening…" : "Join room"}
				<ArrowRight size={20} aria-hidden />
			</button>
			{error && <p role="alert">{error}</p>}
		</form>
	);
}
