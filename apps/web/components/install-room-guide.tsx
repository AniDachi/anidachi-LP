"use client";

import { useEffect, useRef, useState } from "react";
import { RoomPickerExample } from "./room-picker-example";
import { ArrowRight, Link2, RotateCcw, UserPlus } from "lucide-react";
import { WatchTogetherTab } from "../../extension/src/watch-together-tab";
import { ExtensionExampleFrame } from "./extension-example-frame";
import { AnidachiLogo } from "./anidachi-logo";
import { OverlayCreateRoomMock, OverlayInviteMock } from "./overlay-using-mocks";
import { extensionUsingStepAnchor } from "@/lib/extension-using-guide";
import { installRoomGuide } from "@/lib/install-room-guide";
import type { PageLocale } from "@/lib/locale/ui-strings";
import styles from "./install-room-guide.module.css";

const poster = "/demo/anidachi-demo-background-poster.jpg";
const inviteIcons = { copy: Link2, friends: UserPlus };

function GuestPreview({ locale }: { locale: PageLocale }) {
  const c = installRoomGuide[locale];
  const [joined, setJoined] = useState(false);
  const [seen, setSeen] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const replayButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!video.current) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        observer.disconnect();
      }
    }, { threshold: .25 });
    observer.observe(video.current);
    return () => observer.disconnect();
  }, []);

  function restart(focusReturn: boolean) {
    video.current?.pause();
    if (video.current) video.current.currentTime = 0;
    setJoined(false);
    if (focusReturn) requestAnimationFrame(() => controls.current?.querySelector("button")?.focus({ preventScroll: true }));
  }

  function join() {
    const player = video.current;
    if (!player) return;
    setJoined(true);
    requestAnimationFrame(() => replayButton.current?.focus({ preventScroll: true }));
    void player.play().catch(() => {
      if (video.current === player && player.paused) restart(true);
    });
  }

  return (
    <figure className={styles.preview}>
      <div className={styles.screen}>
        <video ref={video} src="/demo/anidachi-demo-background.mp4" poster={poster}
          muted playsInline preload="none" aria-hidden="true" />
        <div className={styles.guestPill}>
          <ExtensionExampleFrame label={c.guestView}>
            <div ref={controls} className="top-bubble-reveal bubble-visible example-return-pill">
              {seen && !joined && <WatchTogetherTab returning onJoin={join} />}
              <span className="top-bubble" aria-hidden="true">
                <AnidachiLogo size={24} className="top-bubble-logo" aria-hidden />
                <span className="sync-dot connected" />
                <span className="bubble-count">2</span>
              </span>
            </div>
          </ExtensionExampleFrame>
        </div>
      </div>
      <figcaption>
        <div>
          <span>{c.guestView}</span><span role="status">{joined && ` · ${c.watching}`}</span>
          {!joined && <p className={styles.returnHint}>{c.returnHint}</p>}
        </div>
        {joined && <button ref={replayButton} onClick={() => restart(true)} type="button">
          <RotateCcw size={14} aria-hidden="true" />{c.replay}
        </button>}
      </figcaption>
    </figure>
  );
}

export function InstallRoomGuide({ locale }: { locale: PageLocale }) {
  const c = installRoomGuide[locale];
  // On prerendered routes the guide can mount after Chrome looks for the fragment.
  // Leave native scrolling, history restoration and links outside the guide alone.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "back_forward") return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash !== hash || window.scrollY !== 0) return;
      const target = document.getElementById(hash.slice(1));
      if (target?.closest("#start-room")) target.scrollIntoView({ behavior: "instant" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [locale]);

  return (
    <section id="start-room" aria-labelledby="start-room-title" className={styles.guide}>
      <h2 id="start-room-title">{c.title}</h2>
      <ol className={styles.steps}>
        <li id={extensionUsingStepAnchor("Create a room")} className={styles.createStep}>
          <div><h3>{c.create}</h3></div>
          <div className={styles.createPaths}>
            <section id="using-create-from-extension" className={styles.createPath} aria-labelledby="toolbar-path">
              <div>
                <h4 id="toolbar-path">{c.toolbar.title}</h4>
                <p>{c.toolbar.text}</p>
              </div>
              <RoomPickerExample />
            </section>
            <section id={extensionUsingStepAnchor("Open the capsule")} className={styles.createPath} aria-labelledby="using-open-the-bubble">
              <div>
                <h4 id="using-open-the-bubble">{c.site.title}</h4>
                <p>{c.site.text}</p>
              </div>
              <OverlayCreateRoomMock fromCapsule />
            </section>
          </div>
        </li>
        <li id={extensionUsingStepAnchor("Invite a friend")}>
          <div>
            <h3>{c.invite.title}</h3>
            <p>{c.invite.intro}</p>
            <ul className={styles.inviteActions}>
              {c.invite.actions.map(({ id, label, text }) => {
                const Icon = inviteIcons[id];
                return (
                  <li key={id}>
                    <span className={styles.inviteIcon} aria-hidden="true"><Icon size={16} /></span>
                    <div>
                      <strong>{label}</strong>
                      <p>{text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <OverlayInviteMock />
        </li>
        <li id="join-with-code">
          <div>
            <h3>{c.join.title}</h3>
            <p>{c.join.text}</p>
            <p>{c.join.hint}</p>
            <RoomCodeLink locale={locale}/>
          </div>
          <RoomPickerExample joining />
        </li>
        <li id="return-to-video">
          <div>
            <h3>{c.guest.title}</h3>
            <p>{c.guest.text}</p>
            <p id="sync-room">{c.host}</p>
          </div>
          <GuestPreview locale={locale} />
        </li>
      </ol>
    </section>
  );
}

export function RoomCodeLink({ locale }: { locale: PageLocale }) {
  return <a className={styles.codeLink} href={`/room-code?lang=${locale}`}>
    {installRoomGuide[locale].join.link}<ArrowRight size={16} aria-hidden="true"/>
  </a>;
}
