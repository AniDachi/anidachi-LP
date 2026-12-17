import { systemNotice } from "./i18n/feedback";
import { popupText } from "./i18n/popup";
import { useId, useState } from "react";
import { available, isLocale, languages } from "./i18n/locale";
import { useLanguage } from "./i18n/use-language";
import { saveLanguage } from "./i18n/storage";
import { Bell, ChevronDown, Globe2, History, X } from "lucide-react";
import { PopupHistoryRecordingChoice } from "./popup-history-recording-choice";
import { PopupHistorySettings } from "./popup-history-settings";
import { PopupSettingRow } from "./popup-setting-row";
import type { RoomInviteNotificationStatus } from "./room-invite-notifications";

function LanguageSetting() {
  const id = useId();
  const preference = useLanguage();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function choose(value: string) {
    if (saving || (value !== "auto" && !isLocale(value))) return;
    setSaving(true);
    setFailed(false);
    try {
      await saveLanguage(value);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="popup-settings-group popup-language">
      <h3><Globe2 size={18} strokeWidth={1.7} aria-hidden="true" />
        <label htmlFor={id}>{popupText().language}</label>
      </h3>
      <div className="popup-language-field">
        <select id={id} value={preference} disabled={saving} aria-busy={saving}
          onChange={(event) => void choose(event.currentTarget.value)}>
          <option value="auto">{popupText().automatic}</option>
          {available.map(locale => (
            <option key={locale} value={locale} lang={locale}>{languages[locale].name}</option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </div>
      {failed && <p className="popup-local-settings-error" role="alert">{popupText().languageFailed}</p>}
    </section>
  );
}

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
      <LanguageSetting />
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
        {notificationsError && <p className="popup-local-settings-error" role="alert">{systemNotice(notificationsError)}</p>}
      </section>
    </section>
  );
}
