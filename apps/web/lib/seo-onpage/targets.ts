/**
 * Search targets per SEO URL for the on-page check (ANI-81, rules in the Linear document
 * "On-page SEO rules"). Built from the locked ANI-68 keyword map; volumes are Keyword Planner
 * exact, worldwide, pulled 24–25 Nov 2026. A group lists one search plus the variants Google
 * treats as the same search; write it once, in its most natural form.
 *
 * Change a page's targets here first, then write. Changes go in the decisions log.
 */

export type SearchGroup = {
  /** Phrases Google treats as one search; the first is the natural form to use. */
  phrases: readonly string[];
  /** Keyword Planner exact, worldwide, monthly. */
  volume: number;
};

export type TargetQuestion = {
  id: string;
  /** What the section answers, in plain words (shown in the report). */
  label: string;
  /** A heading matching any of these (near match) counts as covering the question. */
  headingPhrases: readonly string[];
};

export type RuleException = {
  rule: string;
  reason: string;
  /** Decisions-log entry or ticket that approved it. */
  ref: string;
  /**
   * Set for a known must-fix finding we chose to fix later: what lifts it (a release or date).
   * The check stops failing on it, and says when the exception is no longer needed.
   */
  deferredTo?: string;
};

export type PageTargets = {
  path: string;
  kind: "home" | "hub" | "guide" | "directory";
  ticket: string;
  /** Section key in the locked ANI-68 keyword_map.json, for the sync check. */
  keywordMapKey?: string;
  primary: SearchGroup;
  secondary: readonly SearchGroup[];
  questions: readonly TargetQuestion[];
  /** Searches another page owns: must not appear in this page's title or H1. */
  ownedElsewhere: readonly { phrases: readonly string[]; owner: string }[];
  /** Pages this one should link up to (pillar or homepage). */
  parentLinks: readonly string[];
  exceptions?: readonly RuleException[];
};

const g = (volume: number, ...phrases: string[]): SearchGroup => ({ phrases, volume });

export const PAGE_TARGETS: readonly PageTargets[] = [
  // Random anime generator (ANI-114). Volumes: Keyword Planner exact, worldwide, 16 Dec 2026.
  {
    path: "/tools/random-anime-generator",
    kind: "guide",
    ticket: "ANI-114",
    primary: g(9900, "random anime generator"),
    secondary: [
      g(6600, "random anime"),
      g(2900, "anime wheel"),
      g(390, "random anime picker"),
      g(320, "random anime to watch"),
    ],
    questions: [
      { id: "group", label: "Choosing with a group", headingPhrases: ["anime with friends"] },
      { id: "what", label: "What to watch", headingPhrases: ["what anime should i watch"] },
      { id: "together", label: "Watching the pick together", headingPhrases: ["watch the pick together"] },
    ],
    ownedElsewhere: [
      { phrases: ["random movie generator"], owner: "/tools/random-movie-generator" },
      { phrases: ["crunchyroll watch party"], owner: "/watch-crunchyroll-together" },
    ],
    parentLinks: ["/watch-anime-together"],
  },
  // Random movie tools (ANI-112). Volumes: Keyword Planner exact, worldwide, 15 Dec 2026.
  {
    path: "/tools/random-movie-generator",
    kind: "guide",
    ticket: "ANI-112",
    primary: g(22200, "random movie generator", "random film generator"),
    secondary: [
      g(12100, "movie randomizer"),
      g(3600, "random movie picker"),
      g(3600, "movie picker"),
      g(1900, "movie roulette"),
      g(1000, "movie wheel", "movie picker wheel"),
      g(590, "random horror movie generator"),
    ],
    questions: [
      { id: "group", label: "Choosing with a group", headingPhrases: ["picker for groups"] },
      { id: "together", label: "Watching the pick together", headingPhrases: ["watch the pick together"] },
    ],
    ownedElsewhere: [
      { phrases: ["random netflix movie generator"], owner: "/tools/random-netflix-movie-generator" },
      { phrases: ["random disney movie generator"], owner: "/tools/random-disney-movie-generator" },
      { phrases: ["virtual movie night"], owner: "/virtual-movie-night" },
    ],
    parentLinks: ["/virtual-movie-night", "/watch-party-app"],
  },
  {
    path: "/tools/random-netflix-movie-generator",
    kind: "guide",
    ticket: "ANI-112",
    primary: g(1300, "random netflix movie generator"),
    secondary: [g(1600, "netflix roulette"), g(590, "netflix randomizer")],
    questions: [{ id: "together", label: "Watching it together", headingPhrases: ["watch it together on netflix"] }],
    ownedElsewhere: [{ phrases: ["netflix watch party"], owner: "/netflix-watch-party" }],
    parentLinks: ["/netflix-watch-party"],
  },
  {
    path: "/tools/random-disney-movie-generator",
    kind: "guide",
    ticket: "ANI-112",
    primary: g(880, "random disney movie generator"),
    secondary: [g(480, "disney movie wheel")],
    questions: [{ id: "together", label: "Watching it together", headingPhrases: ["watch it together on disney"] }],
    ownedElsewhere: [{ phrases: ["disney plus watch party"], owner: "/disney-plus-watch-party" }],
    parentLinks: ["/disney-plus-watch-party"],
  },
  // Brazilian Portuguese pages (9 Dec 2026). Volumes: Keyword Planner exact, Portuguese, Brazil
  // (geo 2076, lang 1014), 9 Dec 2026. Phrases keep their Portuguese accents: the matcher drops
  // accented letters, so they only match the same spelling on the page.
  {
    path: "/pt-br",
    kind: "home",
    ticket: "PR #869",
    primary: g(320, "assistir filmes juntos a distância", "assistir filme junto a distância"),
    secondary: [
      g(3600, "watch party"),
      g(390, "assistir junto"),
    ],
    questions: [
      { id: "what", label: "Como funciona", headingPhrases: ["como funciona"] },
      { id: "services", label: "Em quais serviços funciona", headingPhrases: ["assista com amigos em", "funciona em", "plataformas"] },
      { id: "compare", label: "Comparação com outros apps", headingPhrases: ["comparados", "comparação", "compare"] },
      { id: "price", label: "Quanto custa", headingPhrases: ["grátis", "planos", "preço"] },
    ],
    ownedElsewhere: [
      { phrases: ["watch party netflix", "netflix watch party"], owner: "/pt-br/netflix-watch-party" },
      { phrases: ["watch party prime video"], owner: "/pt-br/prime-video-watch-party" },
      { phrases: ["watch party youtube"], owner: "/pt-br/youtube-watch-party" },
      { phrases: ["app para assistir filme junto", "assistir filme junto online"], owner: "/pt-br/app-para-assistir-filme-junto" },
    ],
    parentLinks: [],
    exceptions: [
      { rule: "h1-primary", reason: "The H1 translates the owner-fixed English homepage H1 (movies, shows and anime together, in sync); the title and first paragraph carry the primary search.", ref: "ANI-36" },
    ],
  },
  // Brazilian guide, hub and directory (9 Dec 2026). Keyword Planner exact, Portuguese, Brazil.
  {
    path: "/pt-br/como-transmitir-netflix-no-discord",
    kind: "guide",
    ticket: "PR (pt-BR Discord and app pages)",
    primary: g(1300, "como transmitir netflix no discord"),
    secondary: [],
    questions: [
      { id: "steps", label: "Passo a passo", headingPhrases: ["passo a passo"] },
      { id: "black", label: "Por que a tela fica preta, e o que tentar", headingPhrases: ["tela preta"] },
      { id: "mobile", label: "Pelo celular", headingPhrases: ["celular"] },
    ],
    ownedElsewhere: [{ phrases: ["discord tela preta"], owner: "/pt-br/discord-watch-party" }],
    parentLinks: ["/pt-br/netflix-watch-party", "/pt-br/discord-watch-party"],
  },
  {
    path: "/pt-br/discord-watch-party",
    kind: "hub",
    ticket: "PR (pt-BR Discord and app pages)",
    primary: g(720, "discord tela preta"),
    secondary: [
      g(260, "como transmitir crunchyroll no discord"),
      g(170, "como transmitir prime video no discord"),
      g(140, "como transmitir hbo max no discord"),
      g(90, "como transmitir filme no discord"),
      g(70, "como transmitir disney plus no discord"),
    ],
    questions: [
      { id: "howto", label: "Passo a passo", headingPhrases: ["passo a passo"] },
      { id: "fix", label: "Como resolver a tela preta", headingPhrases: ["resolver"] },
      { id: "activity", label: "Discord Watch Together", headingPhrases: ["watch together"] },
      { id: "price", label: "É grátis?", headingPhrases: ["grátis", "planos"] },
      { id: "phone", label: "Celular", headingPhrases: ["celular"] },
    ],
    ownedElsewhere: [{ phrases: ["como transmitir netflix no discord"], owner: "/pt-br/como-transmitir-netflix-no-discord" }],
    parentLinks: ["/pt-br"],
  },
  {
    path: "/pt-br/app-para-assistir-filme-junto",
    kind: "directory",
    ticket: "PR (pt-BR Discord and app pages)",
    primary: g(320, "app para assistir filme junto", "app para assistir filmes juntos"),
    secondary: [
      g(260, "assistir filme junto online", "assistir filmes juntos online"),
      g(70, "site para assistir filme junto"),
    ],
    questions: [
      { id: "services", label: "Em quais serviços funciona", headingPhrases: ["serviços"] },
      { id: "compare", label: "Comparação com outros apps", headingPhrases: ["comparação"] },
      { id: "price", label: "É grátis?", headingPhrases: ["grátis", "planos"] },
      { id: "phone", label: "Celular", headingPhrases: ["celular"] },
    ],
    ownedElsewhere: [{ phrases: ["assistir filmes juntos a distância"], owner: "/pt-br" }],
    parentLinks: ["/pt-br"],
  },
  {
    path: "/pt-br/netflix-watch-party",
    kind: "hub",
    ticket: "PR #869",
    primary: g(210, "watch party netflix", "netflix watch party"),
    secondary: [g(110, "assistir netflix com amigos"), g(110, "assistir netflix junto"), g(110, "teleparty netflix")],
    questions: [
      { id: "howto", label: "Como assistir com amigos (passo a passo)", headingPhrases: ["como assistir", "passo a passo"] },
      { id: "account", label: "Cada pessoa precisa de conta própria?", headingPhrases: ["conta", "assinatura"] },
      { id: "price", label: "É grátis? Planos", headingPhrases: ["grátis", "gratis", "planos", "preço"] },
      { id: "phone", label: "Funciona no celular ou na TV?", headingPhrases: ["celular", "tv"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix party"], owner: "(not targeted: searches for Teleparty itself, ANI-37)" }],
    parentLinks: ["/pt-br"],
  },
  {
    path: "/pt-br/prime-video-watch-party",
    kind: "hub",
    ticket: "PR #869",
    primary: g(110, "watch party prime video", "prime video watch party", "watchparty prime video"),
    secondary: [g(90, "watch party amazon"), g(10, "assistir prime video com amigos")],
    questions: [
      { id: "howto", label: "Como assistir com amigos (passo a passo)", headingPhrases: ["como assistir", "passo a passo"] },
      { id: "account", label: "Cada pessoa precisa de conta própria?", headingPhrases: ["conta", "assinatura"] },
      { id: "price", label: "É grátis? Planos", headingPhrases: ["grátis", "gratis", "planos", "preço"] },
      { id: "phone", label: "Funciona no celular ou na TV?", headingPhrases: ["celular", "tv"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/pt-br"],
  },
  {
    path: "/pt-br/youtube-watch-party",
    kind: "hub",
    ticket: "PR #869",
    primary: g(90, "watch party youtube", "youtube watch party"),
    secondary: [g(90, "youtube watch together"), g(70, "assistir youtube junto")],
    questions: [
      { id: "howto", label: "Como assistir com amigos (passo a passo)", headingPhrases: ["como assistir", "passo a passo"] },
      { id: "account", label: "Cada pessoa precisa de conta própria?", headingPhrases: ["conta", "assinatura"] },
      { id: "price", label: "É grátis? Planos", headingPhrases: ["grátis", "gratis", "planos", "preço"] },
      { id: "phone", label: "Funciona no celular ou na TV?", headingPhrases: ["celular", "tv"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/pt-br"],
  },
  {
    path: "/pt-br/crunchyroll-watch-party",
    kind: "hub",
    ticket: "PR #869",
    primary: g(50, "crunchyroll party"),
    secondary: [g(40, "crunchyroll watch party"), g(20, "assistir crunchyroll com amigos"), g(20, "assistir anime com amigos")],
    questions: [
      { id: "howto", label: "Como assistir com amigos (passo a passo)", headingPhrases: ["como assistir", "passo a passo"] },
      { id: "account", label: "Cada pessoa precisa de conta própria?", headingPhrases: ["conta", "assinatura"] },
      { id: "price", label: "É grátis? Planos", headingPhrases: ["grátis", "gratis", "planos", "preço"] },
      { id: "phone", label: "Funciona no celular ou na TV?", headingPhrases: ["celular", "tv"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/pt-br"],
  },
  {
    path: "/pt-br/disney-plus-watch-party",
    kind: "hub",
    ticket: "PR #869",
    primary: g(30, "watch party disney plus", "disney plus watch party"),
    secondary: [g(90, "groupwatch"), g(10, "assistir disney plus com amigos")],
    questions: [
      { id: "howto", label: "Como assistir com amigos (passo a passo)", headingPhrases: ["como assistir", "passo a passo"] },
      { id: "account", label: "Cada pessoa precisa de conta própria?", headingPhrases: ["conta", "assinatura"] },
      { id: "price", label: "É grátis? Planos", headingPhrases: ["grátis", "gratis", "planos", "preço"] },
      { id: "phone", label: "Funciona no celular ou na TV?", headingPhrases: ["celular", "tv"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/pt-br"],
  },
  {
    path: "/pt-br/hbo-max-watch-party",
    kind: "hub",
    ticket: "PR #869",
    primary: g(20, "watch party hbo max", "hbo max watch party"),
    secondary: [g(10, "assistir hbo max com amigos")],
    questions: [
      { id: "howto", label: "Como assistir com amigos (passo a passo)", headingPhrases: ["como assistir", "passo a passo"] },
      { id: "account", label: "Cada pessoa precisa de conta própria?", headingPhrases: ["conta", "assinatura"] },
      { id: "price", label: "É grátis? Planos", headingPhrases: ["grátis", "gratis", "planos", "preço"] },
      { id: "phone", label: "Funciona no celular ou na TV?", headingPhrases: ["celular", "tv"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/pt-br"],
  },
  // Spanish pages (17 Dec 2026). Volumes: Keyword Planner exact, Spanish (lang 1003), Spain plus
  // Mexico, Argentina, Chile, Colombia and Peru, added together.
  {
    path: "/es",
    kind: "home",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(4800, "watch party"),
    secondary: [g(80, "ver videos juntos")],
    questions: [
      { id: "what", label: "Cómo funciona", headingPhrases: ["cómo funciona", "cómo ver"] },
      { id: "services", label: "En qué plataformas funciona", headingPhrases: ["plataforma"] },
      { id: "price", label: "Cuánto cuesta", headingPhrases: ["gratis", "planes", "precio"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix watch party", "watch party de netflix"], owner: "/es/netflix-watch-party" }, { phrases: ["app para ver películas juntos"], owner: "/es/app-para-ver-peliculas-juntos" }],
    parentLinks: [],
    exceptions: [
      { rule: "h1-primary", reason: "The H1 translates the owner-fixed English homepage H1; the title carries the primary search.", ref: "ANI-36" },
    ],
  },
  {
    path: "/es/netflix-watch-party",
    kind: "hub",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(430, "watch party de netflix", "netflix watch party", "watch party netflix"),
    secondary: [g(290, "ver netflix con amigos"), g(20, "ver netflix a distancia")],
    questions: [
      { id: "howto", label: "Paso a paso", headingPhrases: ["paso a paso"] },
      { id: "account", label: "¿Cada persona necesita una cuenta?", headingPhrases: ["cuenta", "suscripción"] },
      { id: "price", label: "¿Es gratis?", headingPhrases: ["gratis"] },
      { id: "phone", label: "¿Funciona en el celular?", headingPhrases: ["celular"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix party"], owner: "(not targeted: searches for Teleparty itself, ANI-37)" }, { phrases: ["cómo transmitir netflix en discord"], owner: "/es/como-transmitir-netflix-en-discord" }],
    parentLinks: ["/es"],
  },
  {
    path: "/es/como-transmitir-netflix-en-discord",
    kind: "guide",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(1070, "cómo transmitir netflix en discord"),
    secondary: [g(990, "discord pantalla negra", "pantalla negra en discord"), g(150, "cómo ver películas en discord")],
    questions: [
      { id: "steps", label: "Paso a paso", headingPhrases: ["paso a paso"] },
      { id: "black", label: "Por qué sale la pantalla negra", headingPhrases: ["pantalla negra"] },
      { id: "mobile", label: "Desde el celular", headingPhrases: ["celular"] },
    ],
    ownedElsewhere: [{ phrases: ["watch party de netflix"], owner: "/es/netflix-watch-party" }],
    parentLinks: ["/es/netflix-watch-party"],
  },
  {
    path: "/es/crunchyroll-watch-party",
    kind: "hub",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(130, "crunchyroll party"),
    secondary: [g(80, "teleparty crunchyroll", "teleparty para crunchyroll"), g(50, "crunchyroll watch party"), g(20, "ver anime con amigos")],
    questions: [
      { id: "howto", label: "Paso a paso", headingPhrases: ["paso a paso"] },
      { id: "account", label: "¿Cada persona necesita una cuenta?", headingPhrases: ["cuenta", "suscripción"] },
      { id: "price", label: "¿Es gratis?", headingPhrases: ["gratis"] },
      { id: "phone", label: "¿Funciona en el celular?", headingPhrases: ["celular"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/es"],
  },
  {
    path: "/es/app-para-ver-peliculas-juntos",
    kind: "directory",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(120, "app para ver películas juntos"),
    secondary: [g(160, "ver películas con amigos online"), g(110, "ver películas juntos a distancia")],
    questions: [
      { id: "services", label: "En qué servicios funciona", headingPhrases: ["servicios"] },
      { id: "compare", label: "Comparación con otras apps", headingPhrases: ["comparación"] },
      { id: "price", label: "¿Es gratis?", headingPhrases: ["gratis"] },
      { id: "phone", label: "Celular", headingPhrases: ["celular"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/es"],
  },
  // French pages (17 Dec 2026). Volumes: Keyword Planner exact, French (lang 1002), France, Belgium,
  // Switzerland and Canada.
  {
    path: "/fr",
    kind: "home",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(5400, "watch party"),
    secondary: [],
    questions: [
      { id: "what", label: "Comment ça marche", headingPhrases: ["comment"] },
      { id: "services", label: "Plateformes compatibles", headingPhrases: ["plateforme"] },
      { id: "price", label: "Combien ça coûte", headingPhrases: ["gratuit", "formules", "offres", "prix"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix watch party", "watch party netflix"], owner: "/fr/netflix-watch-party" }, { phrases: ["regarder un film ensemble à distance"], owner: "/fr/regarder-des-films-ensemble" }],
    parentLinks: [],
    exceptions: [
      { rule: "h1-primary", reason: "The H1 translates the owner-fixed English homepage H1; the title carries the primary search.", ref: "ANI-36" },
    ],
  },
  {
    path: "/fr/netflix-watch-party",
    kind: "hub",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(1780, "watch party netflix", "netflix watch party"),
    secondary: [g(10, "regarder netflix ensemble"), g(10, "regarder netflix à distance")],
    questions: [
      { id: "howto", label: "Étape par étape", headingPhrases: ["étape par étape"] },
      { id: "account", label: "Faut-il un compte ?", headingPhrases: ["compte", "abonnement"] },
      { id: "price", label: "Est-ce gratuit ?", headingPhrases: ["gratuit"] },
      { id: "phone", label: "Sur téléphone", headingPhrases: ["téléphone"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix party"], owner: "(not targeted: searches for Teleparty itself, ANI-37)" }, { phrases: ["stream netflix sur discord"], owner: "/fr/netflix-sur-discord" }],
    parentLinks: ["/fr"],
  },
  {
    path: "/fr/netflix-sur-discord",
    kind: "guide",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(110, "stream netflix sur discord"),
    secondary: [g(140, "discord écran noir", "écran noir"), g(50, "partager netflix sur discord")],
    questions: [
      { id: "steps", label: "Étape par étape", headingPhrases: ["étape par étape"] },
      { id: "black", label: "Pourquoi l’écran est noir", headingPhrases: ["écran noir"] },
      { id: "mobile", label: "Sur téléphone", headingPhrases: ["téléphone"] },
    ],
    ownedElsewhere: [{ phrases: ["watch party netflix"], owner: "/fr/netflix-watch-party" }],
    parentLinks: ["/fr/netflix-watch-party"],
  },
  {
    path: "/fr/crunchyroll-watch-party",
    kind: "hub",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(70, "crunchyroll watch party"),
    secondary: [g(40, "crunchyroll party"), g(30, "teleparty crunchyroll", "teleparty pour crunchyroll")],
    questions: [
      { id: "howto", label: "Étape par étape", headingPhrases: ["étape par étape"] },
      { id: "account", label: "Faut-il un compte ?", headingPhrases: ["compte", "abonnement"] },
      { id: "price", label: "Est-ce gratuit ?", headingPhrases: ["gratuit"] },
      { id: "phone", label: "Sur téléphone", headingPhrases: ["téléphone"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/fr"],
  },
  {
    path: "/fr/regarder-des-films-ensemble",
    kind: "directory",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(50, "regarder un film ensemble à distance"),
    secondary: [g(10, "regarder un film à distance")],
    questions: [
      { id: "services", label: "Services compatibles", headingPhrases: ["services"] },
      { id: "compare", label: "Comparatif", headingPhrases: ["comparatif"] },
      { id: "price", label: "Gratuit ?", headingPhrases: ["gratuit"] },
      { id: "phone", label: "Sur téléphone", headingPhrases: ["téléphone"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/fr"],
  },
  // Italian pages (17 Dec 2026). Volumes: Keyword Planner exact, Italian, Italy.
  {
    path: "/it",
    kind: "home",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(1000, "watch party"),
    secondary: [],
    questions: [
      { id: "what", label: "Come funziona", headingPhrases: ["come"] },
      { id: "services", label: "Servizi compatibili", headingPhrases: ["servizi", "piattaforme", "piattaforma"] },
      { id: "price", label: "Quanto costa", headingPhrases: ["gratis", "piani", "prezzi"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix watch party"], owner: "/it/netflix-watch-party" }, { phrases: ["app per vedere film insieme"], owner: "/it/app-per-vedere-film-insieme" }],
    parentLinks: [],
    exceptions: [
      { rule: "h1-primary", reason: "The H1 translates the owner-fixed English homepage H1; the title carries the primary search.", ref: "ANI-36" },
    ],
  },
  {
    path: "/it/netflix-watch-party",
    kind: "hub",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(280, "watch party netflix", "netflix watch party"),
    secondary: [g(30, "guardare netflix insieme")],
    questions: [
      { id: "howto", label: "Passo per passo", headingPhrases: ["passo per passo"] },
      { id: "account", label: "Serve un account?", headingPhrases: ["account", "abbonamento"] },
      { id: "price", label: "È gratis?", headingPhrases: ["gratis"] },
      { id: "phone", label: "Dal telefono", headingPhrases: ["telefono"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix party"], owner: "(not targeted: searches for Teleparty itself, ANI-37)" }, { phrases: ["streammare netflix su discord"], owner: "/it/come-streammare-netflix-su-discord" }],
    parentLinks: ["/it"],
  },
  {
    path: "/it/prime-video-watch-party",
    kind: "hub",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(290, "watch party prime video", "prime video watch party", "amazon prime watch party"),
    secondary: [],
    questions: [
      { id: "howto", label: "Passo per passo", headingPhrases: ["passo per passo"] },
      { id: "account", label: "Serve un account?", headingPhrases: ["account", "abbonamento"] },
      { id: "price", label: "È gratis?", headingPhrases: ["gratis"] },
      { id: "phone", label: "Dal telefono", headingPhrases: ["telefono"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/it"],
  },
  {
    path: "/it/crunchyroll-watch-party",
    kind: "hub",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(20, "crunchyroll party", "crunchyroll watch party"),
    secondary: [],
    questions: [
      { id: "howto", label: "Passo per passo", headingPhrases: ["passo per passo"] },
      { id: "account", label: "Serve un account?", headingPhrases: ["account", "abbonamento"] },
      { id: "price", label: "È gratis?", headingPhrases: ["gratis"] },
      { id: "phone", label: "Dal telefono", headingPhrases: ["telefono"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/it"],
  },
  {
    path: "/it/come-streammare-netflix-su-discord",
    kind: "guide",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(90, "come streammare netflix su discord", "streammare netflix su discord"),
    secondary: [g(30, "condividere netflix su discord")],
    questions: [
      { id: "steps", label: "Passo per passo", headingPhrases: ["passo per passo"] },
      { id: "black", label: "Perché lo schermo è nero", headingPhrases: ["schermo nero"] },
      { id: "mobile", label: "Dal telefono", headingPhrases: ["telefono"] },
    ],
    ownedElsewhere: [{ phrases: ["watch party netflix"], owner: "/it/netflix-watch-party" }],
    parentLinks: ["/it/netflix-watch-party"],
  },
  {
    path: "/it/app-per-vedere-film-insieme",
    kind: "directory",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(280, "app per vedere film insieme", "app per vedere film insieme a distanza"),
    secondary: [],
    questions: [
      { id: "services", label: "Servizi compatibili", headingPhrases: ["servizi"] },
      { id: "compare", label: "Confronto", headingPhrases: ["confronto"] },
      { id: "price", label: "È gratis?", headingPhrases: ["gratis"] },
      { id: "phone", label: "Dal telefono", headingPhrases: ["telefono"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/it"],
  },
  // Korean pages (17 Dec 2026). Volumes: Keyword Planner exact, Korean, South Korea.
  {
    path: "/ko",
    kind: "home",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(70, "애니 같이보기", "같이보기"),
    secondary: [],
    questions: [
      { id: "what", label: "사용 방법", headingPhrases: ["방법"] },
      { id: "services", label: "지원 플랫폼", headingPhrases: ["플랫폼"] },
      { id: "price", label: "요금", headingPhrases: ["무료", "요금"] },
    ],
    ownedElsewhere: [{ phrases: ["넷플릭스 같이보기"], owner: "/ko/netflix-watch-party" }],
    parentLinks: [],
    exceptions: [
      { rule: "h1-primary", reason: "The H1 translates the owner-fixed English homepage H1; the title carries the primary search.", ref: "ANI-36" },
    ],
  },
  {
    path: "/ko/netflix-watch-party",
    kind: "hub",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(480, "넷플릭스 같이보기", "넷플릭스 같이 보기"),
    secondary: [g(170, "넷플릭스 동시시청"), g(1600, "넷플릭스 파티")],
    questions: [
      { id: "howto", label: "단계별 방법", headingPhrases: ["방법"] },
      { id: "account", label: "계정이 필요해요?", headingPhrases: ["계정", "이용권", "구독"] },
      { id: "price", label: "무료예요?", headingPhrases: ["무료"] },
      { id: "phone", label: "휴대폰", headingPhrases: ["휴대폰", "모바일"] },
    ],
    ownedElsewhere: [{ phrases: ["디스코드 넷플릭스 화면공유"], owner: "/ko/guides/how-to-screen-share-netflix-on-discord" }],
    parentLinks: ["/ko"],
  },
  {
    path: "/ko/guides/how-to-screen-share-netflix-on-discord",
    kind: "guide",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(390, "디스코드 넷플릭스 화면공유"),
    secondary: [g(880, "디스코드 화면공유 검은화면", "검은 화면")],
    questions: [
      { id: "steps", label: "단계별 방법", headingPhrases: ["방법"] },
      { id: "black", label: "검은 화면 이유", headingPhrases: ["검은 화면"] },
      { id: "mobile", label: "휴대폰", headingPhrases: ["휴대폰", "모바일"] },
    ],
    ownedElsewhere: [{ phrases: ["넷플릭스 같이보기"], owner: "/ko/netflix-watch-party" }],
    parentLinks: ["/ko/netflix-watch-party"],
  },
  {
    path: "/ko/watch-youtube-together",
    kind: "hub",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(260, "유튜브 같이보기", "유튜브 같이 보기"),
    secondary: [g(90, "유튜브 동시시청"), g(110, "유튜브 같이 보는 사이트", "같이 보는 사이트")],
    questions: [
      { id: "howto", label: "단계별 방법", headingPhrases: ["방법"] },
      { id: "account", label: "계정이 필요해요?", headingPhrases: ["계정", "이용권", "구독"] },
      { id: "price", label: "무료예요?", headingPhrases: ["무료"] },
      { id: "phone", label: "휴대폰", headingPhrases: ["휴대폰", "모바일"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/ko"],
  },
  {
    path: "/ko/watch-crunchyroll-together",
    kind: "hub",
    ticket: "Locale batch, 17 Dec 2026",
    primary: g(10, "크런치롤 같이보기", "크런치롤 같이 보기"),
    secondary: [g(70, "애니 같이보기", "애니 같이 보기")],
    questions: [
      { id: "howto", label: "단계별 방법", headingPhrases: ["방법"] },
      { id: "account", label: "계정이 필요해요?", headingPhrases: ["계정", "이용권", "구독"] },
      { id: "price", label: "무료예요?", headingPhrases: ["무료"] },
      { id: "phone", label: "휴대폰", headingPhrases: ["휴대폰", "모바일"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/ko"],
  },
  // German Prime Video and Disney+ hubs (17 Dec 2026). Volumes: Keyword Planner exact, German
  // (lang 1001), Germany, Austria and Switzerland.
  {
    path: "/de/prime-video-watchparty",
    kind: "hub",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(170, "prime video watchparty"),
    secondary: [g(260, "amazon prime watchparty"), g(260, "amazon watchparty")],
    questions: [
      { id: "howto", label: "Anleitung", headingPhrases: ["so schaut ihr"] },
      { id: "account", label: "Eigenes Konto?", headingPhrases: ["konto"] },
      { id: "price", label: "Kostenlos?", headingPhrases: ["kostenlos"] },
      { id: "phone", label: "Handy oder Fernseher", headingPhrases: ["handy"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/de"],
  },
  {
    path: "/de/disney-plus-watchparty",
    kind: "hub",
    ticket: "Locale pre-launch fixes, 17 Dec 2026",
    primary: g(210, "disney plus watchparty"),
    secondary: [g(10, "groupwatch")],
    questions: [
      { id: "howto", label: "Anleitung", headingPhrases: ["so schaut ihr"] },
      { id: "account", label: "Eigenes Konto?", headingPhrases: ["konto"] },
      { id: "price", label: "Kostenlos?", headingPhrases: ["kostenlos"] },
      { id: "phone", label: "Handy oder Fernseher", headingPhrases: ["handy"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/de"],
  },
  {
    path: "/",
    kind: "home",
    ticket: "ANI-36",
    keywordMapKey: "home",
    primary: g(3600, "watch party app", "watch party apps"),
    secondary: [
      g(6600, "watch movies together online", "watch a film together online"),
      g(3600, "watch together online"),
      g(2400, "watch movies with friends online"),
      g(2400, "watch together app"),
      g(1900, "app to watch movies together"),
      g(1600, "watch party website"),
      // Owner rule 25 Nov 2026: the homepage keeps anime and Crunchyroll relevance until the hubs take over.
      g(1000, "crunchyroll watch party", "watch party crunchyroll"),
      g(880, "watch anime together", "anime watch together"),
      g(260, "anime watch party"),
    ],
    questions: [
      { id: "what", label: "What a watch party app is / how it works", headingPhrases: ["how it works", "how anidachi works", "watch party app"] },
      { id: "services", label: "Which streaming services it works on", headingPhrases: ["works on", "streaming services"] },
      { id: "movies", label: "Watch movies and shows together online", headingPhrases: ["watch movies together online", "watch movies and shows together"] },
      { id: "anime", label: "Watch anime together on Crunchyroll", headingPhrases: ["watch anime together", "crunchyroll"] },
      { id: "compare", label: "How it compares with other watch party apps", headingPhrases: ["compares", "compare"] },
      { id: "price", label: "What it costs", headingPhrases: ["free", "price", "pricing"] },
    ],
    ownedElsewhere: [
      { phrases: ["how to watch movies with friends online", "how to watch movies together online"], owner: "/guides/watch-movies-together-online" },
      { phrases: ["netflix watch party"], owner: "/netflix-watch-party" },
      { phrases: ["youtube watch party", "watch youtube together"], owner: "/watch-youtube-together" },
      { phrases: ["prime video watch party"], owner: "/prime-video-watch-party" },
      { phrases: ["disney plus watch party"], owner: "/disney-plus-watch-party" },
      { phrases: ["hulu watch party"], owner: "/hulu-watch-party" },
      { phrases: ["hbo max watch party"], owner: "/hbo-max-watch-party" },
    ],
    parentLinks: [],
    exceptions: [
      { rule: "h1-primary", reason: "The H1 is set by the owner (19 Nov 2026, Crunchyroll added 15 Dec 2026); the title carries \"watch party app\".", ref: "ANI-36" },
    ],
  },
  {
    path: "/netflix-watch-party",
    kind: "hub",
    ticket: "ANI-67",
    keywordMapKey: "netflix",
    primary: g(18100, "netflix watch party", "watch party netflix"),
    secondary: [
      g(5400, "watch netflix together"),
      g(8100, "teleparty netflix", "netflix teleparty"),
    ],
    questions: [
      { id: "howto", label: "How AniDachi syncs Netflix", headingPhrases: ["how anidachi syncs netflix"] },
      { id: "friends", label: "Hosting friends in other homes", headingPhrases: ["friends in other homes"] },
      { id: "party", label: "What happened to Netflix Party", headingPhrases: ["netflix party"] },
      { id: "teleparty", label: "AniDachi vs Teleparty", headingPhrases: ["teleparty"] },
      { id: "discord", label: "Netflix on Discord", headingPhrases: ["discord"] },
      { id: "fix", label: "Watch party not working", headingPhrases: ["not working"] },
    ],
    ownedElsewhere: [
      { phrases: ["netflix party"], owner: "(not targeted: searches for Teleparty itself, ANI-37)" },
      // S13 (8 Dec 2026): the step-by-step searches moved to the how-to guide.
      { phrases: ["how to watch netflix together"], owner: "/guides/does-netflix-have-a-watch-party" },
      { phrases: ["how to watch netflix with friends"], owner: "/guides/does-netflix-have-a-watch-party" },
      { phrases: ["does netflix have a watch party"], owner: "/guides/does-netflix-have-a-watch-party" },
      { phrases: ["how to stream netflix on discord"], owner: "/guides/how-to-screen-share-netflix-on-discord" },
    ],
    parentLinks: ["/"],
  },
  {
    // S13 (ANI-67, owner OK 8 Dec 2026): the Netflix how-to guide. Keyword Planner exact, worldwide,
    // 8 Dec 2026 (December 2025 in brackets). The URL keeps its old slug on purpose: it is indexed.
    path: "/guides/does-netflix-have-a-watch-party",
    kind: "guide",
    ticket: "ANI-67",
    keywordMapKey: "netflix",
    // 720 (1,300) is "how to do netflix watch party"; "how to do a netflix watch party" is 480 (880).
    primary: g(720, "how to do a netflix watch party", "how to do netflix watch party"),
    secondary: [
      g(3600, "how to watch netflix together"), // 5,400 last December
      g(1000, "how to watch netflix with friends"), // 1,600
      g(590, "how to do a watch party on netflix"), // 880
      g(590, "netflix party video call"), // 260
      g(140, "how to have a watch party on netflix"), // 210
      g(110, "does netflix have a watch party", "does netflix have watch party"), // 260
    ],
    questions: [
      { id: "steps", label: "Step-by-step setup", headingPhrases: ["step by step"] },
      { id: "video", label: "Watching with video chat", headingPhrases: ["video chat"] },
      { id: "friends", label: "Friends in other homes", headingPhrases: ["with friends"] },
      { id: "devices", label: "TV and phone", headingPhrases: ["tv", "phone"] },
    ],
    ownedElsewhere: [
      { phrases: ["netflix watch party", "watch party netflix"], owner: "/netflix-watch-party" },
      { phrases: ["watch netflix together"], owner: "/netflix-watch-party" },
      { phrases: ["how to stream netflix on discord"], owner: "/guides/how-to-screen-share-netflix-on-discord" },
    ],
    parentLinks: ["/netflix-watch-party"],
    exceptions: [
      {
        rule: "owned-elsewhere",
        reason:
          "Owner-approved S13 title \"How to Do a Netflix Watch Party\" contains the hub's search; the title leads with \"How to\". Watch the ranking check's wrong-page flag for \"netflix watch party\".",
        ref: "ANI-67",
      },
    ],
  },
  {
    path: "/watch-crunchyroll-together",
    kind: "hub",
    ticket: "ANI-38",
    keywordMapKey: "crunchyroll",
    primary: g(1000, "crunchyroll watch party", "watch party crunchyroll"),
    secondary: [
      g(720, "watch crunchyroll together", "crunchyroll watch together", "watch together crunchyroll"),
      g(480, "crunchyroll party"),
      g(320, "how to watch crunchyroll with friends"),
      // Added 8 Dec 2026 (ANI-38 v3, same set-up as the HBO Max hub): Keyword Planner exact, worldwide; 170 US.
      g(320, "crunchyroll shareplay", "shareplay crunchyroll"),
    ],
    questions: [
      { id: "has", label: "Does Crunchyroll have a watch party (SharePlay)", headingPhrases: ["does crunchyroll have a watch party"] },
      { id: "howto", label: "How to watch Crunchyroll together", headingPhrases: ["how to watch crunchyroll together"] },
      { id: "friends", label: "How to watch Crunchyroll with friends online", headingPhrases: ["watch crunchyroll with friends online"] },
      { id: "party", label: "What happened to Crunchyroll Party", headingPhrases: ["crunchyroll party"] },
      { id: "teleparty", label: "Teleparty on Crunchyroll", headingPhrases: ["teleparty"] },
      { id: "account", label: "Does everyone need Crunchyroll", headingPhrases: ["everyone need crunchyroll"] },
      { id: "discord", label: "Crunchyroll on Discord", headingPhrases: ["discord"] },
    ],
    ownedElsewhere: [
      { phrases: ["how to stream crunchyroll on discord"], owner: "/guides/crunchyroll-watch-party-with-discord" },
      // 15 Dec 2026 (ANI-38): the Teleparty searches moved to their own guide.
      { phrases: ["teleparty crunchyroll", "teleparty for crunchyroll"], owner: "/guides/teleparty-crunchyroll" },
    ],
    parentLinks: ["/"],
  },
  {
    path: "/watch-anime-together",
    kind: "hub",
    ticket: "ANI-8",
    keywordMapKey: "anime",
    primary: g(880, "watch anime together", "anime watch together", "watch together anime"),
    secondary: [
      g(590, "anime together"),
      g(260, "anime watch party"),
      g(110, "how to watch anime together long distance"),
      g(90, "how to watch anime with friends"),
      g(70, "websites to watch anime together", "watch anime together website"),
    ],
    questions: [
      { id: "howto", label: "How to watch anime together", headingPhrases: ["how to watch anime together"] },
      { id: "host", label: "Host an anime watch party", headingPhrases: ["anime watch party"] },
      { id: "websites", label: "Websites to watch anime together", headingPhrases: ["websites to watch anime together"] },
      { id: "distance", label: "Long distance", headingPhrases: ["long distance"] },
    ],
    ownedElsewhere: [{ phrases: ["crunchyroll watch party"], owner: "/watch-crunchyroll-together" }],
    parentLinks: ["/"],
  },
  {
    path: "/watch-youtube-together",
    kind: "hub",
    ticket: "ANI-39",
    keywordMapKey: "youtube",
    primary: g(3600, "watch youtube together", "watch together youtube"),
    secondary: [
      g(2400, "youtube watch party", "watch party youtube"),
      g(590, "how to watch youtube with friends"),
      g(320, "watch youtube video together"),
      g(40, "youtube watch party extension"),
      // Keyword Planner exact, worldwide, 30 Nov 2026 (ANI-43: above 200/mo earns its own section).
      g(480, "teleparty youtube"),
    ],
    questions: [
      { id: "howto", label: "How to watch YouTube together", headingPhrases: ["how to watch youtube together"] },
      { id: "friends", label: "How to watch YouTube with friends online", headingPhrases: ["watch youtube with friends online"] },
      { id: "has", label: "Does YouTube have a watch party", headingPhrases: ["does youtube have a watch party"] },
      { id: "w2g", label: "Watch2Gether or AniDachi", headingPhrases: ["watch2gether"] },
      { id: "extension", label: "YouTube watch party extension", headingPhrases: ["watch party extension"] },
      { id: "teleparty", label: "Teleparty on YouTube", headingPhrases: ["teleparty"] },
    ],
    ownedElsewhere: [],
    parentLinks: ["/"],
  },
  {
    path: "/prime-video-watch-party",
    kind: "hub",
    ticket: "ANI-52",
    keywordMapKey: "prime",
    primary: g(2400, "prime video watch party", "watch party prime video"),
    secondary: [
      g(3600, "amazon prime video watch party"),
      g(2400, "amazon watch party"),
      g(1900, "amazon prime watch party", "watch party amazon prime"),
    ],
    questions: [
      { id: "howto", label: "How to watch Prime Video together", headingPhrases: ["how to watch prime video together"] },
      { id: "feature", label: "What happened to Amazon Watch Party", headingPhrases: ["amazon watch party"] },
      { id: "options", label: "Options today", headingPhrases: ["options"] },
      { id: "account", label: "Does everyone need Prime Video", headingPhrases: ["everyone need prime video"] },
      { id: "teleparty", label: "Teleparty on Prime Video", headingPhrases: ["teleparty"] },
      { id: "discord", label: "Prime Video on Discord", headingPhrases: ["discord"] },
    ],
    ownedElsewhere: [
      { phrases: ["how to stream prime video on discord"], owner: "/guides/how-to-stream-prime-video-on-discord" },
      { phrases: ["teleparty amazon prime", "teleparty prime video"], owner: "/guides/teleparty-prime-video" },
    ],
    parentLinks: ["/"],
  },
  // Teleparty on Prime Video (ANI-52 wave 3). Keyword Planner exact, worldwide, 30 Nov 2026.
  {
    path: "/guides/teleparty-crunchyroll",
    kind: "guide",
    ticket: "ANI-38",
    // Keyword Planner exact, worldwide, 15 Dec 2026 (US: 110, 110, 40).
    primary: g(390, "teleparty crunchyroll", "crunchyroll teleparty"),
    secondary: [
      g(170, "teleparty for crunchyroll"),
      g(70, "does teleparty work with crunchyroll"),
    ],
    questions: [
      { id: "howto", label: "How to use Teleparty on Crunchyroll", headingPhrases: ["how to use teleparty on crunchyroll"] },
      { id: "free", label: "Is Teleparty free on Crunchyroll", headingPhrases: ["teleparty free"] },
      { id: "fix", label: "Teleparty not working on Crunchyroll", headingPhrases: ["not working"] },
    ],
    ownedElsewhere: [
      { phrases: ["crunchyroll watch party", "watch crunchyroll together"], owner: "/watch-crunchyroll-together" },
      { phrases: ["is teleparty free"], owner: "/guides/is-teleparty-free" },
    ],
    parentLinks: ["/watch-crunchyroll-together"],
  },
  {
    path: "/guides/teleparty-prime-video",
    kind: "guide",
    ticket: "ANI-52",
    primary: g(590, "teleparty amazon prime", "amazon prime teleparty", "teleparty for amazon prime"),
    secondary: [
      g(390, "teleparty prime video"),
      g(140, "does teleparty work with amazon prime"),
      g(70, "teleparty amazon prime not working", "teleparty prime video not working"),
    ],
    questions: [
      { id: "howto", label: "How to use Teleparty on Amazon Prime", headingPhrases: ["how to use teleparty on amazon prime"] },
      { id: "free", label: "Is Teleparty free on Prime Video", headingPhrases: ["teleparty free"] },
      { id: "fix", label: "Teleparty not working on Prime Video", headingPhrases: ["not working"] },
    ],
    ownedElsewhere: [
      { phrases: ["prime video watch party", "amazon watch party"], owner: "/prime-video-watch-party" },
      { phrases: ["is teleparty free"], owner: "/guides/is-teleparty-free" },
    ],
    parentLinks: ["/prime-video-watch-party"],
  },
  // Launch hubs, 30 Nov 2026. Volumes: Keyword Planner exact, worldwide, pulled 30 Nov 2026.
  {
    path: "/disney-plus-watch-party",
    kind: "hub",
    ticket: "ANI-72",
    primary: g(1900, "disney plus watch party", "watch party disney plus", "disney+ watch party"),
    secondary: [
      g(880, "disney watch party"),
      g(720, "disney+ groupwatch", "disney plus groupwatch"),
      g(320, "how to watch disney plus with friends"),
      g(140, "how to watch disney plus together", "watch disney plus together"),
    ],
    questions: [
      { id: "feature", label: "What happened to Disney+ GroupWatch", headingPhrases: ["groupwatch"] },
      { id: "howto", label: "How to watch Disney Plus together", headingPhrases: ["how to watch disney plus together"] },
      { id: "friends", label: "How to watch Disney Plus with friends online", headingPhrases: ["watch disney plus with friends online"] },
      { id: "teleparty", label: "Teleparty on Disney+", headingPhrases: ["teleparty"] },
      { id: "hulu", label: "Hulu inside Disney+", headingPhrases: ["hulu"] },
      { id: "discord", label: "Disney+ on Discord", headingPhrases: ["discord"] },
    ],
    ownedElsewhere: [
      { phrases: ["hulu watch party"], owner: "/hulu-watch-party" },
      { phrases: ["teleparty disney plus", "disney plus teleparty"], owner: "/guides/teleparty-disney-plus" },
    ],
    parentLinks: ["/"],
  },
  {
    path: "/hulu-watch-party",
    kind: "hub",
    ticket: "ANI-73",
    primary: g(4400, "hulu watch party", "watch party hulu"),
    secondary: [
      g(70, "watch hulu together", "how to watch hulu together"),
      g(30, "how to watch hulu with friends"),
    ],
    questions: [
      { id: "feature", label: "What happened to Hulu Watch Party", headingPhrases: ["what happened to hulu watch party"] },
      { id: "disney", label: "Hulu inside Disney+", headingPhrases: ["disney"] },
      { id: "howto", label: "How to watch Hulu together with friends", headingPhrases: ["how to watch hulu together"] },
      { id: "discord", label: "Hulu on Discord", headingPhrases: ["discord"] },
    ],
    ownedElsewhere: [
      { phrases: ["disney plus watch party"], owner: "/disney-plus-watch-party" },
      { phrases: ["hulu teleparty", "teleparty hulu"], owner: "/guides/teleparty-disney-plus" },
    ],
    parentLinks: ["/"],
  },
  {
    path: "/hbo-max-watch-party",
    kind: "hub",
    ticket: "ANI-74",
    primary: g(720, "hbo max watch party", "watch party hbo max"),
    secondary: [
      g(480, "hbo watch party"),
      g(170, "hbo max shareplay"),
      g(70, "watch hbo max together", "how to watch hbo max together"),
      g(70, "how to watch hbo max with friends"),
    ],
    questions: [
      { id: "feature", label: "Does HBO Max have a watch party (SharePlay)", headingPhrases: ["does hbo max have a watch party"] },
      { id: "howto", label: "How to watch HBO Max together with friends", headingPhrases: ["how to watch hbo max together"] },
      { id: "teleparty", label: "Teleparty on HBO Max", headingPhrases: ["teleparty"] },
      { id: "account", label: "Does everyone need HBO Max", headingPhrases: ["everyone need hbo max"] },
      { id: "discord", label: "HBO Max on Discord", headingPhrases: ["discord"] },
    ],
    ownedElsewhere: [{ phrases: ["teleparty hbo max", "teleparty for hbo max"], owner: "/guides/teleparty-hbo-max" }],
    parentLinks: ["/"],
  },
  // Teleparty on HBO Max (ANI-96) and on Disney+ and Hulu (ANI-97). Keyword Planner exact, worldwide,
  // 3 Dec 2026; US figures in comments.
  {
    path: "/guides/teleparty-hbo-max",
    kind: "guide",
    ticket: "ANI-96",
    // US: teleparty for hbo max 210, teleparty hbo max 110, hbo max teleparty 70.
    primary: g(260, "teleparty for hbo max", "teleparty hbo max", "hbo max teleparty"),
    secondary: [
      g(110, "hbo teleparty"),
      g(50, "does teleparty work with hbo max"),
    ],
    questions: [
      { id: "howto", label: "How to use Teleparty on HBO Max", headingPhrases: ["how to use teleparty on hbo max"] },
      { id: "free", label: "Is Teleparty free on HBO Max", headingPhrases: ["teleparty free"] },
      { id: "fix", label: "Teleparty not working on HBO Max", headingPhrases: ["not working"] },
    ],
    ownedElsewhere: [
      { phrases: ["hbo max watch party"], owner: "/hbo-max-watch-party" },
      { phrases: ["is teleparty free"], owner: "/guides/is-teleparty-free" },
    ],
    parentLinks: ["/hbo-max-watch-party"],
  },
  {
    path: "/guides/teleparty-disney-plus",
    kind: "guide",
    ticket: "ANI-97",
    // US: teleparty disney plus 140, teleparty for disney plus 30; teleparty hulu 70, teleparty for hulu 50.
    primary: g(480, "teleparty disney plus", "teleparty for disney plus", "disney plus teleparty"),
    secondary: [
      g(90, "teleparty hulu", "hulu teleparty", "teleparty for hulu"),
      g(70, "does teleparty work with disney plus"),
      g(30, "does teleparty work with hulu"),
    ],
    questions: [
      { id: "howto", label: "How to use Teleparty on Disney+", headingPhrases: ["how to use teleparty on disney"] },
      { id: "hulu", label: "Teleparty and Hulu", headingPhrases: ["hulu"] },
      { id: "free", label: "Is Teleparty free on Disney+", headingPhrases: ["teleparty free"] },
      { id: "fix", label: "Teleparty not working on Disney+", headingPhrases: ["not working"] },
    ],
    ownedElsewhere: [
      { phrases: ["disney plus watch party"], owner: "/disney-plus-watch-party" },
      { phrases: ["hulu watch party"], owner: "/hulu-watch-party" },
      { phrases: ["is teleparty free"], owner: "/guides/is-teleparty-free" },
    ],
    parentLinks: ["/disney-plus-watch-party"],
  },
  {
    path: "/discord-watch-party",
    kind: "hub",
    ticket: "ANI-46",
    keywordMapKey: "discord_hub",
    primary: g(1000, "discord watch party", "watch party discord"),
    secondary: [
      g(1900, "how to stream movies on discord"),
      g(1600, "discord watch together", "watch together discord"),
      g(720, "how to watch movies on discord"),
      g(590, "how to watch movies together on discord"),
    ],
    questions: [
      { id: "howto", label: "How to run a Discord watch party", headingPhrases: ["discord watch party"] },
      { id: "activity", label: "Discord Watch Together activity", headingPhrases: ["watch together"] },
      { id: "movies", label: "How to watch movies together on Discord", headingPhrases: ["watch movies together on discord"] },
      { id: "platforms", label: "Setup by platform", headingPhrases: ["setup by platform", "platform"] },
    ],
    ownedElsewhere: [{ phrases: ["how to stream netflix on discord"], owner: "/guides/how-to-screen-share-netflix-on-discord" }],
    parentLinks: ["/"],
  },
  {
    path: "/watch-party-app",
    kind: "directory",
    ticket: "ANI-40",
    keywordMapKey: "directory",
    // Launch copy (ANI-75, 30 Nov 2026): the brand phrase has no measurable volume, so the page
    // targets "watch party extension"; volumes are Keyword Planner exact, worldwide, pulled 30 Nov 2026.
    primary: g(320, "watch party extension"),
    secondary: [
      g(260, "netflix watch party extension"),
      g(50, "watch party chrome extension"),
      g(40, "streaming services with watch party", "watch party streaming services"),
    ],
    questions: [
      { id: "supported", label: "Supported today", headingPhrases: ["supported"] },
      { id: "soon", label: "Coming soon", headingPhrases: ["coming soon"] },
    ],
    ownedElsewhere: [{ phrases: ["watch party app"], owner: "/" }],
    parentLinks: ["/"],
  },
  {
    path: "/guides/watch-movies-together-online",
    kind: "guide",
    ticket: "ANI-93",
    keywordMapKey: "movies_guide",
    // Retargeted 3 Dec 2026 (ANI-93). Worldwide exact; US exact in brackets: how to watch movies with
    // friends online 4,400 (US 1,900), how to watch movies together online 9,900 (US 720), how to watch a
    // movie with someone online 1,600 (US 1,000), website to watch movies together 2,400 (US 390).
    // "watch movies together online" (6,600; US 1,300) stays with the homepage.
    primary: g(4400, "how to watch movies with friends online"),
    secondary: [
      g(9900, "how to watch movies together online"),
      g(1600, "how to watch a movie with someone online"),
      g(2400, "website to watch movies together"),
    ],
    questions: [
      { id: "ways", label: "The ways to watch together, by device", headingPhrases: ["ways"] },
      { id: "phone", label: "Watching on phones", headingPhrases: ["phone"] },
      { id: "discord", label: "Watching on Discord", headingPhrases: ["discord"] },
      { id: "best", label: "Best way for your group", headingPhrases: ["best way"] },
    ],
    ownedElsewhere: [
      { phrases: ["watch party app"], owner: "/" },
      { phrases: ["watch movies together online"], owner: "/" },
    ],
    parentLinks: ["/"],
  },
  // ── Teleparty guides (ANI-68 "teleparty" section; convert best). Volumes: Keyword Planner exact, worldwide, 25 Nov 2026.
  {
    path: "/guides/is-teleparty-free",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "teleparty",
    primary: g(1600, "is teleparty free"),
    secondary: [
      // /guides/is-teleparty-safe redirects here (308), so this page owns the safety search too.
      g(1900, "is teleparty safe"),
      g(720, "teleparty premium"),
      g(320, "is teleparty legit"),
      g(110, "does teleparty cost money"),
    ],
    questions: [
      { id: "free", label: "Is Teleparty free", headingPhrases: ["is teleparty free", "free"] },
      { id: "safe", label: "Is Teleparty safe", headingPhrases: ["is teleparty safe", "safe"] },
      { id: "premium", label: "What Teleparty Premium costs", headingPhrases: ["teleparty premium", "premium"] },
    ],
    ownedElsewhere: [{ phrases: ["teleparty alternative", "teleparty alternatives"], owner: "/guides/best-teleparty-alternatives-for-anime" }],
    parentLinks: ["/compare"],
  },
  {
    path: "/guides/best-teleparty-alternatives-for-anime",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "teleparty",
    primary: g(880, "teleparty alternative", "teleparty alternatives"),
    secondary: [g(320, "apps like teleparty"), g(40, "sites like teleparty")],
    questions: [{ id: "best", label: "Best alternatives, ranked or compared", headingPhrases: ["best", "compared", "ranked"] }],
    ownedElsewhere: [
      { phrases: ["best watch party apps"], owner: "/compare" },
      { phrases: ["is teleparty free"], owner: "/guides/is-teleparty-free" },
    ],
    parentLinks: ["/compare"],
  },
  {
    path: "/guides/watch2gether-alternatives-for-anime",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "teleparty",
    primary: g(480, "watch2gether alternative", "watch2gether alternatives"),
    secondary: [g(110, "watch2gether anime"), g(40, "sites like watch2gether")],
    questions: [{ id: "best", label: "Best alternatives, ranked or compared", headingPhrases: ["best", "compared", "ranked"] }],
    ownedElsewhere: [{ phrases: ["best watch party apps"], owner: "/compare" }],
    parentLinks: ["/compare"],
  },
  {
    path: "/guides/teleparty-not-working-youtube",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "teleparty",
    primary: g(260, "teleparty not working"),
    secondary: [g(480, "teleparty youtube"), g(110, "why is teleparty not working"), g(50, "teleparty not syncing")],
    questions: [
      { id: "fix", label: "Fixes to try", headingPhrases: ["fix", "fixes"] },
      { id: "youtube", label: "Teleparty on YouTube", headingPhrases: ["youtube"] },
    ],
    ownedElsewhere: [{ phrases: ["watch youtube together", "youtube watch party"], owner: "/watch-youtube-together" }],
    parentLinks: ["/watch-youtube-together"],
  },
  {
    path: "/guides/best-anime-to-watch-with-friends",
    kind: "guide",
    ticket: "ANI-68",
    primary: g(390, "anime to watch with friends", "animes to watch with friends"),
    secondary: [g(170, "best anime to watch with friends"), g(170, "good anime to watch with friends")],
    questions: [],
    ownedElsewhere: [
      { phrases: ["watch anime together"], owner: "/watch-anime-together" },
      { phrases: ["how to watch anime with friends"], owner: "/watch-anime-together" },
    ],
    parentLinks: ["/watch-anime-together"],
  },

  // ── Discord guides (ANI-68 "discord_guides" section). Volumes: Keyword Planner exact, worldwide, 25 Nov 2026.
  {
    path: "/guides/how-to-screen-share-netflix-on-discord",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "discord_guides",
    primary: g(14800, "how to stream netflix on discord", "stream netflix on discord"),
    secondary: [
      g(3600, "how to screen share netflix on discord", "how to screenshare netflix on discord"),
      g(2400, "can you stream netflix on discord"),
      g(2400, "how to stream netflix on discord without black screen"),
      g(1600, "how to share netflix on discord", "how to share screen netflix on discord"),
      g(260, "netflix discord black screen"),
    ],
    questions: [
      { id: "can", label: "Can you stream Netflix on Discord", headingPhrases: ["can you stream netflix on discord", "can you"] },
      { id: "black", label: "Why the screen is black, and the fix", headingPhrases: ["black screen"] },
      { id: "steps", label: "Step by step", headingPhrases: ["how to stream netflix on discord", "step"] },
    ],
    ownedElsewhere: [{ phrases: ["netflix watch party"], owner: "/netflix-watch-party" }],
    parentLinks: ["/discord-watch-party", "/netflix-watch-party"],
  },
  {
    path: "/guides/can-you-screen-share-crunchyroll-on-discord",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "discord_guides",
    // ANI-86 (1 Dec 2026): this guide owns the black-screen searches; the head search moved to the
    // friends guide, matching the ranking check's keyword map.
    primary: g(1300, "can you stream crunchyroll on discord", "can i stream crunchyroll on discord"),
    secondary: [
      g(1000, "how to stream crunchyroll on discord without black screen"),
      g(210, "crunchyroll black screen discord"),
    ],
    questions: [
      { id: "can", label: "Can you screen share Crunchyroll on Discord", headingPhrases: ["can you screen share crunchyroll", "can you"] },
      { id: "black", label: "Why the screen is black, and the fix", headingPhrases: ["black screen"] },
    ],
    ownedElsewhere: [
      { phrases: ["crunchyroll watch party"], owner: "/watch-crunchyroll-together" },
      { phrases: ["how to watch crunchyroll on discord"], owner: "/guides/crunchyroll-watch-party-with-discord" },
      { phrases: ["how to stream anime on discord"], owner: "/guides/how-to-watch-anime-with-friends-on-discord" },
    ],
    parentLinks: ["/discord-watch-party", "/watch-crunchyroll-together"],
  },
  {
    path: "/guides/crunchyroll-watch-party-with-discord",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "discord_guides",
    // ANI-86 (1 Dec 2026): owns the head search, per the ranking check's keyword map.
    primary: g(4400, "how to stream crunchyroll on discord", "stream crunchyroll on discord"),
    secondary: [
      g(1300, "how to screen share crunchyroll on discord", "how to screenshare crunchyroll on discord"),
      g(320, "how to watch crunchyroll on discord"),
    ],
    questions: [
      { id: "steps", label: "Go Live step by step", headingPhrases: ["go live"] },
      { id: "voice", label: "Voice on Discord, sync with AniDachi", headingPhrases: ["voice", "sync"] },
    ],
    ownedElsewhere: [
      { phrases: ["can you stream crunchyroll on discord", "without black screen"], owner: "/guides/can-you-screen-share-crunchyroll-on-discord" },
      { phrases: ["crunchyroll watch party"], owner: "/watch-crunchyroll-together" },
    ],
    parentLinks: ["/discord-watch-party", "/watch-crunchyroll-together"],
  },
  {
    path: "/guides/can-you-screen-share-youtube-on-discord",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "discord_guides",
    primary: g(480, "how to stream youtube on discord"),
    secondary: [g(210, "can you stream youtube on discord"), g(90, "how to watch youtube on discord")],
    questions: [{ id: "watch-together", label: "Discord Watch Together for YouTube", headingPhrases: ["watch together"] }],
    ownedElsewhere: [{ phrases: ["watch youtube together", "youtube watch party"], owner: "/watch-youtube-together" }],
    parentLinks: ["/discord-watch-party", "/watch-youtube-together"],
  },
  // Launch Discord guides (ANI-72/73/74 wave 2). Keyword Planner exact, worldwide, 30 Nov 2026.
  {
    path: "/guides/how-to-stream-disney-plus-on-discord",
    kind: "guide",
    ticket: "ANI-72",
    primary: g(1900, "how to stream disney plus on discord", "how to stream disney+ on discord"),
    secondary: [g(720, "can you stream disney plus on discord"), g(390, "how to screen share disney plus on discord")],
    questions: [{ id: "black", label: "Why the screen is black, and the fix", headingPhrases: ["black screen"] }],
    ownedElsewhere: [{ phrases: ["disney plus watch party"], owner: "/disney-plus-watch-party" }],
    parentLinks: ["/discord-watch-party", "/disney-plus-watch-party"],
  },
  {
    path: "/guides/how-to-stream-hulu-on-discord",
    kind: "guide",
    ticket: "ANI-73",
    primary: g(880, "how to stream hulu on discord"),
    secondary: [g(320, "can you stream hulu on discord"), g(210, "how to screen share hulu on discord")],
    questions: [{ id: "black", label: "Why the screen is black, and the fix", headingPhrases: ["black screen"] }],
    ownedElsewhere: [{ phrases: ["hulu watch party"], owner: "/hulu-watch-party" }],
    parentLinks: ["/discord-watch-party", "/hulu-watch-party"],
  },
  {
    path: "/guides/how-to-stream-hbo-max-on-discord",
    kind: "guide",
    ticket: "ANI-74",
    primary: g(1000, "how to stream hbo max on discord"),
    secondary: [g(390, "can you stream hbo max on discord"), g(210, "how to screen share hbo max on discord"), g(40, "hbo max discord black screen")],
    questions: [{ id: "black", label: "Why the screen is black, and the fix", headingPhrases: ["black screen"] }],
    ownedElsewhere: [{ phrases: ["hbo max watch party"], owner: "/hbo-max-watch-party" }],
    parentLinks: ["/discord-watch-party", "/hbo-max-watch-party"],
  },
  {
    path: "/guides/how-to-stream-prime-video-on-discord",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "discord_guides",
    primary: g(1600, "how to stream prime video on discord"),
    secondary: [
      g(1300, "how to stream amazon prime on discord"),
      g(210, "how to screenshare prime video on discord"),
      g(50, "prime video discord black screen"),
    ],
    questions: [{ id: "black", label: "Why the screen is black, and the fix", headingPhrases: ["black screen"] }],
    ownedElsewhere: [{ phrases: ["prime video watch party"], owner: "/prime-video-watch-party" }],
    parentLinks: ["/discord-watch-party", "/prime-video-watch-party"],
  },
  {
    path: "/guides/discord-screen-share-black-screen",
    kind: "guide",
    ticket: "ANI-68",
    keywordMapKey: "discord_guides",
    primary: g(1300, "discord screen share black screen"),
    secondary: [
      g(1600, "discord stream black screen"),
      g(590, "discord black screen when streaming"),
      g(110, "why is my discord stream black"),
    ],
    questions: [
      { id: "why", label: "Why it happens", headingPhrases: ["why"] },
      { id: "fix", label: "Fixes to try", headingPhrases: ["fix", "check"] },
    ],
    ownedElsewhere: [
      { phrases: ["how to stream netflix on discord"], owner: "/guides/how-to-screen-share-netflix-on-discord" },
      { phrases: ["how to stream crunchyroll on discord"], owner: "/guides/crunchyroll-watch-party-with-discord" },
    ],
    parentLinks: ["/discord-watch-party"],
  },

  // ── Compare pages. Volumes: Keyword Planner exact, worldwide, 25 Nov 2026.
  {
    path: "/compare",
    kind: "guide",
    ticket: "ANI-44",
    keywordMapKey: "teleparty",
    primary: g(260, "best watch party apps"),
    secondary: [g(480, "watch party sites"), g(90, "best watch party websites")],
    questions: [{ id: "table", label: "Apps compared side by side", headingPhrases: ["compared", "comparison"] }],
    ownedElsewhere: [],
    parentLinks: ["/"],
  },
  {
    path: "/compare/anidachi-vs-hyperbeam",
    kind: "guide",
    ticket: "ANI-44",
    primary: g(480, "hyperbeam alternative", "hyperbeam alternatives"),
    secondary: [g(110, "sites like hyperbeam")],
    questions: [],
    ownedElsewhere: [{ phrases: ["best watch party apps"], owner: "/compare" }],
    parentLinks: ["/compare"],
  },
  {
    path: "/compare/anidachi-vs-kosmi",
    kind: "guide",
    ticket: "ANI-44",
    primary: g(110, "kosmi alternative", "kosmi alternatives"),
    secondary: [g(40, "sites like kosmi")],
    questions: [],
    ownedElsewhere: [{ phrases: ["best watch party apps"], owner: "/compare" }],
    parentLinks: ["/compare"],
  },
  {
    path: "/compare/anidachi-vs-metastream",
    kind: "guide",
    ticket: "ANI-44",
    primary: g(210, "metastream alternative", "metastream alternatives"),
    secondary: [],
    questions: [],
    ownedElsewhere: [{ phrases: ["best watch party apps"], owner: "/compare" }],
    parentLinks: ["/compare"],
  },
  {
    path: "/guides/rave-alternatives-for-youtube",
    kind: "guide",
    ticket: "ANI-44",
    keywordMapKey: "teleparty",
    primary: g(480, "rave alternative", "rave alternatives"),
    secondary: [g(590, "apps like rave")],
    questions: [],
    ownedElsewhere: [{ phrases: ["best watch party apps"], owner: "/compare" }],
    parentLinks: ["/compare"],
  },
  {
    path: "/guides/kast-alternatives-for-youtube",
    kind: "guide",
    ticket: "ANI-44",
    primary: g(70, "kast alternative", "kast alternatives"),
    secondary: [g(10, "apps like kast")],
    questions: [],
    ownedElsewhere: [{ phrases: ["best watch party apps"], owner: "/compare" }],
    parentLinks: ["/compare"],
  },
];
