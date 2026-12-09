"use client";
import { LocalizedFooter } from "./localized-footer";
import { useSiteLanguage } from "./site-language";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AuthMinimalNav } from "@/components/auth-minimal-nav";

type MinimalChromeConfig = {
  backHref: string;
  backLabel: string;
  hint?: string;
};

function minimalChromeForPath(pathname: string): MinimalChromeConfig | null {
  if (pathname === "/login" || pathname === "/login/name" || pathname === "/success" || pathname === "/checkout" ||
      (process.env.NODE_ENV === "development" &&
        (pathname === "/dev/checkout-success" || pathname === "/dev/trial-start"))) {
    return { backHref: "/", backLabel: "Back to home" };
  }
  if (pathname.startsWith("/room/") ||
      (process.env.NODE_ENV === "development" && pathname === "/dev/room-invite")) {
    return { backHref: "/account", backLabel: "Account" };
  }
  if (pathname.startsWith("/extension/connect")) {
    return {
      backHref: "/",
      backLabel: "Back to home",
      hint: "After sign-in, return to Chrome on your computer to finish connecting the extension.",
    };
  }
  return null;
}

export function ConditionalNav({ marketingNav }: { marketingNav: ReactNode }) {
  const pathname = usePathname();
  if (process.env.NODE_ENV === "development" && pathname === "/dev/mobile-install") return null;
  if (pathname === "/uninstall" || pathname === "/room-code") return null;
  if (pathname === "/account" || pathname.startsWith("/account/") ||
      (process.env.NODE_ENV === "development" && ["/dev/billing", "/dev/watch-library"].includes(pathname))) return null;
  const minimal = minimalChromeForPath(pathname);
  if (minimal) {
    return (
      <AuthMinimalNav
        backHref={minimal.backHref}
        backLabel={minimal.backLabel}
        hint={minimal.hint}
      />
    );
  }
  return marketingNav;
}

export function ConditionalFooter({ marketingFooter }: { marketingFooter: ReactNode }) {
  const lang=useSiteLanguage();
  const pathname = usePathname();
  if (process.env.NODE_ENV === "development" && pathname === "/dev/mobile-install") return null;
  if (pathname === "/uninstall" || pathname === "/room-code") return null;
  if (pathname === "/account" || pathname.startsWith("/account/") ||
      (process.env.NODE_ENV === "development" && ["/dev/billing", "/dev/watch-library"].includes(pathname))) return null;
  if (minimalChromeForPath(pathname)) {
    return null;
  }
  return lang==="en"?marketingFooter:<LocalizedFooter lang={lang}/>;
}
