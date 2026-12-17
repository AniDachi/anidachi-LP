import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import { SectionIndexPage } from "@/components/section-index-page";
import { TOOLS_ENTRIES } from "@/lib/section-index";

const url = "/tools";
const isMovieTool = (href: string) => href.endsWith("-movie-generator");
const groups = [
  { id: "movies", heading: "Movie pickers", entries: TOOLS_ENTRIES.filter((entry) => isMovieTool(entry.href)) },
  { id: "anime", heading: "Anime tools", entries: TOOLS_ENTRIES.filter((entry) => !isMovieTool(entry.href)) },
];

export const metadata: Metadata = {
  title: "Free Anime and Movie Tools: Filler Lists, Random Picker",
  description:
    "Free anime and movie tools: filler lists for Naruto, One Piece and Bleach, watch orders, a weekly Crunchyroll calendar and random movie and anime pickers.",
  alternates: languageAlternates({ en: "/tools" }, "en"),
  openGraph: {
    title: "Free Anime and Movie Tools: Filler Lists, Random Picker",
    description: "Filler lists, watch orders, the Crunchyroll simulcast calendar and random movie and anime pickers.",
    url,
    images: [{ url: "/opengraph-image.png", alt: "AniDachi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Anime and Movie Tools: Filler Lists, Random Picker",
    description: "Filler lists, watch orders, the Crunchyroll simulcast calendar and random movie and anime pickers.",
    images: ["/opengraph-image.png"],
  },
};

export default function ToolsIndexPage() {
  return (
    <SectionIndexPage
      url={url}
      name="Tools"
      heading="Free anime and movie tools"
      summary={`${TOOLS_ENTRIES.length} free tools for planning what to watch: movie pickers, filler lists, watch orders and more.`}
      dateModified="2026-12-15"
      groups={groups}
      intro={
        <>
          <p>
            <strong>{TOOLS_ENTRIES.length} free tools for planning what to watch:</strong> random
            movie and anime pickers, filler lists, watch orders and this week&apos;s Crunchyroll
            simulcast calendar.
            No sign-up needed.
          </p>
        </>
      }
    />
  );
}
