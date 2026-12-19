/**
 * Interface text shared by the marketing templates, per page language.
 * English stays the default. Every supported language must supply the same labels.
 */
export type PageLocale = import("./site").SiteLanguage;

export interface UiStrings {
  /** Intl locale for numbers and dates. */
  intl: string;
  shortAnswer: string;
  onThisPage: string;
  seeItInAction: string;
  worksOn: string;
  mobileInstallNote: string;
  faqTitle: string;
  faqMore: string;
  faqFewer: string;
  reviewsTitle: string;
  reviewsLink: string;
  fiveStars: string;
  breadcrumb: string;
  joinedSuffix: string;
  bylinePublished: string;
  bylineUpdated: string;
  bylineBy: string;
  bylineEditorialPolicy: string;
  tocContents: string;
  tocAside: string;
}

export const UI_STRINGS: Record<PageLocale, UiStrings> = {
  en: {
    intl: "en-US",
    shortAnswer: "Short answer",
    onThisPage: "On this page",
    seeItInAction: "See It in Action",
    worksOn: "Works on",
    mobileInstallNote:
      "Watch parties run in desktop Chrome. Open the install page on your computer, or copy the link to open it there.",
    faqTitle: "Frequently asked questions",
    faqMore: "More questions",
    faqFewer: "Fewer questions",
    reviewsTitle: "What our users say",
    reviewsLink: "Chrome Web Store reviews",
    fiveStars: "5 out of 5 stars",
    breadcrumb: "Breadcrumb",
    joinedSuffix: "people have joined AniDachi",
    bylinePublished: "Published",
    bylineUpdated: "Updated",
    bylineBy: "By",
    bylineEditorialPolicy: "Editorial policy",
    tocContents: "Contents",
    tocAside: "Table of contents",
  },
  ko: {
    intl: "ko-KR",
    shortAnswer: "핵심 요약",
    onThisPage: "이 페이지의 내용",
    seeItInAction: "사용 예시 보기",
    worksOn: "지원 플랫폼",
    mobileInstallNote: "같이 보려면 컴퓨터의 Chrome에서 이 페이지를 열고 확장 프로그램을 설치하세요.",
    faqTitle: "자주 묻는 질문",
    faqMore: "질문 더 보기",
    faqFewer: "질문 접기",
    reviewsTitle: "사용자 후기",
    reviewsLink: "Chrome 웹 스토어 리뷰(번역)",
    fiveStars: "별점 5점 만점에 5점",
    breadcrumb: "현재 위치",
    joinedSuffix: "명이 AniDachi를 사용하고 있어요",
    bylinePublished: "게시일",
    bylineUpdated: "수정일",
    bylineBy: "작성자",
    bylineEditorialPolicy: "편집 방침",
    tocContents: "목차",
    tocAside: "목차",
  },
  it: {
    intl: "it-IT",
    shortAnswer: "In breve",
    onThisPage: "In questa pagina",
    seeItInAction: "Guarda la demo",
    worksOn: "Compatibile con",
    mobileInstallNote: "Per guardare insieme serve Chrome sul computer. Apri la pagina di installazione sul computer o copia il link per dopo.",
    faqTitle: "Domande frequenti",
    faqMore: "Altre domande",
    faqFewer: "Meno domande",
    reviewsTitle: "Cosa dicono gli utenti",
    reviewsLink: "Recensioni del Chrome Web Store (tradotte)",
    fiveStars: "5 stelle su 5",
    breadcrumb: "Percorso di navigazione",
    joinedSuffix: "persone usano già AniDachi",
    bylinePublished: "Pubblicato il",
    bylineUpdated: "Aggiornato il",
    bylineBy: "Di",
    bylineEditorialPolicy: "Politica editoriale",
    tocContents: "Indice",
    tocAside: "Sommario",
  },
  fr: {
    intl: "fr-FR",
    shortAnswer: "En bref",
    onThisPage: "Sur cette page",
    seeItInAction: "Voir la démo",
    worksOn: "Compatible avec",
    mobileInstallNote: "Pour regarder ensemble, il faut Chrome sur ordinateur. Ouvre la page d’installation sur ton ordinateur ou copie le lien pour plus tard.",
    faqTitle: "Questions fréquentes",
    faqMore: "Plus de questions",
    faqFewer: "Moins de questions",
    reviewsTitle: "L’avis de nos utilisateurs",
    reviewsLink: "Avis du Chrome Web Store (traduits)",
    fiveStars: "5 étoiles sur 5",
    breadcrumb: "Fil d’Ariane",
    joinedSuffix: "personnes utilisent déjà AniDachi",
    bylinePublished: "Publié le",
    bylineUpdated: "Mis à jour le",
    bylineBy: "Par",
    bylineEditorialPolicy: "Politique éditoriale",
    tocContents: "Sommaire",
    tocAside: "Table des matières",
  },
  es: {
    intl: "es",
    shortAnswer: "En resumen",
    onThisPage: "En esta página",
    seeItInAction: "Mira cómo funciona",
    worksOn: "Compatible con",
    mobileInstallNote: "Para ver videos juntos necesitas Chrome en una computadora. Abre allí la página de instalación o copia el enlace.",
    faqTitle: "Preguntas frecuentes",
    faqMore: "Más preguntas",
    faqFewer: "Menos preguntas",
    reviewsTitle: "Opiniones de nuestros usuarios",
    reviewsLink: "Reseñas de Chrome Web Store (traducidas)",
    fiveStars: "5 de 5 estrellas",
    breadcrumb: "Ruta de navegación",
    joinedSuffix: "personas se han unido a AniDachi",
    bylinePublished: "Publicado",
    bylineUpdated: "Actualizado",
    bylineBy: "Por",
    bylineEditorialPolicy: "Política editorial",
    tocContents: "Contenido",
    tocAside: "Índice",
  },
  "pt-BR": {
    intl:"pt-BR",shortAnswer:"Em resumo",onThisPage:"Nesta página",seeItInAction:"Veja como funciona",worksOn:"Funciona em",
    mobileInstallNote:"Para assistir com amigos, abra esta página no Chrome do computador e instale a extensão.",
    faqTitle:"Perguntas frequentes",faqMore:"Mais perguntas",faqFewer:"Menos perguntas",reviewsTitle:"O que dizem os usuários",
    reviewsLink: "Avaliações da Chrome Web Store (traduzidas)",
    fiveStars: "5 de 5 estrelas",
    breadcrumb:"Navegação",
    joinedSuffix:"pessoas já usam o AniDachi",bylinePublished:"Publicado em",bylineUpdated:"Atualizado em",bylineBy:"Por",bylineEditorialPolicy:"Política editorial",tocContents:"Conteúdo",tocAside:"Índice"
  },
  de: {
    intl: "de-DE",
    shortAnswer: "Kurz gesagt",
    onThisPage: "Auf dieser Seite",
    seeItInAction: "So sieht es aus",
    worksOn: "Funktioniert mit",
    mobileInstallNote:
      "Watchpartys laufen in Chrome auf dem Computer. Öffne den Link am Computer oder kopiere ihn, um ihn dort zu öffnen.",
    faqTitle: "Häufige Fragen",
    faqMore: "Mehr Fragen",
    faqFewer: "Weniger Fragen",
    reviewsTitle: "Das sagen unsere Nutzer",
    reviewsLink: "Bewertungen im Chrome Web Store (übersetzt)",
    fiveStars: "5 von 5 Sternen",
    breadcrumb: "Brotkrümelnavigation",
    joinedSuffix: "Menschen nutzen AniDachi",
    bylinePublished: "Veröffentlicht am",
    bylineUpdated: "Aktualisiert am",
    bylineBy: "Von",
    bylineEditorialPolicy: "Redaktionelle Richtlinien",
    tocContents: "Inhalt",
    tocAside: "Inhaltsverzeichnis",
  },
};

/** German platform hubs, for "Works with" links on German pages. */
export const DE_PLATFORM_HUBS: Record<string, string> = {
  Netflix: "/de/netflix-watchparty",
  YouTube: "/de/youtube-watchparty",
  Crunchyroll: "/de/crunchyroll-watchparty",
  "Prime Video": "/de/prime-video-watchparty",
  "Disney+": "/de/disney-plus-watchparty",
};
