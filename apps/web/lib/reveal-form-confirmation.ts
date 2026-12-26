// A short acknowledgement replaces a long form while the page is still scrolled.
export function revealFormConfirmation(panel: HTMLDivElement | null) {
  if (!panel) return;
  const { top, bottom } = panel.getBoundingClientRect();
  const navBottom = document.querySelector("nav")?.getBoundingClientRect().bottom ?? 0;
  if (top < navBottom || bottom > window.innerHeight) {
    panel.scrollIntoView({ block: "center", behavior: "instant" });
  }
}
