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
    breadcrumb: "Breadcrumb",
    joinedSuffix: "people have joined AniDachi",
    bylinePublished: "Published",
    bylineUpdated: "Updated",
    bylineBy: "By",
    bylineEditorialPolicy: "Editorial policy",
    tocContents: "Contents",
    tocAside: "Table of contents",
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
    faqTitle:"Perguntas frequentes",faqMore:"Mais perguntas",faqFewer:"Menos perguntas",reviewsTitle:"O que dizem os usuários",breadcrumb:"Navegação",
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
};
