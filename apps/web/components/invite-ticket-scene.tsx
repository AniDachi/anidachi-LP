"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import ticketStyles from "@/components/invite-ticket.module.css";
import styles from "./invite-ticket-scene.module.css";

// Positions follow the untransformed ticket, so the decorations stay clear of its controls.
const charms = [
  { name: "popcorn", glyph: "🍿", plane: "near", x: 7, y: 0, offset: -84, angle: -11, compactX: 14 },
  { name: "sparks", glyph: "✨", plane: "far", x: 51, y: 0, offset: -147, angle: -5, compactX: 0 },
  { name: "clapper", glyph: "🎬", plane: "near", x: 87.2, y: 0, offset: -83, angle: -12, compactX: 80 },
  { name: "heart", glyph: "❤️", plane: "middle", x: 104.6, y: 13, offset: 0, angle: 12, compactX: 0 },
  { name: "eyes", glyph: "👀", plane: "far", x: -5.5, y: 67, offset: 0, angle: -7, compactX: 0 },
  { name: "star-struck", glyph: "🤩", plane: "middle", x: 24, y: 100, offset: 115, angle: -6, compactX: 20 },
  { name: "joy", glyph: "😄", plane: "far", x: 74, y: 100, offset: 72, angle: 8, compactX: 76 },

  // These sit inside the paper's outline and come into view as it turns.
  { name: "movie-camera", glyph: "🎥", plane: "middle", x: 17, y: 61, offset: 0, angle: -9, compactX: 19 },
  { name: "laughter", glyph: "😂", plane: "far", x: 37, y: 24, offset: 0, angle: 8, compactX: 0 },
  { name: "applause", glyph: "👏", plane: "middle", x: 68, y: 51, offset: 0, angle: -8, compactX: 77 },
  { name: "two-hearts", glyph: "💕", plane: "far", x: 86, y: 29, offset: 0, angle: 10, compactX: 0 },
] as const;

const closeUps = [
  { name: "slate", glyph: "🎬" }, { name: "smile", glyph: "😍" },
  { name: "heart", glyph: "❤️" }, { name: "popcorn", glyph: "🍿" },
] as const;

export function InviteTicketScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setStage(root.current?.querySelector<HTMLElement>(`.${ticketStyles.stage}`) ?? null);
  }, []);

  useEffect(() => {
    const scene = root.current;
    if (!stage || !scene) return;
    const motion = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    const anchors = Array.from(scene.querySelectorAll<HTMLElement>(`.${styles.anchor}, .${styles.foreground} > span`));
    let frame = 0;
    let cursorX = 0;
    let cursorY = 0;

    function release(anchor: HTMLElement) {
      anchor.style.removeProperty("--push-x");
      anchor.style.removeProperty("--push-y");
    }

    function paint() {
      frame = 0;
      // The anchor stays put while its children drift and react, avoiding pointer feedback.
      const bounds = anchors.map(anchor => anchor.getBoundingClientRect());
      anchors.forEach((anchor, i) => {
        const box = bounds[i];
        if (!box.width) return;
        const dx = box.left + box.width / 2 - cursorX;
        const dy = box.top + box.height / 2 - cursorY;
        const distance = Math.hypot(dx, dy);
        const reach = box.width / 2 + 44;
        if (distance >= reach) {
          release(anchor);
          return;
        }
        const proximity = 1 - distance / reach;
        const strength = proximity * proximity * (3 - 2 * proximity);
        const direction = Math.max(distance, box.width * .4);
        anchor.style.setProperty("--push-x", String(dx / direction * strength));
        anchor.style.setProperty("--push-y", String((dy / direction - .38) * strength));
      });
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !motion.matches) return;
      cursorX = event.clientX;
      cursorY = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function center() {
      cancelAnimationFrame(frame);
      frame = 0;
      anchors.forEach(release);
    }
    scene.addEventListener("pointermove", move, { passive: true });
    scene.addEventListener("pointerleave", center);
    scene.addEventListener("pointercancel", center);
    window.addEventListener("scroll", center, { passive: true });
    window.addEventListener("resize", center);
    motion.addEventListener("change", center);
    window.addEventListener("blur", center);
    return () => {
      cancelAnimationFrame(frame);
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", center);
      scene.removeEventListener("pointercancel", center);
      window.removeEventListener("scroll", center);
      window.removeEventListener("resize", center);
      motion.removeEventListener("change", center);
      window.removeEventListener("blur", center);
    };
  }, [stage]);

  const page = stage?.closest("main");
  return <div ref={root} className={ticketStyles.scene}>
    {children}
    {stage && createPortal(
      <div className={styles.field} aria-hidden="true">
        {charms.map((charm, index) => (
          <span key={charm.name} className={styles.anchor} data-prop={charm.name} data-plane={charm.plane}
            data-compact={charm.compactX > 0 || undefined}
            style={{
              "--x": `${charm.x}%`, "--mobile-x": `${charm.compactX}%`, top: `${charm.y}%`,
              "--offset": charm.offset, "--angle": `${charm.angle}deg`,
              "--delay": `${-2 - index * 2.3}s`,
            } as CSSProperties}>
            <span className={styles.camera}>
              <span className={styles.charm}>{charm.glyph}</span>
            </span>
          </span>
        ))}
      </div>, stage)}
    {page && createPortal(
      <div className={styles.foreground} aria-hidden="true">
        {closeUps.map(item => (
          <span key={item.name} data-closeup={item.name}>
            <span className={styles.camera}>{item.glyph}</span>
          </span>
        ))}
      </div>, page)}
  </div>;
}
