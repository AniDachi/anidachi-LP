import Link from "next/link";
import { localizedHref } from "@/lib/hreflang";
import { platformLabel } from "@/lib/home-platforms";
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
  const { tab, watch, services, href } = {
    en: { tab: ", opens in a new tab", watch: ". Use a full watch page, not the homepage, Shorts, or embeds.", services: "See all supported streaming services", href: "/watch-party-app" },
    de: { tab: ", öffnet in einem neuen Tab", watch: ". Öffne die normale Videoseite. Startseite, Shorts und eingebettete Videos werden nicht unterstützt.", services: "Alle Plattformen ansehen", href: "/de#platforms" },
    ko: { tab: ", 새 탭에서 열림", watch: ". 영상의 전체 시청 페이지를 여세요. 홈 화면에서는 재생을 동기화할 수 없어요.", services: "플랫폼별 가이드 보기", href: "/ko/guides" },
    it: { tab: ", si apre in una nuova scheda", watch: ". Apri la pagina completa del video. La home page, gli Shorts e i video incorporati non sono supportati.", services: "Vedi tutte le piattaforme", href: "/it/app-per-vedere-film-insieme" },
    fr: { tab: ", s’ouvre dans un nouvel onglet", watch: ". Ouvre la page complète de la vidéo. La page d’accueil, les Shorts et les vidéos intégrées ne sont pas compatibles.", services: "Voir toutes les plateformes", href: "/fr/regarder-des-films-ensemble" },
    es: { tab: ", se abre en otra pestaña", watch: ". Abre la página completa del video. La página de inicio, los Shorts y los videos insertados no son compatibles.", services: "Ver todas las plataformas", href: "/es/app-para-ver-peliculas-juntos" },
    "pt-BR": { tab: ", abre em outra guia", watch: ". Abra a página do vídeo. A página inicial, Shorts e vídeos incorporados não são compatíveis.", services: "Ver todas as plataformas", href: "/pt-br#platforms" },
  }[locale];
  return (
    <div className={["watch-platform-links", className].filter(Boolean).join(" ")}>
      <Button asChild variant="creamOutline" size="control">
        <a href={CRUNCHYROLL_URL} target="_blank" rel="noopener noreferrer">
          {platformLabel("Crunchyroll", locale)}
          <span className="sr-only">{tab}</span>
        </a>
      </Button>
      <Button asChild variant="creamOutline" size="control">
        <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
          {platformLabel("YouTube", locale)}
          <span className="sr-only">{tab}{watch}</span>
        </a>
      </Button>
      <Button asChild variant="creamOutline" size="control">
        <Link href={localizedHref(href, locale)}>{services}</Link>
      </Button>
    </div>
  );
}
