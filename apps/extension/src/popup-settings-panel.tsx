import { popupText } from "./i18n/popup";
import { Bell, History, X } from "lucide-react";
import { PopupHistoryRecordingChoice } from "./popup-history-recording-choice";
import { PopupHistorySettings } from "./popup-history-settings";
import { PopupSettingRow } from "./popup-setting-row";
import type { RoomInviteNotificationStatus } from "./room-invite-notifications";

export function PopupSettingsPanel({ ownerUserId, checking, notifications, notificationsBusy, notificationsError, onToggleNotifications, onClose }: {
  ownerUserId: string | null;
  checking?: boolean;
  notifications: RoomInviteNotificationStatus | null;
  notificationsBusy: boolean;
  notificationsError: string | null;
  onToggleNotifications: () => void;
  onClose: () => void;
}) {
  const notificationDescription = !notifications
    ? notificationsError ? popupText().reopen : popupText().loadingNotifications
    : !notifications.supported ? popupText().unsupported
    : !notifications.configured ? popupText().unconfigured
    : popupText().notificationHelp;
  return (
    <section className="popup-local-settings" aria-label={popupText().settingsTitle}>
      <header className="popup-local-settings-heading">
        <h2>{popupText().settings}</h2>
        <button type="button" aria-label={popupText().closeSettings} className="popup-local-settings-close" onClick={onClose}>
          <X size={18} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </header>
      <section className="popup-settings-group" aria-label={popupText().history}>
        <h3><History size={18} strokeWidth={1.7} aria-hidden="true" />{popupText().history}</h3>
        {ownerUserId ? <>
          <PopupHistoryRecordingChoice ownerUserId={ownerUserId} />
          <PopupHistorySettings ownerUserId={ownerUserId} />
          <p className="popup-settings-note">{popupText().historyHelp}</p>
        </> : <p className="popup-settings-note">{checking ? popupText().checkingAccount : popupText().signInHistory}</p>}
      </section>
      <section className="popup-settings-group" aria-label={popupText().notifications}>
        <h3><Bell size={18} strokeWidth={1.7} aria-hidden="true" />{popupText().notifications}</h3>
        <PopupSettingRow label={popupText().invitationNotifications} description={notificationDescription}
          checked={notifications?.enabled ?? false} busy={notificationsBusy}
          disabled={!notifications?.supported || !notifications.configured} onChange={onToggleNotifications} />
        {notificationsError && <p className="popup-local-settings-error" role="alert">{notificationsError}</p>}
      </section>
    </section>
  );
}
