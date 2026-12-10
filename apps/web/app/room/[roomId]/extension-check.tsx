"use client";
import {useSiteHref} from "@/components/site-language";
import { useTranslate } from "@/components/message";


import { useCallback, useEffect, useState } from "react";
import { Copy, Info, Share2 } from "lucide-react";
import { INSTALL_HUB_PATH, installHubHref } from "@/lib/install-cta";
import { isMobileUserAgent } from "@/lib/mobile-user-agent";
import { shareOrCopyUrl } from "@/lib/use-mobile-device";

/** Installation help; room admission does not depend on an extension handshake. */
export function ExtensionCheck({ initialMobile = false }: { initialMobile?: boolean }) {
 const siteHref=useSiteHref();
  const tr = useTranslate();
  const [linkStatus, setLinkStatus] = useState<"idle" | "shared" | "copied">("idle");
  const [installHref, setInstallHref] = useState(INSTALL_HUB_PATH);
  const [isMobile, setIsMobile] = useState(initialMobile);

  useEffect(() => {
    setInstallHref(installHubHref(window.location.pathname));
    setIsMobile(isMobileUserAgent(navigator.userAgent));
  }, []);

  const copyRoomLink = useCallback(async () => {
    try {
      const result = await shareOrCopyUrl(window.location.href, {
        title: tr("AniDachi watchroom"),
        text: tr("Open this watchroom on your desktop in Chrome"),
      });
      setLinkStatus(result === "shared" ? "shared" : "copied");
    } catch {
      setLinkStatus("idle");
    }
  }, [tr, ]);

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <aside
      aria-label={tr("AniDachi extension information")}
      className="mt-6 flex flex-col gap-3 rounded-xl border border-ani-line bg-ani-panel px-4 py-3 text-sm text-ani-muted"
    >
      <div className="flex items-start gap-3">
        <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="min-w-0">
          {isMobile ? (
            <>
              {tr("You're on mobile. AniDachi playback requires the Chrome extension on a desktop. Copy this link and open it on your computer, then")}{" "}
              <a
                href={siteHref(installHref)}
                className="font-semibold text-ani-text underline underline-offset-2 hover:text-ani-primary"
              >
                {tr("install from the AniDachi install page")}
              </a>{" "}
              {tr("if needed.")}
            </>
          ) : (
            <>
              {tr("Watch together in desktop Chrome with the AniDachi extension.")}{" "}
              <a
                href={siteHref(installHref)}
                className="font-semibold text-ani-text underline underline-offset-2 hover:text-ani-primary"
              >
                {tr("Add to Chrome")}
              </a>{" "}
              {tr("if you haven't installed it yet.")}
              <ol className="mt-3 list-decimal space-y-1 pl-5">
                <li>{tr("Use desktop Chrome with the extension installed.")}</li>
                <li>{tr("Sign in to the streaming service your host chose with your own account.")}</li>
                <li>{tr("Open the same episode the host is watching.")}</li>
                <li>
                  {tr("Click the AniDachi capsule. If playback is blocked, click Resume sync.")}
                </li>
              </ol>
            </>
          )}
        </div>
      </div>
      {isMobile ? (
        <button
          type="button"
          onClick={() => void copyRoomLink()}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-ani-line bg-ani-hover px-4 font-semibold text-ani-text transition hover:bg-ani-panel"
        >
          {canShare ? <Share2 className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {linkStatus === "shared"
            ? tr("Link shared")
            : linkStatus === "copied"
              ? tr("Link copied")
              : canShare
                ? tr("Share link to desktop")
                : tr("Copy link for desktop")}
        </button>
      ) : null}
    </aside>
  );
}
