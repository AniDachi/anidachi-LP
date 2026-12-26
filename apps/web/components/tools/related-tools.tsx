import { SeoGuideRelated } from "@/components/seo-guide-blocks";
import { RELATED_TOOLS } from "@/lib/locale/related-tools";
import type { SiteLanguage } from "@/lib/locale/site";

/** The "Related" list the English tool pages have. Shows nothing for a language without one. */
export function RelatedTools({ locale, page, headingClassName }: {
  locale: SiteLanguage;
  /** English path of the page. */
  page: string;
  headingClassName?: string;
}) {
  const related = RELATED_TOOLS[locale];
  const links = related?.links[page];
  if (!related || !links) return null;
  return (
    <>
      <h2 id="related" className={headingClassName}>{related.heading}</h2>
      <SeoGuideRelated className="mb-8" links={[...links]} />
    </>
  );
}
