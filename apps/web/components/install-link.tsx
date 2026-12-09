"use client";

import { useSiteLanguage } from "./site-language";
import { localizedHref } from "@/lib/hreflang";
import { createContext, useContext, type ComponentProps } from "react";
import Link from "next/link";
import { trackStoreClick } from "@/lib/conversion-events";
import { INSTALL_HUB_PATH, isChromeWebStoreUrl } from "@/lib/install-cta";
import { isMobileInstallDevice } from "@/lib/mobile-install";

export const MobileInstallContext = createContext<{
  open: (href?: string) => void;
  mobilePreview: boolean;
} | null>(null);

/** Keep desktop and modified links native; phone handoff requires an explicit tap. */
export function InstallLink({
  onClick,
  shareHref,
  storePlacement = "install_link",
  ...props
}: ComponentProps<typeof Link> & { shareHref?: string; storePlacement?: string }) {
  const lang = useSiteLanguage();
  const href = typeof props.href==="string" ? localizedHref(props.href,lang) : props.href;
  const panel = useContext(MobileInstallContext);

  return <Link {...props} href={href} onClick={(event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    const native = !panel || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    const mobile = !native && (panel.mobilePreview || isMobileInstallDevice(navigator)) &&
      typeof window.HTMLDialogElement?.prototype.showModal === "function";
    if (mobile) {
      event.preventDefault();
      panel.open(shareHref ? localizedHref(shareHref,lang) : (typeof href === "string" ? href : INSTALL_HUB_PATH));
      return;
    }
    if (isChromeWebStoreUrl(props.href)) trackStoreClick(storePlacement);
  }} />;
}
