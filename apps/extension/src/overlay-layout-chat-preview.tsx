import { settingsText } from "./i18n/settings";
import type { CSSProperties } from "react";

const CHAT_PREVIEW_MESSAGES = [
  { color: "#c4a7ff", name: "Mika", get text() { return settingsText().scene; } },
  { color: "#8bd5ca", name: "Ren", get text() { return settingsText().nextPart; } },
  { color: "#f5bde6", get name() { return settingsText().you; }, get text() { return settingsText().surprise; } },
  { color: "#91d7e3", name: "Ari", get text() { return settingsText().timing; } },
  { color: "#f0c6c6", name: "Niko", get text() { return settingsText().knewIt; } },
  { color: "#c4a7ff", name: "Mika", get text() { return settingsText().anotherEpisode; } },
  { color: "#8bd5ca", name: "Ren", get text() { return settingsText().watchScene; } },
  { color: "#f5bde6", get name() { return settingsText().you; }, get text() { return settingsText().closeCall; } },
] as const;

export function OverlayLayoutChatPreview({ messageCount }: { messageCount: number }) {
  const count = Math.max(0, Math.round(messageCount));

  return Array.from({ length: count }, (_, index) => {
    const message = CHAT_PREVIEW_MESSAGES[index % CHAT_PREVIEW_MESSAGES.length]!;
    return (
      <div
        className="live-chat-message overlay-layout-chat-preview-message"
        data-overlay-layout-chat-preview-message=""
        key={`overlay-layout-chat-preview-${index}`}
        style={{ "--chat-name-color": message.color } as CSSProperties}
      >
        <span className="live-chat-name">{message.name}</span>
        <span className="live-chat-text">{message.text}</span>
      </div>
    );
  });
}
