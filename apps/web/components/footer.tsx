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
  { href: "/tools", label: "Free Anime and Movie Tools" },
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

/**
 * Directory listing badges from Citevant. Image badges have fixed sizes so the footer does not
 * shift on load; directories that only supply a link are shown as text pills.
 */
type DirectoryBadge = { directory: string; href: string } & (
  | { label: string }
  | { src: string; alt: string; width: number; height: number }
);

const BADGE_CDN = "https://directories.citevant.com/api/badges";

const DIRECTORY_BADGES: readonly DirectoryBadge[] = [
  { directory: "aistart.ai", href: "https://aistart.ai/", label: "AIStart" },
  {
    directory: "curlship.com",
    href: "https://curlship.com/",
    src: `${BADGE_CDN}/curlship.com.svg`,
    alt: "Listed on CurlShip",
    width: 120,
    height: 20,
  },
  {
    directory: "devtoollab.com",
    href: "https://devtoollab.com/ai-tools",
    src: "https://devtoollab.com/badges/featured-on-devtoollab.svg",
    alt: "Featured on DevToolLab",
    width: 180,
    height: 56,
  },
  { directory: "directory8.org", href: "http://www.directory8.org/", label: "Directory 8.org" },
  { directory: "ecodir.net", href: "http://www.ecodir.net/", label: "Eco Dir.net" },
  {
    directory: "favors.dev",
    href: "https://favors.dev/b/anidachi",
    src: "https://favors.dev/api/badge/anidachi",
    alt: "Launched with Favors.dev",
    width: 232,
    height: 44,
  },
  {
    directory: "findly.tools",
    href: "https://findly.tools/",
    src: `${BADGE_CDN}/findly.tools.svg`,
    alt: "Featured on Findly.tools",
    width: 175,
    height: 55,
  },
  {
    directory: "groovy-directory.com",
    href: "https://www.groovy-directory.com/",
    label: "Groovy Directory",
  },
  {
    directory: "marketingwebdirectory.com",
    href: "http://www.marketingwebdirectory.com/index.php?list=latest",
    label: "Sites Directory",
  },
  {
    directory: "mifar.net",
    href: "https://mifar.net/?utm_source=badge",
    src: `${BADGE_CDN}/mifar.net.svg`,
    alt: "Featured on MiFar",
    width: 172,
    height: 40,
  },
  {
    directory: "postlaunchkit.com",
    href: "https://postlaunchkit.com/directory/",
    label: "Listed on PostLaunchKit",
  },
  { directory: "royallinkup.com", href: "http://www.royallinkup.com/", label: "Royallinkup Web Directory" },
  {
    directory: "saascubes.com",
    href: "https://saascubes.com/",
    src: `${BADGE_CDN}/saascubes.com-light.png`,
    alt: "Listed on SaaS Cubes",
    width: 175,
    height: 54,
  },
  {
    directory: "saasgrow.app",
    href: "https://saasgrow.app/?ref=anidachi.app",
    src: "https://saasgrow.app/api/badge?type=featured&style=light",
    alt: "Featured on SaaSGrow",
    width: 240,
    height: 54,
  },
  { directory: "unique-listing.com", href: "http://www.unique-listing.com/", label: "Unique Listing.com" },
  {
    directory: "geostack.co",
    href: "https://geostack.co/tools?ref=gs_3f34bbc3ecfd6a2b5ceda765",
    src: "https://geostack.co/api/badge/gs_3f34bbc3ecfd6a2b5ceda765.svg?size=small",
    alt: "Reviewed on GeoStack",
    width: 120,
    height: 26,
  },
  {
    directory: "ainavdir.com",
    href: "https://www.ainavdir.com/",
    src: `${BADGE_CDN}/ainavdir.com.svg`,
    alt: "Listed on AINavDir",
    width: 252,
    height: 64,
  },
  {
    directory: "citevant.com",
    href: "https://citevant.com",
    src: "https://citevant.com/badges/citevant.svg",
    alt: "Listed with Citevant",
    width: 175,
    height: 54,
  },
  {
    directory: "easydofollow.dev",
    href: "https://easydofollow.dev/",
    src: "https://www.easydofollow.dev/badge/easydofollow-badge-light.svg",
    alt: "Featured on EasyDoFollow",
    width: 188,
    height: 56,
  },
  {
    directory: "ontoplist.com",
    href: "https://www.ontoplist.com/marketing-agencies/",
    src: "https://www.ontoplist.com/images/ontoplist31.png?id=6aba770503a81",
    alt: "Top Digital Marketing Companies - OnToplist.com",
    width: 115,
    height: 30,
  },
  { directory: "buildlist.io", href: "https://buildlist.io/", label: "Featured on Buildlist" },
  { directory: "aitoolzdir.com", href: "https://www.aitoolzdir.com/", label: "AI Toolz Dir" },
  {
    directory: "alterbase.co",
    href: "https://alterbase.co/",
    src: `${BADGE_CDN}/alterbase.co.svg`,
    alt: "Listed on AlterBase",
    width: 200,
    height: 50,
  },
  {
    directory: "doforai.tools",
    href: "https://doforai.tools/",
    src: "https://doforai.tools/badge/feature-badge-white.webp",
    alt: "Featured on doforai.tools",
    width: 172,
    height: 54,
  },
  { directory: "right-ai.com", href: "https://right-ai.com/", label: "Right AI" },
  {
    directory: "saasbison.com",
    href: "https://saasbison.com/",
    src: `${BADGE_CDN}/saasbison.com.png`,
    alt: "Featured on SaaSBison",
    width: 200,
    height: 54,
  },
  {
    directory: "websquash.com",
    href: "https://www.websquash.com/",
    src: `${BADGE_CDN}/websquash.com.gif`,
    alt: "add url to search engines",
    width: 200,
    height: 100,
  },
  {
    directory: "whatsthebigdata.com",
    href: "https://whatsthebigdata.com/ai-tools/",
    src: "https://whatsthebigdata.com/badges/featured-on-whatsthebigdata-color.png",
    alt: "Whatsthebigdata AI Tools Directory",
    width: 240,
    height: 78,
  },
  {
    directory: "confettisaas.com",
    href: "https://confettisaas.com/",
    src: `${BADGE_CDN}/confettisaas.com.light.svg`,
    alt: "Featured on ConfettiSaaS",
    width: 250,
    height: 54,
  },
  {
    directory: "launchit.fast",
    href: "https://launchit.fast/",
    src: `${BADGE_CDN}/launchit.fast.svg`,
    alt: "Featured on LaunchIt",
    width: 200,
    height: 54,
  },
  {
    directory: "letslaunch.today",
    href: "https://letslaunch.today/",
    src: `${BADGE_CDN}/letslaunch.today.svg`,
    alt: "Featured on LetsLaunch",
    width: 250,
    height: 54,
  },
  {
    directory: "saaslineup.com",
    href: "https://saaslineup.com/",
    src: `${BADGE_CDN}/saaslineup.com.svg`,
    alt: "Featured on SaaSLineup",
    width: 182,
    height: 46,
  },
  {
    directory: "twelve.tools",
    href: "https://twelve.tools/",
    src: "https://twelve.tools/badge0-white.svg",
    alt: "Featured on Twelve Tools",
    width: 200,
    height: 54,
  },
  {
    directory: "dododirectory.com",
    href: "https://dododirectory.com/",
    src: "https://dododirectory.com/badge-light.png",
    alt: "Featured on DodoDirectory",
    width: 200,
    height: 54,
  },
  { directory: "alive2directory.com", href: "https://www.alive2directory.com/", label: "Alive 2 Directory.com" },
  { directory: "azure-directory.com", href: "https://www.azure-directory.com/", label: "Azure Directory" },
  { directory: "bluebook-directory.com", href: "https://www.bluebook-directory.com/", label: "Bluebook Directory" },
  { directory: "fruity-directory.com", href: "https://www.fruity-directory.com/", label: "Fruity Directory" },
  {
    directory: "startup-list.org",
    href: "https://startup-list.org/",
    src: `${BADGE_CDN}/startup-list.org.svg`,
    alt: "Listed on Startup List",
    width: 212,
    height: 56,
  },
];

function DirectoryBadgeLink({ badge, hidden }: { badge: DirectoryBadge; hidden: boolean }) {
  const common = { href: badge.href, target: "_blank", rel: "noopener", tabIndex: hidden ? -1 : undefined };
  if ("src" in badge) {
    return (
      <a {...common}>
        {/* eslint-disable-next-line @next/next/no-img-element -- external directory badge */}
        <img
          src={badge.src}
          alt={hidden ? "" : badge.alt}
          width={badge.width}
          height={badge.height}
          loading="lazy"
          className="h-9 w-auto max-w-none rounded-lg opacity-60 grayscale transition duration-200 hover:opacity-100 hover:grayscale-0"
        />
      </a>
    );
  }
  return (
    <a
      {...common}
      className="inline-flex h-9 items-center whitespace-nowrap rounded-lg border border-ani-line px-3.5 text-[13px] font-semibold leading-tight text-ani-muted transition-colors duration-200 hover:text-ani-text"
    >
      {badge.label}
    </a>
  );
}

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
        <div data-citevant-badges className="mt-12">
          <p className="mb-4 text-center text-[11px] uppercase tracking-[0.2em] text-ani-muted">
            As featured on
          </p>
          <div className="badge-marquee overflow-hidden">
            {[false, true].map((duplicate) => (
              <ul
                key={duplicate ? "copy" : "main"}
                className="badge-marquee-track"
                aria-hidden={duplicate || undefined}
              >
                {DIRECTORY_BADGES.map((badge) => (
                  <li key={badge.directory} data-directory={duplicate ? undefined : badge.directory}>
                    <DirectoryBadgeLink badge={badge} hidden={duplicate} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <div className="border-t border-ani-line mt-8 pt-8 text-center text-ani-muted text-sm">
          <LanguageSwitcher />
          <p>&copy; {new Date().getFullYear()} AniDachi. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
