"use client";
import { useTranslate } from "@/components/message";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CreditCard,
  Inbox,
  Lightbulb,
  Users,
} from "lucide-react";
import { AccountPageHeader } from "./account-ui";

export function AccountOverview({
  friendCount,
  groupCount,
  inviteCount,
}: {
  friendCount: number;
  groupCount: number;
  inviteCount: number;
}) {
  const tr = useTranslate();
  return (
    <div className="ac-page ac-overview">
      <AccountPageHeader
        title={tr("Your space")}
        description={tr("Your watch history, people, and account in one place.")}
      />
      <section
        className="ac-library-shortcut"
        aria-labelledby="overview-library"
      >
        <div className="ac-shortcut-icon">
          <BookOpen aria-hidden />
        </div>
        <div>
          <p className="ac-eyebrow">{tr("WATCH LIBRARY")}</p>
          <h2 id="overview-library">{tr("Pick up where you left off.")}</h2>
          <p>
            {tr("Find your titles, update episode progress, and keep your history in order.")}
          </p>
          <Link
            className="ac-button ac-button-primary"
            href="/account/watch-library"
          >
            {tr("Open library")} <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
      <div className="ac-overview-links">
        <Link href="/account/invites" className="ac-route-row">
          <Inbox aria-hidden />
          <div>
            <h2>
              {tr("Invites")}{" "}
              {inviteCount > 0 ? (
                <span className="ac-count">{inviteCount}</span>
              ) : null}
            </h2>
            <p>
              {inviteCount > 0
                ? inviteCount===1 ? tr("1 room invitation waiting for you") : tr("{0} room invitations waiting for you", inviteCount)
                : tr("Room invitations and friend requests")}
            </p>
          </div>
          <ArrowRight aria-hidden />
        </Link>
        <Link href="/account/friends" className="ac-route-row">
          <Users aria-hidden />
          <div>
            <h2>{tr("Friends & Groups")}</h2>
            <p>
              {tr(friendCount === 1 ? "{0} friend" : "{0} friends", friendCount)} ·{" "}
              {tr(groupCount === 1 ? "{0} group" : "{0} groups", groupCount)}
            </p>
          </div>
          <ArrowRight aria-hidden />
        </Link>
        <Link href="/account/billing" className="ac-route-row">
          <CreditCard aria-hidden />
          <div>
            <h2>{tr("Subscription")}</h2>
            <p>{tr("Your current plan and renewal settings")}</p>
          </div>
          <ArrowRight aria-hidden />
        </Link>
        <Link href="/account/feature-requests" className="ac-route-row">
          <Lightbulb aria-hidden />
          <div>
            <h2>{tr("Share an idea")}</h2>
            <p>{tr("Tell us what would make AniDachi better for you")}</p>
          </div>
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </div>
  );
}
