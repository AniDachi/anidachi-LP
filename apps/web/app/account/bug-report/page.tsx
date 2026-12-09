
import { translator } from "@/lib/locale/messages";
import { accountLanguage } from "@/lib/locale/account";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AccountPageHeader } from "@/components/account/account-ui";
import { ContactForm } from "@/components/contact-form";
import { getSession } from "@/lib/anidachi-auth/session";
import { getAccountIdentity } from "@/lib/anidachi-auth/account-identity";

export const metadata: Metadata = {
  title: "Report a bug",
  robots: { index: false, follow: false },
};

export default async function AccountBugReportPage() {
  const tr = translator(await accountLanguage());
  const session = await getSession();
  if (!session) redirect("/login?next=%2Faccount%2Fbug-report");
  const { user, profile } = await getAccountIdentity(session.userId);

  return (
    <div className="ac-page">
      <AccountPageHeader
        title={tr("Report a bug")}
        description={tr("Something not working? Tell us what happened so we can fix it.")}
      />
      <div className="ac-detail-layout">
        <ContactForm
          key={session.userId}
          variant="bug-report"
          initialContact={{
            name: profile?.display_name ?? user?.display_name ?? "",
            email: session.email,
          }}
        />
        <aside className="ac-context" aria-label={tr("Bug report tips")}>
          <h2>{tr("Help us reproduce it")}</h2>
          <p>
            {tr("Include the steps that led to the problem. A page link, your browser and AniDachi extension version can help us find the cause.")}
          </p>
          <div className="ac-context-section">
            <h2>{tr("Have an idea instead?")}</h2>
            <p>{tr("Suggest a new feature or an improvement to AniDachi.")}</p>
            <Link href="/account/feature-requests" className="ac-text-link">
              {tr("Share an idea")} <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
          <div className="ac-context-section">
            <h2>{tr("Other questions?")}</h2>
            <p>
              {tr("For account, billing or privacy questions, contact our support.")}
            </p>
            <Link href="/contact" className="ac-text-link">
              {tr("Contact support")} <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
