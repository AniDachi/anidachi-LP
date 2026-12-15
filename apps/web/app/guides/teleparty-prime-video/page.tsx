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
 * Teleparty on Prime Video (ANI-52 wave 3, built 30 Nov 2026). Owns "teleparty amazon prime" and
 * "teleparty prime video"; the Prime Video hub keeps a short Teleparty section and links here.
 * Teleparty facts are from its support FAQ and App Store listings, read 30 Nov 2026. AniDachi's
 * Prime Video facts are the owner's (28 Nov 2026). Re-check before 30 Dec 2026.
 */
const PAGE_PATH = "/guides/teleparty-prime-video";
const PAGE_TITLE = "Teleparty Amazon Prime: How to Use It on Prime Video";
const PAGE_DESCRIPTION =
  "Teleparty works on Amazon Prime Video for free, with synced playback and text chat; calls need Premium. How to start it, fixes and Teleparty Prime Video limits.";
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
  { href: "https://apps.apple.com/us/app/id1620026075", label: "Teleparty iPhone and iPad App Store listing" },
  { href: "https://www.primevideo.com/help?nodeId=G202095500", label: "Prime Video Usage Rules" },
];

const steps = [
  {
    name: "Install Teleparty on a computer",
    text: "Add the Teleparty extension to Chrome, Edge or Safari. Teleparty's FAQ says it isn't available for Firefox.",
  },
  {
    name: "Play the title on Prime Video",
    text: "Sign in to your own Amazon account, use your main profile, and start the movie or episode so it's playing.",
  },
  {
    name: "Click the red TP button",
    text: "The Teleparty icon turns red when it detects the video. Click it to start the party, then share the party link with your friends.",
  },
];

const faq = [
  {
    question: "Does Teleparty work with Amazon Prime?",
    answer:
      "Yes. Teleparty's support FAQ lists Amazon among the services its free version can host, with synced playback and text chat. Voice and video chat need Teleparty Premium. Everyone in the party needs their own access to Prime Video.",
  },
  {
    question: "Is Teleparty free on Prime Video?",
    answer:
      "Hosting and joining a Prime Video party is free. Teleparty Premium, which adds voice and video chat, cost $6.59 a month or $47.88 a year on Teleparty's website when we checked on 30 November 2026. Guests don't need Premium to join a Premium party.",
  },
  {
    question: "Why is Teleparty not working on Amazon Prime?",
    answer:
      "Teleparty's FAQ says to check that you're signed in, on your main profile, and that a title is actually playing, so the TP button can detect it. If it still won't start, reinstall the extension. It isn't available for Firefox.",
  },
  {
    question: "Can you use Teleparty on Prime Video on a phone?",
    answer:
      "Teleparty's FAQ gives two answers. Its Android section lists Prime Video among the app's free services, but its general mobile answer names only Netflix, Disney+, Hulu and HBO Max. Test it on your phone before a planned night, or use a computer.",
  },
  {
    question: "Do my friends need Prime Video for a Teleparty?",
    answer:
      "Yes. Teleparty's FAQ says each participant needs access to an account for the service. A shared account can work only if its plan allows several people to watch at once, and Prime Video's Usage Rules allow the same title on no more than two devices at a time.",
  },
  {
    question: "Is there a Teleparty alternative for Prime Video with calls?",
    answer:
      "AniDachi syncs Prime Video in desktop Chrome with voice and video calls included in every room, stays in sync through ads, and works with rentals and Prime Video Channels. Friends join free.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "how-to", label: "How to use Teleparty on Amazon Prime", level: 2 },
  { id: "free", label: "Is Teleparty free on Prime Video?", level: 2 },
  { id: "accounts", label: "Does everyone need Prime Video?", level: 2 },
  { id: "not-working", label: "Teleparty not working on Prime Video", level: 2 },
  { id: "compare", label: "Teleparty vs AniDachi on Prime Video", level: 2 },
  { id: "sources", label: "Sources", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function TelepartyPrimeVideoPage() {
  return (
    <>
      <HowToJsonLd
        name="How to use Teleparty on Amazon Prime Video"
        description="Install Teleparty on a computer, play the title on Prime Video and click the red TP button to start a party."
        steps={steps}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Supported streaming services", url: "/watch-party-app" },
          { name: "Prime Video Watch Party", url: "/prime-video-watch-party" },
          { name: "Teleparty on Prime Video", url: PAGE_PATH },
        ]}
        title="Teleparty on Amazon Prime Video"
        description={PAGE_DESCRIPTION}
        url={PAGE_PATH}
        datePublished="2026-11-30"
        dateModified="2026-11-30"
        faq={faq}
        headings={tocHeadings}
        articleImage={articleImage}
        ctaCopy="guide"
        aboveFoldCta
        aboveFoldStyle="hero"
        watchroom="prime_video"
      >
        <SeoGuideTitle>Teleparty on Amazon Prime Video: How It Works</SeoGuideTitle>
        <h2 id="answer" className="scroll-mt-24">
          Short answer
        </h2>
        <SeoGuideAnswer>
          <p>
            <strong>
              Yes, Teleparty works on Amazon Prime Video, and it&apos;s free to host:
              Teleparty Amazon Prime parties get synced playback and text chat in a
              desktop browser. Voice and video chat need Teleparty Premium, and
              everyone needs their own Prime Video access.
            </strong>{" "}
            Amazon removed its own Watch Party in 2024, so a sync extension is the way
            to watch together now; see{" "}
            <Link href="/prime-video-watch-party">Prime Video watch party</Link> for
            every option.
          </p>
        </SeoGuideAnswer>

        <h2 id="how-to" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to use Teleparty on Amazon Prime
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          These steps follow Teleparty&apos;s own support FAQ. Each friend does the
          first two steps, then joins from the link the host shares.
        </p>
        <SeoGuideSteps steps={steps} />

        <h2 id="free" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Is Teleparty free on Prime Video?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Yes for the basics. Teleparty&apos;s FAQ lists Amazon with Netflix, Disney+,
          Hulu, YouTube and HBO Max as services the free version can host, with video
          sync and text chat. Voice and video chat are Premium features.
        </p>
        <p className="mb-8 leading-relaxed text-ani-muted">
          On 30 November 2026, Premium cost $6.59 a month or $47.88 a year on
          Teleparty&apos;s website, with a 7-day free trial on the annual plan only. The
          iPhone App Store listed $6.59 a month or $49.99 a year, so check the price
          where you pay. Guests can join a Premium host&apos;s party without Premium.
          For the full picture, read{" "}
          <Link href="/guides/is-teleparty-free">is Teleparty free and safe</Link>.
        </p>

        <h2 id="accounts" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Does everyone need Prime Video?
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Yes. Teleparty syncs each person&apos;s own player, so every viewer needs
          access to Prime Video and the same title in their country. Teleparty&apos;s
          FAQ says a shared account can work if its plan lets several people watch at
          once. Prime Video&apos;s Usage Rules allow up to three streams on one Amazon
          account, but the same title on no more than two devices, so a third friend
          watching that title needs their own access.
        </p>

        <h2 id="not-working" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty not working on Prime Video?
        </h2>
        <SeoGuideBulletList
          items={[
            {
              title: "The TP button stays grey",
              body: "Teleparty only lights up when a title is playing. Start the movie or episode, make sure you're signed in and on your main profile, then click the button again.",
            },
            {
              title: "It still won't start",
              body: "Teleparty's FAQ suggests reinstalling the extension. It runs in Chrome, Edge and Safari, not Firefox.",
            },
            {
              title: "A friend can't play the title",
              body: "Prime Video catalogs differ by country, and rentals belong to one account. Pick a title everyone can open before the night.",
            },
            {
              title: "On a phone",
              body: "Teleparty's Android section lists Prime Video, but its general mobile answer doesn't. If the app doesn't offer Prime Video, use a computer.",
            },
          ]}
        />

        <h2 id="compare" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty vs AniDachi on Prime Video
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
            { feature: "Where it runs", values: { teleparty: "Chrome, Edge, Safari; phone apps", anidachi: "Desktop Chrome" } },
            { feature: "Ads, rentals and Channels", values: { teleparty: "Not listed", anidachi: "In sync through ads; rentals and Channels work" } },
          ]}
        />
        <p className="mb-8 leading-relaxed text-ani-muted">
          Pick Teleparty for a very large party, phones or a browser other than Chrome.
          Pick AniDachi if you want calls in every room without paying for them. It is a{" "}
          <Link href="/">watch party app</Link> that also runs Netflix, Disney+, HBO Max
          and more in the same room. Talking on Discord instead? See{" "}
          <Link href="/guides/how-to-stream-prime-video-on-discord">how to stream Prime Video on Discord</Link>.
        </p>

        <h2 id="sources" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Sources
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Teleparty and Prime Video details checked 30 Nov 2026:{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
            </span>
          ))}
          . AniDachi is not affiliated with Teleparty, Amazon or Prime Video.
        </p>

        <SeoGuideRelated
          links={[
            { href: "/prime-video-watch-party", label: "Prime Video watch party" },
            { href: "/guides/is-teleparty-free", label: "Is Teleparty free and safe?" },
            { href: "/guides/best-teleparty-alternatives-for-anime", label: "Best Teleparty alternatives" },
            { href: "/guides/how-to-stream-prime-video-on-discord", label: "How to stream Prime Video on Discord" },
            { href: "/guides/teleparty-hbo-max", label: "Teleparty on HBO Max" },
            { href: "/guides/teleparty-disney-plus", label: "Teleparty on Disney+ and Hulu" },
            { href: "/guides/teleparty-crunchyroll", label: "Teleparty for Crunchyroll" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
