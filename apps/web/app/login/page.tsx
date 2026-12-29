import { localizedPath } from "@/lib/hreflang";

import { translator } from "@/lib/locale/messages";
import { requestLanguage } from "@/lib/locale/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { AuthPageCard, AuthPageShell } from "@/components/auth-page-shell";
import { AnidachiLogo } from "@/components/anidachi-logo";
import { getSession } from "@/lib/anidachi-auth/session";
import { sanitizeAuthReturnTo } from "@/lib/anidachi-auth/return-to";
import { getLoginContext } from "@/lib/login-context";
import { isMobileUserAgent } from "@/lib/mobile-user-agent";
import { readInviteTicket } from "@/lib/room-ticket";
import { EmailTipsChoice } from "@/components/email-tips-choice";
import { InviteTicket } from "@/components/invite-ticket";
import { InviteSignIn } from "@/components/invite-sign-in";
import { RoomInviteExtensionStep } from "@/components/room-invite-extension-step";
import { readApprovedExtensionClientId } from "@/lib/anidachi-auth/extension-codes";
import { isSafeInstallNextPath } from "@/lib/install-cta";
import { LoginOAuthButtons } from "./login-oauth-buttons";
import { LoginEmailForm } from "./login-email-form";
import { emailLoginEnabled } from "@/lib/anidachi-auth/email-login";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

const ERROR_MESSAGES: Record<string, import("@/lib/locale/messages").MessageId> = {
  missing_params: "Something went wrong during sign-in. Please try again.",
  invalid_state: "Session expired. Please try again.",
  oauth_failed: "Sign-in failed. Please try again.",
  db_error: "Unable to create your account. Please try again.",
  token_error: "Unable to complete sign-in. Please try again.",
  extension_invalid_redirect: "Extension sign-in link was invalid. Please try again from the extension.",
};

export default async function LoginPage({ searchParams }: Props) {
  const locale = await requestLanguage();
  const tr = translator(locale);
  const { next, error } = await searchParams;
  const sanitizedNext = sanitizeAuthReturnTo(next);
  const session = await getSession();
  if (session) redirect(sanitizedNext || "/account");

  const safeNext = sanitizedNext ? encodeURIComponent(sanitizedNext) : "";
  const userAgent = (await headers()).get("user-agent");
  const isMobile = isMobileUserAgent(userAgent);
  const loginContext = getLoginContext(sanitizedNext, {
    isMobile,
  },tr);

  const errorMessage = error
    ? tr(Object.hasOwn(ERROR_MESSAGES,error) ? ERROR_MESSAGES[error] : "An error occurred. Please try again.")
    : null;

  if (isSafeInstallNextPath(sanitizedNext)) {
    const details = await readInviteTicket(sanitizedNext).catch(() => {
      // Optional invitation artwork and credits must not prevent sign-in.
      console.warn("Room invitation details are temporarily unavailable");
      return null;
    });
    return (
      <InviteTicket details={details ?? { title: tr("Watch together") }}>
        <RoomInviteExtensionStep extensionId={readApprovedExtensionClientId()} initialMobile={isMobile}>
          <InviteSignIn locale={locale} error={errorMessage} returnTo={sanitizedNext} emailEnabled={emailLoginEnabled()} />
        </RoomInviteExtensionStep>
      </InviteTicket>
    );
  }

  return (
      <AuthPageShell maxWidth="max-w-md">
        <AuthPageCard>
          <div className="mb-6 text-center">
            <AnidachiLogo size={48} priority className="mx-auto" />
            <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground">
              {loginContext.headline}
            </h1>
            <p className="mt-1.5 text-sm text-foreground/50">{loginContext.subtitle}</p>
            {loginContext.extensionNote ? (
              <p className="mt-2 text-xs font-medium text-ani-muted">
                {loginContext.extensionNote}
              </p>
            ) : null}
          </div>

          {errorMessage ? (
            <div
              className="mb-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              role="alert"
            >
              <p>{errorMessage}</p>
              <p className="mt-1.5 text-xs text-red-200/80">
                {tr("Try again with Discord or Google below.")}
              </p>
            </div>
          ) : null}

          <LoginOAuthButtons safeNext={safeNext} />
          {emailLoginEnabled() ? <LoginEmailForm returnTo={sanitizedNext} /> : null}
          <EmailTipsChoice className="mt-5 text-foreground/70" />

          <p className="mt-5 text-center text-xs text-foreground/45">
            {tr("Watch with friends on")} <a href={localizedPath("/watch-party-app", locale)} className="underline">{tr("supported streaming services")}</a>.
          </p>

          <p className="mt-6 text-center text-xs text-foreground/45">
            {tr("By continuing you agree to our")}{" "}
            <a href={localizedPath("/terms", locale)} className="underline underline-offset-2 hover:text-foreground/70">
              {tr("Terms")}
            </a>{" "}
            {tr("and")}{" "}
            <a href={localizedPath("/privacy", locale)} className="underline underline-offset-2 hover:text-foreground/70">
              {tr("Privacy Policy")}
            </a>
            .
          </p>
        </AuthPageCard>
      </AuthPageShell>
  );
}
