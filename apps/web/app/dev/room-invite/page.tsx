import type { Metadata } from "next";
import { RoomSourceProviderSchema } from "@anidachi/protocol";
import { notFound } from "next/navigation";
import { InviteTicket } from "@/components/invite-ticket";
import type { InviteTicketDetails } from "@/lib/room-ticket";
import { InviteInstallPrompt } from "@/components/room-invite-extension-step";
import { InviteSignIn } from "@/components/invite-sign-in";
import { getStagingAccessConfig } from "@/lib/staging-access";
import styles from "@/components/invite-ticket.module.css";
import { RoomInviteView } from "../../room/[roomId]/room-invite-view";

export const metadata: Metadata = { title: "Room invite preview", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const sample = { title: "The Queen’s Gambit", episode: "S1 E3 · Doubled Pawns", host: "Ads Mag", provider: "netflix" } satisfies InviteTicketDetails;
const youtubeSample = {
  title: "Эль-Ниньо: мир ждет кризис | Природа рушит экономику, цены растут, логистика страдает",
  host: sample.host, episode: null, provider: "youtube",
} satisfies InviteTicketDetails;
const views = { join: "Join", login: "Sign in", install: "Install" } as const;

export default async function RoomInvitePreviewPage({ searchParams }: { searchParams: Promise<{view?: string; platform?: string; example?: string}> }) {
  const local = process.env.NODE_ENV === "development";
  if (!local) {
    const onStaging = process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "staging";
    if (!onStaging || !(await getStagingAccessConfig()).enabled) notFound();
  }
  const { view, platform, example } = await searchParams;
  const provider = RoomSourceProviderSchema.safeParse(platform).data ?? sample.provider;
  const netflixSample = example === "film" ? { ...sample, title: "The Irishman", episode: null } : sample;
  const examples = { youtube: youtubeSample, netflix: netflixSample };
  const video = example !== "catalog" && (provider === "youtube" || provider === "netflix") ? examples[provider] : null;
  const ticket = video ?? {
    provider, host: sample.host, title: "Let’s pick something together", episode: null,
  };
  const state = view === "login" || view === "install" ? view : "join";
  const content = state === "join" ? <RoomInviteView
      status="live" roomTitle={ticket.title} roomSubtitle={ticket.episode} sourceProvider={ticket.provider}
      hostName={ticket.host} hasLaunchUrl={Boolean(video)} isParticipant={false} initialMobile={false}
    /> : <InviteTicket details={ticket}>
      {state === "install" ? <InviteInstallPrompt /> : <InviteSignIn emailEnabled preview returnTo="" />}
    </InviteTicket>;
  return <>
    <nav aria-label="Preview states" className={styles.preview}>
      <span>{local ? "Local preview" : "Staging preview"}</span>
      {Object.entries(views).map(([key, label]) =>
        <a key={key} aria-current={key === state ? "page" : undefined} href={`?view=${key}&platform=${provider}${example === "film" || example === "catalog" ? "&example=" + example : ""}`}>{label}</a>)}
    </nav>
    {content}
  </>;
}
