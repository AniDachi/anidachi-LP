import type { SiteLanguage } from "@/lib/locale/site";
import { localizedPath } from "@/lib/hreflang";

import { EmailTipsChoice } from "@/components/email-tips-choice";
import { Message } from "@/components/message";
import { LoginOAuthButtons } from "@/app/login/login-oauth-buttons";
import { LoginEmailForm } from "@/app/login/login-email-form";
import styles from "./invite-ticket.module.css";

export function InviteSignIn({ returnTo, emailEnabled, error, locale = "en", preview = false }: {
  returnTo: string; emailEnabled: boolean; error?: string | null; preview?: boolean; locale?: SiteLanguage;
}) {
  const next = encodeURIComponent(returnTo);
  return <div className={styles.login}>
    <h2><Message id={"Sign in to join"} /></h2>
    {error && <p role="alert" className={styles.note}>{error}</p>}
    <div className={styles.loginMethods}>
      <div className="grid gap-3">
        <LoginOAuthButtons safeNext={next} provider="google" preview={preview} />
        <LoginOAuthButtons safeNext={next} provider="discord" preview={preview} />
      </div>
      {emailEnabled && <LoginEmailForm compact returnTo={returnTo} preview={preview} />}
    </div>
    {!preview && <EmailTipsChoice className={styles.emailTips} />}
    <p className={styles.terms}><Message id={"By continuing, you agree to our"} /> <a href={localizedPath("/terms", locale)}><Message id={"Terms"} /></a> <Message id={"and"} /> <a href={localizedPath("/privacy", locale)}><Message id={"Privacy Policy"} /></a>.</p>
  </div>;
}
