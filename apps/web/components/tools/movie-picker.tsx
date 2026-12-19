"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Dices, Link2, Users, X } from "lucide-react";
import { DiceStage, type DiceStageHandle } from "@/components/tools/movie-dice-stage";
import { MoviePoster, preloadPoster } from "@/components/tools/movie-poster";
import { InstallLink } from "@/components/install-link";
import { Button } from "@/components/ui/button";
import {
  inferPageTemplateFromPath,
  trackConversion,
  type ConversionFunnelEvent,
} from "@/lib/conversion-events";
import { INSTALL_HUB_PATH } from "@/lib/install-cta";
import {
  buildShareHash,
  filterMovies,
  parseShareHash,
  pickBalancedMovie,
  pickMovie,
  type Movie,
  type MovieFilters,
} from "@/lib/movie-picker";
import { episodeText, filterSeries, seriesFromOldHash, type Series, type SeriesFilters } from "@/lib/anime-picker";
import { animeDe, animeEs, animeFr, animeIt, animeKo, animePt, movieDe, movieEs, movieFr, movieIt, movieKo, moviePt, pickerCopy, type PickerLocale } from "@/lib/locale/picker";
import { localizedPath } from "@/lib/hreflang";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { WATCHROOM_CTA, type Watchroom } from "@/lib/watchroom-cta";
import { cn } from "@/lib/utils";
import styles from "./movie-picker.module.css";

/** What the picker needs from a movie or a series. */
type Entry = { id: string; title: string; year: number; description: string };
type Filters = { genre?: string; decade?: string; length?: string; maxRating?: string };
type Service = { id: string; room: Watchroom };

/** Everything that differs between picking a movie and picking a series. */
type Kit<T extends Entry> = {
  /** Starts the analytics event names, so each tool has its own funnel. */
  kind: "movie" | "anime";
  nouns: [string, string];
  posters: () => Promise<{ default: { paths: object } }>;
  filter: (items: readonly T[], filters: Filters, vetoed?: readonly string[]) => T[];
  summary?: (item: T) => string;
  facts: (item: T) => (string | number | null)[];
  announce: (item: T) => string;
  /** First line of the watch-together panel. */
  runtime: (item: T) => string;
  guide: (item: T) => string | undefined;
  oldLink?: (hash: string, items: readonly T[]) => T | null;
  lengths: { value: string; label: string }[];
  services: Service[];
  /** Chosen before anyone clicks; people can change it. */
  firstService?: string;
  invite: string;
  emoji: string;
  reactions: readonly string[];
  /** Two stickers by the heading, then the big blurred one. */
  stickers: [string, string, string];
};

const MOVIE_KIT: Kit<Movie> = {
  kind: "movie",
  nouns: ["movie", "movies"],
  posters: () => import("@/lib/movies/posters.json"),
  filter: (items, filters, vetoed) => filterMovies(items, filters as MovieFilters, vetoed),
  facts: (movie) => [movie.year, `${movie.minutes} min`, movie.rating, movie.genre],
  announce: (movie) => `Picked ${movie.title}, ${movie.year}`,
  runtime: (movie) => `This movie runs ${movie.minutes} minutes.`,
  guide: () => undefined,
  lengths: [
    { value: "short", label: "Under 90 min" },
    { value: "medium", label: "90 to 120 min" },
    { value: "long", label: "Over 120 min" },
  ],
  services: [
    { id: "netflix", room: "netflix" },
    { id: "disney-plus", room: "disney_plus" },
    { id: "prime-video", room: "prime_video" },
    { id: "hbo-max", room: "hbo_max" },
    { id: "hulu", room: "hulu" },
  ],
  invite: "Movie night pick",
  emoji: "🎬",
  reactions: ["❤️", "😍", "🍿", "🤩", "🔥", "😂", "👏"],
  stickers: ["🍿", "🎬", "🍿"],
};

const ANIME_KIT: Kit<Series> = {
  kind: "anime",
  nouns: ["anime", "anime"],
  posters: () => import("@/lib/anime-picker/posters.json"),
  filter: (items, filters, vetoed) => filterSeries(items, filters as SeriesFilters, vetoed),
  facts: (series) => [series.year, episodeText(series), series.genres.join(", ")],
  announce: (series) => `Picked ${series.title}, ${series.year}, ${episodeText(series)}`,
  runtime: () => "Most anime episodes run about 24 minutes.",
  guide: (series) => (series.guide ? `/watch/${series.guide}-with-friends` : undefined),
  oldLink: seriesFromOldHash,
  lengths: [
    { value: "one-season", label: "Up to 13 episodes" },
    { value: "short", label: "14 to 26 episodes" },
    { value: "medium", label: "27 to 100 episodes" },
    { value: "long", label: "Over 100 episodes" },
  ],
  services: [
    { id: "crunchyroll", room: "crunchyroll" },
    { id: "netflix", room: "netflix" },
    { id: "hulu", room: "hulu" },
    { id: "prime-video", room: "prime_video" },
    { id: "disney-plus", room: "disney_plus" },
    { id: "hbo-max", room: "hbo_max" },
  ],
  firstService: "crunchyroll",
  invite: "Anime night pick",
  emoji: "🌸",
  reactions: ["🌸", "😍", "✨", "🤩", "🔥", "😂", "⚡"],
  stickers: ["🍙", "🏮", "🌸"],
};

export type MovieListId = "main" | "netflix" | "disney";

/** Each list is its own chunk, loaded after the page, so the first pick shows without waiting. */
const LOAD_LIST: Record<MovieListId | "anime", () => Promise<{ default: unknown }>> = {
  main: () => import("@/lib/movies/main.json"),
  netflix: () => import("@/lib/movies/netflix.json"),
  disney: () => import("@/lib/movies/disney.json"),
  anime: () => import("@/lib/anime-picker/series.json"),
};

const RATINGS: { value: NonNullable<MovieFilters["maxRating"]>; label: string }[] = [
  { value: "G", label: "G only" },
  { value: "PG", label: "PG or lower" },
  { value: "PG-13", label: "PG-13 or lower" },
];

/** The title swaps mid-roll; a new roll waits until the dice have landed. */
const SWAP_MS = 450;
const BUSY_MS = 860;

/** Steps that each tool reports under its own name, such as movie_rolled or anime_rolled. */
type PickerStep = "rolled" | "vetoed" | "pick_shared" | "shared_pick_opened" | "watch_together_opened" | "service_chosen";
const STEPS = new Set<string>(["rolled", "vetoed", "pick_shared", "shared_pick_opened", "watch_together_opened", "service_chosen"] satisfies PickerStep[]);

/** The pick in the address bar, from a share link or an old anime link. */
function readHash<T extends Entry>(kit: Kit<T>, items: readonly T[]) {
  const shared = parseShareHash(window.location.hash, items);
  if (shared) return shared;
  const old = kit.oldLink?.(window.location.hash, items);
  return old ? { pick: old, vetoed: [], kept: false } : null;
}

function titleFit(title: string): "large" | "medium" | "small" {
  if (title.length > 40) return "small";
  return title.length > 22 ? "medium" : "large";
}

function Rays() {
  return (
    <svg className={styles.rays} viewBox="0 0 40 34" fill="currentColor" aria-hidden>
      <path d="M33 12Q25 9 19 3Q17 0 22 1Q29 4 34 10Q35 12 33 12ZM30 19Q14 16 6 13Q1 10 8 9Q18 10 31 17Q33 20 30 19ZM32 26Q23 28 16 32Q12 34 12 30Q15 26 31 24Q35 24 32 26Z" />
    </svg>
  );
}

function Filter({
  label,
  shortLabel = label,
  anyLabel,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  /** Shown on phones while the filter is off. */
  shortLabel?: string;
  anyLabel: string;
  value: string | undefined;
  options: { value: string; label: string }[];
  disabled: boolean;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <label className={cn(styles.filter, value && styles.filtered)}>
      <span className={styles.choice} aria-hidden>
        {options.find((option) => option.value === value)?.label ?? anyLabel}
      </span>
      <span className={styles.short} aria-hidden>
        {shortLabel}
      </span>
      <select
        aria-label={label}
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value || undefined)}
      >
        <option value="">{anyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

type PickerProps<T extends Entry, L extends string> = {
  /** The page H1; the second part is in the brand colour. */
  heading: [string, string];
  locale?: PickerLocale;
  pagePath: string;
  list: L;
  /** Pick shown in the page HTML before anyone rolls. */
  first: T;
  /** TMDB poster path of `first`. Leave it out and the tool shows no posters. */
  firstPoster?: string;
  total: number;
  genreLabel?: string;
  genres: string[];
  decades?: string[];
  showLength?: boolean;
  showRating?: boolean;
  /** Fixed service on the Netflix and Disney pages; the other pages let people choose. */
  service?: string;
};

const SPANISH_MOVIE_KIT = { ...MOVIE_KIT, ...movieEs };
const SPANISH_ANIME_KIT = { ...ANIME_KIT, ...animeEs };
const GERMAN_MOVIE_KIT = { ...MOVIE_KIT, ...movieDe };
const GERMAN_ANIME_KIT = { ...ANIME_KIT, ...animeDe };

const movieKits = { en: MOVIE_KIT, de: GERMAN_MOVIE_KIT, es: SPANISH_MOVIE_KIT, it: { ...MOVIE_KIT, ...movieIt }, ko: { ...MOVIE_KIT, ...movieKo }, fr: { ...MOVIE_KIT, ...movieFr }, "pt-BR": { ...MOVIE_KIT, ...moviePt } };
const animeKits = { en: ANIME_KIT, de: GERMAN_ANIME_KIT, es: SPANISH_ANIME_KIT, it: { ...ANIME_KIT, ...animeIt }, ko: { ...ANIME_KIT, ...animeKo }, fr: { ...ANIME_KIT, ...animeFr }, "pt-BR": { ...ANIME_KIT, ...animePt } };

export function MoviePicker(props: PickerProps<Movie, MovieListId>) {
  return <Picker kit={movieKits[props.locale ?? "en"]} {...props} />;
}

export function AnimePicker(props: Omit<PickerProps<Series, "anime">, "list">) {
  return <Picker kit={animeKits[props.locale ?? "en"]} list="anime" {...props} />;
}

function Picker<T extends Entry>({
  kit,
  locale = "en",
  heading,
  pagePath,
  list,
  first,
  firstPoster,
  total,
  genreLabel = "Genre",
  genres,
  decades,
  showLength = false,
  showRating = false,
  service,
}: PickerProps<T, MovieListId | "anime"> & { kit: Kit<T> }) {
  const copy = pickerCopy[locale];
  const translateOption = (o: {value: string; label: string}) => ({ ...o, label: copy.option(o.label) });
  const [movies, setMovies] = useState<T[] | null>(null);
  const [posters, setPosters] = useState<Record<string, string>>({});
  const [loadFailed, setLoadFailed] = useState(false);
  const [filters, setFilters] = useState<Filters>({});
  const [vetoed, setVetoed] = useState<string[]>([]);
  const [current, setCurrent] = useState<T | null>(first);
  const [rolls, setRolls] = useState(0);
  /** Set while the old title leaves; a veto slides it aside. */
  const [leaving, setLeaving] = useState<"roll" | "veto" | null>(null);
  const [phone, setPhone] = useState(false);
  /** "offered": a friend sent this pick. "kept": a friend agreed to the pick and sent it back. */
  const [friend, setFriend] = useState<"offered" | "kept" | null>(null);
  const [notice, setNotice] = useState("");
  const [manualLink, setManualLink] = useState<string | null>(null);
  const [watchOpen, setWatchOpen] = useState(false);
  const [chosen, setChosen] = useState<string | undefined>(service ?? kit.firstService);
  const timer = useRef<number | undefined>(undefined);
  const watchSeen = useRef(false);
  const busyUntil = useRef(0);
  const diceRef = useRef<DiceStageHandle>(null);
  const rollRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const track = useCallback(
    (name: ConversionFunnelEvent | PickerStep, extra: Record<string, unknown> = {}, item?: T) =>
      trackConversion(STEPS.has(name) ? (`${kit.kind}_${name}` as ConversionFunnelEvent) : (name as ConversionFunnelEvent), {
        page_path: pagePath,
        page_template: inferPageTemplateFromPath(pagePath),
        placement: `${kit.kind}_picker`,
        ...(item ? { [`${kit.kind}_title`]: item.title } : {}),
        ...extra,
      }),
    [pagePath, kit],
  );

  useEffect(() => {
    let live = true;
    LOAD_LIST[list]()
      .then((module) => live && setMovies(module.default as T[]))
      .catch(() => live && setLoadFailed(true));
    return () => {
      live = false;
      window.clearTimeout(timer.current);
    };
  }, [list]);

  const withPosters = firstPoster !== undefined;
  useEffect(() => {
    if (!withPosters) return;
    let live = true;
    kit
      .posters()
      .then((module) => live && setPosters(module.default.paths as Record<string, string>))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [withPosters, kit]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // The Roll button changes place after the first roll; keep keyboard focus on it.
  useEffect(() => {
    if (rolls > 0 && document.activeElement === document.body) rollRef.current?.focus({ preventScroll: true });
  }, [rolls]);

  // A shared link sets the pick and the vetoes. It also works when pasted into an open tab.
  useEffect(() => {
    if (!movies) return;
    const open = () => {
      const shared = readHash(kit, movies);
      if (!shared) return;
      window.clearTimeout(timer.current);
      setLeaving(null);
      setFilters({});
      setCurrent(shared.pick);
      setVetoed(shared.vetoed);
      setFriend(shared.kept ? "kept" : "offered");
      setWatchOpen(false);
      setManualLink(null);
      setNotice("");
      track("shared_pick_opened", { veto_count: shared.vetoed.length, kept: shared.kept }, shared.pick);
      // On a phone the pick sits below the heading and filters, so bring it on screen.
      window.requestAnimationFrame(() => {
        const bottom = actionsRef.current?.getBoundingClientRect().bottom ?? 0;
        if (bottom > window.innerHeight) stageRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [movies, track, kit]);

  const pool = useMemo(
    () => (movies ? kit.filter(movies, filters, vetoed) : []),
    [kit, movies, filters, vetoed],
  );
  const titles = useMemo(() => new Map((movies ?? []).map((movie) => [movie.id, movie.title])), [movies]);
  const ready = movies !== null;
  const started = rolls > 0 || friend !== null;
  const canWatch = started && current !== null;

  useEffect(() => {
    if (!canWatch || watchSeen.current) return;
    watchSeen.current = true;
    track("cta_impression", { cta_variant: `${kit.kind}_watch_together` });
  }, [canWatch, track, kit]);

  function roll(nextFilters: Filters, nextVetoed: string[], effect: "roll" | "veto" = "roll") {
    if (!movies) return;
    const options = kit.filter(movies, nextFilters, nextVetoed);
    const next =
      list === "main"
        ? (pickBalancedMovie(options as unknown as Movie[], current?.id) as unknown as T | null)
        : pickMovie(options, current?.id);
    const land = () => {
      setLeaving(null);
      setCurrent(next);
      setRolls((n) => n + 1);
    };
    window.clearTimeout(timer.current);
    setFriend(null);
    setManualLink(null);
    setWatchOpen(false);
    setNotice(next && next.id === current?.id ? copy.onlyMatch : "");
    // The old shared pick must not come back when the page reloads.
    if (readHash(kit, movies)) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    if (!next || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      land();
      return;
    }
    busyUntil.current = performance.now() + BUSY_MS;
    if (withPosters) preloadPoster(posters[next.id]);
    diceRef.current?.roll();
    setLeaving(effect);
    timer.current = window.setTimeout(land, SWAP_MS);
  }

  function changeFilter(change: Partial<Filters>) {
    const next = { ...filters, ...change };
    setFilters(next);
    if (!movies) return;
    // Keep the pick when it still fits; otherwise, or mid-roll, roll one that does.
    if (!leaving && current && kit.filter([current], next, vetoed).length > 0) return;
    roll(next, vetoed);
  }

  function rollAgain() {
    if (!movies || performance.now() < busyUntil.current) return;
    if (!current) return startOver();
    track("rolled", { roll_number: rolls + 1 });
    roll(filters, vetoed);
  }

  function veto() {
    if (!current || performance.now() < busyUntil.current) return;
    const next = [...vetoed, current.id];
    track("vetoed", { from_friend: friend !== null }, current);
    setVetoed(next);
    roll(filters, next, "veto");
  }

  function clearVetoes() {
    setVetoed([]);
    if (!current) roll(filters, []);
  }

  function startOver() {
    setFilters({});
    setVetoed([]);
    roll({}, []);
  }

  async function share() {
    if (!current || leaving) return;
    // Answering a friend's pick sends the answer back; anything else is a new suggestion.
    const kept = friend === "offered";
    const url = window.location.origin + pagePath + buildShareHash(current.id, vetoed, kept);
    const name = `${current.title} (${current.year})`;
    const text = kept ? copy.accept(name) : copy.offer(name, kit.invite);
    const message = `${text}\n${url}`;
    setManualLink(null);
    const phone = window.matchMedia("(pointer: coarse)").matches;
    if (phone && typeof navigator.share === "function") {
      try {
        // The link goes inside the text: with a separate url, Copy on iPhone pastes the text without it.
        await navigator.share({ text: message });
        track("pick_shared", { method: "share_sheet", kept }, current);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      setNotice(
        kept
          ? copy.accepted
          : copy.copied(kit.nouns[0]),
      );
      track("pick_shared", { method: "copy", kept }, current);
    } catch {
      setNotice(copy.manual);
      setManualLink(message.replace("\n", " "));
      track("pick_shared", { method: "manual", kept }, current);
    }
  }

  function openWatch() {
    if (!current || leaving) return;
    const next = !watchOpen;
    setWatchOpen(next);
    if (!next) return;
    track("watch_together_opened", { service: chosen }, current);
    window.setTimeout(() => panelRef.current?.focus(), 0);
  }

  const motion = leaving === "veto" ? styles.leaveVeto : leaving ? styles.leaveRoll : rolls > 0 ? styles.enter : undefined;
  // One big button at a time: roll first, then answer a friend, share (phones) or watch.
  const main = !canWatch
    ? "roll"
    : friend === "offered"
      ? "share"
      : friend === "kept" || !phone
        ? "watch"
        : "share";
  const buttons = {
    watch: canWatch ? (
      <button key="watch" type="button" onClick={openWatch} aria-expanded={watchOpen} aria-controls="movie-watch-panel" className={main === "watch" ? styles.primary : undefined}>
        <Users aria-hidden />
        {main === "watch" ? copy.watchTogether : copy.watch}
      </button>
    ) : null,
    roll: (
      <button key="roll" ref={rollRef} type="button" onClick={rollAgain} disabled={!ready} className={main === "roll" ? styles.primary : undefined}>
        <Dices aria-hidden />
        {!current ? copy.startOver : started ? copy.again : copy.roll}
      </button>
    ),
    veto: canWatch ? (
      <button key="veto" type="button" onClick={veto}>
        <X aria-hidden />
        {copy.veto}
      </button>
    ) : null,
    share: canWatch ? (
      <button key="share" type="button" onClick={share} className={main === "share" ? styles.primary : undefined}>
        {friend === "offered" ? <Check aria-hidden /> : <Link2 aria-hidden />}
        {friend === "offered" ? copy.keep : copy.send}
      </button>
    ) : null,
  };
  const platform = SUPPORTED_PLATFORMS.find((item) => item.id === chosen);
  const guide = current ? kit.guide(current) : undefined;
  const room = kit.services.find((item) => item.id === chosen)?.room;
  const count = ready ? pool.length : total;
  const noun = kit.nouns[count === 1 ? 0 : 1];

  return (
    <section data-movie-picker aria-labelledby="movie-picker-heading" className={styles.scene}>
      <div className={styles.ambience} aria-hidden>
        <span className={cn(styles.charm, styles.heart)}>❤️</span>
        <span className={cn(styles.charm, styles.eyes)}>👀</span>
        <span className={cn(styles.charm, styles.awed)}>🤩</span>
        <span className={cn(styles.charm, styles.grin)}>😄</span>
        <span className={cn(styles.charm, styles.nearHeart)}>❤️</span>
        <span className={cn(styles.charm, styles.nearCorn)}>{kit.stickers[2]}</span>
      </div>
      <div className={styles.picker}>
        <span className={cn(styles.charm, styles.pop)} aria-hidden>{kit.stickers[0]}</span>
        <span className={cn(styles.charm, styles.slate)} aria-hidden>{kit.stickers[1]}</span>
        <h1 id="movie-picker-heading" className={styles.heading}>
          {heading[0]} <span>{heading[1]}</span>
        </h1>
        <div className={styles.filterbar}>
          <div className={styles.filters}>
            <Filter
              label={genreLabel === "Collection" ? copy.collection : copy.option(genreLabel)}
              anyLabel={genreLabel === "Collection" ? copy.anyCollection : copy.anyGenre}
              value={filters.genre}
              options={genres.map((genre) => ({ value: genre, label: copy.option(genre) }))}
              disabled={!ready}
              onChange={(genre) => changeFilter({ genre })}
            />
            {decades ? (
              <Filter
                label={copy.decade}
                anyLabel={copy.anyDecade}
                value={filters.decade}
                options={decades.map((decade) => ({ value: decade, label: copy.option(decade) }))}
                disabled={!ready}
                onChange={(decade) => changeFilter({ decade })}
              />
            ) : null}
            {showLength ? (
              <Filter
                label={copy.length}
                anyLabel={copy.anyLength}
                value={filters.length}
                options={kit.lengths.map(translateOption)}
                disabled={!ready}
                onChange={(length) => changeFilter({ length })}
              />
            ) : null}
            {showRating ? (
              <Filter
                label={copy.age}
                shortLabel={copy.rating}
                anyLabel={copy.anyRating}
                value={filters.maxRating}
                options={RATINGS.map(translateOption)}
                disabled={!ready}
                onChange={(maxRating) => changeFilter({ maxRating })}
              />
            ) : null}
          </div>
          <span className={styles.count}>
            {locale === "ko" ? `${noun} ${count.toLocaleString(locale)}편` : `${count.toLocaleString(locale)} ${noun}`}
          </span>
        </div>

        <div ref={stageRef} className={cn(styles.stage, withPosters && current && styles.withPoster)}>
          <DiceStage ref={diceRef} onRoll={rollAgain} reactions={kit.reactions} />
          {withPosters && current ? (
            <div key={`poster-${current.id}-${rolls}`} className={cn(styles.poster, motion)}>
              <MoviePoster locale={locale} title={current.title} emoji={kit.emoji} path={posters[current.id] ?? (current.id === first.id ? firstPoster : undefined)} />
            </div>
          ) : null}
          <div className={styles.result}>
            <p className={styles.host}>
              <Rays />
              {friend === "kept"
                ? copy.kept
                : friend === "offered"
                  ? copy.offered
                  : started
                    ? copy.result
                    : copy.prompt}
              <Rays />
            </p>
            <div
              key={`${current?.id}-${rolls}`}
              className={motion}
            >
              <p className={styles.title} data-title data-fit={titleFit(current?.title ?? "")}>
                {current ? current.title : copy.empty(kit.nouns[0])}
              </p>
              {current ? (
                <p className={cn(styles.meta, kit.kind === "anime" && styles.genreLine)}>
                  {kit.facts(current).filter(Boolean).map((fact) => (
                    <span key={String(fact)}>{fact}</span>
                  ))}
                </p>
              ) : null}
              <div className={styles.summary}>
                <p>{current ? (kit.summary?.(current) ?? current.description) : copy.widen(kit.nouns[0])}</p>
              </div>
            </div>
          </div>
          <div ref={actionsRef} className={styles.actions}>
            {buttons[main]}
            <div className={styles.links}>
              {(["roll", "veto", "share", "watch"] as const).map((name) => (name === main ? null : buttons[name]))}
            </div>
          </div>
        </div>

        <p role="status" className={cn(styles.note, "empty:hidden")}>
          {loadFailed ? copy.failed(kit.nouns[0]) : notice}
        </p>
        {manualLink ? (
          <div className={styles.note}>
            <input readOnly value={manualLink} aria-label={copy.link} onFocus={(event) => event.target.select()} />
          </div>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {started && !leaving && current ? kit.announce(current) : ""}
        </p>
        {filters.maxRating ? (
          <p className={styles.note}>{copy.hidden}</p>
        ) : null}
        {vetoed.length > 0 ? (
          <p className={styles.note}>
            {copy.vetoed}: {vetoed.map((id) => titles.get(id)).filter(Boolean).join(", ")}.{" "}
            <button type="button" onClick={clearVetoes}>
              {copy.clear}
            </button>
          </p>
        ) : null}

      {watchOpen && current ? (
        <div
          id="movie-watch-panel"
          ref={panelRef}
          tabIndex={-1}
          role="region"
          aria-label={copy.watchTitle(current.title)}
          className={styles.panel}
        >
          <p className="text-lg font-semibold tracking-[-0.02em] text-ani-text">
            {copy.watchTitle(current.title)}
          </p>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-ani-muted">
            {kit.runtime(current)} {copy.price}{" "}
            <Link href={localizedPath("/pricing", locale)} className="text-ani-text underline decoration-ani-line underline-offset-4 hover:decoration-ani-text">
              {copy.plans}
            </Link>
          </p>
          {service ? null : (
            <div className="mt-4" role="group" aria-label={copy.where}>
              <p className="text-sm text-ani-muted">{copy.where}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {kit.services.map(({ id }) => {
                  const item = SUPPORTED_PLATFORMS.find((entry) => entry.id === id);
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={chosen === id}
                      onClick={() => {
                        setChosen(id);
                        track("service_chosen", { service: id }, current);
                      }}
                      className={cn(
                        "min-h-11 rounded-full px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ani-focus",
                        chosen === id
                          ? "bg-ani-primary text-ani-on-primary"
                          : "border border-ani-control-border text-ani-text hover:bg-ani-hover",
                      )}
                    >
                      {item?.displayName ?? item?.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {platform && room ? (
            <>
              <p className="mt-4 text-sm text-ani-muted">
                {copy.access(platform.name, kit.kind === "anime")}
              </p>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-ani-text marker:text-ani-muted">
                <li>{copy.install}</li>
                <li>
                  {copy.open(current.title, platform.name, platform.id === "hulu")}
                </li>
                <li>{copy.create}</li>
              </ol>
              <Button variant="cream" size="control" className="mt-5 w-full px-8 text-sm sm:w-auto" asChild>
                <InstallLink
                  href={localizedPath(INSTALL_HUB_PATH, locale)}
                  storePlacement={`${kit.kind}_picker`}
                  onClick={() =>
                    track("cta_click", { cta_variant: `${kit.kind}_picker_install`, service: platform.id }, current)
                  }
                >
                  {copy.cta(WATCHROOM_CTA[room].label)}
                </InstallLink>
              </Button>
              {guide ? (
                <p className="mt-4 text-sm text-ani-muted">
                  New to this?{" "}
                  <Link href={guide} className="text-ani-text underline decoration-ani-line underline-offset-4 hover:decoration-ani-text">
                    How to watch {current.title} with friends
                  </Link>
                </p>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
      </div>
    </section>
  );
}
