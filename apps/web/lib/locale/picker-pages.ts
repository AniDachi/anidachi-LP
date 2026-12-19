import localTitles from "./picker-titles.json";

/**
 * Copy around the localized pickers (ANI-122): sections, the title list and an FAQ.
 * Paragraphs take [text](href) links. Each language fills one file in ./picker-pages/.
 */
export type PickerSection = { id: string; heading: string; paras: readonly string[] };
export type PickerPageCopy = {
  /** Sections between the picker and the title list. */
  sections: readonly PickerSection[];
  list: { id: string; heading: string; intro: string };
  faqHeading: string;
  faq: readonly { question: string; answer: string }[];
};
export type PickerPages = { main: PickerPageCopy; anime: PickerPageCopy; netflix: PickerPageCopy; disney: PickerPageCopy };

export type PickerTitleLocale = "de" | "es" | "fr" | "it" | "ko" | "pt-BR";
const titles = localTitles as Record<string, Partial<Record<PickerTitleLocale, string>>>;

/** The title a movie or series was released under in that market (TMDB), or the original title. */
export function localTitle(id: string, title: string, locale: PickerTitleLocale): string {
  return titles[id]?.[locale] ?? title;
}
