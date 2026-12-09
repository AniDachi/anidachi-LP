import Link from "next/link";
import { Button } from "@/components/ui/button";

export const CRUNCHYROLL_URL = "https://www.crunchyroll.com";
export const YOUTUBE_URL = "https://www.youtube.com";

export function WatchPlatformLinks({
  locale="en",
  className = "flex flex-wrap gap-2",
}: {
  locale?:import("@/lib/locale/site").SiteLanguage;
  className?: string;
}) {
  const pt=locale==="pt-BR",de=locale==="de";
  const tab=pt?", abre em outra guia":de?", öffnet in einem neuen Tab":", opens in a new tab";
  return (
    <div className={["watch-platform-links", className].filter(Boolean).join(" ")}>
      <Button asChild variant="creamOutline" size="control">
        <a href={CRUNCHYROLL_URL} target="_blank" rel="noopener noreferrer">
          Crunchyroll
          <span className="sr-only">{tab}</span>
        </a>
      </Button>
      <Button asChild variant="creamOutline" size="control">
        <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
          YouTube
          <span className="sr-only">{tab}{pt?". Abra a página do vídeo. A página inicial, Shorts e vídeos incorporados não são compatíveis.":de?". Öffne die normale Videoseite. Startseite, Shorts und eingebettete Videos werden nicht unterstützt.":". Use a full watch page, not the homepage, Shorts, or embeds."}</span>
        </a>
      </Button>
      <Button asChild variant="creamOutline" size="control">
        <Link href={pt?"/pt-br#platforms":de?"/de#platforms":"/watch-party-app"}>{pt?"Ver todas as plataformas":de?"Alle Plattformen ansehen":"See all supported streaming services"}</Link>
      </Button>
    </div>
  );
}
