"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Play, RotateCcw } from "lucide-react";
import { AnidachiLogo } from "./anidachi-logo";
import { OverlayBubbleMock, OverlayCreateRoomMock, OverlayInviteMock } from "./overlay-using-mocks";
import { extensionUsingStepAnchor } from "@/lib/extension-using-guide";
import { installRoomGuide } from "@/lib/install-room-guide";
import type { PageLocale } from "@/lib/locale/ui-strings";
import styles from "./install-room-guide.module.css";

const poster = "/demo/anidachi-demo-background-poster.jpg";

function GuestPreview({ locale }: { locale: PageLocale }) {
  const c = installRoomGuide[locale];
  const [joined, setJoined] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const returnButton = useRef<HTMLButtonElement>(null);
  const replayButton = useRef<HTMLButtonElement>(null);

  function restart(focusReturn: boolean) {
    video.current?.pause();
    if (video.current) video.current.currentTime = 0;
    setJoined(false);
    if (focusReturn) requestAnimationFrame(() => returnButton.current?.focus({ preventScroll: true }));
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
          {!joined && (
            <button type="button" ref={returnButton} onClick={join} className={styles.returnTab}>
              <Play size={12} fill="currentColor" aria-hidden="true" />
              Back to video
            </button>
          )}
          <span className={styles.capsule} aria-hidden="true">
            <AnidachiLogo size={24} aria-hidden />
            <i />2
          </span>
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
  return (
    <section id="start-room" aria-labelledby="start-room-title" className={styles.guide}>
      <h2 id="start-room-title">{c.title}</h2>
      <ol className={styles.steps}>
        <li id={extensionUsingStepAnchor("Create a room")} className={styles.createStep}>
          <div><h3>{c.create}</h3></div>
          <section id="using-create-from-extension" className={styles.createPath} aria-labelledby="toolbar-path">
            <div>
              <h4 id="toolbar-path">{c.toolbar.title}</h4>
              <p>{c.toolbar.text}</p>
            </div>
            <Image className={styles.popupCapture} src="/demo/room-picker.webp" width={1176} height={498} alt={c.toolbar.alt} unoptimized />
          </section>
          <section id={extensionUsingStepAnchor("Open the capsule")} className={styles.createPath} aria-labelledby="using-open-the-bubble">
            <div>
              <h4 id="using-open-the-bubble">{c.site.title}</h4>
              <p>{c.site.text}</p>
              <OverlayBubbleMock />
            </div>
            <OverlayCreateRoomMock />
          </section>
        </li>
        <li id={extensionUsingStepAnchor("Invite a friend")}>
          <div>
            <h3>{c.invite.title}</h3>
            <p>{c.invite.text}</p>
          </div>
          <OverlayInviteMock />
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
