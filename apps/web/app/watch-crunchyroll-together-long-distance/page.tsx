import type { Metadata } from "next";
import Link from "next/link";
import { SeoPageLayout, type TocHeading } from "@/components/seo-page-layout";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { HowToJsonLd } from "@/components/json-ld";
import { PRICING_PLUS_PRICE_LINE } from "@/lib/pricing-copy";

export const metadata: Metadata = {
  title: "Watch Crunchyroll Together Long Distance (2026)",
  description:
    "Crunchyroll's only built-in watch party is SharePlay on Apple devices. Long-distance couples use AniDachi to sync Crunchyroll in desktop Chrome, with calls.",
  alternates: { canonical: "/watch-crunchyroll-together-long-distance" },
  openGraph: {
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "AniDachi – watch anime together, in perfect sync",
      },
    ],

    title: "Watch Crunchyroll Together Long Distance | AniDachi",
    description:
      "Sync Crunchyroll with your long-distance partner — live when your schedules align. Async catch-up is planned.",
    url: "/watch-crunchyroll-together-long-distance",
  },
};

const faq = [
  {
    question: "How do I watch Crunchyroll together long distance?",
    answer:
      "Install AniDachi on both desktop Chrome browsers and open the same Crunchyroll episode. A Free, Plus, or Pro host creates a room and shares its invite; a Free partner can join. For different schedules, catch up independently before the next live session. Async catch-up is coming soon.",
  },
  {
    question: "Can my long-distance girlfriend or boyfriend watch Crunchyroll with me?",
    answer:
      "Yes — each person needs their own Crunchyroll subscription and the AniDachi Chrome extension. AniDachi handles the sync, chat, and progress tracking layer. You both stream at full quality from your own accounts, no screen sharing required.",
  },
  {
    question: "Is Teleparty better than AniDachi for long distance?",
    answer:
      "Teleparty supports live Crunchyroll sync with a Premium host. AniDachi also offers live sync, with cameras, microphones, and personal history on Plus or Pro. Async catch-up is planned, not available today.",
  },
  {
    question: "Can we just call each other and press play at the same time?",
    answer:
      "You can, but network lag will cause your playback to drift within minutes. A 2–5 second gap adds up across a 24-minute episode. AniDachi keeps both streams in perfect sync automatically and adds chat, reactions, and progress tracking on top.",
  },
  {
    question: "Do we both need a Crunchyroll subscription to watch together?",
    answer:
      "Yes — each person needs their own active Crunchyroll account to stream. AniDachi adds the shared room layer on top; it does not provide access to Crunchyroll content itself.",
  },
  {
    question: "What if we are in different time zones and can never watch at the same time?",
    answer:
      "Watch independently and discuss in a separate chat, or find a shared time for a live room. AniDachi Async catch-up with replayed reactions is planned, not available today.",
  },
];

const tocHeadings: TocHeading[] = [
  { id: "answer", label: "Short answer", level: 2 },
  { id: "why-hard", label: "Why LDR anime nights are harder", level: 2 },
  { id: "setup", label: "Step-by-step setup", level: 2 },
  { id: "async", label: "When schedules never overlap", level: 2 },
  { id: "date-night", label: "Building a weekly anime date night", level: 2 },
  { id: "compare", label: "AniDachi vs other methods", level: 2 },
  { id: "related", label: "Related", level: 2 },
  { id: "faq", label: "FAQ", level: 2 },
];

const howToSteps = [
  {
    name: "Install AniDachi on both devices",
    text: "Each person adds the AniDachi Chrome extension. Takes under a minute.",
  },
  {
    name: "Open the same Crunchyroll episode",
    text: "Both of you navigate to the series and episode you want to watch first.",
  },
  {
    name: "Create a watchroom",
    text: "A Free, Plus, or Pro host chooses Create room in AniDachi and copies the invite link. A Free partner can join.",
  },
  {
    name: "Share the invite link",
    text: "Send the link via text, WhatsApp, Discord DM, or email.",
  },
  {
    name: "Choose a shared start time",
    text: "Press play in your live room when everyone is ready. Catch up independently between meetings if schedules differ.",
  },
  {
    name: "React episode by episode",
    text: "Agree on a safe episode boundary before each meeting. Keep later-episode discussions in a separate chat.",
  },
];

export default function WatchCrunchyrollTogetherLongDistancePage() {
  return (
    <>
      <HowToJsonLd
        name="How to watch Crunchyroll together long distance"
        description="Set up an AniDachi watchroom so long-distance couples can sync Crunchyroll with live sync."
        steps={howToSteps}
      />
      <SeoPageLayout
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Watch Crunchyroll Together", url: "/watch-crunchyroll-together" },
          { name: "Long Distance", url: "/watch-crunchyroll-together-long-distance" },
        ]}
        title="Watch Crunchyroll Together, Long Distance"
        description="How long-distance couples sync Crunchyroll live and plan around different schedules."
        url="/watch-crunchyroll-together-long-distance"
        datePublished="2026-06-23"
        dateModified="2026-10-01"
        faq={faq}
        headings={tocHeadings}
        aboveFoldCta
      >
        <h1 className="text-4xl font-bold text-foreground mb-6">
          How to Watch Crunchyroll Together When You&apos;re Long Distance
        </h1>

        <h2
          id="answer"
          className="text-2xl font-bold text-foreground mt-8 mb-4 scroll-mt-24"
        >
          Short Answer
        </h2>
        <p className="text-xl text-foreground/80 leading-relaxed mb-8">
          <strong>
            Crunchyroll&apos;s only built-in way to watch together is SharePlay
            on iPhone, iPad and Apple TV. Long-distance couples on computers use AniDachi, a Chrome extension, to sync Crunchyroll
            across two computers and share reactions, voice and video in real time.
          </strong>{" "}
          When your schedules never overlap, watch separately and talk it over in chat. Async catch-up
          isn&apos;t available yet.{" "}
          Each person needs their own Crunchyroll account. AniDachi takes
          about two minutes to set up.
        </p>

        <h2
          id="why-hard"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Why Long-Distance Anime Nights Are Harder Than They Should Be
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          Three things break most long-distance anime nights:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-foreground/80 mb-8">
          <li>
            <strong>Time zones.</strong> A 5–8 hour difference means one
            person is always watching at an awkward hour. Live watch parties
            require both of you online simultaneously — and that window gets
            smaller the further apart you are.
          </li>
          <li>
            <strong>Schedule mismatch.</strong> Work, travel, and life mean
            neither of you can commit to the same time slot every week. Most
            watch party tools force live sync — if one person misses the
            session, the shared experience is gone.
          </li>
          <li>
            <strong>Spoiler anxiety.</strong> When one of you is ahead in the
            series, normal chat becomes a minefield. Mentioning anything about
            a recent episode risks ruining the next several for your partner.
          </li>
        </ul>
        <p className="text-foreground/80 leading-relaxed mb-8">
          AniDachi syncs live playback when you find a shared window. Your own Plus/Pro access and recording permission enable personal history. It does not create shared group progress or automatically hide spoilers. Async catch-up is planned, not available today.
        </p>

        <h2
          id="setup"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Step-by-Step: Set Up a Long-Distance Crunchyroll Watchroom
        </h2>
        <ol className="space-y-4 text-foreground/80 mb-8">
          {howToSteps.map((step, i) => (
            <li key={step.name} className="flex gap-3">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-brand-orange/15 text-brand-orange text-sm font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span>
                <strong>{step.name}.</strong> {step.text}
              </span>
            </li>
          ))}
        </ol>

        <h2
          id="async"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          What to Do When Your Schedules Never Overlap
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          If a 7-hour time difference leaves no shared window, watch independently and discuss later in a separate chat. AniDachi async catch-up is coming soon. Here is a routine you can use today:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-foreground/80 mb-8">
          <li>You watch episode 4 on Tuesday evening your time.</li>
          <li>You note three favorite moments in a separate, episode-labeled chat thread.</li>
          <li>Your partner watches episode 4 on Wednesday morning, then opens the thread.</li>
          <li>You exchange replies or arrange a short call to discuss the episode.</li>
          <li>Agree on an episode boundary before discussing later events; no tool can guarantee that other viewers will not post spoilers.</li>
        </ul>
        <p className="text-foreground/80 leading-relaxed mb-8">
          The emotional experience of watching together survives the time
          gap — you are both reacting to the same moments, just not
          simultaneously.{" "}
          <Link href="/timezone-friendly-anime-watch-parties" className="text-brand-orange hover:underline">
            The async watching guide explains this in more detail.
          </Link>
        </p>

        <h2
          id="date-night"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Building a Weekly Anime Date Night That Survives Time Zones
        </h2>
        <p className="text-foreground/80 leading-relaxed mb-4">
          The most sustainable long-distance anime ritual is a fixed weekly
          episode count, not a fixed time. Instead of &quot;we watch together
          at 8pm every Friday&quot; — which breaks every time one of you
          travels — try: &quot;we both watch episodes 3 and 4 before Sunday
          and then discuss.&quot;
        </p>
        <ul className="list-disc pl-6 space-y-2 text-foreground/80 mb-8">
          <li>Set a weekly episode target (2–3 episodes) rather than a fixed time.</li>
          <li>React inside the watchroom as you watch — no waiting for the other person to catch up first.</li>
          <li>For finales or big arc endings, try to actually sync live — it is worth the scheduling effort for the moments that need a real-time reaction.</li>
          <li>Keep a running list of series you want to watch next in the watchroom chat so planning the next show is already done when the current one ends.</li>
        </ul>

        <h2
          id="compare"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          AniDachi vs Other Methods for Long-Distance Crunchyroll
        </h2>
        <ResponsiveCompareTable
          columns={[
            { id: "anidachi", label: "AniDachi", highlight: true },
            { id: "teleparty", label: "Teleparty" },
            { id: "discord", label: "Discord screen share" },
            { id: "press-play", label: "Press play together" },
          ]}
          rows={[
            {
              feature: "Crunchyroll",
              values: { anidachi: "yes", teleparty: "yes", discord: "One device only", "press-play": "yes" },
            },
            {
              feature: "Async",
              values: { anidachi: "Planned", teleparty: "no", discord: "no", "press-play": "no" },
            },
            {
              feature: "Spoiler control",
              values: { anidachi: "Agree a boundary in chat", teleparty: "None", discord: "None", "press-play": "None" },
            },
            {
              feature: "Cost",
              values: {
                anidachi: PRICING_PLUS_PRICE_LINE,
                teleparty: "Freemium",
                discord: "Free",
                "press-play": "Free",
              },
            },
          ]}
        />

        <h2
          id="related"
          className="text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
        >
          Related
        </h2>
        <ul className="space-y-2 text-brand-orange">
          <li>
            <Link href="/watch-crunchyroll-together" className="hover:underline">
              Watch Crunchyroll Together — general group guide
            </Link>
          </li>
          <li>
            <Link href="/timezone-friendly-anime-watch-parties" className="hover:underline">
              Anime watch parties across time zones — the async guide
            </Link>
          </li>
          <li>
            <Link href="/watch-anime-long-distance-boyfriend-girlfriend" className="hover:underline">
              Watching anime with your long-distance partner
            </Link>
          </li>
          <li>
            <Link href="/best-apps-watch-anime-together-long-distance" className="hover:underline">
              Best long-distance anime apps
            </Link>
          </li>
          <li>
            <Link href="/long-distance-anime-date-night-ideas" className="hover:underline">
              12 anime date night ideas for long-distance couples
            </Link>
          </li>
          <li>
            <Link href="/guides/how-to-watch-anime-long-distance" className="hover:underline">
              How to watch anime long distance — full guide
            </Link>
          </li>
        </ul>
      </SeoPageLayout>
    </>
  );
}
