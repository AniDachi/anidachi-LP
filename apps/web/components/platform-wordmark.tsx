import Image from "next/image";
import { PLATFORM_GLYPHS } from "@/lib/platforms";
import styles from "./platform-wordmark.module.css";

const marks: Record<string, [string, number, number]> = {
  Netflix: ["netflix.svg", 142, 39],
  YouTube: ["youtube-wordmark-dark.svg", 148, 33],
  "Disney+": ["disneyplus.svg", 120, 68],
  "Prime Video": ["primevideo-dark.svg", 150, 46],
  "HBO Max": ["hbomax.png", 88, 64],
  Hulu: ["hulu.svg", 251, 83],
};

export function PlatformWordmark({ name }: { name: string }) {
  const mark = marks[name];
  if (mark) return <Image src={`/platforms/${mark[0]}`} width={mark[1]} height={mark[2]} alt={name} className={styles.logo} />;
  const glyph = PLATFORM_GLYPHS[name];
  return <span className={styles.wordmark}>
    {glyph && <svg viewBox={glyph.viewBox} aria-hidden="true" fill={glyph.color}>
      {glyph.paths.map(path => <path key={path} d={path} />)}
    </svg>}{name}
  </span>;
}
