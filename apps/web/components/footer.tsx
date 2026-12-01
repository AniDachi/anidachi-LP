import type { ReactNode } from "react";
import Link from "next/link";
import { AnidachiLogoLink } from "@/components/anidachi-logo";
import { FooterPricingCta } from "@/components/footer-pricing-cta";
import { LanguageSwitcher } from "@/components/language-switcher";
import { PUBLIC_SOCIAL_LINKS } from "@/lib/public-social-links";

type FooterLink = { href: string; label: string };

/**
 * Five footer columns (ANI-75): Platforms, Ways to watch, Anime, Compare, Company. Platform
 * hubs lead; anime keeps its own column so the anime pages stay one click from every page.
 */
const PLATFORM_LINKS: readonly FooterLink[] = [
  { href: "/netflix-watch-party", label: "Netflix Watch Party" },
  { href: "/prime-video-watch-party", label: "Prime Video Watch Party" },
  { href: "/disney-plus-watch-party", label: "Disney Plus Watch Party" },
  { href: "/hulu-watch-party", label: "Hulu Watch Party" },
  { href: "/hbo-max-watch-party", label: "HBO Max Watch Party" },
  { href: "/watch-youtube-together", label: "Watch YouTube Together" },
  { href: "/watch-crunchyroll-together", label: "Crunchyroll Watch Party" },
  { href: "/watch-party-app", label: "Watch Party Extension" },
];

const WAYS_TO_WATCH_LINKS: readonly FooterLink[] = [
  { href: "/discord-watch-party", label: "Discord Watch Party" },
  { href: "/guides/watch-movies-together-online", label: "Watch Movies Together Online" },
  { href: "/watch-movies-together-long-distance", label: "Long Distance" },
  { href: "/virtual-movie-night", label: "Virtual Movie Night" },
  { href: "/guides/chrome-watch-party", label: "Chrome Watch Party" },
  { href: "/guides", label: "All Guides" },
];

const ANIME_LINKS: readonly FooterLink[] = [
  { href: "/watch-anime-together", label: "Watch Anime Together" },
  { href: "/watch", label: "Anime A–Z" },
  { href: "/watch-anime-together#genre-hubs", label: "Anime by Genre" },
  { href: "/guides/best-anime-to-watch-with-friends", label: "Best Anime with Friends" },
  { href: "/anime-watch-party-toolkit", label: "Watch Party Toolkit" },
  { href: "/anime-tracker", label: "Anime Tracker" },
  { href: "/sub-vs-dub", label: "Sub vs Dub" },
  { href: "/tools", label: "Free Anime Tools" },
  { href: "/glossary", label: "Glossary" },
];

const COMPARE_LINKS: readonly FooterLink[] = [
  { href: "/compare", label: "Best Watch Party Apps" },
  { href: "/guides/best-teleparty-alternatives-for-anime", label: "Teleparty Alternatives" },
  { href: "/guides/is-teleparty-free", label: "Is Teleparty Free?" },
  { href: "/guides/watch2gether-alternatives-for-anime", label: "Watch2Gether Alternatives" },
  { href: "/compare/anidachi-vs-kosmi", label: "Kosmi Alternatives" },
];

const COMPANY_LINKS: readonly FooterLink[] = [
  { href: "/about", label: "About" },
  { href: "/extension", label: "Chrome Extension" },
  { href: "/#faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/feature-requests", label: "Feature Requests" },
  { href: "/editorial-policy", label: "Editorial Policy" },
  { href: "/security", label: "Security" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

const linkClass = "hover:text-ani-text transition-colors";

/** Directory listing badges served by Citevant. Fixed sizes keep the footer from shifting on load. */
const DIRECTORY_BADGES: readonly {
  directory: string;
  href: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}[] = [
  {
    directory: "findly.tools",
    href: "https://findly.tools/citevant?utm_source=citevant",
    src: "https://directories.citevant.com/api/badges/findly.tools.svg",
    alt: "Featured on Findly.tools",
    width: 175,
    height: 55,
  },
  {
    directory: "saascubes.com",
    href: "https://saascubes.com/",
    src: "https://directories.citevant.com/api/badges/saascubes.com-light.png",
    alt: "Listed on SaaS Cubes",
    width: 175,
    height: 54,
  },
  {
    directory: "saasgrow.app",
    href: "https://saasgrow.app/?ref=citevant.com",
    src: "https://directories.citevant.com/api/badges/saasgrow.app.svg",
    alt: "Citevant on SaaSGrow",
    width: 240,
    height: 54,
  },
];

function FooterColumn({ title, links, children }: { title: string; links: readonly FooterLink[]; children?: ReactNode }) {
  return (
    <div>
      <h4 className="font-semibold mb-4 text-sm">{title}</h4>
      <ul className="space-y-2 text-ani-muted text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
        {children}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-ani-line bg-ani-canvas py-12 text-ani-text">
      <div className="container mx-auto px-4 relative">
        <div className="mb-10 max-w-md">
          <AnidachiLogoLink
            size={40}
            wordmarkClassName="text-2xl font-semibold text-ani-text"
            className="mb-4"
          />
          <p className="mb-4 text-sm leading-relaxed text-ani-muted">
            AniDachi (アニ友) — watch movies, shows and videos together with friends, with synced playback and chat.
          </p>
          <p className="text-xs text-ani-muted">
            Not affiliated with Netflix, Amazon, Disney, Hulu, Warner Bros. Discovery, Crunchyroll,
            Sony, YouTube, Google or any streaming platform.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5">
          <FooterColumn title="Platforms" links={PLATFORM_LINKS} />
          <FooterColumn title="Ways to watch" links={WAYS_TO_WATCH_LINKS} />
          <FooterColumn title="Anime" links={ANIME_LINKS} />
          <FooterColumn title="Compare" links={COMPARE_LINKS} />
          <div>
            <FooterColumn title="Company" links={COMPANY_LINKS}>
              <li>
                <FooterPricingCta className={linkClass} />
              </li>
            </FooterColumn>
            <h4 className="font-semibold mt-8 mb-4 text-sm">Social</h4>
            <ul className="space-y-2 text-ani-muted text-sm">
              {PUBLIC_SOCIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div
          data-citevant-badges
          className="mt-12 flex flex-wrap items-center justify-center gap-2"
        >
          {DIRECTORY_BADGES.map((badge) => (
            <div
              key={badge.directory}
              data-directory={badge.directory}
              className="inline-flex items-center"
            >
              <a href={badge.href} target="_blank" rel="noopener">
                {/* eslint-disable-next-line @next/next/no-img-element -- external directory badge */}
                <img
                  src={badge.src}
                  alt={badge.alt}
                  width={badge.width}
                  height={badge.height}
                  loading="lazy"
                  className="h-9 w-auto rounded-lg opacity-50 grayscale transition duration-200 hover:opacity-100 hover:grayscale-0"
                />
              </a>
            </div>
          ))}
        </div>
        <div className="border-t border-ani-line mt-8 pt-8 text-center text-ani-muted text-sm">
          <LanguageSwitcher />
          <p>&copy; {new Date().getFullYear()} AniDachi. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
