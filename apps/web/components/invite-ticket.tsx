"use client";
import { useSiteHref } from "./site-language";
import { useTranslate } from "@/components/message";

import Link from "next/link";
import type { InviteTicketDetails } from "@/lib/room-ticket";
import { useId, type ReactNode } from "react";
import { ANIDACHI_LOGO_SRC } from "@/lib/brand";
import type { RoomSourceProvider } from "@anidachi/protocol";
import { ProviderLogo } from "../../extension/src/provider-logo";
import { InviteTicketScene } from "./invite-ticket-scene";
import { InviteTicketDust } from "./invite-ticket-dust";
import { InviteTicketMotion } from "./invite-ticket-motion";
import { InviteTicketTitle } from "./invite-ticket-title";
import styles from "./invite-ticket.module.css";

const platforms = {
  crunchyroll: { name: "Crunchyroll" },
  disneyplus: { name: "Disney+", wordmark: "disneyplus.svg" },
  hbomax: { name: "HBO Max", wordmark: "hbomax.png" },
  netflix: { name: "Netflix", wordmark: "netflix.svg" },
  primevideo: { name: "Prime Video", wordmark: "primevideo.svg" },
  youtube: { name: "YouTube", wordmark: "youtube-wordmark-color.svg" },
} satisfies Record<RoomSourceProvider, { name: string; wordmark?: string }>;

function WatchPlatform({ provider }: { provider: RoomSourceProvider }) {
  const platform = platforms[provider];
  return (
    <p className={styles.platform} data-platform={provider}>
      {"wordmark" in platform ? (
        <img className={styles.wordmark} src={`/platforms/${platform.wordmark}`} alt={platform.name} />
      ) : (
        <span className={styles.brandName}>
          <ProviderLogo provider={provider} label={platform.name} />
          {platform.name}
        </span>
      )}
    </p>
  );
}

function EpisodeDetails({ label }: { label: string }) {
  const tr = useTranslate();
  const match = /^(?:S(?:eason)?\s*(\d+)\s*[,.:·–-]?\s*)?E(?:p(?:isode)?)?\.?\s*(\d+)(?:(?:\s*[·•:–—-]\s*|\s+)(.+))?$/iu.exec(label.trim());
  const name = match ? match[3] : label;
  return (
    <div className={styles.episode}>
      {match && <div className={styles.episodeNumbers}>
        {match[1] && <span>{tr("Season")} {match[1]}</span>}
        <span>{tr("Episode")} {match[2]}</span>
      </div>}
      {name && <em className={styles.episodeName}>{name}</em>}
    </div>
  );
}

function GoldLeafPattern() {
  const id = useId();
  return (
    <svg className={styles.paperPattern} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`${id}-tile`} width="52" height="52" patternUnits="userSpaceOnUse">
          <image href={ANIDACHI_LOGO_SRC} x="5" y="5" width="16" height="16" />
          <image href={ANIDACHI_LOGO_SRC} x="31" y="31" width="16" height="16" />
        </pattern>
        <mask id={`${id}-mask`} x="0" y="0" width="100%" height="100%" maskUnits="userSpaceOnUse">
          <rect width="100%" height="100%" fill={`url(#${id}-tile)`} />
        </mask>
        <rect id={`${id}-imprint`} width="100%" height="100%" mask={`url(#${id}-mask)`} />
        <linearGradient id={`${id}-leaf`} gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="13" y2="15" spreadMethod="reflect">
          <stop stopColor="#846336" />
          <stop offset=".36" stopColor="#b79355" />
          <stop offset=".52" stopColor="#e4c78a" />
          <stop offset=".65" stopColor="#be9a5e" />
          <stop offset="1" stopColor="#806039" />
        </linearGradient>
      </defs>
      <use href={`#${id}-imprint`} x=".35" y=".65" fill="#fff0bd" />
      <use href={`#${id}-imprint`} x="-.35" y="-.65" fill="#8d4e1f" />
      <use href={`#${id}-imprint`} fill={`url(#${id}-leaf)`} />
    </svg>
  );
}

export function InviteTicket({ details, children }: { details: InviteTicketDetails; children: ReactNode }) {
  const tr = useTranslate();
  const href = useSiteHref();
  const { title, host, episode, provider } = details;
  return (
    <InviteTicketScene>
      <main id="main-content" className={styles.page}>
        <InviteTicketDust />
        <div className={styles.frame}>
          <InviteTicketMotion face={<>
              <GoldLeafPattern />
              <p className={styles.host}>
                {host ? <>{tr("Invited by")} <strong>{host}</strong></> : tr("You’re invited")}
              </p>
              <InviteTicketTitle title={title} />
              {(episode || provider) && <div className={styles.details}>
                {episode && <EpisodeDetails label={episode} />}
                {provider && <WatchPlatform provider={provider} />}
              </div>}
          </>}>
            <div className={styles.actions}>{children}</div>
          </InviteTicketMotion>
        </div>
        <footer className={styles.brandFooter}><Link href={href("/")} target="_blank" rel="noopener">AniDachi</Link></footer>
      </main>
    </InviteTicketScene>
  );
}
