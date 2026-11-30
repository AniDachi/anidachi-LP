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
        <h1 id="room-welcome-title" ref={heading} tabIndex={-1}>Create your first <em>room</em></h1>
        <p>Start in either place.</p>
      </header>
      <div className="room-welcome-options">
        <div className="room-welcome-option">
          <div>
            <h2>From the extension</h2>
            <p>Open Room, choose a platform, then click Create room.</p>
          </div>
          <img src={extensionArt} width="444" height="318" alt="" />
        </div>
        <div className="room-welcome-option">
          <div>
            <h2>On a streaming site</h2>
            <p>Open the AniDachi capsule, then click Create room.</p>
          </div>
          <img src={playerArt} width="458" height="286" alt="" />
        </div>
      </div>
      <p className="room-welcome-invite"><Link2 size={23} aria-hidden="true" />Share the invite link with friends.</p>
      <footer>
        <button type="button" onClick={onAcknowledge}>Got it</button>
        <a href={new URL("/extension#using", WEB_HTTP_BASE).toString()} target="_blank" rel="noopener noreferrer">
          Guide <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
