import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { homePlatforms } from "@/lib/home-platforms";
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
const rows = homePlatforms.length > 3
  ? [homePlatforms.filter((_, i) => i % 2 === 0), homePlatforms.filter((_, i) => i % 2 === 1)]
  : [homePlatforms];

function Wordmark({ name }: { name: string }) {
  const mark = marks[name];
  if (mark) return <Image src={`/platforms/${mark[0]}`} width={mark[1]} height={mark[2]} alt={name} className={styles.logo} />;
  const glyph = PLATFORM_GLYPHS[name];
  return <span className={styles.wordmark}>
    {glyph && <svg viewBox={glyph.viewBox} aria-hidden="true" fill={glyph.color}>
      {glyph.paths.map(path => <path key={path} d={path} />)}
    </svg>}{name}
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
  return localized === hub ? undefined : localized;
}

/**
 * Small static row of supported platforms for pages where the strip is supporting detail, not the
 * focus (the install page, owner 30 Nov 2026): one line of small logos, each linking its hub.
 */
function CompactPlatforms({ locale }: { locale: PageLocale }) {
  return <aside className={styles.compact} aria-labelledby="supported-platforms-title">
    <h2 id="supported-platforms-title">{{ en: "Works on", ko: "지원 플랫폼", it: "Compatibile con", fr: "Compatible avec", es: "Compatible con", de: "Funktioniert auf", "pt-BR": "Funciona em" }[locale]}</h2>
    <ul>
      {homePlatforms.map(name => {
        const hub = platformHub(name, locale);
        return <li key={name}>{hub ? <Link href={hub}><Wordmark name={name} /></Link> : <Wordmark name={name} />}</li>;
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
    <h2 id="supported-platforms-title">{locale === "it" ? "Guarda con gli amici su" : locale === "ko" ? "친구와 함께 볼 수 있는 서비스" : locale === "fr" ? "Regarde avec tes amis sur" : locale === "es" ? "Ve videos con tus amigos en" : pt ? "Assista com amigos em" : de ? "Gemeinsam streamen auf" : "Watch together on"}</h2>
    <div className={styles.window}>
      {rows.map((row, i) => <div key={i} className={styles.track} style={{ "--row-size": row.length } as CSSProperties}>
        {[0, 1, 2].map(copy => <ul key={copy} aria-hidden={copy > 0 || undefined} className={styles.group}>
          {row.map(name => {
            const hub = platformHub(name, locale);
            return <li key={name}>{hub
              ? <Link href={hub} tabIndex={copy ? -1 : undefined}><Wordmark name={name} /></Link>
              : <Wordmark name={name} />}</li>;
          })}
        </ul>)}
      </div>)}
    </div>
    <div className={styles.links}>
      {locale === "it" ? <Link href="/it/guardare-film-insieme">Vedi tutte le piattaforme ↗</Link> : locale === "ko" ? <Link href="/ko/watch-party-app">모든 플랫폼 보기 ↗</Link> : locale === "fr" ? <Link href="/fr/regarder-des-films-ensemble">Voir toutes les plateformes ↗</Link> : locale === "es" ? <Link href="/es/ver-peliculas-juntos">Ver todas las plataformas ↗</Link> : pt ? <Link href="/pt-br/extensao">Como assistir com amigos ↗</Link> : de ? <>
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
