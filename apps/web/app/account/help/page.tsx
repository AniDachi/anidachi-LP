
import { Message } from "@/components/message";
import { localizedPath } from "@/lib/hreflang";
import { accountLanguage } from "@/lib/locale/account";
import { itFree } from "@/lib/locale/it-home";
import { koFree } from "@/lib/locale/ko-home";
import { frFree } from "@/lib/locale/fr-home";
import { esFree } from "@/lib/locale/es-home";
import { DE_PRICING_FREE20_SUMMARY } from "@/lib/locale/de-copy";
import { PRICING_FREE20_SUMMARY } from "@/lib/pricing-copy";
import type { Metadata } from "next";
import Link from "next/link";
import { OverlayUsingGuide } from "@/components/overlay-using-guide";
import "../profile/profile.css";

export const metadata: Metadata = {
  title: "Help",
  robots: { index: false, follow: false },
};

export default async function AccountHelpPage() {
  const locale = await accountLanguage();
  const allowance = locale === "pt-BR"
    ? "No Free, você pode criar salas para até 4 pessoas, incluindo você, e assistir por 30 minutos por dia. Plus e Pro não têm limite diário."
    : locale === "it" ? itFree : locale === "ko" ? koFree : locale === "fr" ? frFree : locale === "es" ? esFree : locale === "de" ? DE_PRICING_FREE20_SUMMARY : PRICING_FREE20_SUMMARY;
  return (
    <div className="ac-page profile-page help-page">
      <header className="ac-page-header profile-heading">
        <p className="profile-eyebrow"><Message id={"HELP"} /></p>
        <h1><Message id={"Get started with AniDachi"} /></h1>
        <p>
          <Message id={"A watch party runs in the Chrome extension, in each person’s own streaming tab. Open a title, then use the same controls shown below."} />
        </p>
      </header>
      <section className="help-block">
        <h2><Message id={"Before the room starts"} /></h2>
        <ul className="help-facts">
          <li><Message id={"Sign in to the streaming service with your own account. AniDachi does not share logins."} /></li>
          <li><Message id={"Open the same on-demand title on a"} /> <Link href={localizedPath("/watch-party-app", locale)}><Message id={"supported streaming service"} /></Link><Message id={". On YouTube, open the full watch page. Shorts, embeds, and browse/homepage previews do not sync."} /></li>
          <li><Message id={"Sync resumes automatically after ads. If your browser blocks playback, click Resume sync in the player."} /></li>
          <li><Message id={"Join a Free, Plus, or Pro host for free."} /> {allowance}</li>
        </ul>
        <div className="help-links">
          <Link href="/account/friends"><Message id={"Friends & Groups"} /></Link>
          <Link href="/account/billing"><Message id={"Subscription"} /></Link>
          <Link href="/account/watch-library"><Message id={"Watch Library"} /></Link>
        </div>
      </section>
      <OverlayUsingGuide compact locale={locale} />
      <section className="help-support">
        <div>
          <h2><Message id={"Still need help?"} /></h2>
          <p>
            <Message id={"Tell us what happened and include your browser and extension version when useful."} />
          </p>
        </div>
        <div className="help-actions">
          <Link href="/account/bug-report"><Message id={"Report a bug"} /></Link>
          <Link href="/contact"><Message id={"Contact support"} /></Link>
          <Link href="/account/feature-requests"><Message id={"Share an idea"} /></Link>
        </div>
      </section>
    </div>
  );
}
