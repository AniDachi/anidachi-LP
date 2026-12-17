/** TMDB requires its logo and this notice in a credits section wherever its posters are used. */
export function TmdbCredit({ poster, locale = "en" }: { locale?: string; poster: string | undefined }) {
  if (!poster) return null;
  return (
    <p className="not-prose mb-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ani-muted">
      <span>{locale === "pt-BR" ? "Pôsteres fornecidos por" : locale === "ko" ? "포스터 제공" : locale === "fr" ? "Affiches fournies par" : locale === "it" ? "Locandine fornite da" : locale === "es" ? "Carteles de" : locale === "de" ? "Filmplakate" : "Poster credits:"}</span>
      <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- small SVG */}
        <img src="/tools/tmdb.svg" alt="TMDB" width={77} height={10} loading="lazy" />
      </a>
      <span lang="en">This product uses the TMDB API but is not endorsed or certified by TMDB.</span>
    </p>
  );
}
