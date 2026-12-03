import type { ReactNode } from "react";
import Link from "next/link";
import { HowToJsonLd } from "@/components/json-ld";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import {
  SeoGuideAnswer,
  SeoGuideNote,
  SeoGuideRelated,
  SeoGuideSteps,
  SeoGuideTitle,
} from "@/components/seo-guide-blocks";
import { DiscordPlatformGuides } from "@/components/discord-platform-guides";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { getSeoSiteOrigin } from "@/lib/site-url";
import type { Watchroom } from "@/lib/watchroom-cta";

/**
 * Shared frame for the per-platform "How to stream <P> on Discord" guides (ANI-71 wave 2,
 * ANI-72/73/74). Each page passes its own answer, platform section, FAQ and sources, so the
 * pages share structure but not copy.
 */
export type DiscordGuideStep = { name: string; text: string };
export type DiscordGuideSource = { href: string; label: string };

export const DISCORD_SOURCES: readonly DiscordGuideSource[] = [
  {
    href: "https://support.discord.com/hc/en-us/articles/360040816151-Go-Live-and-Screen-Share",
    label: "Discord: Go Live and Screen Share",
  },
  {
    href: "https://support.discord.com/hc/en-us/articles/360058862134--Mobile-Screenshare-FAQ",
    label: "Discord: Mobile Screenshare FAQ",
  },
];

export function DiscordStreamGuide({
  path,
  platform,
  watchroom,
  hubPath,
  hubLabel,
  h1,
  title,
  description,
  datePublished,
  dateModified,
  answer,
  whyBlack,
  platformSection,
  steps,
  stepsIntro,
  compareRows,
  mobile,
  faq,
  sources,
  checkedNote,
  notAffiliated,
  related,
}: {
  path: string;
  /** Short brand name, e.g. "Disney+". */
  platform: string;
  /** The platform's watchroom: names it in the hub-style install block (ANI-64). */
  watchroom: Watchroom;
  hubPath: string;
  hubLabel: string;
  h1: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  answer: ReactNode;
  whyBlack: ReactNode;
  platformSection: { id: string; heading: string; body: ReactNode };
  steps: readonly DiscordGuideStep[];
  stepsIntro: ReactNode;
  compareRows: { feature: string; share: string; own: string }[];
  mobile: ReactNode;
  faq: { question: string; answer: string }[];
  sources: readonly DiscordGuideSource[];
  checkedNote: string;
  notAffiliated: string;
  related: { href: string; label: string }[];
}) {
  const articleImage = `${getSeoSiteOrigin()}/opengraph-image.png`;
  const headings: TocHeading[] = [
    { id: "answer", label: "Short answer", level: 2 },
    { id: "why-black", label: `Why ${platform} goes black`, level: 2 },
    { id: "watch-together", label: "Watch together instead", level: 2 },
    { id: platformSection.id, label: platformSection.heading, level: 2 },
    { id: "compare", label: "Screen share vs own accounts", level: 2 },
    { id: "mobile", label: `${platform} on Discord mobile`, level: 2 },
    { id: "sources", label: "Sources", level: 2 },
    { id: "faq", label: "FAQ", level: 2 },
  ];
  return (
    <>
      <HowToJsonLd
        name={`How to watch ${platform} together on Discord without screen share`}
        description={`Keep Discord for voice and have each person play the same ${platform} title on their own account, kept in sync.`}
        steps={[...steps]}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: hubLabel, url: hubPath },
          { name: `Stream ${platform} on Discord`, url: path },
        ]}
        title={title}
        description={description}
        url={path}
        datePublished={datePublished}
        dateModified={dateModified}
        faq={faq}
        headings={headings}
        articleImage={articleImage}
        ctaCopy="guide"
        aboveFoldCta
        aboveFoldStyle="hero"
        watchroom={watchroom}
      >
        <SeoGuideTitle>{h1}</SeoGuideTitle>
        <h2 id="answer" className="scroll-mt-24">
          Short answer
        </h2>
        <SeoGuideAnswer>
          <p>{answer}</p>
        </SeoGuideAnswer>

        <h2 id="why-black" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Why {platform} shows a black screen on Discord
        </h2>
        {whyBlack}
        <SeoGuideNote>
          Even when a share shows a picture, it is one person&apos;s upload: a
          standard Go Live stream is capped at 720p and 30 fps (Nitro raises
          that), viewers see an encoded copy a little behind, and only the streamer
          can pause or skip.
        </SeoGuideNote>

        <h2 id="watch-together" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Watch together instead: voice in Discord, video on your own account
        </h2>
        {stepsIntro}
        <SeoGuideSteps steps={[...steps]} />

        <h2 id={platformSection.id} className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          {platformSection.heading}
        </h2>
        {platformSection.body}

        <h2 id="compare" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Discord screen share vs watching on your own accounts
        </h2>
        <ResponsiveCompareTable
          columns={[
            { id: "share", label: "Discord screen share" },
            { id: "own", label: "Discord voice + own accounts", highlight: true },
          ]}
          rows={compareRows.map((row) => ({ feature: row.feature, values: { share: row.share, own: row.own } }))}
        />

        <h2 id="mobile" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          How to stream {platform} on Discord mobile
        </h2>
        {mobile}

        <h2 id="sources" className="mt-10 scroll-mt-24 text-2xl font-bold text-ani-text">
          Sources
        </h2>
        <p className="mb-8 leading-relaxed text-ani-muted">
          {checkedNote}{" "}
          {sources.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : null}
              <a href={source.href} target="_blank" rel="noopener noreferrer">
                {source.label}
              </a>
            </span>
          ))}
          . {notAffiliated}
        </p>

        <p className="mb-6 leading-relaxed text-ani-muted">
          The setup for every service is in{" "}
          <Link href="/discord-watch-party">Discord watch party</Link>.
        </p>
        <SeoGuideRelated links={related} />
        <DiscordPlatformGuides current={path} />
      </SeoPageLayout>
    </>
  );
}
