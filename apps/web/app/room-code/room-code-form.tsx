"use client";

import { useState, useRef, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import {
	roomCodeDigits,
	roomCodeInvitePath,
	RoomCodeSchema,
} from "@anidachi/protocol";
import styles from "./room-code.module.css";

export function RoomCodeForm({ de }: { de: boolean }) {
	const [digits, setDigits] = useState("");
	const [selection, setSelection] = useState([0, 0]);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const pending = useRef(false);
	const invalid = de ? "Bitte gib sechs Ziffern ein." : "Enter all six digits.";

	async function submit(event: FormEvent) {
		event.preventDefault();
		if (pending.current) return;
		if (!RoomCodeSchema.safeParse(digits).success) {
			setError(invalid);
			return;
		}
		pending.current = true;
		setBusy(true);
		setError("");
		try {
			const response = await fetch("/api/room-code", {
				method: "POST",
				cache: "no-store",
				redirect: "error",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ code: digits }),
				signal: AbortSignal.timeout(8000),
			});
			if (response.status === 404 || response.status === 400) {
				setError(
					de
						? "Prüfe den Code. Der Raum ist möglicherweise geschlossen."
						: "Check the code. The room may have closed.",
				);
			} else if (response.status === 429) {
				setError(
					de
						? "Zu viele Versuche. Bitte versuche es später erneut."
						: "Too many attempts. Please try again later.",
				);
			} else if (response.ok) {
				window.location.assign(roomCodeInvitePath(await response.json()));
			} else {
				throw new Error("Unavailable");
			}
		} catch {
			setError(
				de
					? "Einladung konnte nicht geöffnet werden. Bitte erneut versuchen."
					: "Could not open the invitation. Please try again.",
			);
		} finally {
			pending.current = false;
			setBusy(false);
		}
	}

	return (
		<main id="main-content" className={styles.page} lang={de ? "de" : "en"}>
			<form className={styles.form} onSubmit={submit}>
				<h1>{de ? "Raum beitreten" : "Join a room"}</h1>
				<label htmlFor="room-digits">
					{de
						? "Gib den sechsstelligen Code der Einladung ein."
						: "Enter the 6-digit code your friend shared with you."}
				</label>
				<div className={styles.field}>
					<input
						id="room-digits"
						type="text"
						inputMode="numeric"
						enterKeyHint="go"
						autoComplete="off"
						spellCheck={false}
						data-private="true"
						readOnly={busy}
						value={digits}
						aria-invalid={!!error}
						aria-describedby={error ? "room-error" : undefined}
						onSelect={({ currentTarget: field }) => {
							setSelection([
								field.selectionStart ?? 0,
								field.selectionEnd ?? 0,
							]);
						}}
						onClick={(event) => {
							const field = event.currentTarget;
							if (!event.detail || field.selectionStart !== field.selectionEnd)
								return;
							const cells = field.parentElement!.querySelectorAll("span");
							const index = Array.from(cells).findIndex(
								(cell) => event.clientX < cell.getBoundingClientRect().right,
							);
							const pos =
								index < 0 ? digits.length : Math.min(index, digits.length);
							field.setSelectionRange(pos, Math.min(pos + 1, digits.length));
						}}
						onChange={({ currentTarget: field }) => {
							const value = roomCodeDigits(field.value);
							const before = roomCodeDigits(
								field.value.slice(0, field.selectionStart ?? 0),
							);
							const caret =
								value === null ? 0 : (before?.length ?? value.length);
							setDigits(value ?? "");
							setSelection([caret, caret]);
							setError(value === null ? invalid : "");
						}}
					/>
					{Array.from({ length: 6 }, (_, i) => (
						<span
							key={i}
							aria-hidden="true"
							data-current={
								selection[0] === selection[1]
									? i === Math.min(selection[0], 5)
									: i >= selection[0] && i < selection[1]
							}
						>
							{digits[i]}
						</span>
					))}
				</div>
				<button type="submit" disabled={busy || digits.length !== 6}>
					{busy
						? de
							? "Wird geöffnet…"
							: "Opening…"
						: de
							? "Einladung öffnen"
							: "Open invite"}
					<ArrowRight size={20} aria-hidden />
				</button>
				<p id="room-error" role="alert">
					{error}
				</p>
			</form>
		</main>
	);
}
