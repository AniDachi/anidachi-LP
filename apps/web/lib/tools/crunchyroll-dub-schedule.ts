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

const CHECKED = "13 Dec 2026";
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

export const CRUNCHYROLL_DUB_WEEK: DubWeek = {
  weekStart: "2026-12-14",
  checked: CHECKED,
  slots: [
    {
      title: "PSYREN",
      utcDay: 0,
      utcTime: "14:30",
      episode: "Ep 7",
      subTitle: "PSYREN",
      episodesBehindSub: 1,
      sources: [AS("psyren"), CR("announcements/2026/10/18/psyren-anime-english-dub-release-date-cast-crew")],
      checked: CHECKED,
    },
    {
      title: "The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life",
      utcDay: 1,
      utcTime: "15:30",
      episode: "Ep 11",
      subTitle: "The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life",
      episodesBehindSub: 0,
      sources: [
        AS(
          "tsuihou-sareta-cheat-fuyo-majutsushi-wa-kimama-na-second-life-wo-ouka-suru-ore-wa-buki-dake-ja-naku-arayuru-mono-ni-kyouka-point-wo-fuyo-dekiru-shi-ore-no-ishi-de-itsudemo-kouka-wo-kaijo-dekiru-kedo-nokotta-hitotachi-daijoubu",
        ),
        CR("announcements/2026/10/5/the-laid-off-cheat-granting-mage-enjoys-a-second-lease-on-life-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "One Piece",
      utcDay: 1,
      utcTime: "17:00",
      episode: "Ep 1164",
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
      episode: "Ep 9",
      subTitle: "The World's Strongest Witch",
      episodesBehindSub: 2,
      sources: [AS("sekai-saikyou-no-majo-hajimemashita"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "Sasaki and Peeps Season 2",
      utcDay: 2,
      utcTime: "13:01",
      episode: "Ep 9",
      subTitle: "Sasaki and Peeps Season 2",
      episodesBehindSub: 2,
      sources: [AS("sasaki-to-pii-chan-2nd-season"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Detective Is Already Dead Season 2",
      utcDay: 2,
      utcTime: "13:30",
      episode: "Ep 9",
      subTitle: "The Detective Is Already Dead Season 2",
      episodesBehindSub: 2,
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
      episode: "Ep 9",
      sources: [AS("magic-knight-rayearth-shin-anime"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Prince of Tennis II: U-17 World Cup",
      utcDay: 2,
      utcTime: "16:00",
      episode: "Ep 10",
      subTitle: "The Prince of Tennis II: U-17 World Cup",
      episodesBehindSub: 2,
      sources: [AS("shin-tennis-no-oujisama-u-17-world-cup-kesshou-member-ketteisen"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "A Returner's Magic Should Be Special Season 2",
      utcDay: 2,
      utcTime: "17:15",
      subTitle: "A Returner's Magic Should Be Special Season 2",
      episodesBehindSub: 0,
      sources: [
        AS("kikansha-no-mahou-wa-tokubetsu-desu-season-2"),
        CR("announcements/2026/10/6/a-returners-magic-should-be-special-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "FX Fighter Kurumi-chan",
      utcDay: 3,
      utcTime: "12:31",
      episode: "Ep 12",
      subTitle: "FX Fighter Kurumi-chan",
      episodesBehindSub: 0,
      note: "Final episode",
      sources: [
        AS("fx-senshi-kurumi-chan"),
        CR("announcements/2026/10/2/fx-fighter-kurumi-chan-anime-english-dub-release-date-cast-crew"),
      ],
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
      episode: "Ep 23",
      subTitle: "The Exiled Heavy Knight Knows How to Game the System",
      episodesBehindSub: 2,
      sources: [AS("tsuihou-sareta-tensei-juukishi-wa-game-chishiki-de-musou-suru"), SUMMER_LIST, FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Iceblade Sorcerer Shall Rule the World II",
      utcDay: 3,
      utcTime: "17:00",
      episode: "Ep 9",
      subTitle: "The Iceblade Sorcerer Shall Rule the World II",
      episodesBehindSub: 2,
      sources: [AS("hyouken-no-majutsushi-ga-sekai-wo-suberu-ii"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "The Apothecary Diaries Season 3",
      utcDay: 4,
      utcTime: "15:00",
      watchSlug: "the-apothecary-diaries",
      subTitle: "The Apothecary Diaries Season 3",
      episodesBehindSub: 2,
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
      episode: "Ep 9",
      subTitle: "Firefly Wedding",
      episodesBehindSub: 2,
      sources: [AS("hotaru-no-yomeiri"), FALL_LIST],
      checked: CHECKED,
    },
    {
      title: "#I'm Looking For a Zombie",
      utcDay: 5,
      utcTime: "15:00",
      episode: "Ep 11",
      subTitle: "#I'm Looking For a Zombie",
      episodesBehindSub: 0,
      sources: [
        AS("zombie-sagashitemasu"),
        CR("announcements/2026/10/2/im-looking-for-a-zombie-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "Black Clover Season 2",
      utcDay: 5,
      utcTime: "15:00",
      watchSlug: "black-clover",
      subTitle: "Black Clover Season 2",
      episodesBehindSub: 2,
      sources: [
        AS("black-clover-2nd-season"),
        CR("announcements/2026/10/17/black-clover-season-2-anime-english-dub-release-date-cast-crew"),
      ],
      checked: CHECKED,
    },
    {
      title: "Magical Explorer",
      utcDay: 5,
      utcTime: "16:30",
      episode: "Ep 13",
      subTitle: "Magical Explorer",
      episodesBehindSub: 0,
      note: "Final episode",
      sources: [
        AS("magical-explorer"),
        CR("latest/2026/10/5/magical-explorer-anime-english-dub-now-streaming-on-crunchyroll"),
      ],
      checked: CHECKED,
    },
    {
      title: "Horror Collector",
      utcDay: 5,
      utcTime: "17:15",
      episode: "Ep 9",
      subTitle: "Horror Collector",
      episodesBehindSub: 2,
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
      title: "Reborn as a Space Mercenary",
      utcDay: 6,
      utcTime: "14:00",
      episode: "Ep 12",
      subTitle: "Reborn as a Space Mercenary",
      episodesBehindSub: 0,
      sources: [
        AS("mezametara-saikyou-soubi-to-uchuusenmochi-datta-node-ikkodate-mezashite-youhei-toshite-jiyuu-ni-ikitai"),
        CR("announcements/2026/10/2/reborn-as-a-space-mercenary-i-woke-up-piloting-the-strongest-starship-anime-english-dub-release-date-cast-crew"),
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
    {
      title: "As a Reincarnated Aristocrat, I'll Use My Appraisal Skill to Rise in the World Season 3",
      utcDay: 6,
      utcTime: "15:01",
      sources: [
        AS("tensei-kizoku-kantei-skill-de-nariagaru-3rd-season"),
        CR(
          "announcements/2026/10/19/as-a-reincarnated-aristocrat-ill-use-my-appraisal-skill-to-rise-in-the-world-season-3-anime-english-dub-now-streaming-on-crunchyroll-cast-crew",
        ),
      ],
      checked: CHECKED,
    },
  ],
};

/*
 * Week of 14 Dec 2026: times from AnimeSchedule's week 51 timetable (converted to UTC),
 * cross-checked with Crunchyroll's release calendar for 7-13 Dec (shown in GMT+1), which
 * confirms the English drops of last week (PSYREN Ep 6, Witch/Sasaki/Detective/Rayearth Eps
 * 7-8, Tennis Eps 8-9, Exiled Knight Eps 21-22, Iceblade and Firefly Eps 7-8, Zombie Ep 10,
 * Magical Explorer Ep 12, Horror Collector Ep 8), so this week's dub episodes follow on from
 * them. The "Delayed from" notes are gone. Overgeared's dub ended last week. Magic Knight
 * Rayearth's sub Ep 11 is delayed with no date and As a Reincarnated Aristocrat Season 3 has
 * no sub row, so those two dubs no longer compare with a sub. Aoashi (dub Eps 8-9 dropped on
 * 13 Dec), Full Clearing, Black Clover, The Apothecary Diaries (EN drops at 15:10-15:15 UTC on
 * the calendar; AnimeSchedule lists 15:00) and Dragon Ball Super: Beerus count differently on
 * the two sources, so they have no episode number. The Classroom of a Black Cat and a Witch
 * (dub Ep 5, Tue 16:00), Hands Off: Sawaranaide Kotesashi-kun (dub Ep 4, Sat 02:00) and
 * Rilakkuma (dub Ep 37, Sat 02:00) still have no Crunchyroll News post, so they stay out
 * (rule 2).
 */

/** Announced in Crunchyroll's Fall 2026 dub list, but not on the weekly timetable as of CHECKED. */
export const DUBS_WITHOUT_DATE: string[] = [];

export const FALL_DUB_LIST_SOURCE = FALL_LIST;

/** One Piece English dub, from Crunchyroll's 24 Aug 2026 announcement. Update weekly. */
export const ONE_PIECE_DUB = {
  /** Dub episode released this week, and its release date (Tuesday). */
  thisWeekEpisode: 1164,
  thisWeekDate: "Tuesday, December 15",
  nextEpisode: 1165,
  nextDate: "Tuesday, December 22",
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
