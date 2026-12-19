"use client";

import { useState } from "react";
import styles from "./movie-picker.module.css";

const CDN = "https://image.tmdb.org/t/p/";

function sources(path: string) {
  return { src: `${CDN}w342${path}`, srcSet: `${CDN}w342${path} 1x, ${CDN}w500${path} 2x` };
}

/** Starts the download while the dice are still moving. */
export function preloadPoster(path: string | undefined) {
  if (path) Object.assign(new Image(), sources(path));
}

/** Plain <img>: TMDB serves ready sizes, and its terms do not allow altered copies. */
export function MoviePoster({ title, emoji, path, locale = "en" }: { locale?: string; title: string; emoji: string; path?: string }) {
  const [failed, setFailed] = useState(false);
  if (!path || failed) {
    return (
      <div className={styles.posterCard} aria-hidden>
        <span>{emoji}</span>
        {title}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img {...sources(path)} alt={locale === "pt-BR" ? "Pôster de " + title : locale === "ko" ? title + " 포스터" : locale === "fr" ? "Affiche de " + title : locale === "it" ? "Locandina di " + title : locale === "es" ? "Cartel de " + title : locale === "de" ? "Poster zu " + title : `${title} poster`} width={342} height={513} fetchPriority="high" onError={() => setFailed(true)} />
  );
}
