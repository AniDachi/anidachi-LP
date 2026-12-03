import type { CompareTableRow } from "@/components/responsive-compare-table";

/**
 * Which streaming services each watch party tool covers, shared by the Teleparty alternatives guide
 * (ANI-91) and /watch-party-app (ANI-94) so both tables say the same thing.
 * Sources (each company's own page): Teleparty support FAQ, checked 19 Nov 2026; Kosmi's Teleparty
 * alternative page, the Rave FAQ and the Watch2Gether home page, checked 23 Nov 2026.
 * Column ids: anidachi, teleparty, kosmi, rave, w2g. Hulu plays inside the Disney+ app.
 */
export const WATCH_PARTY_PLATFORM_ROWS: CompareTableRow[] = [
  {
    feature: "Netflix",
    values: { anidachi: "yes", teleparty: "yes", kosmi: "yes", rave: "yes", w2g: "Through its extension" },
  },
  {
    feature: "Prime Video",
    values: { anidachi: "yes", teleparty: "yes", kosmi: "yes", rave: "yes", w2g: "Through its extension" },
  },
  {
    feature: "Disney+",
    values: { anidachi: "yes", teleparty: "yes", kosmi: "yes", rave: "yes", w2g: "Through its extension" },
  },
  {
    feature: "Hulu",
    values: { anidachi: "Yes, in the Disney+ app", teleparty: "yes", kosmi: "yes", rave: "Not named", w2g: "Not named" },
  },
  {
    feature: "HBO Max",
    values: { anidachi: "yes", teleparty: "yes", kosmi: "yes", rave: "yes", w2g: "Not named" },
  },
  {
    feature: "YouTube",
    values: { anidachi: "yes", teleparty: "yes", kosmi: "yes", rave: "yes", w2g: "yes" },
  },
  {
    feature: "Crunchyroll",
    values: { anidachi: "yes", teleparty: "Premium only", kosmi: "Not named", rave: "yes", w2g: "Not named" },
  },
];
