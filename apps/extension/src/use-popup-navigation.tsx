import { popupText } from "./i18n/popup";
import { type ReactNode, type RefObject, useCallback, useLayoutEffect, useState } from "react";
import type { PopupTab } from "./popup-app";
import { DEFAULT_POPUP_TAB, readPopupView, writePopupNavigation } from "./popup-view-state";

export function PopupRetainedPanel({ active, tab, children, pending = false }: { active: boolean; tab: PopupTab; children: ReactNode; pending?: boolean }) {
  const [visited, setVisited] = useState(active);
  if (active && !visited) setVisited(true);
  if (pending) {
    const title = { resources: popupText().history, friends: popupText().people, inbox: popupText().inbox, rooms: popupText().rooms }[tab];
    return <div data-popup-tab={tab} hidden={!active} aria-busy="true">
      <p className="popup-empty">{popupText().afterCheck(title)}</p>
    </div>;
  }
  return <div data-popup-tab={tab} hidden={!active}>{active || visited ? children : null}</div>;
}

export function usePopupNavigation(owner: string | null, shell: RefObject<HTMLElement | null>, suspended = false) {
  const [state, setState] = useState<{ owner: string | null; tab: PopupTab; selected?: boolean }>(() => ({ owner, tab: owner ? readPopupView(owner).tab : DEFAULT_POPUP_TAB }));
  // A selection or code entry made while waiting wins over the saved tab.
  const keepTab = state.owner === owner || (!state.owner && state.selected);
  const tab = keepTab ? state.tab : owner ? readPopupView(owner).tab : DEFAULT_POPUP_TAB;
  if (state.owner !== owner) setState({ owner, tab });
  const select = useCallback((next: PopupTab) => {
    if (!owner) {
      setState({ owner, tab: next, selected: true });
      return;
    }
    if (next === tab) return;
    writePopupNavigation(owner, tab, shell.current?.scrollTop ?? 0);
    writePopupNavigation(owner, next);
    setState({ owner, tab: next });
  }, [owner, tab, shell]);
  useLayoutEffect(() => {
    const element = shell.current;
    if (!element || !owner || suspended) return;
    const target = readPopupView(owner).scroll[tab] ?? 0;
    let restoring = true;
    const pane = element.querySelector<HTMLElement>(`[data-popup-tab="${tab}"]`);
    const restore = () => {
      if (!restoring) return;
      element.scrollTop = target;
      if (Math.abs(element.scrollTop - target) < 1) restoring = false;
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(restore);
    if (pane) observer?.observe(pane);
    const cancel = () => { restoring = false; };
    const scroll = () => {
      if (!restoring) writePopupNavigation(owner, tab, element.scrollTop);
    };
    restore();
    element.addEventListener("scroll", scroll);
    element.addEventListener("wheel", cancel, { passive: true });
    element.addEventListener("touchstart", cancel, { passive: true });
    element.addEventListener("keydown", cancel);
    return () => {
      observer?.disconnect();
      element.removeEventListener("scroll", scroll);
      element.removeEventListener("wheel", cancel);
      element.removeEventListener("touchstart", cancel);
      element.removeEventListener("keydown", cancel);
    };
  }, [owner, tab, shell, suspended]);
  return [tab, select] as const;
}
