import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPolicy } from "@anidachi/protocol";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import {
  SeoGuideAnswer,
  SeoGuideBulletList,
  SeoGuideRelated,
  SeoGuideSteps,
  SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { PRICING_FREE_TIER_TABLE } from "@/lib/pricing-copy";
import { getSeoSiteOrigin } from "@/lib/site-url";

/**
 * Teleparty on Crunchyroll (ANI-38, owner-approved 15 Dec 2026). Owns "teleparty crunchyroll",
 * "teleparty for crunchyroll" and "does teleparty work with crunchyroll" (Keyword Planner exact,
 * 15 Dec 2026: 390 / 110, 170 / 110 and 70 / 40 a month, worldwide / US), which had slipped from
 * about 7 to 25 in the US with the hub and a redirected guide splitting them. The Crunchyroll hub
 * keeps a short Teleparty section and links here. Built like /guides/teleparty-prime-video.
 * Teleparty facts: its support FAQ, Premium page and Crunchyroll page, read 15 Dec 2026.
 * Re-check before 15 Jan 2027.
 */
const PAGE_PATH = "/guides/teleparty-crunchyroll";
const PAGE_TITLE = "Teleparty Crunchyroll: Does It Work, and Is It Free?";
const PAGE_DESCRIPTION =
  "Teleparty works on Crunchyroll only with Teleparty Premium; guests join free. How to start a Teleparty on Crunchyroll, prices, fixes and a free alternative.";
const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;
const FREE_ROOM = getPlanPolicy("free").maxParticipants;
const PLUS_ROOM = getPlanPolicy("plus").maxParticipants;
const PRO_ROOM = getPlanPolicy("pro").maxParticipants;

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

const SOURCES = [
  { href: "https://www.teleparty.com/crunchyroll", label: "Teleparty for Crunchyroll" },
  { href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
  { href: "https://www.teleparty.com/premium", label: "Teleparty Premium page" },
];

const steps = [
  {
    name: "Install Teleparty and get Premium",
    text: "Add the Teleparty extension to Chrome, Edge, Safari or Opera on a computer and pin it. The host needs Teleparty Premium to start a Crunchyroll party; Teleparty's Crunchyroll page offers a free trial.",
  },
  {
    name: "Open the episode on Crunchyroll",
    text: "Go to crunchyroll.com, sign in to your own account and open the episode, so the player is on screen.",
  },
  {
    name: "Click the TP button and share the link",
    text: "Click the red TP button to create the party and copy its link. Send it to your friends, wait for them to join, then start the episode.",
  },
];

const faq = [
  {
    question: "Does Teleparty work with Crunchyroll?",
    answer:
      "Yes, with Teleparty Premium. Teleparty lists Crunchyroll as a premium service, so the host needs Premium to start the party. Guests join with the free version, but each needs their own Crunchyroll account.",
  },
  {
    question: "Is Teleparty free on Crunchyroll?",
    answer:
      "Not for the host. Premium cost $6.59 a month or $47.88 a year on Teleparty's support page when we checked on 15 December 2026, with a 7-day free trial on the annual plan only. Guests don't need Premium to join a Premium host's party.",
  },
  {
    question: "Do my friends need Teleparty Premium to watch Crunchyroll?",
    answer:
      "No. Teleparty's support FAQ says guests can join a premium party with the free version of Teleparty. They still need the extension, or the Android app, and their own access to Crunchyroll.",
  },
  {
    question: "Why is Teleparty not working on Crunchyroll?",
    answer:
      "The most common reason is that the host doesn't have Premium, which Crunchyroll needs. Otherwise, Teleparty's FAQ says to check that you're signed in, on your main profile, with the episode playing, then click the red TP button; if you can't see the button, look in the browser's extensions menu, and reinstall if it still won't start. It doesn't run in Firefox.",
  },
  {
    question: "Can you use Teleparty on Crunchyroll on a phone?",
    answer:
      "On Android, Teleparty's FAQ lists Crunchyroll as a premium service in the app, so it needs a Premium subscription. Its general mobile answer names only Netflix, Disney+, Hulu and HBO Max, so on iPhone use a computer instead.",
  },
  {
    question: "Is there a free alternative to Teleparty for Crunchyroll?",
    answer:
      "AniDachi hosts Crunchyroll on its Free plan in desktop Chrome: 30 minutes a day for up to 4 people, with voice and video calls included, and friends join free. Plus and Pro remove the daily limit.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "how-to", label: "How to use Teleparty on Crunchyroll", level: 2 },
  { id: "free", label: "Is Teleparty free on Crunchyroll?", level: 2 },
  { id: "accounts", label: "Does everyone need Crunchyroll?", level: 2 },
  { id: "not-working", label: "Teleparty not working on Crunchyroll", level: 2 },
  { id: "compare", label: "Teleparty vs AniDachi on Crunchyroll", level: 2 },
  { id: "sources", label: "Sources", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function TelepartyCrunchyrollPage() {
  return (
    <>
      <HowToJsonLd
        name="How to use Teleparty on Crunchyroll"
        description="Install Teleparty and get Premium, open the episode on Crunchyroll and click the red TP button to start a party."
        steps={steps}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Supported streaming services", url: "/watch-party-app" },
          { name: "Crunchyroll Watch Party", url: "/watch-crunchyroll-together" },
          { name: "Teleparty on Crunchyroll", url: PAGE_PATH },
        ]}
        title="Teleparty on Crunchyroll"
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-12-15"
        dateModified="2026-12-15"
        faq={faq}
        headings={tocHeadings}
        articleImage={articleImage}
        ctaCopy="guide"
        aboveFoldCta
        aboveFoldStyle="hero"
        watchroom="crunchyroll"
      >
        <SeoGuideTitle>Teleparty on Crunchyroll: Does It Work?</SeoGuideTitle>
        <h2 id="answer" className="scroll-mt-24">
          Short answer
        </h2>
        <SeoGuideAnswer>
          <p>
            <strong>
              Yes, Teleparty works on Crunchyroll, but only with Teleparty Premium:
              Crunchyroll is one of its premium services, so the host has to pay.
              Guests join free, and everyone needs their own Crunchyroll account.
            </strong>{" "}
            For a free Crunchyroll watch party with calls in desktop Chrome, AniDachi
            works on its Free plan; see{" "}
            <Link href="/watch-crunchyroll-together">Crunchyroll watch party</Link> for
            every option.
          </p>
        </SeoGuideAnswer>

        <h2 id="how-to" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to use Teleparty on Crunchyroll
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          These steps follow Teleparty&apos;s own Crunchyroll page and support FAQ.
          Friends install the extension too, then join from the link the host
          shares.
        </p>
        <SeoGuideSteps steps={steps} />

        <h2 id="free" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Is Teleparty free on Crunchyroll?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          No, not for the host. Teleparty&apos;s free version covers Netflix, Disney+,
          Hulu, Amazon, YouTube and HBO Max. Crunchyroll sits with Paramount+ and
          ESPN+ on its list of premium services, and voice and video chat are Premium
          features too.
        </p>
        <p className="mb-8 leading-relaxed text-ani-muted">
          On 15 December 2026, Premium cost $6.59 a month or $47.88 a year ($3.99 a
          month) on Teleparty&apos;s support page, with a 7-day free trial on the annual
          plan only. Guests can join a Premium host&apos;s Crunchyroll party with the
          free version. For Teleparty&apos;s tiers and privacy, read{" "}
          <Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>.
        </p>

        <h2 id="accounts" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Does everyone need Crunchyroll?
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Yes. Teleparty syncs each person&apos;s own player, so every viewer needs
          access to Crunchyroll and the same episode in their country. Teleparty&apos;s
          FAQ says a shared account can work only if its plan lets several people watch
          at the same time. Sharing one login is a poor fit for a group; see{" "}
          <Link href="/guides/how-to-watch-crunchyroll-with-friends-without-account-sharing">
            watching Crunchyroll with friends without account sharing
          </Link>
          .
        </p>

        <h2 id="not-working" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty not working on Crunchyroll?
        </h2>
        <SeoGuideBulletList
          items={[
            {
              title: "The host doesn't have Premium",
              body: "Crunchyroll is a premium service on Teleparty, so a free host can't start the party. Check the host's plan first.",
            },
            {
              title: "The TP button won't start the party",
              body: "Teleparty's FAQ says to be signed in, on your main profile, with the episode playing, then click the red TP button. If you can't see it, open the browser's extensions menu and pin it.",
            },
            {
              title: "It still won't work",
              body: "Teleparty's FAQ suggests uninstalling and reinstalling the extension to get the latest version, then emailing team@teleparty.com. It runs in Chrome, Edge, Safari and Opera, not Firefox.",
            },
            {
              title: "A friend can't play the episode",
              body: "Crunchyroll's catalog differs by country. Pick an episode everyone can open before the night.",
            },
          ]}
        />
        <p className="mb-8 leading-relaxed text-ani-muted">
          Any Crunchyroll party drifting out of sync? See{" "}
          <Link href="/guides/crunchyroll-watch-party-not-working">
            Crunchyroll watch party not working
          </Link>
          .
        </p>

        <h2 id="compare" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty vs AniDachi on Crunchyroll
        </h2>
        <ResponsiveCompareTable
          columns={[
            { id: "teleparty", label: "Teleparty" },
            { id: "anidachi", label: "AniDachi", highlight: true },
          ]}
          rows={[
            { feature: "Host a Crunchyroll party", values: { teleparty: "Premium only", anidachi: "Free plan works" } },
            { feature: "Voice and video calls", values: { teleparty: "Premium only", anidachi: "Included in rooms" } },
            { feature: "Cost to host", values: { teleparty: "$6.59/mo or $47.88/yr", anidachi: PRICING_FREE_TIER_TABLE } },
            { feature: "Guests", values: { teleparty: "Join free", anidachi: "Join free" } },
            {
              feature: "People per party",
              values: { teleparty: "Up to 1,000+", anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)` },
            },
            { feature: "Where it runs", values: { teleparty: "Chrome, Edge, Safari, Opera; Android app", anidachi: "Desktop Chrome" } },
          ]}
        />
        <p className="mb-8 leading-relaxed text-ani-muted">
          Pick Teleparty if your group is very large, someone uses a browser other
          than Chrome, or the host already pays for Premium. Pick AniDachi if you want
          to host Crunchyroll free, with calls in the room. It&apos;s a{" "}
          <Link href="/">watch party app</Link> that also runs Netflix, Prime Video,
          Disney+ and more in the same room. Everyone on an iPhone or iPad? Crunchyroll&apos;s
          own SharePlay support is covered in{" "}
          <Link href="/watch-crunchyroll-together#quick-answers">does Crunchyroll have a watch party</Link>.
        </p>

        <h2 id="sources" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Sources
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Teleparty details checked 15 Dec 2026:{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
            </span>
          ))}
          . AniDachi is not affiliated with Teleparty or Crunchyroll.
        </p>

        <SeoGuideRelated
          links={[
            { href: "/watch-crunchyroll-together", label: "Crunchyroll watch party" },
            { href: "/guides/is-teleparty-free", label: "Is Teleparty free and safe?" },
            { href: "/guides/best-teleparty-alternatives-for-anime", label: "Best Teleparty alternatives" },
            { href: "/guides/crunchyroll-watch-party-with-discord", label: "Crunchyroll on Discord" },
            { href: "/guides/teleparty-prime-video", label: "Teleparty on Prime Video" },
            { href: "/guides/teleparty-hbo-max", label: "Teleparty on HBO Max" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
