import { popupText } from "./i18n/popup";
import { ROOMS_PILOT } from "./popup-room-launch";

export type PopupTab = "resources" | "rooms" | "friends" | "inbox";

export function PopupNavigation({
  activeTab,
  inboxUnseenCount = 0,
  onSelect,
}: {
  activeTab: PopupTab;
  inboxUnseenCount?: number;
  onSelect: (tab: PopupTab) => void;
}) {
  return (
    <div className="popup-tabs" role="tablist" aria-label={popupText().sections}>
      {ROOMS_PILOT && (
        <PopupNavigationButton active={activeTab === "rooms"} label={popupText().room} onClick={() => onSelect("rooms")} />
      )}
      <PopupNavigationButton
        active={activeTab === "resources"}
        label={popupText().watch}
        onClick={() => onSelect("resources")}
      />
      <PopupNavigationButton
        active={activeTab === "friends"}
        label={popupText().people}
        onClick={() => onSelect("friends")}
      />
      <PopupNavigationButton
        active={activeTab === "inbox"}
        label={popupText().inbox}
        unseenCount={inboxUnseenCount}
        onClick={() => onSelect("inbox")}
      />
    </div>
  );
}

function PopupNavigationButton({
  active,
  label,
  unseenCount = 0,
  onClick,
}: {
  active: boolean;
  label: string;
  unseenCount?: number;
  onClick: () => void;
}) {
  return (
    <button
      aria-selected={active}
      aria-label={unseenCount > 0 ? popupText().unread(label, unseenCount) : undefined}
      className="popup-tab"
      data-active={active}
      role="tab"
      type="button"
      onClick={onClick}
    >
      <span className="popup-tab-copy">
        <span className="popup-tab-label">{label}</span>
        {unseenCount > 0 && (
          <span className="popup-tab-count" aria-hidden="true">{Math.min(unseenCount, 99)}</span>
        )}
      </span>
    </button>
  );
}
