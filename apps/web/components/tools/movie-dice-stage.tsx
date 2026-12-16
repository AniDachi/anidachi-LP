"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import type { Dice } from "@/lib/movie-dice";
import { cn } from "@/lib/utils";
import styles from "./movie-picker.module.css";

const LOGO = "/Anidachi_logo.webp";

export type DiceStageHandle = { roll: () => void };

/** A few stars and emoji thrown off a die as it rolls. */
function burst(host: HTMLElement, side: number, offset: number, reactions: readonly string[]) {
  for (let i = 0; i < 5; i++) {
    const fleck = document.createElement("i");
    if (i === 1 || i === 3) fleck.textContent = reactions[(offset + i) % reactions.length];
    else fleck.className = styles.star;
    host.append(fleck);
    const width = host.offsetWidth;
    const x = (0.05 + 0.27 * i) * side * width * 0.57;
    const y = (-1.06 + Math.pow(i / 4, 1.7) * 1.14) * width * 0.66;
    const flight = fleck.animate(
      [
        { transform: "scale(0.15)", opacity: 0 },
        { opacity: 1, offset: 0.26 },
        { transform: `translate(${x}px, ${y}px) rotate(${side * (i + 1) * 12}deg) scale(1.12)`, opacity: 0 },
      ],
      { duration: 740 + i * 44, delay: 220 + i * 21, easing: "cubic-bezier(.14,.64,.37,1)", fill: "both" },
    );
    flight.onfinish = flight.oncancel = () => fleck.remove();
  }
}

/**
 * The two dice. Still images show first; the 3D code loads on the first roll. Clicking a die is a
 * shortcut for the Roll button, so the dice stay out of the tab order and the accessibility tree.
 */
export const DiceStage = forwardRef<DiceStageHandle, { onRoll: () => void; reactions: readonly string[] }>(function DiceStage({ onRoll, reactions }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const dice = useRef<Promise<Dice | null> | null>(null);

  useImperativeHandle(ref, () => ({
    roll() {
      const stage = root.current;
      if (!stage) return;
      const faces = [...stage.querySelectorAll<HTMLElement>("[data-die]")];
      dice.current ??= import("@/lib/movie-dice")
        .then(({ createDice }) =>
          createDice(
            faces.map((die) => ({
              canvas: die.querySelector("canvas")!,
              shadow: die.querySelector<HTMLElement>("[data-shadow]")!,
            })),
            LOGO,
          ),
        )
        .catch(() => null);
      const values = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)] as const;
      void dice.current.then((ready) => {
        if (!ready || !stage.isConnected) return;
        ready.roll(values);
        stage.dataset.live = "";
        faces.forEach((die, i) => burst(die.querySelector<HTMLElement>("[data-burst]")!, i ? 1 : -1, values[i], reactions));
      });
    },
  }));

  return (
    <div ref={root} className={styles.dice} aria-hidden>
      {(["cream", "orange"] as const).map((color) => (
        <div key={color} data-die className={cn(styles.die, styles[color])} onClick={onRoll}>
          <span className={styles.light} />
          <span data-shadow className={styles.shadow} />
          <span className={styles.levitate}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 11 to 15 KB, already sized */}
            <img src={`/tools/die-${color}.webp`} alt="" width={480} height={480} draggable={false} />
            <canvas width={1} height={1} />
          </span>
          <span className={styles.spark} />
          <span className={styles.spark} />
          <span data-burst className={styles.burst} />
        </div>
      ))}
    </div>
  );
});
