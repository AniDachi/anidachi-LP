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
  type MovieLength,
} from "@/lib/movie-picker";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import { SUPPORTED_PLATFORMS } from "@/lib/product-facts";
import { WATCHROOM_CTA, type Watchroom } from "@/lib/watchroom-cta";
import { cn } from "@/lib/utils";
import styles from "./movie-picker.module.css";

export type MovieListId = "main" | "netflix" | "disney";

/** Each list is its own chunk, loaded after the page, so the first pick shows without waiting. */
const LOAD_LIST: Record<MovieListId, () => Promise<{ default: unknown }>> = {
  main: () => import("@/lib/movies/main.json"),
  netflix: () => import("@/lib/movies/netflix.json"),
  disney: () => import("@/lib/movies/disney.json"),
};

const LENGTHS: { value: MovieLength; label: string }[] = [
  { value: "short", label: "Under 90 min" },
  { value: "medium", label: "90 to 120 min" },
  { value: "long", label: "Over 120 min" },
];
const RATINGS: { value: NonNullable<MovieFilters["maxRating"]>; label: string }[] = [
  { value: "G", label: "G only" },
  { value: "PG", label: "PG or lower" },
  { value: "PG-13", label: "PG-13 or lower" },
];

/** Services with a movie catalog. `room` picks the button text used on that service's hub. */
const SERVICES: { id: string; room: Watchroom }[] = [
  { id: "netflix", room: "netflix" },
  { id: "disney-plus", room: "disney_plus" },
  { id: "prime-video", room: "prime_video" },
  { id: "hbo-max", room: "hbo_max" },
  { id: "hulu", room: "hulu" },
];

/** The title swaps mid-roll; a new roll waits until the dice have landed. */
const SWAP_MS = 450;
const BUSY_MS = 860;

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

export function MoviePicker({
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
}: {
  /** The page H1; the second part is in the brand colour. */
  heading: [string, string];
  pagePath: string;
  list: MovieListId;
  /** Pick shown in the page HTML before anyone rolls. */
  first: Movie;
  /** TMDB poster path of `first`. Leave it out and the tool shows no posters. */
  firstPoster?: string;
  total: number;
  genreLabel?: string;
  genres: string[];
  decades?: string[];
  showLength?: boolean;
  showRating?: boolean;
  /** Fixed service on the Netflix and Disney pages; the main page lets people choose. */
  service?: string;
}) {
  const [movies, setMovies] = useState<Movie[] | null>(null);
  const [posters, setPosters] = useState<Record<string, string>>({});
  const [loadFailed, setLoadFailed] = useState(false);
  const [filters, setFilters] = useState<MovieFilters>({});
  const [vetoed, setVetoed] = useState<string[]>([]);
  const [current, setCurrent] = useState<Movie | null>(first);
  const [rolls, setRolls] = useState(0);
  /** Set while the old title leaves; a veto slides it aside. */
  const [leaving, setLeaving] = useState<"roll" | "veto" | null>(null);
  const [phone, setPhone] = useState(false);
  /** "offered": a friend sent this pick. "kept": a friend agreed to the pick and sent it back. */
  const [friend, setFriend] = useState<"offered" | "kept" | null>(null);
  const [notice, setNotice] = useState("");
  const [manualLink, setManualLink] = useState<string | null>(null);
  const [watchOpen, setWatchOpen] = useState(false);
  const [chosen, setChosen] = useState<string | undefined>(service);
  const timer = useRef<number | undefined>(undefined);
  const watchSeen = useRef(false);
  const busyUntil = useRef(0);
  const diceRef = useRef<DiceStageHandle>(null);
  const rollRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const track = useCallback(
    (name: ConversionFunnelEvent, extra: Record<string, unknown> = {}) =>
      trackConversion(name, {
        page_path: pagePath,
        page_template: inferPageTemplateFromPath(pagePath),
        placement: "movie_picker",
        ...extra,
      }),
    [pagePath],
  );

  useEffect(() => {
    let live = true;
    LOAD_LIST[list]()
      .then((module) => live && setMovies(module.default as Movie[]))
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
    import("@/lib/movies/posters.json")
      .then((module) => live && setPosters(module.default.paths as Record<string, string>))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [withPosters]);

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
      const shared = parseShareHash(window.location.hash, movies);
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
      track("movie_shared_pick_opened", { movie_title: shared.pick.title, veto_count: shared.vetoed.length, kept: shared.kept });
      // On a phone the pick sits below the heading and filters, so bring it on screen.
      window.requestAnimationFrame(() => {
        const bottom = actionsRef.current?.getBoundingClientRect().bottom ?? 0;
        if (bottom > window.innerHeight) stageRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [movies, track]);

  const pool = useMemo(
    () => (movies ? filterMovies(movies, filters, vetoed) : []),
    [movies, filters, vetoed],
  );
  const titles = useMemo(() => new Map((movies ?? []).map((movie) => [movie.id, movie.title])), [movies]);
  const ready = movies !== null;
  const started = rolls > 0 || friend !== null;
  const canWatch = started && current !== null;

  useEffect(() => {
    if (!canWatch || watchSeen.current) return;
    watchSeen.current = true;
    track("cta_impression", { cta_variant: "movie_watch_together" });
  }, [canWatch, track]);

  function roll(nextFilters: MovieFilters, nextVetoed: string[], effect: "roll" | "veto" = "roll") {
    if (!movies) return;
    const pick = list === "main" ? pickBalancedMovie : pickMovie;
    const next = pick(filterMovies(movies, nextFilters, nextVetoed), current?.id);
    const land = () => {
      setLeaving(null);
      setCurrent(next);
      setRolls((n) => n + 1);
    };
    window.clearTimeout(timer.current);
    setFriend(null);
    setManualLink(null);
    setWatchOpen(false);
    setNotice(next && next.id === current?.id ? "This is the only match. Try a wider filter." : "");
    // The old shared pick must not come back when the page reloads.
    if (window.location.hash.startsWith("#pick=")) {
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

  function changeFilter(change: Partial<MovieFilters>) {
    const next = { ...filters, ...change };
    setFilters(next);
    if (!movies) return;
    // Keep the pick when it still fits; otherwise, or mid-roll, roll one that does.
    if (!leaving && current && filterMovies([current], next, vetoed).length > 0) return;
    roll(next, vetoed);
  }

  function rollAgain() {
    if (!movies || performance.now() < busyUntil.current) return;
    if (!current) return startOver();
    track("movie_rolled", { roll_number: rolls + 1 });
    roll(filters, vetoed);
  }

  function veto() {
    if (!current || performance.now() < busyUntil.current) return;
    const next = [...vetoed, current.id];
    track("movie_vetoed", { movie_title: current.title, from_friend: friend !== null });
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
    const text = kept ? `I'm in for ${name}. Let's watch it.` : `Movie night pick: ${name}. Keep it or veto it.`;
    const message = `${text}\n${url}`;
    setManualLink(null);
    const phone = window.matchMedia("(pointer: coarse)").matches;
    if (phone && typeof navigator.share === "function") {
      try {
        await navigator.share({ text, url });
        track("movie_pick_shared", { movie_title: current.title, method: "share_sheet", kept });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      setNotice(
        kept
          ? "Copied. Paste it in your chat so they know you're in."
          : "Copied with the movie name. Friends can keep this pick or veto it.",
      );
      track("movie_pick_shared", { movie_title: current.title, method: "copy", kept });
    } catch {
      setNotice("Copy this and send it to your friends:");
      setManualLink(message.replace("\n", " "));
      track("movie_pick_shared", { movie_title: current.title, method: "manual", kept });
    }
  }

  function openWatch() {
    if (!current || leaving) return;
    const next = !watchOpen;
    setWatchOpen(next);
    if (!next) return;
    track("movie_watch_together_opened", { movie_title: current.title, service: chosen });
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
        {main === "watch" ? "Watch it with friends" : "Watch"}
      </button>
    ) : null,
    roll: (
      <button key="roll" ref={rollRef} type="button" onClick={rollAgain} disabled={!ready} className={main === "roll" ? styles.primary : undefined}>
        <Dices aria-hidden />
        {!current ? "Start over" : started ? "Roll again" : "Roll the dice"}
      </button>
    ),
    veto: canWatch ? (
      <button key="veto" type="button" onClick={veto}>
        <X aria-hidden />
        Veto
      </button>
    ) : null,
    share: canWatch ? (
      <button key="share" type="button" onClick={share} className={main === "share" ? styles.primary : undefined}>
        {friend === "offered" ? <Check aria-hidden /> : <Link2 aria-hidden />}
        {friend === "offered" ? "Keep it and send back" : "Send to friends"}
      </button>
    ) : null,
  };
  const platform = SUPPORTED_PLATFORMS.find((item) => item.id === chosen);
  const room = SERVICES.find((item) => item.id === chosen)?.room;

  return (
    <section data-movie-picker aria-labelledby="movie-picker-heading" className={styles.scene}>
      <div className={styles.ambience} aria-hidden>
        <span className={cn(styles.charm, styles.heart)}>❤️</span>
        <span className={cn(styles.charm, styles.eyes)}>👀</span>
        <span className={cn(styles.charm, styles.awed)}>🤩</span>
        <span className={cn(styles.charm, styles.grin)}>😄</span>
        <span className={cn(styles.charm, styles.nearHeart)}>❤️</span>
        <span className={cn(styles.charm, styles.nearCorn)}>🍿</span>
      </div>
      <div className={styles.picker}>
        <span className={cn(styles.charm, styles.pop)} aria-hidden>🍿</span>
        <span className={cn(styles.charm, styles.slate)} aria-hidden>🎬</span>
        <h1 id="movie-picker-heading" className={styles.heading}>
          {heading[0]} <span>{heading[1]}</span>
        </h1>
        <div className={styles.filterbar}>
          <div className={styles.filters}>
            <Filter
              label={genreLabel}
              anyLabel={`Any ${genreLabel.toLowerCase()}`}
              value={filters.genre}
              options={genres.map((genre) => ({ value: genre, label: genre }))}
              disabled={!ready}
              onChange={(genre) => changeFilter({ genre })}
            />
            {decades ? (
              <Filter
                label="Decade"
                anyLabel="Any decade"
                value={filters.decade}
                options={decades.map((decade) => ({ value: decade, label: decade }))}
                disabled={!ready}
                onChange={(decade) => changeFilter({ decade })}
              />
            ) : null}
            {showLength ? (
              <Filter
                label="Length"
                anyLabel="Any length"
                value={filters.length}
                options={LENGTHS}
                disabled={!ready}
                onChange={(length) => changeFilter({ length: length as MovieLength | undefined })}
              />
            ) : null}
            {showRating ? (
              <Filter
                label="Age rating"
                shortLabel="Rating"
                anyLabel="Any rating"
                value={filters.maxRating}
                options={RATINGS}
                disabled={!ready}
                onChange={(maxRating) => changeFilter({ maxRating: maxRating as MovieFilters["maxRating"] })}
              />
            ) : null}
          </div>
          <span className={styles.count}>
            {(ready ? pool.length : total).toLocaleString("en-US")} {ready && pool.length === 1 ? "movie" : "movies"}
          </span>
        </div>

        <div ref={stageRef} className={cn(styles.stage, withPosters && current && styles.withPoster)}>
          <DiceStage ref={diceRef} onRoll={rollAgain} />
          {withPosters && current ? (
            <div key={`poster-${current.id}-${rolls}`} className={cn(styles.poster, motion)}>
              <MoviePoster movie={current} path={posters[current.id] ?? (current.id === first.id ? firstPoster : undefined)} />
            </div>
          ) : null}
          <div className={styles.result}>
            <p className={styles.host}>
              <Rays />
              {friend === "kept"
                ? "Your friend kept this pick"
                : friend === "offered"
                  ? "A friend sent you this pick"
                  : started
                    ? "You should watch"
                    : "What should we watch?"}
              <Rays />
            </p>
            <div
              key={`${current?.id}-${rolls}`}
              className={motion}
            >
              <p className={styles.title} data-title data-fit={titleFit(current?.title ?? "")}>
                {current ? current.title : "No movie fits"}
              </p>
              {current ? (
                <p className={styles.meta}>
                  {[current.year, `${current.minutes} min`, current.rating, current.genre].filter(Boolean).map((fact) => (
                    <span key={String(fact)}>{fact}</span>
                  ))}
                </p>
              ) : null}
              <div className={styles.summary}>
                <p>{current ? current.description : "Widen a filter, or start over with every movie back in."}</p>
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
          {loadFailed ? "The movie list did not load. Reload the page to try again." : notice}
        </p>
        {manualLink ? (
          <div className={styles.note}>
            <input readOnly value={manualLink} aria-label="Link to this pick" onFocus={(event) => event.target.select()} />
          </div>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {started && !leaving && current ? `Picked ${current.title}, ${current.year}` : ""}
        </p>
        {filters.maxRating ? (
          <p className={styles.note}>Movies with no US rating in our list are hidden while this filter is on.</p>
        ) : null}
        {vetoed.length > 0 ? (
          <p className={styles.note}>
            Vetoed: {vetoed.map((id) => titles.get(id)).filter(Boolean).join(", ")}.{" "}
            <button type="button" onClick={clearVetoes}>
              Clear vetoes
            </button>
          </p>
        ) : null}

      {watchOpen && current ? (
        <div
          id="movie-watch-panel"
          ref={panelRef}
          tabIndex={-1}
          role="region"
          aria-label={`Watch ${current.title} with friends`}
          className={styles.panel}
        >
          <p className="text-lg font-semibold tracking-[-0.02em] text-ani-text">
            Watch {current.title} with friends
          </p>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-ani-muted">
            This movie runs {current.minutes} minutes. {PRICING_FREE20_SUMMARY} Only the host needs a
            plan; friends join free.{" "}
            <Link href="/pricing" className="text-ani-text underline decoration-ani-line underline-offset-4 hover:decoration-ani-text">
              See plans
            </Link>
          </p>
          {service ? null : (
            <div className="mt-4" role="group" aria-label="Where will you watch it?">
              <p className="text-sm text-ani-muted">Where will you watch it?</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SERVICES.map(({ id }) => {
                  const item = SUPPORTED_PLATFORMS.find((entry) => entry.id === id);
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={chosen === id}
                      onClick={() => {
                        setChosen(id);
                        track("movie_service_chosen", { movie_title: current.title, service: id });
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
                We don&apos;t track where movies stream, so check that everyone can open it on {platform.name} first.
              </p>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-ani-text marker:text-ani-muted">
                <li>Add AniDachi to Chrome on a computer.</li>
                <li>
                  Open {current.title} {platform.id === "hulu" ? "in the Hulu hub inside Disney+" : `on ${platform.name}`}. Each
                  person uses their own access.
                </li>
                <li>Create a room on the player and send your friends the invite link. AniDachi keeps everyone in sync.</li>
              </ol>
              <Button variant="cream" size="control" className="mt-5 w-full px-8 text-sm sm:w-auto" asChild>
                <InstallLink
                  href={INSTALL_HUB_PATH}
                  storePlacement="movie_picker"
                  onClick={() =>
                    track("cta_click", {
                      cta_variant: "movie_picker_install",
                      movie_title: current.title,
                      service: platform.id,
                    })
                  }
                >
                  {WATCHROOM_CTA[room].label}
                </InstallLink>
              </Button>
            </>
          ) : null}
        </div>
      ) : null}
      </div>
    </section>
  );
}
