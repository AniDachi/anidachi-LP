import type { ScheduleSlot, ScheduleWeek } from "@/lib/tools/schedule-time";

/**
 * Crunchyroll English dubs for one week (Mon–Sun, UTC).
 *
 * UPKEEP — every Monday, together with `crunchyroll-schedule.ts` (same `weekStart`):
 * 1. Take dub times from the AnimeSchedule.net timetable (DUB rows that list Crunchyroll),
 *    converted to UTC. Their times change with US/EU daylight time, unlike the JST-anchored
 *    sub slots, so recheck every row: One Piece is "9:00 a.m. PT", which is 16:00 UTC until
 *    1 Nov 2026 and 17:00 UTC after.
 * 2. Keep a row only when Crunchyroll News confirms that English dub (a dated "English Dub
 *    Reveals Release Date" post, or the season's dub list). Record both sources and the
 *    check date. If a time can't be confirmed, leave the row out.
 * 3. Bump episodes, `subEpisode`, `episodesBehindSub`, the One Piece block, `DUBS_WITHOUT_DATE`,
 *    and the page's `dateModified`.
 * A week that is not updated goes stale fast: if nobody can update it, say so on the page.
 */

export type DubSource = { label: string; url: string };

export type DubSlot = ScheduleSlot & {
  /** Exact title of the same show in CRUNCHYROLL_WEEK when its sub airs this week. */
  subTitle?: string;
  /** How many episodes the dub trails the sub this week; 0 = same-day dub. */
  episodesBehindSub?: number;
  sources: DubSource[];
  checked: string;
};

export type DubWeek = Omit<ScheduleWeek, "slots"> & { slots: DubSlot[] };

const CHECKED = "26 Dec 2026";
const AS = (route: string): DubSource => ({
  label: "AnimeSchedule.net dub timetable",
  url: `https://animeschedule.net/anime/${route}`,
});
const CR = (slug: string, label = "Crunchyroll News"): DubSource => ({
  label,
  url: `https://www.crunchyroll.com/news/${slug}`,
});
const FALL_LIST = CR(
  "announcements/2026/9/15/fall-2026-dubs-crunchyroll",
  "Crunchyroll News: Fall 2026 dubs list",
);
const SUMMER_LIST = CR(
  "announcements/2026/6/17/summer-2026-dubs-crunchyroll",
  "Crunchyroll News: Summer 2026 dubs list",
);
const WINTER_LINEUP = CR(
  "seasonal-lineup/2026/12/15/winter-2027-anime-crunchyroll",
  "Crunchyroll News: Winter 2027 lineup",
);

export const CRUNCHYROLL_DUB_WEEK: DubWeek = {
  weekStart: "2026-12-28",
  checked: CHECKED,
  slots: [
    {
      title: "PSYREN",
      utcDay: 0,
      utcTime: "14:30",
      episode: "Ep 8",
      subTitle: "PSYREN",
      episodesBehindSub: 2,
      sources: [AS("psyren"), CR("announcements/2026/10/18/psyren-anime-english-dub-release-date-cast-crew")],
      checked: CHECKED,
    },
    {
      title: "One Piece",
      utcDay: 1,
      utcTime: "17:00",
      episode: "Ep 1166",
      watchSlug: "one-piece",
      sources: [
        AS("one-piece"),
        CR("announcements/2026/8/24/one-piece-elbaph-arc-english-dub-weekly-stream-crunchyroll-starting-october-20"),
      ],
      checked: CHECKED,
    },
    {
      title: "The World's Strongest Witch",
      utcDay: 2,
      utcTime: "13:01",
      episode: "Ep 10",
      note: "Delayed from 23 Dec",
      sources: [AS("sekai-saikyou-no-majo-hajimemashita"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "Sasaki and Peeps Season 2",
      utcDay: 2,
      utcTime: "13:01",
      episode: "Ep 10",
      note: "Delayed from 23 Dec",
      sources: [AS("sasaki-to-pii-chan-2nd-season"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Detective Is Already Dead Season 2",
      utcDay: 2,
      utcTime: "13:30",
      episode: "Ep 10",
      subTitle: "The Detective Is Already Dead Season 2",
      episodesBehindSub: 3,
      note: "Delayed from 23 Dec",
      sources: [
        AS("tantei-wa-mou-shindeiru-season-2"),
        CR("announcements/2026/10/19/the-detective-is-already-dead-season-2-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "Magic Knight Rayearth (2026)",
      utcDay: 2,
      utcTime: "15:15",
      episode: "Ep 10",
      note: "Delayed from 23 Dec",
      sources: [AS("magic-knight-rayearth-shin-anime"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Prince of Tennis II: U-17 World Cup",
      utcDay: 2,
      utcTime: "16:00",
      episode: "Ep 11",
      note: "Delayed from 23 Dec",
      sources: [AS("shin-tennis-no-oujisama-u-17-world-cup-kesshou-member-ketteisen"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "Dragon Ball Super: Beerus",
      utcDay: 3,
      utcTime: "16:00",
      watchSlug: "dragon-ball-super",
      sources: [
        AS("dragon-ball-super-beerus"),
        CR("announcements/2026/11/5/dragon-ball-super-beerus-english-spanish-portuguese-dubs-stream-november-12"),
      ],
      checked: CHECKED,
    },
    {
      title: "The Exiled Heavy Knight Knows How to Game the System",
      utcDay: 3,
      utcTime: "16:00",
      episode: "Ep 24",
      note: "Delayed from 24 Dec",
      sources: [AS("tsuihou-sareta-tensei-juukishi-wa-game-chishiki-de-musou-suru"), SUMMER_LIST, FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Iceblade Sorcerer Shall Rule the World II",
      utcDay: 3,
      utcTime: "17:00",
      episode: "Ep 10",
      note: "Delayed from 24 Dec",
      sources: [AS("hyouken-no-majutsushi-ga-sekai-wo-suberu-ii"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Apothecary Diaries Season 3",
      utcDay: 4,
      utcTime: "15:00",
      note: "Delayed from 25 Dec",
      watchSlug: "the-apothecary-diaries",
      sources: [
        AS("kusuriya-no-hitorigoto-zoku-hen"),
        CR("announcements/2026/10/15/the-apothecary-diaries-season-3-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "Firefly Wedding",
      utcDay: 4,
      utcTime: "16:00",
      episode: "Ep 10",
      note: "Delayed from 25 Dec",
      sources: [AS("hotaru-no-yomeiri"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "Rilakkuma: Goyururi Yume no Tabi",
      utcDay: 5,
      utcTime: "02:00",
      episode: "Ep 39",
      subTitle: "Rilakkuma: Goyururi Yume no Tabi",
      episodesBehindSub: 0,
      sources: [AS("rilakkuma"), WINTER_LINEUP],
      checked: CHECKED,
    },
    {
      title: "Black Clover Season 2",
      utcDay: 5,
      utcTime: "15:00",
      watchSlug: "black-clover",
      sources: [
        AS("black-clover-2nd-season"),
        CR("announcements/2026/10/17/black-clover-season-2-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "Horror Collector",
      utcDay: 5,
      utcTime: "17:15",
      sources: [AS("kyoufu-collector"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "Aoashi Season 2",
      utcDay: 6,
      utcTime: "09:00",
      sources: [
        AS("ao-ashi-2nd-season"),
        CR("announcements/2026/10/17/aoashi-season-2-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "Full Clearing Another World under a Goddess with Zero Believers",
      utcDay: 6,
      utcTime: "14:31",
      sources: [AS("shinja-zero-no-megami-sama-to-hajimeru-isekai-kouryaku"), FALL_LIST],
      checked: CHECKED,
    },
  ],
};

/*
 * Week of 28 Dec 2026: times from AnimeSchedule's week 53 timetable (converted to UTC).
 * Most English dubs took the Christmas week off: AnimeSchedule marks them delayed and
 * Crunchyroll's release calendar shows no English drop for them on 23-25 Dec, so the episodes
 * expected then move to this week and carry a "Delayed from" note. PSYREN's dub Ep 7 did drop
 * on 21 Dec, so Ep 8 follows. Crunchyroll News' winter 2027 lineup (updated 24 Dec) confirms
 * the dub slots of Magic Knight Rayearth (Wed 7:15 a.m. PT), Dragon Ball Super: Beerus (Thu
 * 8:00 a.m. PT; only its sub breaks on 3 Jan) and Rilakkuma (Fri 6:00 p.m. PT), which makes
 * Rilakkuma a same-day row from this week. The Laid-Off Mage, A Returner's Magic, Zombie, Space
 * Mercenary and Reincarnated Aristocrat Season 3 dubs end in the week of 21 Dec. Most subs have
 * ended, so few rows compare with a sub. No episode number: The Apothecary Diaries, Black
 * Clover, Aoashi and Full Clearing (the sources count differently), Beerus, and Horror
 * Collector (its 26 Dec dub drop was not confirmed at the time of the check). The Classroom of
 * a Black Cat and a Witch (dub Ep 7, Tue 16:00) and Hands Off: Sawaranaide Kotesashi-kun (dub
 * Ep 6, Sat 02:00) still have no Crunchyroll News post, so they stay out (rule 2). Winter 2027
 * dub dates are still "To be announced" apart from MASHLE Season 3 on 9 Jan.
 */

/** Announced in Crunchyroll's Fall 2026 dub list, but not on the weekly timetable as of CHECKED. */
export const DUBS_WITHOUT_DATE: string[] = [];

export const FALL_DUB_LIST_SOURCE = FALL_LIST;

/** One Piece English dub, from Crunchyroll's 24 Aug 2026 announcement. Update weekly. */
export const ONE_PIECE_DUB = {
  /** Dub episode released this week, and its release date (Tuesday). */
  thisWeekEpisode: 1166,
  thisWeekDate: "Tuesday, December 29",
  nextEpisode: 1167,
  nextDate: "Tuesday, January 5",
  releaseTime: "9:00 a.m. PT",
  /** Last episode aired in Japan before the broadcast break. */
  japanLatestEpisode: 1180,
  regions:
    "the United States, Canada, Australia, New Zealand, South Africa, India, Southeast Asia and Latin America",
  source: CR(
    "announcements/2026/8/24/one-piece-elbaph-arc-english-dub-weekly-stream-crunchyroll-starting-october-20",
  ),
} as const;

/** "Same day as sub", "2 eps behind sub", or the row's own note. */
export function dubNote(slot: DubSlot): string | undefined {
  if (slot.note) return slot.note;
  if (slot.episodesBehindSub === undefined) return undefined;
  if (slot.episodesBehindSub === 0) return "Same day as sub";
  return `${slot.episodesBehindSub} ${slot.episodesBehindSub === 1 ? "ep" : "eps"} behind sub`;
}

/** Counts for the lag summary: same-day dubs, dubs behind the sub, and the typical gap. */
export function dubLagSummary(week: DubWeek): {
  total: number;
  sameDay: number;
  behind: number;
  /** Most common gap among dubs that trail the sub, in episodes. */
  typicalGap: number | null;
} {
  const compared = week.slots.filter((slot) => slot.episodesBehindSub !== undefined);
  const gaps = compared.map((slot) => slot.episodesBehindSub ?? 0).filter((gap) => gap > 0);
  const counts = new Map<number, number>();
  for (const gap of gaps) counts.set(gap, (counts.get(gap) ?? 0) + 1);
  const typicalGap =
    [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? null;
  return {
    total: week.slots.length,
    sameDay: compared.length - gaps.length,
    behind: gaps.length,
    typicalGap,
  };
}

/** The week with each row's note filled in, ready for the schedule component. */
export function withDubNotes(week: DubWeek): ScheduleWeek {
  return {
    weekStart: week.weekStart,
    checked: week.checked,
    slots: week.slots.map(({ title, utcDay, utcTime, episode, watchSlug, ...rest }) => ({
      title,
      utcDay,
      utcTime,
      episode,
      watchSlug,
      note: dubNote({ title, utcDay, utcTime, episode, watchSlug, ...rest }),
    })),
  };
}
