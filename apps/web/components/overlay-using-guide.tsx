"use client";

import type { ComponentType, ReactNode } from "react";
import {
  OverlayBubbleMock,
  OverlayCreateRoomMock,
  OverlayInterfaceMock,
  OverlayInviteMock,
  OverlayLayoutMock,
  OverlayMessageMock,
  OverlayReactionsMock,
  OverlayRoomMock,
  OverlaySeatsMock,
  OverlayMediaMock,
} from "@/components/overlay-using-mocks";
import { InstallRoomGuide } from "./install-room-guide";
import { installRoomGuide, roomLauncherPreview } from "@/lib/install-room-guide";
import { WatchPlatformLinks } from "@/components/watch-platform-links";
import {
  EXTENSION_USING_HASH,
  extensionUsingStepAnchor,
  extensionUsingSteps,
} from "@/lib/extension-using-guide";
import { deExtensionUsingSteps } from "@/lib/locale/de-extension";
import type { PageLocale } from "@/lib/locale/ui-strings";

import styles from "./extension-install.module.css";

export function InstallStep({
  n,
  title,
  children,
  heading = "h2",
  wide = false,
  example,
  anchor,
}: {
  n?: number;
  title: string;
  /** Step name for the anchor id; defaults to the title (German steps keep the English anchors). */
  anchor?: string;
  children?: ReactNode;
  heading?: "h2" | "h3";
  wide?: boolean;
  example?: ReactNode;
}) {
  const Heading = heading;
  if (wide) {
    return (
      <li id={extensionUsingStepAnchor(anchor ?? title)} className={styles.guideStep}>
        <div className={styles.guideCopy}>
          <div className={styles.guideStepHeading}>
            {n != null && <span className={styles.guideNumber}>{n}</span>}
            <Heading>{title}</Heading>
          </div>
          {children}
        </div>
        <div className={styles.guideExample}>{example}</div>
      </li>
    );
  }
  return (
    <li
      id={extensionUsingStepAnchor(anchor ?? title)}
      className="scroll-mt-24 grid grid-cols-[auto_1fr] items-start gap-4"
    >
      <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full border border-ani-line bg-ani-hover font-mono text-sm font-semibold text-ani-text">
        {n}
      </span>
      <div className="min-w-0">
        <Heading className="text-base font-semibold tracking-[-0.02em] text-ani-text">
          {title}
        </Heading>
        {children}
        {example ? <div className="mt-3">{example}</div> : null}
      </div>
    </li>
  );
}

const examples: Record<(typeof extensionUsingSteps)[number]["name"], ComponentType> = {
  "Open the capsule": OverlayBubbleMock,
  "Create a room": OverlayCreateRoomMock,
  "Invite a friend": OverlayInviteMock,
  "Media seats": OverlaySeatsMock,
  Reactions: OverlayReactionsMock,
  "Send a message": OverlayMessageMock,
  Layout: OverlayLayoutMock,
  "Microphone & camera": OverlayMediaMock,
  Interface: OverlayInterfaceMock,
  Room: OverlayRoomMock,
};

export function OverlayUsingGuide({
  compact = false,
  setup,
  locale = "en",
}: {
  compact?: boolean;
  setup?: ReactNode;
  /** German text for /de/erweiterung; the animated examples stay as they are. */
  locale?: PageLocale;
}) {
  const de = locale === "de";
  const newGuide = roomLauncherPreview && !compact;
  const showHeader = Boolean(setup) || !newGuide;
  const controls = (
      <ol className={compact ? "mt-6 space-y-8" : styles.guideSteps} aria-label={de ? "Steuerung im Player" : "Player controls"}>
        {extensionUsingSteps.map((step, index) => {
          // These steps and their original examples appear in the room walkthrough above.
          if (newGuide && (step.name === "Open the capsule" || step.name === "Create a room" || step.name === "Invite a friend")) return null;
          const Example = examples[step.name];
          return (
            <InstallStep key={step.name} n={newGuide ? undefined : index + 1} title={de ? deExtensionUsingSteps[index].name : step.name}
              anchor={step.name} heading="h3" wide={!compact} example={<Example />}>
              {step.name === "Open the capsule" ? <span id="using-open-the-bubble" className="scroll-mt-24" aria-hidden="true" /> : null}
              {step.name === "Microphone & camera" ? <span id="using-voice" className="scroll-mt-24" aria-hidden="true" /> : null}
              <p className={compact ? "mt-1 text-sm leading-relaxed text-ani-muted" : styles.guideDescription}>
                {de ? deExtensionUsingSteps[index].text : step.text}
              </p>
            </InstallStep>
          );
        })}
      </ol>
  );
  return (
    <section id={EXTENSION_USING_HASH} className={compact ? "help-using" : styles.guide} aria-labelledby={showHeader ? "using-title" : "start-room-title"}>
      {showHeader && <header className={compact ? "" : styles.guideHeader}>
        <h2 id="using-title" className={compact ? "text-balance text-2xl font-semibold tracking-[-0.03em] text-ani-text" : styles.sectionTitle}>
          {de
            ? setup
              ? "Loslegen mit AniDachi"
              : "So schaut ihr zusammen"
            : setup
              ? "Get started with AniDachi"
              : "How to watch together"}
        </h2>
        {compact ? (
          <>
            <p className="mt-3 text-sm text-ani-muted">
              Meet the controls in your player. Try the examples below.
            </p>
            <WatchPlatformLinks className="mt-4 flex flex-wrap gap-2" />
          </>
        ) : null}
      </header>}
      {setup}
      {newGuide ? (
        <>
          <InstallRoomGuide locale={locale} />
          <section aria-labelledby="player-controls-title">
            <h2 id="player-controls-title" className={styles.controlsTitle}>{installRoomGuide[locale].controls}</h2>
            {controls}
          </section>
        </>
      ) : controls}
    </section>
  );
}
