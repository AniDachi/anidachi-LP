import { websiteForViewer } from "./i18n/website";
import { currentLocale } from "./i18n/locale";
import { quotaText } from "./i18n/quota";
import { Clock3, Check, RefreshCw, ArrowUpRight } from "lucide-react";
import { WEB_HTTP_BASE } from "./constants";
import type { FreeQuotaNoticeState } from "./use-free-quota-notice";

export type FreeQuotaRenewal = { serverTime: number; resetAt: number; budgetSeconds?: 1200 | 1800 };

/** The server owns the instant and current date. The device supplies only its
 * local timezone; changing its wall clock cannot move the renewal boundary. */
function localRenewalLabel(renewal: FreeQuotaRenewal | null): string | null {
  if (!renewal || !Number.isFinite(renewal.serverTime) || !Number.isFinite(renewal.resetAt) ||
    renewal.serverTime >= renewal.resetAt || !Number.isFinite(new Date(renewal.resetAt).getTime()) ||
    !Number.isFinite(new Date(renewal.serverTime).getTime())) return null;
  const calendar = new Intl.DateTimeFormat('en', {year:'numeric',month:'numeric',day:'numeric'});
  const localDay = (at: number) => {
    const parts = Object.fromEntries(calendar.formatToParts(at).map(part => [part.type,part.value]));
    return Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)) / 86_400_000;
  };
  const difference = localDay(renewal.resetAt) - localDay(renewal.serverTime);
  const day = difference === 0 ? quotaText().today : difference === 1 ? quotaText().tomorrow
    : new Intl.DateTimeFormat(currentLocale(), {month:'short',day:'numeric'}).format(renewal.resetAt);
  const time = new Intl.DateTimeFormat(currentLocale(), {hour:'numeric',minute:'2-digit'}).format(renewal.resetAt);
  return quotaText().renewalAt(day, time);
}

export function FreeQuotaNotice({ state, onRetry, compact = false, dailyFree = false, renewal = null }: {
  state: FreeQuotaNoticeState; onRetry: () => void; compact?: boolean;
  dailyFree?: boolean; renewal?: FreeQuotaRenewal | null;
}) {
  if (compact && dailyFree) {
    const label = localRenewalLabel(renewal);
    return <section className="panel-limit-copy" data-daily-free="true" aria-label={quotaText().limit}>
      <h2>{quotaText().dailyLimit}</h2>
      {label ? <p>{renewal?.budgetSeconds ? quotaText().minutes(renewal.budgetSeconds / 60) : quotaText().renews} <strong className="panel-limit-renewal"><time dateTime={new Date(renewal!.resetAt).toISOString()}>{label}</time></strong></p>
        : <p>{state.kind === 'unavailable' ? quotaText().renewalFailed : quotaText().checkingRenewal}</p>}
      {!label && state.kind === 'unavailable' && <button type="button" className="free-quota-retry" onClick={onRetry}><RefreshCw size={13} aria-hidden="true" />{quotaText().retry}</button>}
    </section>;
  }
  if (compact) return <section className="panel-limit-copy" aria-label={quotaText().limit}>
    <strong>{state.kind === "unavailable" ? quotaText().unavailable : state.remainingSeconds === null ? quotaText().checking : quotaText().exhausted}</strong>
    {state.kind === "unavailable" && <p>{quotaText().checkFailed}</p>}
    <p>{state.kind !== "unavailable" && state.remainingSeconds !== null ? quotaText().renewsIn(formatResetCountdown(state.remainingSeconds)) : ""}{quotaText().joinFriend}</p>
    {state.kind === "unavailable" && <button type="button" className="free-quota-retry" onClick={onRetry}><RefreshCw size={13} aria-hidden="true" />{quotaText().retry}</button>}
  </section>;
  const ready = state.kind === "ready";
  return <section className="free-quota-notice" data-state={state.kind} aria-label={quotaText().limit}>
    <div className="free-quota-heading" role="status">
      {ready ? <Check size={17} aria-hidden="true" /> : <Clock3 size={17} aria-hidden="true" />}
      <strong>{ready ? quotaText().renewed : quotaText().used}</strong>
    </div>
    {state.kind === "exhausted" && state.remainingSeconds !== null ?
      <div className="free-quota-countdown"><span>{quotaText().renewsInLabel}</span><strong role="timer" aria-live="off">{formatResetCountdown(state.remainingSeconds)}</strong></div>
      : <p>{ready ? quotaText().available : state.kind === "unavailable" ? quotaText().connect : quotaText().checking}</p>}
    {!ready && <div className="free-quota-footer">
      <span>{quotaText().joinOther}</span>
      {state.kind === "unavailable" ? <button type="button" className="free-quota-retry" onClick={onRetry}><RefreshCw size={13} aria-hidden="true" />{quotaText().retry}</button> : null}
      <a className="free-quota-plans" href={websiteForViewer(new URL("/pricing", WEB_HTTP_BASE))} target="_blank" rel="noopener noreferrer">{quotaText().plans}<ArrowUpRight size={13} aria-hidden="true" /></a>
    </div>}
  </section>;
}

export function formatResetCountdown(seconds: number): string {
  const value = Math.max(0, Math.ceil(seconds));
  return [Math.floor(value / 3600), Math.floor(value / 60) % 60, value % 60].map(part => String(part).padStart(2, "0")).join(":");
}
