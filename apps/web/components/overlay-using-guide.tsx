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
import { ExtensionPreviewLanguage } from "./extension-preview-language";
import { InstallRoomGuide, RoomCodeLink } from "./install-room-guide";
import { installRoomGuide } from "@/lib/install-room-guide";
import { WatchPlatformLinks } from "@/components/watch-platform-links";
import {
  EXTENSION_USING_HASH,
  extensionUsingStepAnchor,
  extensionUsingSteps,
} from "@/lib/extension-using-guide";
import { ptControls } from "@/lib/locale/pt";
import { itExtensionUsingSteps } from "@/lib/locale/it-extension";
import { koExtensionUsingSteps } from "@/lib/locale/ko-extension";
import { frExtensionUsingSteps } from "@/lib/locale/fr-extension";
import { esExtensionUsingSteps } from "@/lib/locale/es-extension";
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
  locale = "en",
}: {
  compact?: boolean;
  locale?: PageLocale;
}) {
  const localizedSteps = { it: itExtensionUsingSteps, ko: koExtensionUsingSteps, fr: frExtensionUsingSteps, es: esExtensionUsingSteps, de: deExtensionUsingSteps, "pt-BR": ptControls, en: undefined }[locale];
  const de = locale === "de";
  const pt = locale === "pt-BR";
  const controls = (
      <ol className={compact ? "mt-6 space-y-8" : styles.guideSteps} aria-label={locale === "it" ? "Comandi del lettore" : locale === "ko" ? "플레이어 컨트롤" : locale === "fr" ? "Commandes du lecteur" : locale === "es" ? "Controles del reproductor" : pt ? "Controles do player" : de ? "Steuerung im Player" : "Player controls"}>
        {extensionUsingSteps.map((step, index) => {
          // These steps and their original examples appear in the room walkthrough above.
          if (!compact && (step.name === "Open the capsule" || step.name === "Create a room" || step.name === "Invite a friend")) return null;
          const Example = examples[step.name];
          return (
            <InstallStep key={step.name} n={compact ? index + 1 : undefined} title={localizedSteps?.[index].name ?? step.name}
              anchor={step.name} heading="h3" wide={!compact} example={<Example />}>
              {step.name === "Open the capsule" ? <span id="using-open-the-bubble" className="scroll-mt-24" aria-hidden="true" /> : null}
              {step.name === "Microphone & camera" ? <span id="using-voice" className="scroll-mt-24" aria-hidden="true" /> : null}
              <p className={compact ? "mt-1 text-sm leading-relaxed text-ani-muted" : styles.guideDescription}>
                {localizedSteps?.[index].text ?? step.text}
              </p>
              {compact && step.name === "Invite a friend" && <>
                <p className="mt-2 text-sm text-ani-muted">{installRoomGuide[locale].join.text}</p>
                <RoomCodeLink locale={locale}/>
              </>}
            </InstallStep>
          );
        })}
      </ol>
  );
  return (
    <ExtensionPreviewLanguage locale={locale}>
      <section id={EXTENSION_USING_HASH} className={compact ? "help-using" : styles.guide} aria-labelledby={compact ? "using-title" : "start-room-title"}>
        {compact && <header>
          <h2 id="using-title" className="text-balance text-2xl font-semibold tracking-[-0.03em] text-ani-text">
            {installRoomGuide[locale].title}
          </h2>
          <p className="mt-3 text-sm text-ani-muted">
            {locale === "it" ? "Prova i comandi del lettore in questi esempi." : locale === "ko" ? "예시에서 플레이어 컨트롤을 직접 눌러 보세요." : locale === "fr" ? "Essaie les commandes du lecteur dans ces exemples." : locale === "es" ? "Prueba los controles del reproductor en estos ejemplos." : pt ? "Experimente os controles do player nos exemplos abaixo." : de ? "Probiere die Steuerung im Player aus." : "Meet the controls in your player. Try the examples below."}
          </p>
          <WatchPlatformLinks locale={locale} className="mt-4 flex flex-wrap gap-2" />
        </header>}
        {!compact ? (
          <>
            <InstallRoomGuide locale={locale} />
            <section aria-labelledby="player-controls-title">
              <h2 id="player-controls-title" className={styles.controlsTitle}>{installRoomGuide[locale].controls}</h2>
              {controls}
            </section>
          </>
        ) : controls}
      </section>
    </ExtensionPreviewLanguage>
  );
}
