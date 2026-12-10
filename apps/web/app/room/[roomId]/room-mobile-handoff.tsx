"use client";
import { useTranslate } from "@/components/message";


import { useCallback, useEffect, useState } from "react";
import { Copy, Monitor, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isMobileUserAgent } from "@/lib/mobile-user-agent";
import { shareOrCopyUrl } from "@/lib/use-mobile-device";

type RoomMobileHandoffProps = {
  variant: "waiting" | "ready" | "joined";
  initialMobile?: boolean;
};

const COPY: Record<RoomMobileHandoffProps["variant"], { title: import("@/lib/locale/messages").MessageId; body: import("@/lib/locale/messages").MessageId }> = {
  waiting: {
    title: "Open on desktop Chrome",
    body: "Playback runs in the Chrome extension on a computer. You can keep this tab open — it updates when the host starts the video.",
  },
  ready: {
    title: "Continue on desktop Chrome",
    body: "Synced watch parties need the AniDachi extension on a desktop browser. Send this room link to your computer to join.",
  },
  joined: {
    title: "You're in — open on desktop",
    body: "You're joined on mobile. Copy or share this link and open it in Chrome on your computer to watch together.",
  },
};

export function RoomMobileHandoff({ variant, initialMobile = false }: RoomMobileHandoffProps) {
  const tr = useTranslate();
  const [isMobile, setIsMobile] = useState(initialMobile);

  useEffect(() => {
    setIsMobile(isMobileUserAgent(navigator.userAgent));
  }, []);
  const [status, setStatus] = useState<"idle" | "shared" | "copied">("idle");

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      const result = await shareOrCopyUrl(url, {
        title: tr("AniDachi watchroom"),
        text: tr("Join my AniDachi watchroom"),
      });
      setStatus(result === "shared" ? "shared" : "copied");
    } catch {
      setStatus("idle");
    }
  }, [tr, ]);

  if (!isMobile) return null;

  const copy = COPY[variant];
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div className="mt-6 rounded-[20px] border border-ani-line bg-ani-canvas px-4 py-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ani-line text-ani-muted">
          <Monitor className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tracking-[-0.01em] text-ani-text">{tr(copy.title)}</p>
          <p className="mt-1 text-sm text-ani-muted">{tr(copy.body)}</p>
          <Button
            type="button"
            variant="cream"
            size="control"
            className="mt-3 w-full"
            onClick={() => void handleShare()}
          >
            {canShare ? (
              <Share2 className="h-4 w-4" aria-hidden />
            ) : (
              <Copy className="h-4 w-4" aria-hidden />
            )}
            {status === "shared"
              ? tr("Link shared")
              : status === "copied"
                ? tr("Link copied")
                : canShare
                  ? tr("Share room link")
                  : tr("Copy room link")}
          </Button>
        </div>
      </div>
    </div>
  );
}
