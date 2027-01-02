import type { Metadata } from "next";
import Link from "next/link";
import { DiscordPlatformGuides } from "@/components/discord-platform-guides";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { getGuideLinks } from "@/lib/guide-links";
import { languageAlternates } from "@/lib/hreflang";
import { getSeoSiteOrigin } from "@/lib/site-url";
import { PRICING_DISCORD_COMPARE_FAQ } from "@/lib/pricing-copy";

const SITE_URL = getSeoSiteOrigin();
const BRAND_OG_PATH = "/opengraph-image.png";
const articleImageAbsolute = `${SITE_URL}${BRAND_OG_PATH}`;

export const metadata: Metadata = {
  title: "How to Stream Crunchyroll on Discord With Friends",
  description:
    "How to stream Crunchyroll on Discord with friends: how to screen share Crunchyroll on Discord with Go Live, and synced playback for full episodes.",
  alternates: languageAlternates({ en: "/guides/crunchyroll-watch-party-with-discord" }, "en"),
  openGraph: {
    title: "How to Stream Crunchyroll on Discord With Friends",
    description:
      "Go Live steps, and Discord voice with synced Crunchyroll playback for anime nights.",
    url: "/guides/crunchyroll-watch-party-with-discord",
    images: [{ url: BRAND_OG_PATH, alt: "AniDachi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "How to Stream Crunchyroll on Discord With Friends",
    description: "Go Live for a quick share; Discord voice and synced playback for full episodes.",
    images: [BRAND_OG_PATH],
  },
};

const faq = [
  {
    question: "Can you watch Crunchyroll with friends on Discord?",
    answer:
      "Yes — but the best setup pairs Discord voice chat with per-user Crunchyroll playback synced via AniDachi. Discord Go Live screen share works for clips but degrades quality and gives only one person player controls for full episodes.",
  },
  {
    question: "Should I use Discord Go Live for Crunchyroll anime nights?",
    answer:
      "No for full episodes. Go Live caps quality, adds latency, and makes everyone except the streamer a passive viewer. Use Go Live for memes; use AniDachi for the actual episode sync.",
  },
  {
    question: "Do all friends need Crunchyroll for a Discord watch party?",
    answer:
      "Each person needs their own Crunchyroll access to stream legally at full quality. AniDachi syncs separate tabs — Discord handles voice only.",
  },
  {
    question: "Is this setup free?",
    answer: PRICING_DISCORD_COMPARE_FAQ,
  },
  {
    question: "Why is Crunchyroll a black screen on Discord?",
    answer:
      "Crunchyroll's video is DRM-protected, so Discord's capture often shows black. Switching off graphics acceleration in Chrome and hardware acceleration in Discord sometimes fixes it; the black screen guide has the steps. For full episodes, keep Discord for voice and sync Crunchyroll in AniDachi.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "go-live", label: "Screen share with Go Live", level: 2 },
  { id: "why-not-golive", label: "Why not Go Live", level: 2 },
  { id: "howto", label: "Setup with AniDachi", level: 2 },
  { id: "tips", label: "Voice and sync tips", level: 2 },
  { id: "related", label: "Related guides", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

/** Go Live steps, from Discord's "Go Live and Screen Share" article (checked 1 Dec 2026). */
const goLiveSteps = [
  {
    name: "Join a voice channel or start a call",
    text: "In a server, join a voice channel you're allowed to stream in. In a DM, start a call with the phone or video icon at the top.",
  },
  {
    name: "Play the episode in Chrome",
    text: "Open the episode on crunchyroll.com in a Chrome window. Discord can share its sound from the Windows and macOS apps or from Chrome, but not on Linux.",
  },
  {
    name: "Click the screen share icon",
    text: "In a server, it's the screen icon in the voice status panel near the bottom left. In a DM call, it's Share Your Screen.",
  },
  {
    name: "Pick the Chrome window and go live",
    text: "Choose the Chrome window, set the quality (up to 720p and 30 fps without Nitro), then click Go Live.",
  },
];

const howToSteps = [
  {
    name: "Create or join your Discord voice channel",
    text: "Use the server and voice channel your group already hangs out in. Push-to-talk reduces background noise during quiet dialogue scenes.",
  },
  {
    name: "Each person opens Crunchyroll locally",
    text: "Everyone signs into their own Crunchyroll account and navigates to the same series and episode — no account sharing or screen share required.",
  },
  {
    name: "Start an AniDachi watchroom",
    text: "The host creates a watchroom in the AniDachi Chrome extension and shares the invite link in Discord text chat.",
  },
  {
    name: "Join the watchroom and confirm the episode",
    text: "Members join from their Crunchyroll tab. AniDachi auto-detects the anime and syncs play/pause across the group.",
  },
  {
    name: "Press play together on voice",
    text: "Start together in Discord voice and react live while AniDachi syncs playback. If someone misses the session, let them watch independently before your next live meeting.",
  },
];

export default function CrunchyrollWatchPartyWithDiscordPage() {
  const relatedGuideLinks = getGuideLinks({
    includeTags: ["discord", "crunchyroll", "how-to-core"],
    excludeHref: "/guides/crunchyroll-watch-party-with-discord",
    limit: 4,
  });

  return (
    <>
      <HowToJsonLd
        name="Crunchyroll watch party with Discord voice and AniDachi sync"
        description="Set up Discord voice chat with per-user Crunchyroll playback synced through AniDachi watchrooms."
        steps={howToSteps}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Watch Crunchyroll Together", url: "/watch-crunchyroll-together" },
          {
            name: "Crunchyroll watch party with Discord",
            url: "/guides/crunchyroll-watch-party-with-discord",
          },
        ]}
        title="How to Stream Crunchyroll on Discord With Friends"
        description="Discord voice + AniDachi sync — the hybrid setup anime groups prefer over Go Live."
        url="/guides/crunchyroll-watch-party-with-discord"
        datePublished="2026-07-22"
        dateModified="2026-12-01"
        faq={faq}
        headings={tocHeadings}
        articleImage={articleImageAbsolute}
        aboveFoldCta={true}
      >
        <h1 className="text-4xl font-bold text-foreground mb-6">
          How to Stream Crunchyroll on Discord With Friends
        </h1>

        <h2
          id="answer"
          className="text-2xl font-bold text-foreground mt-8 mb-4 scroll-mt-24"
        >
          Short Answer
        </h2>
        <p className="text-xl text-foreground/80 leading-relaxed mb-6">
          <strong>
            To stream Crunchyroll on Discord with friends, play the episode in
            Chrome and share the window with Go Live. For full episodes, a better
            way is Discord voice plus synced playback: everyone streams from their
            own Crunchyroll tab at full quality while Discord carries the
            reactions.
          </strong>{" "}
          AniDachi keeps those tabs in sync. Setup steps without Discord
          are on the{" "}
          <Link href="/watch-crunchyroll-together" className="text-brand-orange hover:underline">
            Crunchyroll watch party
          </Link>{" "}
          page.
        </p>

        <h2
          id="go-live"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          How to screen share Crunchyroll on Discord with Go Live
        </h2>
        <ol className="list-decimal pl-6 space-y-3 text-foreground/80 mb-4">
          {goLiveSteps.map((step) => (
            <li key={step.name}>
              <span className="font-medium text-foreground">{step.name}.</span>{" "}
              {step.text}
            </li>
          ))}
        </ol>
        <p className="text-foreground/80 leading-relaxed mb-8">
          If friends see a black rectangle instead of the episode, follow the{" "}
          <Link
            href="/guides/can-you-screen-share-crunchyroll-on-discord"
            className="text-brand-orange hover:underline"
          >
            Crunchyroll black screen on Discord
          </Link>{" "}
          fix.
        </p>

        <h2
          id="why-not-golive"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Why not Go Live
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-foreground/80 mb-8">
          <li>
            <strong>One streamer bottleneck</strong> — only the host controls
            pause and seek.
          </li>
          <li>
            <strong>Lower video quality</strong> — Discord compresses the relay.
          </li>
          <li>
            <strong>Audio delay</strong> — voice and video drift apart on long episodes.
          </li>
          <li>
            <strong>Shared time required</strong> — arrange another session if a friend misses the live viewing.
          </li>
        </ul>
        <p className="text-foreground/80 leading-relaxed mb-8">
          For the full screen-share vs sync breakdown, read{" "}
          <Link
            href="/discord-watch-party"
            className="text-brand-orange hover:underline"
          >
            Discord watch party
          </Link>
          .
        </p>

        <h2
          id="howto"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Set up Crunchyroll on Discord with AniDachi
        </h2>
        <ol className="list-decimal pl-6 space-y-3 text-foreground/80 mb-8">
          {howToSteps.map((step) => (
            <li key={step.name}>
              <span className="font-medium text-foreground">{step.name}.</span>{" "}
              {step.text}
            </li>
          ))}
        </ol>
        <p className="text-foreground/80 leading-relaxed mb-8">
          The same voice-plus-sync steps work on YouTube and Netflix if you want
          to{" "}
          <Link
            href="/discord-watch-party"
            className="text-brand-orange hover:underline"
          >
            set up a Discord watch party
          </Link>{" "}
          for other shows.
        </p>


        <h2
          id="tips"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Voice and sync tips
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-foreground/80 mb-8">
          <li>
            Mute Discord stream audio when using per-user Crunchyroll — avoid
            double audio.
          </li>
          <li>
            Fix reaction timing issues with{" "}
            <Link
              href="/guides/how-to-fix-watch-party-audio-delay"
              className="text-brand-orange hover:underline"
            >
              watch party audio delay fixes
            </Link>
            .
          </li>
          <li>
            For migration from Go Live, follow{" "}
            <Link
              href="/discord-watch-party"
              className="text-brand-orange hover:underline"
            >
              switch from Discord screen share
            </Link>
            .
          </li>
        </ul>
        <p className="text-foreground/80 leading-relaxed mb-8">
          Ready to host? See{" "}
          <Link href="/pricing" className="text-brand-orange font-medium hover:underline">
            AniDachi pricing
          </Link>
          .
        </p>

        <h2
          id="related"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Related guides
        </h2>
        <ul className="space-y-2 text-brand-orange mb-8">
          <li>
            <Link
              href="/guides/can-you-screen-share-crunchyroll-on-discord"
              className="hover:underline"
            >
              Can you screen share Crunchyroll on Discord? (black screen)
            </Link>
          </li>
          <li>
            <Link
              href="/guides/how-to-watch-anime-with-friends-on-discord"
              className="hover:underline"
            >
              How to watch anime with friends on Discord
            </Link>
          </li>
          <li>
            <Link
              href="/discord-watch-party"
              className="hover:underline"
            >
              Discord watch party
            </Link>
          </li>
          <li>
            <Link href="/watch-crunchyroll-together" className="hover:underline">
              Watch Crunchyroll together
            </Link>
          </li>
          {relatedGuideLinks.map((guide) => (
            <li key={guide.href}>
              <Link href={guide.href} className="hover:underline">
                {guide.label}
              </Link>
            </li>
          ))}
        </ul>
        <DiscordPlatformGuides current="/guides/crunchyroll-watch-party-with-discord" />
      </SeoPageLayout>
    </>
  );
}
