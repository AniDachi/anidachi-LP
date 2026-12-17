import Link from "next/link";
import { HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { homePlatforms } from "@/lib/home-platforms";
import { localizedPath } from "@/lib/hreflang";
import type { ReactNode } from "react";
import { SUPPORTED_PLATFORMS, platformGuidePath } from "@/lib/product-facts";

export function PlatformLinks({ current, locale, hulu }: { current?: string; locale: "es" | "fr" | "it" | "ko" | "pt-BR"; hulu: string }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {SUPPORTED_PLATFORMS.filter((platform) => platform.hubPath !== current).map((platform) => (
        <li key={platform.id}>
          <Link href={localizedPath(platformGuidePath(platform), locale)}>
            {platform.id === "hulu" ? hulu : platform.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export type WatchGuideProps = {
  en: string;
  title: string;
  description: string;
  platform?: string;
  answer: string;
  player: string;
  troubleshooting: string;
  question: string;
  detail: string;
};

export function WatchGuideLayout({
  guide: { en, title, description, platform, answer, question, detail },
  locale, home, steps, faq, headings, children,
}: {
  guide: WatchGuideProps;
  locale: "es" | "fr" | "it" | "ko" | "pt-BR";
  home: string;
  steps: { name: string; text: string }[];
  faq: { question: string; answer: string }[];
  headings: { id: string; label: string; title?: string }[];
  children: ReactNode;
}) {
  const url = localizedPath(en, locale);
  return (
    <>
      <HowToJsonLd name={title} description={description} steps={steps} />
      <HubLandingLayout
        locale={locale}
        url={url}
        title={title}
        h1={title}
        description={description}
        heroLead={description}
        heroWorksOn={platform ? [platform, ...homePlatforms.filter((name) => name !== platform)] : homePlatforms}
        breadcrumbs={[{ name: home, url: localizedPath("/", locale) }, { name: title, url }]}
        datePublished="2026-12-17"
        dateModified="2026-12-17"
        answer={answer}
        steps={{ id: headings[0].id, heading: headings[0].title ?? headings[0].label, items: steps }}
        headings={headings.map(({ id, label }) => ({ id, label, level: 2 }))}
        faq={[{ question, answer: detail }, ...faq]}
      >
        {children}
      </HubLandingLayout>
    </>
  );
}
