import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HUB_INSTALL_STEP } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import {
  SeoGuideAnswer,
  SeoGuideBulletList,
  SeoGuideNote,
  SeoGuideRelated,
  SeoGuideSteps,
  SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/*
 * S13 (ANI-67, owner OK 8 Dec 2026): this guide owns the step-by-step searches ("how to do a
 * Netflix watch party", "how to watch Netflix together", "… with friends", video chat), and
 * /netflix-watch-party keeps "netflix watch party" and "watch netflix together". The URL stays:
 * Google has it indexed, and a new URL would miss the December peak. Targets: lib/seo-onpage/targets.ts.
 */

const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;

const PAGE_PATH = "/guides/does-netflix-have-a-watch-party";
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

const PAGE_TITLE = "How to Do a Netflix Watch Party (2026)";
const PAGE_DESCRIPTION =
  "How to do a Netflix watch party: Netflix has no built-in button, so add a sync extension. Steps to watch Netflix together with friends, with video chat.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/opengraph-image.png"],
  },
};

/** Same steps in the visible list and the HowTo JSON-LD. */
const steps = [
  HUB_INSTALL_STEP,
  {
    name: "Agree on the title",
    text: "Pick the movie or episode together and check that it shows up for everyone. Netflix catalogs differ by country.",
  },
  {
    name: "Open it on your own Netflix",
    text: "Each person signs in to their own Netflix account in desktop Chrome and presses play. The address bar should read netflix.com/watch/ followed by a number.",
  },
  {
    name: "Create the room",
    text: "The host clicks the AniDachi capsule at the top-right of the player and chooses Create room.",
  },
  {
    name: "Send the invite link",
    text: "Paste the room link in your group chat. Friends join free from the link, and the room keeps every player on the same moment.",
  },
  {
    name: "Turn on voice or video",
    text: "Start the room's call so everyone can talk and see each other. Hold V to talk, or leave the microphone open.",
  },
];

const faq = [
  {
    question: "Does Netflix have a watch party feature?",
    answer:
      "No. When we checked Netflix's Help Center on November 30, 2026, it described no watch party, group watch or synced viewing feature. To do a Netflix watch party you add a sync tool such as AniDachi or Teleparty, or share your screen on a call.",
  },
  {
    question: "How do I do a Netflix watch party?",
    answer: `Install AniDachi in desktop Chrome, have everyone open the same title on their own Netflix account, then the host creates a room from the player and sends the invite link. ${PRICING_FREE20_SUMMARY} Friends join free.`,
  },
  {
    question: "Can you do a Netflix watch party with video chat?",
    answer:
      "Yes. AniDachi rooms include voice and video calls next to the synced Netflix player, with up to four cameras on at once. Teleparty offers video chat on its Premium plan.",
  },
  {
    question: "Can I do a Netflix watch party on my TV or phone?",
    answer:
      "Not with AniDachi: it runs in desktop Chrome only and has no TV or phone app. Teleparty lists Android and iOS apps on its support page. On a TV, the free option is a countdown on a call, which drifts after the first pause.",
  },
  {
    question: "Does everyone need their own Netflix account?",
    answer:
      "Yes. Every sync tool plays the title on each person's own Netflix. Netflix's Help Center says an account may not be shared outside the household, so friends in other homes need their own access.",
  },
  {
    question: "Is Netflix Party the same as a Netflix watch party?",
    answer:
      "Netflix Party was a third-party extension, renamed Teleparty in October 2020. It was never made by Netflix. A Netflix watch party today means using a tool like Teleparty or AniDachi.",
  },
  {
    question: "Why is Netflix black when I share my screen?",
    answer:
      "Netflix protects its video from capture, so a screen share in Discord, Zoom or similar apps often shows viewers a black box. Syncing each person's own Netflix player avoids it.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "steps", label: "Step by step", level: 2 },
  { id: "video-chat", label: "With video chat", level: 2 },
  { id: "with-friends", label: "With friends in other homes", level: 2 },
  { id: "options", label: "Every way, compared", level: 2 },
  { id: "tv-phone", label: "TV and phone", level: 2 },
  { id: "not-syncing", label: "If it isn't syncing", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function NetflixWatchPartyHowToPage() {
  return (
    <>
      <HowToJsonLd
        name="How to do a Netflix watch party"
        description="Watch Netflix together in sync in desktop Chrome with AniDachi, each person on their own Netflix account, with voice and video chat."
        steps={steps}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Netflix watch party", url: "/netflix-watch-party" },
          { name: "How to do a Netflix watch party", url: PAGE_PATH },
        ]}
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-10-08"
        dateModified="2026-12-08"
        faq={faq}
        headings={tocHeadings}
        articleImage={articleImage}
        aboveFoldCta
        aboveFoldStyle="hero"
        watchroom="netflix"
      >
        <SeoGuideTitle>How to Do a Netflix Watch Party</SeoGuideTitle>
        <SeoGuideAnswer id="answer">
          <p>
            <strong>
              To do a Netflix watch party, add a sync extension: Netflix has no built-in
              watch party or group watch button.
            </strong>{" "}
            With AniDachi, everyone opens the same title on their own Netflix account in
            desktop Chrome, the host creates a room, and friends join from the invite
            link. The room keeps every player in sync and adds voice and video chat.{" "}
            {PRICING_FREE20_SUMMARY}
          </p>
        </SeoGuideAnswer>

        <h2 id="steps" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to watch Netflix together, step by step
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          The whole setup takes a few minutes the first time. After that, starting a
          room is two clicks.
        </p>
        <SeoGuideSteps steps={steps} />

        <h2 id="video-chat" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to watch Netflix together with video chat
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Video chat is built into every AniDachi room, so you don&apos;t need a second
          app open next to Netflix. The call sits beside the synced player.
        </p>
        <SeoGuideBulletList
          items={[
            {
              title: "Cameras",
              body: "Up to four cameras can be on at once. The host decides who gets a microphone or camera seat in People.",
            },
            {
              title: "Talking over the film",
              body: "Hold V to talk, or click the microphone to leave it open. Chat and emoji reactions show on the player.",
            },
            {
              title: "Pausing",
              body: "The host controls play, pause and seeking for the whole room. Friends ask in chat or by voice, and the host pauses for everyone.",
            },
            {
              title: "Already on Discord?",
              body: (
                <>
                  Keep your Discord call for voice and let AniDachi sync the video. Sharing
                  Netflix in Discord itself usually shows a black screen; the fix is in{" "}
                  <Link href="/guides/how-to-screen-share-netflix-on-discord">
                    how to stream Netflix on Discord
                  </Link>
                  .
                </>
              ),
            },
          ]}
        />
        <p className="mb-6 leading-relaxed text-ani-muted">
          Looking for a Netflix Party video call? Netflix Party is now Teleparty, and its
          video chat is on the Premium plan only. Its free tier syncs Netflix with text
          chat.
        </p>

        <h2 id="with-friends" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to watch Netflix with friends in other homes
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          The steps are the same when friends live elsewhere. Each friend needs their own
          Netflix access, because Netflix&apos;s Help Center says an
          account may not be shared outside the household. Titles can differ by country,
          so have everyone search the title the day before. And agree on one start time
          across time zones, then open the title a few minutes early. Free rooms hold up
          to {FREE_ROOM} people including the host, Plus up to {PLUS_ROOM} and Pro up to{" "}
          {PRO_ROOM}. Couples planning a regular night can start with{" "}
          <Link
            href="/watch-netflix-together-long-distance"
            className="text-brand-orange hover:underline"
          >
            watch Netflix together long distance
          </Link>
          .
        </p>

        <h2 id="options" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Every way to do a Netflix watch party, compared
        </h2>
        <ResponsiveCompareTable
          columns={[
            { id: "sync", label: "Keeps sync" },
            { id: "voice", label: "Voice and video" },
            { id: "where", label: "Where it runs" },
          ]}
          rows={[
            {
              feature: "AniDachi",
              values: { sync: "yes", voice: "Included", where: "Desktop Chrome" },
            },
            {
              feature: "Teleparty",
              values: {
                sync: "yes",
                voice: "Premium only",
                where: "Chrome, Edge, Safari, Opera; phone apps",
              },
            },
            {
              feature: "Discord or Zoom screen share",
              values: { sync: "One shared stream", voice: "yes", where: "Desktop; often a black screen" },
            },
            {
              feature: "Countdown on a call",
              values: { sync: "no", voice: "Your call app", where: "Any screen, TV included" },
            },
          ]}
        />
        <p className="mb-6 leading-relaxed text-ani-muted">
          Pick Teleparty if your group needs phones, a browser other than Chrome or a very
          large party. Pick AniDachi if you want voice and video in the room at no extra
          cost. Teleparty details are from its support FAQ, checked November 30, 2026; the
          full side-by-side is on the{" "}
          <Link href="/netflix-watch-party" className="text-brand-orange hover:underline">
            Netflix watch party
          </Link>{" "}
          page.
        </p>

        <h2 id="tv-phone" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Can you do it on a TV or phone?
        </h2>
        <p className="mb-6 leading-relaxed text-ani-muted">
          Not with AniDachi. It runs in desktop Chrome and has no TV, phone or console
          app. Teleparty lists Android and iOS apps if your group is on phones. For a TV,
          the free fallback is a countdown on a call: press play together and expect to
          drift after the first pause or buffer.
        </p>

        <h2 id="not-syncing" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          If the watch party isn&apos;t syncing
        </h2>
        <SeoGuideBulletList
          items={[
            {
              title: "Wrong page",
              body: "Sync only works on the player, netflix.com/watch/. A friend on the home row or the info page should press play first.",
            },
            {
              title: "Different episode",
              body: "Say the season and episode number out loud. A sync tool can't line up Episode 3 with Episode 4.",
            },
            {
              title: "Title missing",
              body: "It may not be licensed in a friend's country, or a Kids profile may hide it. Switch profile or pick a title everyone can open.",
            },
            {
              title: "Extension not ready",
              body: "Pin AniDachi from Chrome's puzzle-piece menu, then refresh the Netflix tab once.",
            },
          ]}
        />
        <SeoGuideNote>
          <strong>About Netflix&apos;s plan with ads:</strong> we have not yet confirmed
          AniDachi with it. If someone in your group is on that plan, run a short test
          room before movie night.
        </SeoGuideNote>

        <SeoGuideRelated
          links={[
            { href: "/netflix-watch-party", label: "Netflix watch party" },
            {
              href: "/guides/how-to-screen-share-netflix-on-discord",
              label: "How to stream Netflix on Discord",
            },
            { href: "/watch-netflix-together-long-distance", label: "Watch Netflix together long distance" },
            { href: "/guides/best-teleparty-alternatives-for-anime", label: "Best Teleparty alternatives" },
          ]}
        />
        <p className="mt-6 text-sm leading-relaxed text-ani-muted">
          Sources, checked November 30, 2026:{" "}
          <a
            href="https://help.netflix.com/en"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-orange hover:underline"
          >
            Netflix Help Center
          </a>
          ,{" "}
          <a
            href="https://help.netflix.com/en/node/123277"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-orange hover:underline"
          >
            Netflix Help: sharing your account
          </a>
          ,{" "}
          <a
            href="https://www.teleparty.com/support"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-orange hover:underline"
          >
            Teleparty support FAQ
          </a>
          . AniDachi is not affiliated with Netflix or Teleparty.
        </p>
      </SeoPageLayout>
    </>
  );
}
