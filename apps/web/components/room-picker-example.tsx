"use client";

import { ArrowRight, ChevronDown, Ticket } from "lucide-react";
import { popupText } from "../../extension/src/i18n/popup";
import { roomText } from "../../extension/src/i18n/room";
import { ProviderLogo } from "../../extension/src/provider-logo";
import { usePreviewLanguage } from "./extension-preview-language";
import { exampleCode } from "./room-share-example";
import styles from "./install-room-guide.module.css";

export function RoomPickerExample({ joining = false }: { joining?: boolean }) {
	const lang = usePreviewLanguage();
	const tabs = popupText(lang);
	const room = roomText(lang);
	return (
		<div className={styles.popupCapture} aria-hidden="true" inert>
			<div className={styles.tabs}>
				<strong>{tabs.room}</strong>
				<span>{tabs.watch}</span>
				<span>{tabs.people}</span>
				<span>{tabs.inbox}</span>
			</div>
			<div className={styles.platform}>
				<ProviderLogo provider="netflix" label="Netflix" />
				Netflix
				<ChevronDown size={19} />
			</div>
			<div className={styles.createButton}>{room.create}</div>
			<div className={styles.ticket} data-filled={joining}>
				<Ticket size={21} />
				{joining ? (
					<strong>{exampleCode}</strong>
				) : (
					<span>{room.enterCode}</span>
				)}
				<i>
					<ArrowRight size={19} />
				</i>
			</div>
		</div>
	);
}
