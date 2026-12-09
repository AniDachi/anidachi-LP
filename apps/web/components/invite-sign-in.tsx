
import { Message } from "@/components/message";
import { LoginOAuthButtons } from "@/app/login/login-oauth-buttons";
import { LoginEmailForm } from "@/app/login/login-email-form";
import styles from "./invite-ticket.module.css";

export function InviteSignIn({ returnTo, emailEnabled, error, preview = false }: {
  returnTo: string; emailEnabled: boolean; error?: string | null; preview?: boolean;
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
    <p className={styles.terms}><Message id={"By continuing, you agree to our"} /> <a href="/terms"><Message id={"Terms"} /></a> <Message id={"and"} /> <a href="/privacy"><Message id={"Privacy Policy"} /></a>.</p>
  </div>;
}
