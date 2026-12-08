import { settingsText } from "./i18n/settings";
import type { CSSProperties } from "react";

const CHAT_PREVIEW_MESSAGES = [
  { color: "#c4a7ff", name: "Mika", text: settingsText().scene },
  { color: "#8bd5ca", name: "Ren", text: settingsText().nextPart },
  { color: "#f5bde6", name: settingsText().you, text: settingsText().surprise },
  { color: "#91d7e3", name: "Ari", text: settingsText().timing },
  { color: "#f0c6c6", name: "Niko", text: settingsText().knewIt },
  { color: "#c4a7ff", name: "Mika", text: settingsText().anotherEpisode },
  { color: "#8bd5ca", name: "Ren", text: settingsText().watchScene },
  { color: "#f5bde6", name: settingsText().you, text: settingsText().closeCall },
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
