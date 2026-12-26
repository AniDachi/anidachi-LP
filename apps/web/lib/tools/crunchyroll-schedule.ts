import type { ScheduleWeek } from "@/lib/tools/schedule-time";

/**
 * Crunchyroll sub simulcasts for one week, checked 26 Dec 2026.
 * Times come from the AnimeSchedule.net week 53 timetable (Crunchyroll rows only, converted
 * to UTC) and are cross-checked with the weekly slots in Crunchyroll News' winter 2027 lineup
 * (updated 24 Dec, Pacific time) and the drop times on Crunchyroll's release calendar for
 * 21-26 Dec (shown in GMT+1, so one hour is subtracted); the calendar for 28 Dec-3 Jan is not
 * published yet. Slots are JST-anchored, so UTC does not move with US daylight time. Update
 * every Monday: new weekStart, checked, episodes, and the page dateModified.
 *
 * This is the gap between the fall and winter seasons, so the week is short.
 * - On a New Year break: Dragon Ball Super: Beerus (Crunchyroll: no episode on 3 Jan;
 *   AnimeSchedule still lists one), Suikoden: The Anime (back 5 Jan), Magic Knight Rayearth
 *   (2026) (back 6 Jan) and KERORO (back 8 Jan PT).
 * - Case Closed is left out because the sources disagree: AnimeSchedule lists Ep 1226 for
 *   2 Jan, LiveChart for 9 Jan, the day the new opening theme starts in Japan.
 * - Huo Wang keeps Crunchyroll's slot (Saturday 2:00 a.m. PT) without a number: the calendar
 *   shows Ep 5 and 6 on 26 Dec, while AnimeSchedule's sub row says Ep 5 for 2 Jan.
 * - Rilakkuma keeps Crunchyroll's own drop time (02:00 UTC; AnimeSchedule lists 01:00).
 * - Winter premieres that Crunchyroll dates inside this week but still marks "Time TBA" have no
 *   slot: The Reincarnated Elf Left on a Journey and Star Gate (30 Dec), The Fledgling Demon
 *   Lord's Starter Shop (31 Dec), The Final-Boss Prince (1 Jan), The Cat and the Dragon
 *   Season 2 (2 Jan), The Kept Man of the Princess Knight, My Sword Saint Master, The Eternal
 *   Fool's Words of Wisdom and Red Riding Hood: A Detective Story (3 Jan). Add them once
 *   Crunchyroll publishes a time. Spirit Circle continues on 8 Jan.
 * "F" episodes on AnimeSchedule are shown as "Final episode" where both sources count the
 * same way.
 */
export const CRUNCHYROLL_WEEK: ScheduleWeek = {
  weekStart: "2026-12-28",
  checked: "26 Dec 2026",
  slots: [
    { title: "PSYREN", utcDay: 0, utcTime: "14:30", episode: "Ep 10", note: "Final episode" },
    { title: "Battle Spirits [Re] Zekkai No Ku", utcDay: 1, utcTime: "14:30", episode: "Ep 12" },
    { title: "The Detective Is Already Dead Season 2", utcDay: 2, utcTime: "13:30", episode: "Ep 13", note: "Final episode" },
    { title: "Paw & Palaces", utcDay: 2, utcTime: "14:30", episode: "Ep 16", note: "Final episode" },
    { title: "Rilakkuma: Goyururi Yume no Tabi", utcDay: 5, utcTime: "02:00", episode: "Ep 39" },
    { title: "Huo Wang", utcDay: 5, utcTime: "10:00" },
    { title: "Star Detective Precure!", utcDay: 6, utcTime: "01:30", episode: "Ep 48" },
    { title: "From Far Away", utcDay: 6, utcTime: "16:00", episode: "Ep 13" },
  ],
};

/** One Piece is between broadcast runs. Keep this note until episode 1181 has a date. */
export const ONE_PIECE_STATUS =
  "One Piece is on break after episode 1180 (27 Sep 2026). New episodes return in 2027 under the show’s new 26-episodes-a-year format.";
