import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import type { Metadata } from "next";
import Link from "next/link";
import { OverlayUsingGuide } from "@/components/overlay-using-guide";
import "../profile/profile.css";

export const metadata: Metadata = {
  title: "Help",
  robots: { index: false, follow: false },
};

export default function AccountHelpPage() {
  return (
    <div className="ac-page profile-page help-page">
      <header className="ac-page-header profile-heading">
        <p className="profile-eyebrow">HELP</p>
        <h1>Get started with AniDachi</h1>
        <p>
          A watch party runs in the Chrome extension, in each person’s own streaming tab. Open a title, then use the same controls
          shown below.
        </p>
      </header>
      <section className="help-block">
        <h2>Before the room starts</h2>
        <ul className="help-facts">
          <li>Sign in to the streaming service with your own account. AniDachi does not share logins.</li>
          <li>Open the same on-demand title on a <Link href="/watch-party-app">supported streaming service</Link>. On YouTube, open the full watch page. Shorts, embeds, and browse/homepage previews do not sync.</li>
          <li>Sync resumes automatically after ads. If your browser blocks playback, click Resume sync in the player.</li>
          <li>Join a Free, Plus, or Pro host for free. {PRICING_FREE20_SUMMARY}</li>
        </ul>
        <div className="help-links">
          <Link href="/account/friends">Friends &amp; Groups</Link>
          <Link href="/account/billing">Subscription</Link>
          <Link href="/account/watch-library">Watch Library</Link>
        </div>
      </section>
      <OverlayUsingGuide compact />
      <section className="help-support">
        <div>
          <h2>Still need help?</h2>
          <p>
            Tell us what happened and include your browser and extension version
            when useful.
          </p>
        </div>
        <div className="help-actions">
          <Link href="/account/bug-report">Report a bug</Link>
          <Link href="/contact">Contact support</Link>
          <Link href="/account/feature-requests">Share an idea</Link>
        </div>
      </section>
    </div>
  );
}
