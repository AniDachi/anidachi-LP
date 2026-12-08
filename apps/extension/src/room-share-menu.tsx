import { roomText } from "./i18n/room";
import { RoomCodeSchema } from "@anidachi/protocol";
import { Check, Copy, Hash, Link2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type Choice = "code" | "link";

export function RoomShareMenu({
	disabled,
	preload = false,
	initialCode,
	loadRoomCode,
	onCopy,
}: {
	disabled: boolean;
	preload?: boolean;
	initialCode?: string;
	loadRoomCode(): Promise<string>;
	onCopy(code?: string): Promise<boolean>;
}) {
	const id = useId();
	const root = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const [result, setResult] = useState<Choice | "error" | null>(null);
	const [pending, setPending] = useState(false);
	const operation = useRef(0);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const [fetched, setDigits] = useState<string | null | undefined>();
	const cached = RoomCodeSchema.safeParse(initialCode).data;
	const digits = cached ?? fetched;
	const formatted = digits ? `${digits.slice(0, 3)} ${digits.slice(3)}` : "";

	useEffect(() => {
		if (disabled) setOpen(false);
	}, [disabled]);

	// The parent keys this menu by login, room and connection. Closing the
	// menu only dismisses it; the code belongs to that whole room attachment.
	const [requested, setRequested] = useState(false);
	const [attempt, retry] = useState(0);
	const shouldLoad = !cached && (preload || requested);
	useEffect(() => {
		if (!shouldLoad) return;
		let current = true;
		void loadRoomCode()
			.then((value) => RoomCodeSchema.parse(value))
			.then(
				(value) => { if (current) setDigits(value); },
				() => { if (current) setDigits(null); },
			);
		return () => { current = false; };
	}, [shouldLoad, attempt, loadRoomCode]);

	useEffect(() => {
		if (!open) return;
		// The player uses a closed shadow root. Only listeners inside it can
		// distinguish the menu from the other controls on the same host.
		const tree = root.current?.getRootNode();
		const shadow = tree instanceof ShadowRoot ? tree : null;
		const outside = (event: Event) => {
			const path = event.composedPath();
			if (event.currentTarget === document && shadow && path.includes(shadow.host))
				return;
			if (root.current && !path.includes(root.current)) setOpen(false);
		};
		const events = ["pointerdown", "focusin", "click"];
		for (const type of events) {
			document.addEventListener(type, outside, true);
			shadow?.addEventListener(type, outside, true);
		}
		return () => {
			for (const type of events) {
				document.removeEventListener(type, outside, true);
				shadow?.removeEventListener(type, outside, true);
			}
			operation.current++;
			clearTimeout(timer.current);
		};
	}, [open]);

	async function copy(choice: Choice) {
		if (pending || (choice === "code" && !digits)) return;
		const request = ++operation.current;
		clearTimeout(timer.current);
		setResult(null);
		setPending(true);
		let copied = false;
		try {
			copied =
				choice === "code" && digits ? await onCopy(digits) : await onCopy();
		} catch {
			// A rejected clipboard write must never show a check mark.
		}
		if (request !== operation.current) return;
		setPending(false);
		setResult(copied ? choice : "error");
		timer.current = setTimeout(() => setResult(null), copied ? 1600 : 3000);
	}

	return (
		<div
			className="room-share"
			ref={root}
			onKeyDown={(event) => {
				if (!open || event.key !== "Escape") return;
				event.preventDefault();
				event.stopPropagation();
				setOpen(false);
				trigger.current?.focus({ preventScroll: true });
			}}
		>
			<button
				type="button"
				ref={trigger}
				disabled={disabled}
				className="panel-icon-action reveal-action room-share-trigger"
				title={roomText().shareTitle}
				aria-label={roomText().shareTitle}
				aria-expanded={open}
				aria-controls={open ? id : undefined}
				onClick={() => {
					setResult(null);
					setPending(false);
					if (!open) {
						setRequested(true);
						if (digits === null) {
							setDigits(undefined);
							retry(value => value + 1);
						}
					}
					setOpen(!open);
				}}
			>
				<Link2 size={20} strokeWidth={2.05} aria-hidden />
			</button>
			{open && (
				<div
					className="room-share-menu"
					id={id}
					role="group"
					aria-label={roomText().share}
				>
					<button
						type="button"
						disabled={!digits}
						aria-disabled={pending || !digits}
						aria-label={
							digits
								? roomText().copyDigits(formatted)
								: digits === null
									? roomText().codeUnavailable
									: roomText().loadingCode
						}
						data-copied={result === "code"}
						onClick={() => void copy("code")}
					>
						<Hash size={17} aria-hidden />
						{result === "code" ? roomText().copied : roomText().code}
						{formatted ? (
							<strong>{formatted}</strong>
						) : (
							<span>{digits === null ? roomText().unavailableLabel : roomText().loading}</span>
						)}
						{digits &&
							(result === "code" ? (
								<Check size={15} aria-hidden />
							) : (
								<Copy size={15} aria-hidden />
							))}
					</button>
					<button
						type="button"
						aria-label={roomText().copyLink}
						aria-disabled={pending}
						data-copied={result === "link"}
						onClick={() => void copy("link")}
					>
						<Link2 className="room-share-link" size={17} aria-hidden />
						{result === "link" ? roomText().linkCopied : roomText().copyLink}
						{result === "link" ? (
							<Check size={15} aria-hidden />
						) : (
							<Copy size={15} aria-hidden />
						)}
					</button>
					<div
						role="status"
						className={result === "error" ? "room-share-error" : "sr-only"}
					>
						{result === "error"
							? roomText().copyFailed
							: result === "code"
								? roomText().codeCopied
								: result === "link"
									? roomText().inviteCopied
									: ""}
					</div>
				</div>
			)}
		</div>
	);
}
