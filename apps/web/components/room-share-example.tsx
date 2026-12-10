"use client";

import { Check, Copy, Hash, Link2 } from "lucide-react";
import { roomText } from "../../extension/src/i18n/room";
import { usePreviewLanguage } from "./extension-preview-language";

// A single fictional example throughout the walkthrough. Never resolve it,
// write to the clipboard, or include it in the real join link.
export const exampleCode = "234 556";

export function RoomShareExample({
	open,
	copied = false,
	onShowCode,
}: {
	open: boolean;
	copied?: boolean;
	onShowCode?: () => void;
}) {
	const text = roomText(usePreviewLanguage());
	return (
		<div className="room-share">
			<button
				type="button"
				className="panel-icon-action room-share-trigger"
				data-demo-target="copy"
				aria-label={text.shareTitle}
				aria-expanded={open}
				onClick={onShowCode}
				tabIndex={onShowCode ? 0 : -1}
			>
				<Link2 size={18} />
			</button>
			{open && (
				<div className="room-share-menu" inert>
					<button type="button" tabIndex={-1}>
						<Hash size={17} />
						{text.code}
						<strong>{exampleCode}</strong>
						<Copy size={15} />
					</button>
					<button
						type="button"
						tabIndex={-1}
						data-demo-target="copy-link"
						data-copied={copied}
					>
						<Link2 className="room-share-link" size={17} />
						{copied ? text.linkCopied : text.copyLink}
						{copied ? <Check size={15} /> : <Copy size={15} />}
					</button>
				</div>
			)}
		</div>
	);
}
