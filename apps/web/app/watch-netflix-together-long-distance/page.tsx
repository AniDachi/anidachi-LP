import { SUPPORTED_PLATFORM_LIST } from "@/lib/product-facts";
import type { Metadata } from "next";
import Link from "next/link";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";

export const metadata: Metadata = {
  title: "How to Watch Netflix Together Long Distance",
  description:
    "Watch Netflix together long distance with AniDachi in desktop Chrome. Sync the same title on your own accounts with chat, reactions, and calls.",
  alternates: { canonical: "/watch-netflix-together-long-distance" },
  openGraph: {
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "AniDachi – watch anime together, in perfect sync",
      },
    ],

    title: "How to Watch Netflix Together Long Distance | AniDachi",
    description:
      "The 2026 guide to Netflix watch parties for long-distance couples — Teleparty, Rave, and what to use for anime.",
    url: "/watch-netflix-together-long-distance",
  },
};

const faq = [
  {
    question: "How do I watch Netflix together long distance?",
    answer:
      "Install AniDachi in desktop Chrome and sign in. Each person opens the same Netflix title using their own access. A Free, Plus, or Pro host creates a room and shares its invite; the other person joins for free. Playback stays in sync with chat, reactions, and calls beside the player.",
  },
  {
    question: "Does Netflix have a built-in watch party feature?",
    answer:
      "No — Netflix removed its native co-watching feature. As of 2026, you need a third-party extension like Teleparty or Rave to sync Netflix playback with someone long distance.",
  },
  {
    question: "Is Teleparty free for Netflix?",
    answer:
      "Teleparty has a free tier that supports Netflix with basic sync and chat. A paid tier unlocks additional features. Rave is also free for Netflix with built-in voice calling.",
  },
  {
    question: "What is the best way to watch Netflix long distance for free?",
    answer:
      "Rave is the best free option — it syncs Netflix with built-in voice and video calling so you can see each other during the watch. Teleparty is also free for basic Netflix sync.",
  },
  {
    question: "Can I watch Netflix with my long-distance partner without an extension?",
    answer:
      "Yes — video call each other and count down before pressing play simultaneously. Playback will drift by a few seconds over time due to different network conditions, but it works for casual sessions.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "teleparty", label: "Teleparty for Netflix", level: 2 },
  { id: "rave", label: "Rave — free with video calling", level: 2 },
  { id: "manual", label: "No-app method", level: 2 },
  { id: "anidachi", label: "Netflix with AniDachi", level: 2 },
  { id: "related", label: "Related", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

export default function WatchNetflixTogetherLongDistancePage() {
  return (
    <SeoPageLayout
      breadcrumbs={[
        { name: "Home", url: "/" },
        { name: "Watch Netflix Together Long Distance", url: "/watch-netflix-together-long-distance" },
      ]}
      title="How to Watch Netflix Together Long Distance (2026)"
      description="Netflix watch party guide for long-distance couples — Teleparty, Rave, and the no-app fallback."
      url="/watch-netflix-together-long-distance"
      datePublished="2026-06-23"
      dateModified="2026-10-17"
      faq={faq}
      headings={tocHeadings}
      aboveFoldCta
    >
      <h1 className="text-4xl font-bold text-foreground mb-6">
        How to Watch Netflix Together Long Distance (2026)
      </h1>

      <h2
        id="answer"
        className="text-2xl font-bold text-foreground mt-8 mb-4 scroll-mt-24"
      >
        Short Answer
      </h2>
      <p className="text-xl text-foreground/80 leading-relaxed mb-8">
        <strong>
          Netflix has no built-in watch party feature. Long-distance couples
          use Teleparty for live Netflix sync with chat, or Rave for a free
          option that includes voice and video calling.
        </strong>{" "}
        Neither supports async watching — both require you online at the
        same time. AniDachi also offers live Netflix rooms, and rooms on other supported services, with chat, reactions, and calls. Async catch-up is coming soon.
      </p>

      <h2
        id="teleparty"
        className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
      >
        Teleparty — Most Popular Netflix Watch Party Tool
      </h2>
      <p className="text-foreground/80 leading-relaxed mb-4">
        Teleparty (formerly Netflix Party) is the standard tool for long-distance
        Netflix sessions. Here is how to set it up:
      </p>
      <ol className="list-decimal pl-6 space-y-2 text-foreground/80 mb-8">
        <li>Both people install the <strong>Teleparty Chrome extension</strong>.</li>
        <li>One person opens a Netflix show or movie and clicks the Teleparty icon in the browser toolbar.</li>
        <li>Click &quot;Start the party&quot; and copy the room link.</li>
        <li>Share the link with your partner via text, WhatsApp, or Discord.</li>
        <li>Partner clicks the link, joins the room, and playback syncs automatically.</li>
        <li>Text chat appears on the right side of the screen.</li>
      </ol>
      <p className="text-foreground/80 leading-relaxed mb-8">
        Teleparty also supports Disney+, Hulu, Crunchyroll, and Amazon Prime —
        making it versatile if you watch across multiple platforms. Pair it
        with a Discord or FaceTime call for voice contact during the watch.
      </p>

      <h2
        id="rave"
        className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
      >
        Rave — Best Free Option with Built-in Video Calling
      </h2>
      <p className="text-foreground/80 leading-relaxed mb-4">
        Rave (formerly Wacup) syncs Netflix with built-in voice and video
        calling — so you can see each other during the watch without a
        separate Discord call. The app (iOS, Android, and browser) is
        free for the core features.
      </p>
      <ul className="list-disc pl-6 space-y-1 text-foreground/80 mb-8">
        <li>Free tier available with Netflix sync + voice/video.</li>
        <li>Works on mobile as well as desktop.</li>
        <li>No async mode — both must be online at the same time.</li>
        <li>Also supports Crunchyroll, YouTube, and other platforms.</li>
      </ul>

      <h2
        id="manual"
        className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
      >
        The No-App Method
      </h2>
      <p className="text-foreground/80 leading-relaxed mb-4">
        If you do not want to install anything: video call each other, both
        open the same Netflix content, pause at the same timestamp, and count
        down from 3 before pressing play together. This gives you voice
        contact and approximate sync — playback will drift by a few seconds
        over the course of an episode due to network differences, but it works
        for casual sessions.
      </p>

      <h2
        id="anidachi"
        className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
      >
        AniDachi and Netflix
      </h2>
      <p className="text-foreground/80 leading-relaxed mb-4">
        AniDachi syncs {SUPPORTED_PLATFORM_LIST}, with chat, reactions and voice and video calls beside each person’s player.
        A Free, Plus, or Pro host creates the room and Free friends can join.
        Personal history needs your own Plus/Pro access and recording permission.
        Choose a shared live time; async catch-up is coming soon. The full setup is
        in{" "}
        <Link href="/netflix-watch-party" className="text-brand-orange hover:underline">
          how to watch Netflix together
        </Link>
        , and the options side by side are on{" "}
        <Link href="/netflix-watch-party" className="text-brand-orange hover:underline">
          Netflix watch party
        </Link>
        .
      </p>
      <p className="text-foreground/80 leading-relaxed mb-8">
        <Link href="/timezone-friendly-anime-watch-parties" className="text-brand-orange hover:underline">
          Learn how async anime watching works across time zones.
        </Link>
      </p>

      <ol className="list-decimal pl-6 space-y-2 text-foreground/80 mb-8">
        <li>Install AniDachi in desktop Chrome and sign in.</li>
        <li>Each person opens the same Netflix title with their own Netflix access.</li>
        <li>A Free, Plus, or Pro host creates a room and shares its invite. Friends join for free.</li>
        <li>Use live sync, chat, reactions and calls beside your own player. Netflix subscription, household and regional access rules still apply.</li>
      </ol>

      <h2
        id="related"
        className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
      >
        Related
      </h2>
      <ul className="space-y-2 text-brand-orange">
        <li>
          <Link href="/watch-movies-together-long-distance" className="hover:underline">
            How to watch movies and TV together long distance
          </Link>
        </li>
        <li>
          <Link href="/watch-crunchyroll-together-long-distance" className="hover:underline">
            How to watch Crunchyroll together long distance
          </Link>
        </li>
        <li>
          <Link href="/watch-kdrama-together-long-distance" className="hover:underline">
            How to watch K-dramas together long distance
          </Link>
        </li>
        <li>
          <Link href="/best-apps-watch-anime-together-long-distance" className="hover:underline">
            Best long-distance anime apps
          </Link>
        </li>
        <li>
          <Link href="/timezone-friendly-anime-watch-parties" className="hover:underline">
            Anime watch parties across time zones
          </Link>
        </li>
        <li>
          <Link href="/watch-youtube-together-long-distance" className="hover:underline">
            How to watch YouTube together long distance
          </Link>
        </li>
      </ul>
    </SeoPageLayout>
  );
}
