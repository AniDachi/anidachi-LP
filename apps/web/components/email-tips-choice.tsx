"use client";

import { useEffect, useRef, useState } from "react";
import { Message } from "@/components/message";
import { SiteCheckbox } from "@/components/site-checkbox";
import { EMAIL_TIPS_COOKIE, EMAIL_TIPS_TEXT, emailTipsValue, readEmailTips } from "@/lib/email-tips";

function remember(wanted: boolean) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${EMAIL_TIPS_COOKIE}=${emailTipsValue(wanted)}; Path=/; Max-Age=900; SameSite=Lax${secure}`;
}

/** Tips are on unless this box is ticked. */
export function EmailTipsChoice({ className = "" }: { className?: string }) {
  const box = useRef<HTMLInputElement>(null);
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    // A "no" survives a failed sign-in, a second tab and a click before the page was ready.
    const no = box.current?.checked === true || readEmailTips(document.cookie) === false;
    setRefused(no);
    remember(!no);
  }, []);
  return (
    <label className={`flex cursor-pointer items-start gap-2.5 text-left text-xs leading-[1.5] ${className}`}>
      <SiteCheckbox
        ref={box}
        checked={refused}
        onChange={(event) => {
          setRefused(event.target.checked);
          remember(!event.target.checked);
        }}
      />
      <span><Message id={EMAIL_TIPS_TEXT} /></span>
    </label>
  );
}
