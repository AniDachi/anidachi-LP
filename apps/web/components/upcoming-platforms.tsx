import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { homePlatformsFor, platformLabel } from "@/lib/home-platforms";
import { localizedPath } from "@/lib/hreflang";
import type { PageLocale } from "@/lib/locale/ui-strings";
import { PLATFORM_GLYPHS } from "@/lib/platforms";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import styles from "./upcoming-platforms.module.css";

const marks: Record<string, [string, number, number]> = {
  Netflix: ["netflix.svg", 142, 39],
  YouTube: ["youtube-wordmark-dark.svg", 148, 33],
  "Disney+": ["disneyplus.svg", 120, 68],
  "Prime Video": ["primevideo-dark.svg", 150, 46],
  "HBO Max": ["hbomax.png", 88, 64],
  Hulu: ["hulu.svg", 251, 83],
};

const germanGuides: Record<string, string> = {
  Crunchyroll: "/de/crunchyroll-watchparty",
  Netflix: "/de/netflix-watchparty",
  YouTube: "/de/youtube-watchparty",
};
function platformRows(locale: PageLocale) {
  const names = homePlatformsFor(locale);
  return names.length > 3
    ? [names.filter((_, i) => i % 2 === 0), names.filter((_, i) => i % 2 === 1)]
    : [names];
}

function Wordmark({ name, locale }: { name: string; locale: PageLocale }) {
  const mark = marks[name];
  if (mark) return <Image src={`/platforms/${mark[0]}`} width={mark[1]} height={mark[2]} alt={platformLabel(name, locale)} className={styles.logo} />;
  const glyph = PLATFORM_GLYPHS[name];
  return <span className={styles.wordmark}>
    {glyph && <svg viewBox={glyph.viewBox} aria-hidden="true" fill={glyph.color}>
      {glyph.paths.map(path => <path key={path} d={path} />)}
    </svg>}{platformLabel(name, locale)}
  </span>;
}

/**
 * The page a platform logo links to. Brazilian pages link only to Brazilian hubs; a platform
 * without one (Hulu, which isn't sold in Brazil) shows its logo without a link.
 */
function platformHub(name: string, locale: PageLocale): string | undefined {
  if (locale === "de") return germanGuides[name];
  const hub = SUPPORTED_PLATFORMS.find(p => p.name === name)?.hubPath;
  if (locale === "en" || !hub) return hub;
  const localized = localizedPath(hub, locale);
  // An unreleased hub resolves to the English page, so it shows its logo without a link.
  return localized === hub ? undefined : localized;
}

/**
 * Small static row of supported platforms for pages where the strip is supporting detail, not the
 * focus (the install page, owner 30 Nov 2026): one line of small logos, each linking its hub.
 */
function CompactPlatforms({ locale }: { locale: PageLocale }) {
  return <aside className={styles.compact} aria-labelledby="supported-platforms-title">
    <h2 id="supported-platforms-title">{{ en: "Works on", ko: "지원 플랫폼", fr: "Compatible avec", it: "Compatibile con", es: "Compatible con", de: "Funktioniert auf", "pt-BR": "Funciona em" }[locale]}</h2>
    <ul>
      {homePlatformsFor(locale).map(name => {
        const hub = platformHub(name, locale);
        return <li key={name}>{hub ? <Link href={hub}><Wordmark name={name} locale={locale} /></Link> : <Wordmark name={name} locale={locale} />}</li>;
      })}
    </ul>
    {locale !== "en" ? null : <Link href="/watch-party-app" className={styles.compactLink}>All supported services <span aria-hidden="true">→</span></Link>}
  </aside>;
}

export function UpcomingPlatforms({ locale = "en", compact = false }: { locale?: PageLocale; compact?: boolean } = {}) {
  const de = locale === "de";
  const pt = locale === "pt-BR";
  if (compact) return <CompactPlatforms locale={locale} />;
  return <aside id="platforms" className={styles.section} aria-labelledby="supported-platforms-title">
    <h2 id="supported-platforms-title">{locale === "ko" ? "친구와 같이 볼 수 있는 서비스" : locale === "fr" ? "Regarde avec tes amis sur" : locale === "it" ? "Guarda con gli amici su" : locale === "es" ? "Ve videos con tus amigos en" : pt ? "Assista com amigos em" : de ? "Gemeinsam streamen auf" : "Watch together on"}</h2>
    <div className={styles.window}>
      {platformRows(locale).map((row, i) => <div key={i} className={styles.track} style={{ "--row-size": row.length } as CSSProperties}>
        {[0, 1, 2].map(copy => <ul key={copy} aria-hidden={copy > 0 || undefined} className={styles.group}>
          {row.map(name => {
            const hub = platformHub(name, locale);
            return <li key={name}>{hub
              ? <Link href={hub} tabIndex={copy ? -1 : undefined}><Wordmark name={name} locale={locale} /></Link>
              : <Wordmark name={name} locale={locale} />}</li>;
          })}
        </ul>)}
      </div>)}
    </div>
    <div className={styles.links}>
      {locale === "ko" ? <Link href="/ko/guides">플랫폼별 가이드 보기 ↗</Link> : locale === "fr" ? <Link href="/fr/regarder-des-films-ensemble">Voir toutes les plateformes ↗</Link> : locale === "it" ? <Link href="/it/app-per-vedere-film-insieme">Vedi tutte le piattaforme ↗</Link> : locale === "es" ? <Link href="/es/app-para-ver-peliculas-juntos">Ver todas las plataformas ↗</Link> : pt ? <Link href="/pt-br/extensao">Como assistir com amigos ↗</Link> : de ? <>
        <Link href="/de/tools/crunchyroll-kalender">Crunchyroll Kalender</Link>
        <Link href="/de/netflix-auf-discord-streamen">Netflix auf Discord streamen</Link>
        <Link href="/de/watch2gether-alternative">Watch2Gether Alternative</Link>
      </> : <>
        <Link href="/watch-party-app">Watch party extension guide <span aria-hidden="true">↗</span></Link>
        <Link href="/guides/watch-movies-together-online">How to watch movies with friends online <span aria-hidden="true">↗</span></Link>
      </>}
    </div>
  </aside>;
}
