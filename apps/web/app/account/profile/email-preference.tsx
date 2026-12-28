"use client";

import { useState } from "react";
import { useTranslate } from "@/components/message";
import { SiteCheckbox } from "@/components/site-checkbox";
import { api } from "@/lib/client-api";
import { PROFILE_OWNER_HEADER } from "@/lib/profile-owner";

export function EmailPreference({ ownerUserId, initial }: { ownerUserId: string; initial: boolean }) {
  const tr = useTranslate();
  const [optedIn, setOptedIn] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function choose(next: boolean) {
    setSaving(true);
    setFailed(false);
    setOptedIn(next);
    try {
      await api("/api/me/email-preferences", {
        method: "PUT",
        headers: { "content-type": "application/json", [PROFILE_OWNER_HEADER]: ownerUserId },
        body: JSON.stringify({ optedIn: next }),
      });
    } catch {
      setOptedIn(!next);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mb-6">
      <label className="flex cursor-pointer items-center justify-between gap-4">
        <span>{tr("Tips and reminders by email")}</span>
        <SiteCheckbox checked={optedIn} disabled={saving}
          aria-describedby="email-preference-note"
          onChange={(event) => void choose(event.target.checked)} />
      </label>
      <p id="email-preference-note" className="mt-1.5">{tr("Emails about payments and your plan are always sent.")}</p>
      {failed ? <p role="alert" className="mt-1.5">{tr("Your choice could not be saved. Try again.")}</p> : null}
    </div>
  );
}
