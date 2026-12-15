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
 * Teleparty on Disney+ and Hulu (ANI-97, built 3 Dec 2026), built like /guides/teleparty-prime-video.
 * Owns "teleparty disney plus" and "hulu teleparty"; the Disney+ and Hulu hubs keep a short Teleparty
 * mention and link here. Teleparty facts from its support FAQ, read 3 Dec 2026. Hulu titles play
 * inside Disney+ (owner, 28 Nov 2026): never send people to hulu.com. We have not tested Teleparty on
 * Hulu titles inside Disney+, so the page doesn't claim it. Re-check before 3 Jan 2027.
 */
const PAGE_PATH = "/guides/teleparty-disney-plus";
const PAGE_TITLE = "Teleparty Disney Plus and Hulu: How to Use It, Free vs Premium";
const PAGE_DESCRIPTION =
  "Teleparty works on Disney Plus and Hulu for free, with synced playback and text chat; calls need Premium. How to start a party, where Hulu plays, and fixes.";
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
    href: "https://www.techradar.com/streaming/disney-plus-just-removed-one-of-its-best-friends-and-family-focused-features",
    label: "TechRadar: Disney+ removes GroupWatch",
  },
  {
    href: "https://www.tvinsider.com/1243201/when-is-hulu-shutting-down-2026/",
    label: "TV Insider: Hulu and Disney+ app merge",
  },
];

const steps = [
  {
    name: "Install Teleparty on a computer",
    text: "Add the Teleparty extension to Chrome, Edge, Safari or Opera. Teleparty's FAQ says it isn't available for Firefox.",
  },
  {
    name: "Play the title on Disney+",
    text: "Sign in to your own Disney+ account, use your main profile, and start the movie or episode so it's playing.",
  },
  {
    name: "Click the red TP button and share the link",
    text: "The Teleparty icon turns red when it detects the video. Click it to start the party, then use the share icon in the chat to copy the party link for your friends.",
  },
];

const faq = [
  {
    question: "Does Teleparty work with Disney Plus?",
    answer:
      "Yes. Teleparty's support FAQ lists Disney+ among the services its free version can host, with synced playback and text chat. Voice and video chat need Teleparty Premium. Everyone in the party needs their own Disney+ access.",
  },
  {
    question: "Does Teleparty work with Hulu?",
    answer:
      "Teleparty's FAQ lists Hulu as a free service too. Hulu titles now play inside the Disney+ app, and we haven't tested Teleparty on them there, so try it on the title before the night.",
  },
  {
    question: "Is Teleparty free on Disney Plus?",
    answer:
      "Hosting and joining a Disney+ party is free. Teleparty Premium, which adds voice and video chat, cost $6.59 a month or $47.88 a year on Teleparty's website when we checked on 3 December 2026. Guests can hear and see Premium users without paying, but only Premium users can turn on their own camera and microphone.",
  },
  {
    question: "Why is Teleparty not working on Disney Plus?",
    answer:
      "Teleparty's FAQ says to check that you're signed in, on your main profile, and that a title is actually playing, so the TP button can detect it. If it still won't start, uninstall and reinstall the extension to get the latest version. It isn't available for Firefox.",
  },
  {
    question: "Can you use Teleparty on Disney Plus on a phone?",
    answer:
      "Yes. Teleparty's FAQ says its phone apps support Disney+, Netflix, Hulu and HBO Max, though its Android list names Disney+ and not Hulu. It isn't available on smart TVs or game consoles yet.",
  },
  {
    question: "Does Disney Plus still have GroupWatch?",
    answer:
      "No. Disney+ removed GroupWatch on 18 September 2023 and it hasn't come back, so a sync extension such as Teleparty or AniDachi is the way to watch Disney+ together now.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "how-to", label: "How to use Teleparty on Disney+", level: 2 },
  { id: "hulu", label: "Teleparty and Hulu", level: 2 },
  { id: "free", label: "Is Teleparty free on Disney+?", level: 2 },
  { id: "accounts", label: "Does everyone need Disney+?", level: 2 },
  { id: "not-working", label: "Teleparty not working on Disney+", level: 2 },
  { id: "compare", label: "Teleparty vs AniDachi on Disney+ and Hulu", level: 2 },
  { id: "sources", label: "Sources", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function TelepartyDisneyPlusPage() {
  return (
    <>
      <HowToJsonLd
        name="How to use Teleparty on Disney Plus"
        description="Install Teleparty on a computer, play the title on Disney+ and click the red TP button to start a party."
        steps={steps}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Supported streaming services", url: "/watch-party-app" },
          { name: "Disney Plus Watch Party", url: "/disney-plus-watch-party" },
          { name: "Teleparty on Disney+ and Hulu", url: PAGE_PATH },
        ]}
        title="Teleparty on Disney+ and Hulu"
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
        watchroom="disney_plus"
      >
        <SeoGuideTitle>Teleparty on Disney Plus and Hulu: How It Works</SeoGuideTitle>
        <h2 id="answer" className="scroll-mt-24">
          Short answer
        </h2>
        <SeoGuideAnswer>
          <p>
            <strong>
              Yes, Teleparty works on Disney Plus, and it&apos;s free to host: a
              Teleparty Disney Plus party gets synced playback and text chat in a
              desktop browser or the phone app. Voice and video chat need Teleparty
              Premium, and everyone needs their own Disney+ access.
            </strong>{" "}
            Teleparty also lists Hulu, which now plays inside the Disney+ app. Disney+
            ended its own GroupWatch in 2023; see{" "}
            <Link href="/disney-plus-watch-party">Disney Plus watch party</Link> for
            every option.
          </p>
        </SeoGuideAnswer>

        <h2 id="how-to" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to use Teleparty on Disney+
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          These steps follow Teleparty&apos;s own support FAQ. Each friend installs
          Teleparty, opens the party link the host shares, and clicks the red TP
          button to join the chat.
        </p>
        <SeoGuideSteps steps={steps} />

        <h2 id="hulu" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty and Hulu
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Teleparty&apos;s FAQ lists Hulu with Disney+ as services its free version
          can host. Hulu&apos;s own Watch Party is gone, and Hulu titles now play in
          the Hulu section of the Disney+ app, so that is where you start the title.
          We haven&apos;t tested Teleparty on Hulu titles inside Disney+, so play one
          with a friend before the night. AniDachi syncs Hulu titles there in desktop
          Chrome; see <Link href="/hulu-watch-party">Hulu watch party</Link>.
        </p>

        <h2 id="free" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Is Teleparty free on Disney+?
        </h2>
        <p className="mb-4 leading-relaxed text-ani-muted">
          Yes for the basics. Teleparty&apos;s FAQ lists Disney+ and Hulu with
          Netflix, Amazon, YouTube and HBO Max as services the free version can host,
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
          Does everyone need Disney+?
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Yes. Teleparty syncs each person&apos;s own player, so every viewer needs
          Disney+ and the same title in their country. For a Hulu title, everyone
          needs a plan that includes Hulu in their Disney+. Teleparty&apos;s FAQ says
          a shared account can work only if its plan lets several people watch at the
          same time.
        </p>

        <h2 id="not-working" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty not working on Disney+?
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
              title: "A friend can't open the Hulu title",
              body: "Hulu titles need a plan that includes Hulu in Disney+, and catalogs differ by country. Pick a title everyone can play before the night.",
            },
          ]}
        />

        <h2 id="compare" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Teleparty vs AniDachi on Disney+ and Hulu
        </h2>
        <ResponsiveCompareTable
          columns={[
            { id: "teleparty", label: "Teleparty" },
            { id: "anidachi", label: "AniDachi", highlight: true },
          ]}
          rows={[
            { feature: "Synced playback and text chat", values: { teleparty: "Free", anidachi: "yes" } },
            { feature: "Voice and video calls", values: { teleparty: "Premium only", anidachi: "Included in rooms" } },
            { feature: "Hulu titles in Disney+", values: { teleparty: "Hulu listed; not tested in Disney+", anidachi: "yes" } },
            { feature: "Cost to host", values: { teleparty: "Free tier; Premium $6.59/mo", anidachi: PRICING_FREE_TIER_TABLE } },
            {
              feature: "People per party",
              values: { teleparty: "Up to 1,000+", anidachi: `Up to ${FREE_ROOM} (Free), ${PLUS_ROOM} (Plus) or ${PRO_ROOM} (Pro)` },
            },
            { feature: "Where it runs", values: { teleparty: "Chrome, Edge, Safari, Opera; phone apps", anidachi: "Desktop Chrome" } },
          ]}
        />
        <p className="mb-8 leading-relaxed text-ani-muted">
          Pick Teleparty for a very large party, phones or a browser other than Chrome.
          Pick AniDachi if you want calls in every room without paying for them. It is a{" "}
          <Link href="/">watch party app</Link> that also runs Netflix, HBO Max, Prime
          Video and more in the same room. Talking on Discord instead? See{" "}
          <Link href="/guides/how-to-stream-disney-plus-on-discord">how to stream Disney Plus on Discord</Link>{" "}
          or <Link href="/guides/how-to-stream-hulu-on-discord">how to stream Hulu on Discord</Link>.
        </p>

        <h2 id="sources" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Sources
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          Teleparty, Disney+ and Hulu details checked 3 Dec 2026:{" "}
          {SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
            </span>
          ))}
          . AniDachi is not affiliated with Teleparty, Disney, Disney+ or Hulu.
        </p>

        <SeoGuideRelated
          links={[
            { href: "/disney-plus-watch-party", label: "Disney Plus watch party" },
            { href: "/hulu-watch-party", label: "Hulu watch party" },
            { href: "/guides/is-teleparty-free", label: "Is Teleparty free and safe?" },
            { href: "/guides/best-teleparty-alternatives-for-anime#disney-plus", label: "Teleparty alternatives for Disney+ and Hulu" },
            { href: "/guides/teleparty-hbo-max", label: "Teleparty on HBO Max" },
            { href: "/guides/teleparty-prime-video", label: "Teleparty on Amazon Prime Video" },
            { href: "/guides/teleparty-crunchyroll", label: "Does Teleparty work with Crunchyroll?" },
          ]}
        />
      </SeoPageLayout>
    </>
  );
}
