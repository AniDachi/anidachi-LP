"use client";
import { useTranslate } from "@/components/message";


import { useEffect, useRef, type FormEvent, type MouseEvent, type ReactNode } from "react";
import { InviteTicketStamp } from "./invite-ticket-stamp";
import styles from "./invite-ticket.module.css";

function StubPaper() {
  return <div className={styles.stubPaper}>
    <span className={`noise-overlay ${styles.grain}`} />
    <span className={styles.sheen} />
  </div>;
}

export function InviteTicketMotion({ face, children }: { face: ReactNode; children: ReactNode }) {
  const tr = useTranslate();
  const stage = useRef<HTMLDivElement>(null);
  const turner = useRef<HTMLDivElement>(null);
  const faceArea = useRef<HTMLElement>(null);

  function steadyControls() {
    const surface = stage.current;
    if (!surface || surface.hasAttribute("data-controls")) return;
    surface.setAttribute("data-controls", "");
    surface.removeAttribute("data-tilted");
    turner.current?.getAnimations().forEach(animation => animation.cancel());
  }

  const submitting = useRef(false);

  function previewTear(event: MouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element) || !event.target.closest("button[data-preview-tear]")) return;
    const stub = event.currentTarget;
    if (!stub.hasAttribute("data-tearing") && !stub.hasAttribute("data-torn")) {
      void tear(stub);
    }
  }

  async function joinAfterTear(event: FormEvent<HTMLElement>) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.hasAttribute("data-ticket-join")) return;
    if (submitting.current) return;
    const stub = event.currentTarget;
    if (stub.hasAttribute("data-tearing") || stub.hasAttribute("data-torn")) {
      event.preventDefault();
      return;
    }
    const animation = tear(stub);
    // With reduced motion the original native submit can continue immediately.
    if (!animation) return;
    event.preventDefault();
    try {
      await animation;
    } finally {
      if (form.isConnected) {
        submitting.current = true;
        try { form.requestSubmit(); }
        finally { submitting.current = false; }
      }
    }
  }

  function tear(stub: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !stub.animate) {
      stub.setAttribute("data-torn", "");
      return;
    }
    // Continue from the actual hover pose, even if the user clicked mid-pull.
    const start = getComputedStyle(stub).getPropertyValue("--ani-tear").trim() || "0";
    const stacked = window.matchMedia("(max-width: 720px)").matches;
    const seam = stacked ? stub.offsetWidth : stub.offsetHeight;
    stub.style.setProperty("--ink-travel", `${seam * Math.tan(5 * Math.PI / 180)}px`);
    stub.setAttribute("data-tearing", "");
    const flat = "translate(0px, 0px) rotate(0deg)";
    const release = stacked ? "translate(-3px, 9px) rotate(-2deg)" : "translate(10px, -3px) rotate(2deg)";
    const drift = stacked ? "translate(8px, 62px) rotate(-8deg)" : "translate(80px, -23px) rotate(9deg)";
    const animation = stub.animate([
      { offset: 0, "--ani-tear": start, transform: flat, opacity: 1, easing: "ease-out" },
      { offset: .15, "--ani-tear": .24, transform: flat, opacity: 1, easing: "cubic-bezier(.48,.08,.59,.92)" },
      { offset: .42, "--ani-tear": .92, transform: flat, opacity: 1, easing: "ease-in" },
      { offset: .49, "--ani-tear": 1, transform: flat, opacity: 1, easing: "ease-out" },
      { offset: .56, "--ani-tear": 1, transform: release, opacity: 1, easing: "cubic-bezier(.27,.03,.48,1)" },
      { offset: 1, "--ani-tear": 1, transform: drift, opacity: 0 },
    ], { duration: 960, fill: "forwards" });
    return animation.finished.then(() => {
      stub.setAttribute("data-torn", "");
    }).finally(() => {
      animation.cancel();
      stub.removeAttribute("data-tearing");
      stub.style.removeProperty("--ink-travel");
    });
  }

  function spin() {
    const card = turner.current;
    if (!card || card.getAnimations().length || card.querySelector("[data-tearing]")) return;
    stage.current?.removeAttribute("data-controls");
    stage.current?.removeAttribute("data-tilted");
    const gold = "rotateY(-180deg)";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Show the embossing briefly without turning it in space.
      card.animate([{ transform: gold }, { transform: gold }], 700);
      return;
    }
    const ease = "cubic-bezier(.45, 0, .25, 1)";
    card.animate([
      { transform: "rotateY(0deg)", easing: ease },
      { transform: gold, offset: .42 },
      { transform: gold, offset: .60, easing: ease },
      { transform: "rotateY(-360deg)" },
    ], { duration: 1450 });
  }

  useEffect(() => {
    const surface = stage.current;
    const cover = faceArea.current;
    if (!surface || !cover) return;

    const motion = window.matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      surface.removeAttribute("data-tilted");
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.buttons || surface.querySelector("[data-tearing]")) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Layout dimensions stay fixed while the artwork turns or tilts.
        const bounds = surface.getBoundingClientRect();
        const left = pointerX - bounds.left;
        const top = pointerY - bounds.top;
        if (left < 0 || top < 0 || left > bounds.width || top > bounds.height) return;
        const joinTicket = Boolean(surface.querySelector(`form > button.${styles.primary}`));
        if (!joinTicket && (left >= cover.offsetWidth || top >= cover.offsetHeight)) {
          steadyControls();
          return;
        }
        surface.removeAttribute("data-controls");
        if (!motion.matches || turner.current?.getAnimations().length) return;
        // Join follows one continuous pointer plane, including the perforation.
        const x = left / (joinTicket ? bounds.width : cover.offsetWidth) * 2 - 1;
        const y = top / (joinTicket ? bounds.height : cover.offsetHeight) * 2 - 1;
        surface.style.setProperty("--ticket-yaw", `${x * 3.2}deg`);
        surface.style.setProperty("--ticket-pitch", `${-y * 3.6}deg`);
        surface.style.setProperty("--foil-light", `${50 + 28 * x}%`);
        surface.setAttribute("data-tilted", "");
      });
    };

    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", reset);
    surface.addEventListener("pointercancel", reset);
    motion.addEventListener("change", reset);
    // A fresh visit through browser Back should offer admission again.
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) surface.querySelector("[data-torn]")?.removeAttribute("data-torn");
    };
    window.addEventListener("pageshow", restore);
    window.addEventListener("blur", reset);
    return () => {
      reset();
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", reset);
      surface.removeEventListener("pointercancel", reset);
      motion.removeEventListener("change", reset);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("blur", reset);
    };
  }, []);

  return (
    <div ref={stage} className={styles.stage}>
      <article data-room-ticket="" className={styles.ticket} aria-label={tr("Room invitation")}>
        <div ref={turner} className={styles.turner}>
          <div className={styles.front}>
            <header className={styles.face} ref={faceArea}>
              <span className={`noise-overlay ${styles.grain}`} aria-hidden="true" />
              {face}
              <button className={styles.flip} type="button" aria-label={tr("Spin ticket")} onClick={spin} />
            </header>
            <section className={styles.stub} aria-label={tr("Room access")} onFocusCapture={event => { if (event.target.matches(":focus-visible")) steadyControls(); }} onClick={previewTear} onSubmit={joinAfterTear}>
              <div className={styles.stubArt} aria-hidden="true">
                <StubPaper />
                <div className={styles.tearStart}><StubPaper /></div>
              </div>
              {children}
            </section>
          </div>
          <div className={styles.reverse} aria-hidden="true">
            <span className={styles.foil}>
              <span className={styles.seal}>
                <InviteTicketStamp />
                <span>AniDachi</span>
              </span>
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
