import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";

export const metadata: Metadata = {
  title: { absolute: "About AniDachi" },
  description:
    "Who operates AniDachi, how its watch parties work, and how we stay independent of streaming platforms.",
  alternates: languageAlternates({ en: "/about" }, "en"),
  openGraph: {
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "AniDachi – watch anime together, in perfect sync",
      },
    ],

    title: "About AniDachi",
    description:
      "AniDachi helps friends watch together on their own streaming accounts with synced watchrooms — built by an independent team.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <MarketingArticle path="/about" title="About AniDachi" updated="October 1, 2026">
      <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-foreground mt-10 mb-4">
              What we build
            </h2>
            <p>
              AniDachi (アニ友) is a Chrome extension and web product for watching
              together with friends. You create a watchroom, sync playback on your streaming service, chat in
              real time, and share live reactions, voice, and video.
            </p>
            <p className="mt-4">
              Each person streams with their own account on the supported
              platform. Free, Plus, and Pro users can host; Free friends can
              join an active host. Recording personal history requires your own
              Plus/Pro access and permission, with YouTube recording enabled
              separately. Async catch-up and shared group progress are coming soon.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mt-10 mb-4">
              Who operates AniDachi
            </h2>
            <p>
              AniDachi is operated by the AniDachi product team. We publish
              product and help content under the AniDachi name. For how we
              research, update, and correct that content, see our{" "}
              <Link href="/editorial-policy" className="text-brand-orange hover:underline">
                Editorial Policy
              </Link>
              .
            </p>
            <p className="mt-4">
              We do not invent anonymous author personas. When a page needs a
              byline, it attributes content to the AniDachi team and links here.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mt-10 mb-4">
              Independence
            </h2>
            <p>
              AniDachi is <strong>not affiliated with</strong> Crunchyroll, Sony,
              YouTube, Google, Netflix, or any other streaming platform. Product names of
              third parties appear only to describe compatibility.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mt-10 mb-4">
              Supported services and playback
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                Full watchrooms on Crunchyroll catalog pages in desktop Chrome.
              </li>
              <li>
                Full <code className="text-sm">youtube.com/watch</code> pages in
                desktop Chrome — not Shorts, embeds, homepage feeds, or native
                mobile apps.
              </li>
              <li>
                Everyone in a room needs access to the same title on the same service.
              </li>
              <li>
                Netflix movie and episode watch pages in desktop Chrome.
              </li>
              <li>
                Watch on Prime Video, HBO Max, Disney+ and Hulu through Disney+. See the{" "}
                <Link href="/watch-party-app" className="underline">supported streaming services</Link> for details.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mt-10 mb-4">
              Contact &amp; community
            </h2>
            <p>
              Support and general questions:{" "}
              <Link href="/contact" className="text-brand-orange hover:underline">
                Contact
              </Link>{" "}
              or{" "}
              <a
                href="mailto:anidachi.app@gmail.com"
                className="text-brand-orange hover:underline"
              >
                anidachi.app@gmail.com
              </a>
              .
            </p>
            <p className="mt-4">Public community and social profiles:</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              {PUBLIC_SOCIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-orange hover:underline"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-foreground mt-10 mb-4">
              Legal
            </h2>
            <p>
              <Link href="/privacy" className="text-brand-orange hover:underline">
                Privacy Policy
              </Link>
              {" · "}
              <Link href="/terms" className="text-brand-orange hover:underline">
                Terms of Service
              </Link>
              {" · "}
              <Link href="/security" className="text-brand-orange hover:underline">
                Security &amp; extension permissions
              </Link>
            </p>
          </section>
      </div>
    </MarketingArticle>
  );
}
