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
 * Teleparty on HBO Max (ANI-96, built 3 Dec 2026), the HBO Max hub's Teleparty page, built like
 * /guides/teleparty-prime-video. Owns "teleparty for hbo max" and "teleparty hbo max"; the hub keeps
 * a short Teleparty section and links here. Teleparty facts from its support FAQ, read 3 Dec 2026.
 * AniDachi's HBO Max facts are the owner's (28 Nov 2026): hbomax.com only, any plan, ads included.
 * Re-check before 3 Jan 2027.
 */
const PAGE_PATH = "/guides/teleparty-hbo-max";
const PAGE_TITLE = "Teleparty for HBO Max: How to Use It, Free vs Premium";
const PAGE_DESCRIPTION =
  "Teleparty works on HBO Max for free, with synced playback and text chat; calls need Premium. How to start a Teleparty HBO Max party, fixes and limits.";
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
  { href: "https://www.teleparty.com/support", label: "Teleparty support FAQ" },
  { href: "https://www.teleparty.com/premium", label: "Teleparty Premium page" },
  {
    href: "https://help.hbomax.com/us/Answer/Detail/000002582",
    label: "HBO Max help: Use SharePlay to watch HBO Max together",
  },
];

const steps = [
  {
    name: "Install Teleparty on a computer",
    text: "Add the Teleparty extension to Chrome, Edge, Safari or Opera. Teleparty's FAQ says it isn't available for Firefox.",
  },
  {
    name: "Play the title on HBO Max",
    text: "Sign in to your own HBO Max account, use your main profile, and start the movie or episode so it's playing.",
  },
  {
    name: "Click the red TP button and share the link",
    text: "The Teleparty icon turns red when it detects the video. Click it to start the party, then use the share icon in the chat to copy the party link for your friends.",
  },
];

const faq = [
  {
    question: "Does Teleparty work with HBO Max?",
    answer:
      "Yes. Teleparty's support FAQ lists HBO Max among the services its free version can host, with synced playback and text chat. Voice and video chat need Teleparty Premium. Everyone in the party needs their own access to HBO Max.",
  },
  {
    question: "Is Teleparty free on HBO Max?",
    answer:
      "Hosting and joining an HBO Max party is free. Teleparty Premium, which adds voice and video chat, cost $6.59 a month or $47.88 a year on Teleparty's website when we checked on 3 December 2026. Guests can hear and see Premium users without paying, but only Premium users can turn on their own camera and microphone.",
  },
  {
    question: "Why is Teleparty not working on HBO Max?",
    answer:
      "Teleparty's FAQ says to check that you're signed in, on your main profile, and that a title is actually playing, so the TP button can detect it. If it still won't start, uninstall and reinstall the extension to get the latest version. It isn't available for Firefox.",
  },
  {
    question: "Can you use Teleparty on HBO Max on a phone?",
    answer:
      "Yes. Teleparty's FAQ says its iPhone and Android apps support HBO Max, as well as Netflix, Disney+ and Hulu. It isn't available on smart TVs or game consoles yet.",
  },
  {
    question: "Does HBO Max have its own watch party?",
    answer:
      "Only through Apple's SharePlay, which needs Apple devices and an ad-free plan. On a computer, or on a plan with ads, use a sync extension such as Teleparty or AniDachi.",
  },
  {
    question: "Is there a Teleparty alternative for HBO Max with calls?",
    answer:
      "AniDachi syncs HBO Max in desktop Chrome with voice and video calls included in every room, on any plan including plans with ads. Friends join free.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "how-to", label: "How to use Teleparty on HBO Max", level: 2 },
  { id: "free", label: "Is Teleparty free on HBO Max?", level: 2 },
  { id: "accounts", label: "Does everyone need HBO Max?", level: 2 },
  { id: "not-working", label: "Teleparty not working on HBO Max", level: 2 },
  { id: "compare", label: "Teleparty vs AniDachi on HBO Max", level: 2 },
  { id: "sources", label: "Sources", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function TelepartyHboMaxPage() {
  return (
    <>
      <HowToJsonLd
        name="How to use Teleparty on HBO Max"
        description="Install Teleparty on a computer, play the title on HBO Max and click the red TP button to start a party."
        steps={steps}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Supported streaming services", url: "/watch-party-app" },
          { name: "HBO Max Watch Party", url: "/hbo-max-watch-party" },
          { name: "Teleparty on HBO Max", url: PAGE_PATH },
        ]}
        title="Teleparty on HBO Max"
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-12-03"
        dateModified="2026-12-03"
        faq={faq}
        headings={tocHeadings}
        articleImage={articleImage}
        ctaCopy="guide"
        aboveFoldCta
        aboveFoldStyle="hero"
        watchroom="hbo_max"
      >
        <SeoGuideTitle>Teleparty on HBO Max: How It Works</SeoGuideTitle>
        <h2 id="answer" className="scroll-mt-24">
          Short answer
        </h2>
        <SeoGuideAnswer>
          <p>
            <strong>
              Yes, Teleparty works on HBO Max, and it&apos;s free to host: Teleparty
              HBO Max parties get synced playback and text chat in a desktop browser
              or the phone app. Voice and video chat need Teleparty Premium, and
              everyone needs their own HBO Max access.
            </strong>{" "}
            HBO Max&apos;s own option is Apple&apos;s SharePlay, which needs Apple
            devices and an ad-free plan; see{" "}
            <Link href="/hbo-max-watch-party">HBO Max watch party</Link> for every
            option.
          </p>
        </SeoGuideAnswer>

        <h2 id="how-to" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to use Teleparty on HBO Max
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          These steps follow Teleparty&apos;s own support FAQ. Each friend installs
          Teleparty, opens the party link the host shares, and clicks the red TP
          button to join the chat.
        </p>
        <SeoGuideSteps steps={steps} />

        <h2 id="free" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Is Teleparty free on HBO Max?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Yes for the basics. Teleparty&apos;s FAQ lists HBO Max with Netflix,
          Disney+, Hulu, Amazon and YouTube as services the free version can host,
          with video sync and text chat. Voice and video chat are Premium features:
          only Premium users can turn on their camera and microphone, though everyone
          in the party can see and hear them.
        </p>
        <p className="mb-8 leading-relaxed text-ani-muted">
          On 3 December 2026, Premium cost $6.59 a month or $47.88 a year on
          Teleparty&apos;s website, with a 7-day free trial on the annual plan only.
          For the full picture, read{" "}
          <Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>.
        </p>

        <h2 id="accounts" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Does everyone need HBO Max?
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Yes. Teleparty syncs each person&apos;s own player, so every viewer needs
          access to HBO Max and the same title in their country. Teleparty&apos;s FAQ
          says a shared account can work only if its plan lets several people watch
          at the same time. With friends in other countries, check that the title is
          available to everyone before the night.
        </p>

        <h2 id="not-working" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty not working on HBO Max?
        </h2>
        <SeoGuideBulletList
          items={[
            {
              title: "The TP button stays grey",
              body: "Teleparty only lights up when a title is playing. Start the movie or episode, make sure you're signed in and on your main profile, then click the button again.",
            },
            {
              title: "You can't find the TP button",
              body: "Open the puzzle-piece extensions menu in your browser and pin Teleparty. If it isn't there, reinstall it.",
            },
            {
              title: "It still won't start",
              body: "Teleparty's FAQ suggests uninstalling and reinstalling the extension to get the latest version. It runs in Chrome, Edge, Safari and Opera, not Firefox.",
            },
            {
              title: "A friend can't play the title",
              body: "HBO Max catalogs differ by country. Pick a title everyone can open before the night.",
            },
          ]}
        />

        <h2 id="compare" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty vs AniDachi on HBO Max
        </h2>
        <ResponsiveCompareTable
          columns={[
            { id: "teleparty", label: "Teleparty" },
            { id: "anidachi", label: "AniDachi", highlight: true },
          ]}
          rows={[
            { feature: "Synced playback and text chat", values: { teleparty: "Free", anidachi: "yes" } },
            { feature: "Voice and video calls", values: { teleparty: "Premium only", anidachi: "Included in rooms" } },
            { feature: "Cost to host", values: { teleparty: "Free tier; Premium $6.59/mo", anidachi: PRICING_FREE_TIER_TABLE } },
            {
              feature: "People per party",
              values: { teleparty: "Up to 1,000+", anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)` },
            },
            { feature: "Where it runs", values: { teleparty: "Chrome, Edge, Safari, Opera; phone apps", anidachi: "Desktop Chrome" } },
            { feature: "Plans with ads", values: { teleparty: "Not listed", anidachi: "In sync on any plan, ads included" } },
          ]}
        />
        <p className="mb-8 leading-relaxed text-ani-muted">
          Pick Teleparty for a very large party, phones or a browser other than Chrome.
          Pick AniDachi if you want calls in every room without paying for them. It is a{" "}
          <Link href="/">watch party app</Link> that also runs Netflix, Disney+, Prime
          Video and more in the same room. Talking on Discord instead? See{" "}
          <Link href="/guides/how-to-stream-hbo-max-on-discord">how to stream HBO Max on Discord</Link>.
        </p>

        <h2 id="sources" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Sources
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Teleparty and HBO Max details checked 3 Dec 2026:{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
            </span>
          ))}
          . AniDachi is not affiliated with Teleparty or HBO Max.
        </p>

        <SeoGuideRelated
          links={[
            { href: "/hbo-max-watch-party", label: "HBO Max watch party" },
            { href: "/guides/is-teleparty-free", label: "Is Teleparty free and safe?" },
            { href: "/guides/best-teleparty-alternatives-for-anime#hbo-max", label: "Teleparty alternatives for HBO Max" },
            { href: "/guides/how-to-stream-hbo-max-on-discord", label: "How to stream HBO Max on Discord" },
            { href: "/guides/teleparty-disney-plus", label: "Teleparty on Disney+ and Hulu" },
            { href: "/guides/teleparty-prime-video", label: "Teleparty on Amazon Prime Video" },
            { href: "/guides/teleparty-crunchyroll", label: "Teleparty on Crunchyroll" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
