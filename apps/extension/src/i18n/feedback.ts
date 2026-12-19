import { available, currentLocale, type Locale } from "./locale";
import { errorsText } from "./errors";
import { friendsText } from "./friends";
import { historyText } from "./history";
import { inboxText } from "./inbox";
import { mediaText } from "./media";
import { notificationsText } from "./notifications";
import { popupText } from "./popup";
import { quotaText } from "./quota";
import { roomText } from "./room";
import { settingsText } from "./settings";

// Some existing UI state and extension messages retain a rendered notice while
// the user changes languages. Only adapt fixed system copy at display time.
// Never pass chat, invitation bodies, names, provider metadata or logs here.
// This lookup has no role in dispatching actions or interpreting API errors.
const catalogs = [errorsText, friendsText, historyText, inboxText, mediaText,
	notificationsText, popupText, quotaText, roomText, settingsText];
const notices = new Map<Locale, Map<string, string>>();

function fixedNotices(locale: Locale) {
	const cached = notices.get(locale);
	if (cached) return cached;
	const result = new Map<string, string>();
	for (const catalog of catalogs) {
		const target: Record<string, unknown> = catalog(locale);
		for (const language of available) {
			const source = catalog(language);
			for (const [key, value] of Object.entries(source)) {
				const translated = target[key];
				if (typeof value === "string" && typeof translated === "string") {
					result.set(value, translated);
				}
			}
		}
	}
	// A translated label can be shared by several distinct source strings.
	// Already-localized values must always remain unchanged.
	for (const value of result.values()) result.set(value, value);
	notices.set(locale, result);
	return result;
}

export function systemNotice<T extends string | null | undefined>(value: T): string | T {
	if (!value) return value;
	return fixedNotices(currentLocale()).get(value) ?? value;
}

// Keep raw backend details on the error for diagnostics. English retains its
// existing detail. Unknown remote errors get a useful local action in their language.
export function failureText(error: unknown, fallback: string): string {
	const { code, status, message } = (error && typeof error === "object" ? error : {}) as {
		code?: unknown;
		status?: unknown;
		message?: unknown;
	};
	const detail = typeof message === "string" ? message : typeof error === "string" ? error : undefined;
	if (currentLocale() === "en") return systemNotice(detail) || fallback;
	switch (code) {
		case "ACTIVE_ROOM_CONFLICT": return roomText().active;
		case "ROOM_FULL": return roomText().full;
		case "SESSION_TAKEN_OVER": return roomText().takenOver;
		case "STALE_ROOM_SESSION": return roomText().replaced;
		case "ROOM_UPDATE_REQUIRED": return roomText().updateRequired;
		case "ROOM_NOT_FOUND":
		case "ROOM_CLOSED": return roomText().unavailable;
		case "ROOM_AUTHORITY_UNAVAILABLE": return roomText().verifyFailed;
		case "AUTH_REQUIRED": return errorsText().signInAgain;
		case "INVALID_ACCOUNT_RESPONSE": return errorsText().accountData;
		case "MEDIA_SEATS_FULL": return mediaText().allSeatsUsed;
		case "MEDIA_SEAT_REQUIRED": return mediaText().seatRequired;
		case "MEDIA_UNAVAILABLE": return mediaText().noMedia;
	}
	if (status === 401) return errorsText().signInAgain;
	if (status === 426) return roomText().updateRequired;
	if (status === 429) return popupText().wait;
	return (detail && fixedNotices(currentLocale()).get(detail)) || fallback;
}
