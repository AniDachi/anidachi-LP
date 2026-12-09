
import { translator } from "@/lib/locale/messages";
import { accountLanguage } from "@/lib/locale/account";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AccountPageHeader } from "@/components/account/account-ui";
import { getSession } from "@/lib/anidachi-auth/session";
import { getAccountIdentity } from "@/lib/anidachi-auth/account-identity";
import { FeatureRequestForm } from "@/components/feature-request-form";

export const metadata: Metadata = {
  title: "Feature Requests",
  robots: { index: false, follow: false },
};

export default async function AccountFeatureRequestsPage() {
  const tr = translator(await accountLanguage());
  const session = await getSession();
  if (!session) redirect("/login?next=%2Faccount%2Ffeature-requests");
  const { user, profile } = await getAccountIdentity(session.userId);
  return (
    <div className="ac-page">
      <AccountPageHeader
        title={tr("Share an idea")}
        description={tr("What would make AniDachi better for you? We read every suggestion.")}
      />
      <div className="ac-detail-layout">
        <FeatureRequestForm
          key={session.userId}
          variant="account"
          initialContact={{
            name: profile?.display_name ?? user?.display_name ?? "",
            email: session.email,
          }}
        />
        <aside className="ac-context" aria-label={tr("Suggestion tips")}>
          <h2>{tr("Start with the problem")}</h2>
          <p>
            {tr("Tell us what you were trying to do, what got in the way, and how you would like it to work.")}
          </p>
          <div className="ac-context-section">
            <h2>{tr("Something not working?")}</h2>
            <p>
              {tr("Report a problem with AniDachi so we can investigate and fix it.")}
            </p>
            <Link href="/account/bug-report" className="ac-text-link">
              {tr("Report a bug")} <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
