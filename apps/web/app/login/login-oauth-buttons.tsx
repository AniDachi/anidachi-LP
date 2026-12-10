"use client";
import { useTranslate } from "@/components/message";


import { DiscordIcon } from "@/components/discord-icon";
import { Loader2 } from "lucide-react";
import { useState } from "react";

type Provider = "discord" | "google";

type Props = {
  safeNext: string;
  provider?: Provider;
  preview?: boolean;
};

function oauthHref(provider: Provider, safeNext: string) {
  const base = provider === "discord" ? "/api/auth/discord" : "/api/auth/google";
  return safeNext ? `${base}?returnTo=${safeNext}` : base;
}

export function LoginOAuthButtons({ safeNext, provider, preview = false }: Props) {
  const tr = useTranslate();
  const [pending, setPending] = useState<Provider | null>(null);

  function handleClick(provider: Provider) {
    setPending(provider);
  }

  return (
    <div className="flex flex-col gap-3">
        {(!provider || provider === "discord") && <a
          href={preview ? undefined : oauthHref("discord", safeNext)}
          aria-disabled={preview || undefined}
          aria-busy={pending === "discord"}
          onClick={preview ? undefined : () => handleClick("discord")}
          className="flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#5865F2] px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-[#4752c4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5865F2] disabled:pointer-events-none disabled:opacity-70"
        >
          {pending === "discord" ? (
            <Loader2 className="h-5 w-5 shrink-0 animate-spin" aria-hidden />
          ) : (
            <DiscordIcon className="h-5 w-5 shrink-0" />
          )}
          {pending === "discord" ? tr("Redirecting…") : tr("Continue with Discord")}
        </a>}

        {(!provider || provider === "google") && <a
          href={preview ? undefined : oauthHref("google", safeNext)}
          aria-disabled={preview || undefined}
          aria-busy={pending === "google"}
          onClick={preview ? undefined : () => handleClick("google")}
          className="flex min-h-12 items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 shadow transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/50 disabled:pointer-events-none disabled:opacity-70"
        >
          {pending === "google" ? (
            <Loader2 className="h-5 w-5 animate-spin text-zinc-900" aria-hidden />
          ) : (
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
          {pending === "google" ? tr("Redirecting…") : tr("Continue with Google")}
        </a>}
    </div>
  );
}
