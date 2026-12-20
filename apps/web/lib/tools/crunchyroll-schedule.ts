import type { ScheduleWeek } from "@/lib/tools/schedule-time";

/**
 * Crunchyroll sub simulcasts for one week, checked 20 Dec 2026.
 * Times come from the AnimeSchedule.net week 52 timetable (Crunchyroll rows only, converted
 * to UTC) and are cross-checked with the drop times on Crunchyroll's release calendar for
 * 14-20 Dec (shown in GMT+1, so one hour is subtracted); the calendar for 21-27 Dec is not
 * published yet. Slots are JST-anchored, so UTC does not move with US daylight time. Update
 * every Monday: new weekStart, checked, episodes, and the page dateModified.
 *
 * Episode numbers are left out where AnimeSchedule's count and Crunchyroll's running count
 * disagree (Chitose, A Returner's Magic Season 2, The Apothecary Diaries Season 3, Black
 * Clover Season 2, Ace of the Diamond). Rilakkuma keeps Crunchyroll's own drop time (02:00
 * UTC; AnimeSchedule lists 01:00). Suikoden: The Anime stays at 14:30 UTC (Crunchyroll News:
 * Tuesdays 6:30 a.m. PT); AnimeSchedule lists 14:31. Magic Knight Rayearth (2026) Ep 11,
 * Keroro Ep 13 and Aoashi Season 2 Ep 13 are marked delayed on AnimeSchedule with no new
 * date, so they have no slot this week. Red River, Tougen Anki, Please Excuse My Younger
 * Brothers, FX Fighter Kurumi-chan, Romelia War Chronicle, A Tale of the Secret Saint, VERTEX
 * FORCE, Magical Explorer, Magic Repo Man, Uncle's Obsession with Cute Things and Even Though
 * I'm a Super Timid Noble Girl, I Accepted the Bet ended last week. Huo Wang is left out: the
 * calendar already shows its Ep 4 on 20 Dec while AnimeSchedule lists Ep 4 for 26 Dec. Sunday
 * afternoon rows come from AnimeSchedule only: Crunchyroll's calendar did not list them for
 * 20 Dec. "F" episodes on AnimeSchedule are shown as "Final episode" where both sources count
 * the same way.
 */
export const CRUNCHYROLL_WEEK: ScheduleWeek = {
  weekStart: "2026-12-21",
  checked: "20 Dec 2026",
  slots: [
    { title: "Hello, I am a Witch and my Crush Wants me to Make a Love Potion!", utcDay: 0, utcTime: "12:31", episode: "Ep 12", note: "Final episode" },
    { title: "So What's Wrong with Getting Reborn as a Goblin?", utcDay: 0, utcTime: "13:01", episode: "Ep 12", note: "Final episode" },
    { title: "PSYREN", utcDay: 0, utcTime: "14:30", episode: "Ep 9" },
    { title: "The Cold Sato-san Is Only Sweet to Me", utcDay: 1, utcTime: "13:30", episode: "Ep 12", note: "Final episode" },
    { title: "Super Psychic Policeman Chojo", utcDay: 1, utcTime: "14:30", episode: "Ep 12", note: "Final episode" },
    { title: "Battle Spirits [Re] Zekkai No Ku", utcDay: 1, utcTime: "14:30", episode: "Ep 11" },
    { title: "Suikoden: The Anime", utcDay: 1, utcTime: "14:30", episode: "Ep 12" },
    { title: "The Laid-Off Cheat-Granting Mage Enjoys a Second Lease on Life", utcDay: 1, utcTime: "15:30", episode: "Ep 12", note: "Final episode" },
    { title: "Chitose Is in the Ramune Bottle", utcDay: 1, utcTime: "16:30" },
    { title: "DARK MACHINE The Animation", utcDay: 1, utcTime: "17:45", episode: "Ep 11", note: "Final episode" },
    { title: "The World's Strongest Witch", utcDay: 2, utcTime: "13:01", episode: "Ep 12", note: "Final episode" },
    { title: "Sasaki and Peeps Season 2", utcDay: 2, utcTime: "13:01", episode: "Ep 12", note: "Final episode" },
    { title: "The Detective Is Already Dead Season 2", utcDay: 2, utcTime: "13:30", episode: "Ep 12" },
    { title: "Paw & Palaces", utcDay: 2, utcTime: "14:30", episode: "Ep 15" },
    { title: "The Prince of Tennis II: U-17 World Cup", utcDay: 2, utcTime: "16:00", episode: "Ep 13", note: "Final episode" },
    { title: "Dandivine", utcDay: 2, utcTime: "17:00", episode: "Ep 12", note: "Final episode" },
    { title: "A Returner's Magic Should Be Special Season 2", utcDay: 2, utcTime: "17:15" },
    { title: "The Exiled Heavy Knight Knows How to Game the System", utcDay: 3, utcTime: "16:00", episode: "Ep 26", note: "Final episode" },
    { title: "The Iceblade Sorcerer Shall Rule the World II", utcDay: 3, utcTime: "17:00", episode: "Ep 12", note: "Final episode" },
    { title: "The Apothecary Diaries Season 3", utcDay: 4, utcTime: "15:00", watchSlug: "the-apothecary-diaries" },
    { title: "A Certain Dark Item", utcDay: 4, utcTime: "15:30", episode: "Ep 11", note: "Final episode" },
    { title: "Firefly Wedding", utcDay: 4, utcTime: "16:00", episode: "Ep 12", note: "Final episode" },
    { title: "Rilakkuma: Goyururi Yume no Tabi", utcDay: 5, utcTime: "02:00", episode: "Ep 38" },
    { title: "The Vermilion Mask", utcDay: 5, utcTime: "09:30", episode: "Ep 12" },
    { title: "Case Closed (Detective Conan)", utcDay: 5, utcTime: "12:30", episode: "Ep 1225", watchSlug: "detective-conan" },
    { title: "Black Clover Season 2", utcDay: 5, utcTime: "15:00", watchSlug: "black-clover" },
    { title: "#I'm Looking For a Zombie", utcDay: 5, utcTime: "15:00", episode: "Ep 12", note: "Final episode" },
    { title: "Horror Collector", utcDay: 5, utcTime: "17:15", episode: "Ep 12", note: "Final episode" },
    { title: "Star Detective Precure!", utcDay: 6, utcTime: "01:30", episode: "Ep 47" },
    { title: "Ace of the Diamond act II, 2nd Season", utcDay: 6, utcTime: "09:00" },
    { title: "Reborn as a Space Mercenary", utcDay: 6, utcTime: "14:00", episode: "Ep 13", note: "Final episode" },
    { title: "Full Clearing Another World under a Goddess with Zero Believers", utcDay: 6, utcTime: "14:31", episode: "Ep 12", note: "Final episode" },
    { title: "HOTEL INHUMANS Season 2", utcDay: 6, utcTime: "15:15", episode: "Ep 13", note: "Final episode" },
    { title: "Dragon Ball Super: Beerus", utcDay: 6, utcTime: "16:00", episode: "Ep 12", watchSlug: "dragon-ball-super" },
    { title: "From Far Away", utcDay: 6, utcTime: "16:00", episode: "Ep 13" },
  ],
};

/** One Piece is between broadcast runs. Keep this note until episode 1181 has a date. */
export const ONE_PIECE_STATUS =
  "One Piece is on break after episode 1180 (27 Sep 2026). New episodes return in 2027 under the show’s new 26-episodes-a-year format.";
