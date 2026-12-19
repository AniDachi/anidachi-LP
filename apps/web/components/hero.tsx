"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { localizedPath } from "@/lib/hreflang";
import { ArrowDown } from "lucide-react";
import { AnidachiLogo } from "@/components/anidachi-logo";
import { JoinDiscordButton } from "@/components/join-discord-button";
import { trackEvent } from "@/lib/gtag";
import { inferPageTemplateFromPath, trackConversion } from "@/lib/conversion-events";
import {
  DE_INSTALL_CTA_LABEL,
  INSTALL_CTA_LABEL,
  INSTALL_HUB_PATH,
} from "@/lib/install-cta";
import { UI_STRINGS, type PageLocale } from "@/lib/locale/ui-strings";
import { InstallLink } from "@/components/install-link";
import { StoreRatingLine } from "@/components/store-rating-line";
import { EXTENSION_BROWSER_LABEL } from "@/lib/extension-store";

const COPY = {
  en: {
    // From md up the lines are fixed so each is shorter than the one above (the owner's
    // upside-down pyramid, as on the German homepage). On phones the breaks are hidden and
    // text-balance wraps the H1.
    h1: (
      <>
        Watch movies, shows and <br className="hidden md:inline" />
        Crunchyroll anime <br className="hidden md:inline" />
        together,
      </>
    ),
    h1Accent: "in sync",
    lead: (
      <>
        Watch Netflix, Prime Video, Disney+, Crunchyroll and more with friends, wherever they are.
        <br className="hidden md:inline" /> One watch party app for all of them. Friends join free.
      </>
    ),
    howItWorks: "See How It Works",
  },
  "pt-BR": {
    h1:"Assista a filmes, séries e animes com amigos,",
    h1Accent:"em sincronia",
    lead:<>Assistir filmes juntos a distância, com séries e animes: Netflix, Prime Video, Disney+, Crunchyroll e muito mais.<br className="hidden md:inline" /> Crie uma watch party e seus amigos entram de graça.</>,
    howItWorks:"Como funciona",
  },
  ko: {
    h1: <>영화, 드라마, 애니메이션을<br className="hidden md:inline" /> 친구와 </>,
    h1Accent: "같이 보세요",
    lead: <>멀리 있는 친구와 넷플릭스, 유튜브, 디즈니+, 크런치롤을 동시에 볼 수 있어요.<br className="hidden md:inline" /> 영화도 애니 같이보기도 링크 하나면 돼요. 친구는 무료로 참여해요.</>,
    howItWorks: "사용 방법",
  },
  it: {
    h1: <>Film, serie e anime<br className="hidden md:inline" /> con gli amici, </>,
    h1Accent: "in sincronia",
    lead: <>Organizza una watch party su Netflix, Prime Video, Disney+, Crunchyroll e altri servizi, anche a distanza.<br className="hidden md:inline" /> Crea una stanza e condividi il link. Gli amici partecipano gratis.</>,
    howItWorks: "Come funziona",
  },
  fr: {
    h1: <>Films, séries et animés<br className="hidden md:inline" /> avec tes amis, </>,
    h1Accent: "en synchro",
    lead: <>Organise une watch party sur Netflix, Prime Video, Disney+, Crunchyroll et bien plus, même à distance.<br className="hidden md:inline" /> Crée un salon et partage le lien. Tes amis te rejoignent gratuitement.</>,
    howItWorks: "Comment ça marche",
  },
  es: {
    h1: <>Películas, series y anime<br className="hidden md:inline" /> con tus amigos, </>,
    h1Accent: "en sincronía",
    lead: <>Organiza una watch party con Netflix, Prime Video, Disney+, Crunchyroll y más, estén donde estén.<br className="hidden md:inline" /> Crea una sala y comparte el enlace. Tus amigos se unen gratis.</>,
    howItWorks: "Cómo funciona",
  },
  de: {
    // From md up the lines are fixed so each is shorter than the one above (the owner's
    // upside-down pyramid). On phones the breaks are hidden and text-balance wraps the H1.
    h1: (
      <>
        Filme, Serien und Anime <br className="hidden md:inline" />
        zusammen schauen,
        <br className="hidden md:inline" />
      </>
    ),
    h1Accent: "synchron",
    lead: (
      <>
        Lade deine Freunde zum gemeinsamen Filmabend ein, egal wo ihr seid.
        <br className="hidden md:inline" /> Einmal Play drücken, und alle schauen mit. Freunde sind gratis dabei.
      </>
    ),
    howItWorks: "So funktioniert es",
  },
} as const;


export function Hero({ locale = "en" }: { locale?: PageLocale } = {}) {
  const copy = COPY[locale];
  const pt = locale === "pt-BR";
  const de = locale === "de";
  const pagePath = localizedPath("/", locale);
  const pageTemplate = inferPageTemplateFromPath(pagePath);
  useEffect(() => {
    trackConversion("cta_impression", {
      page_path: pagePath,
      page_template: pageTemplate,
      placement: "hero",
      cta_variant: "hero_install",
    });
  }, [pagePath, pageTemplate]);
  return (
    <section className="relative overflow-hidden bg-ani-canvas text-ani-text">
      <div className="relative container mx-auto px-4 pb-10 pt-14 md:pb-12 md:pt-20 lg:pt-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="mb-7 flex items-center gap-3 md:mb-8">
            <AnidachiLogo size={56} priority />
            <p className="text-2xl font-semibold tracking-[-0.04em] text-ani-text md:text-3xl">
              AniDachi
            </p>
          </div>

          <h1 className="mb-5 max-w-[18ch] text-balance text-4xl font-semibold tracking-[-0.035em] text-ani-text md:mb-6 md:max-w-none md:text-6xl md:leading-[1.05] lg:text-7xl">
            {copy.h1}{" "}
            <span className="text-ani-progress">{copy.h1Accent}</span>
          </h1>

          <p className="mb-8 max-w-xl text-balance text-lg md:max-w-2xl lg:w-[52rem] lg:max-w-none leading-relaxed text-ani-muted md:text-xl">
            {copy.lead}
          </p>

          <div className="mb-5 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Button
              variant="cream"
              size="control"
              className="px-8 text-sm sm:w-auto"
              asChild
            >
              <InstallLink
                href={localizedPath(INSTALL_HUB_PATH, locale)}
                storePlacement="hero"
                onClick={() => {
                  trackConversion("cta_click", {
                    page_path: pagePath,
                    page_template: pageTemplate,
                    placement: "hero",
                    cta_variant: "hero_install",
                  });
                }}
              >
                {locale === "ko" ? "방 만들기" : locale === "fr" ? "Créer un salon" : locale === "it" ? "Crea stanza" : locale === "es" ? "Crear una sala" : pt ? "Adicionar ao Chrome" : de ? DE_INSTALL_CTA_LABEL : INSTALL_CTA_LABEL}
              </InstallLink>
            </Button>
            <Button
              asChild
              variant="creamOutline"
              size="control"
              className="px-8 text-sm sm:w-auto"
            >
              <a
                href="#how-it-works"
                onClick={() =>
                  trackEvent("extension_clicked", { cta: "hero_extension" })
                }
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
                {copy.howItWorks}
              </a>
            </Button>
          </div>

          <StoreRatingLine className="mb-3" locale={locale} />
          <a href={locale === "en" ? "/room-code" : "/room-code?lang=" + locale}
            className="mb-2 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-ani-text underline decoration-ani-line underline-offset-4 hover:text-ani-progress">
            {locale === "ko" ? "방 코드로 참여" : locale === "fr" ? "Rejoindre avec un code" : locale === "it" ? "Entra con un codice" : locale === "es" ? "Unirme con un código de sala" : pt ? "Entrar com o código da sala" : de ? "Mit Raumcode beitreten" : "Join with a room code"}
          </a>
          <p className="mb-4 max-w-md text-sm text-ani-muted md:hidden">
            {locale !== "en"
              ? UI_STRINGS[locale].mobileInstallNote
              : `Watch parties run in ${EXTENSION_BROWSER_LABEL}. Open the install page on your computer, or copy the link to open it there.`}
          </p>

          <JoinDiscordButton
            variant="hero"
            placement="hero"
            label={locale === "ko" ? "디스코드 참여" : locale === "fr" ? "Rejoins notre Discord" : locale === "it" ? "Entra su Discord" : locale === "es" ? "Únete a nuestro Discord" : pt ? "Participe do nosso Discord" : de ? "Zur Discord-Community" : undefined}
            className="mt-1 h-auto min-h-0 border-0 bg-transparent px-0 py-2 text-sm font-medium text-ani-muted shadow-none hover:bg-transparent hover:text-ani-progress"
          />
        </div>
      </div>
    </section>
  );
}
