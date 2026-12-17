import { websiteForViewer } from "./i18n/website";
import { richText } from "./i18n/rich";
import { popupText } from "./i18n/popup";
import { ArrowUpRight, Link2 } from "lucide-react";
import { useEffect, useRef } from "react";
import extensionArt from "./assets/welcome-extension.webp";
import playerArt from "./assets/welcome-capsule.webp";
import { WEB_HTTP_BASE } from "./constants";
import "./popup-fullscreen-welcome.css";

export function PopupFullscreenWelcome({ onAcknowledge }: { onAcknowledge: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);

  return (
    <section className="room-welcome" aria-labelledby="room-welcome-title">
      <header>
        <h1 id="room-welcome-title" ref={heading} tabIndex={-1}>{richText().firstRoom}</h1>
        <p>{popupText().startOptions}</p>
      </header>
      <div className="room-welcome-options">
        <div className="room-welcome-option">
          <div>
            <h2>{popupText().fromExtension}</h2>
            <p>{popupText().extensionHelp}</p>
          </div>
          <img src={extensionArt} width="444" height="318" alt="" />
        </div>
        <div className="room-welcome-option">
          <div>
            <h2>{popupText().fromSite}</h2>
            <p>{popupText().siteHelp}</p>
          </div>
          <img src={playerArt} width="458" height="286" alt="" />
        </div>
      </div>
      <p className="room-welcome-invite"><Link2 size={23} aria-hidden="true" />{popupText().inviteHelp}</p>
      <footer>
        <button type="button" onClick={onAcknowledge}>{popupText().gotIt}</button>
        <a href={websiteForViewer(new URL("/extension#using", WEB_HTTP_BASE))} target="_blank" rel="noopener noreferrer">
          {popupText().guide}<ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
