"use client";
import { useSiteHref, useSiteLanguage } from "@/components/site-language";
import { useTranslate } from "@/components/message";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnidachiLogo } from "../../components/anidachi-logo";
import { CHROME_WEB_STORE_URL } from "../../lib/install-cta";
import { UNINSTALL_OFFER_VALID_FOR_MS, type UninstallOffer, type UninstallPlan, type UninstallPrice } from "../../lib/anidachi-auth/uninstall-offer";
import { UninstallSurvey } from "./uninstall-survey";

const money = (amount: number, locale: string) => new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(amount / 100);
const name = (plan: UninstallPlan) => plan === "pro" ? "Pro" : "Plus";
const date = (value: string, locale: string) => new Date(value).toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
type Dialog = "plans" | "review" | "renewal" | "reinstall" | null;
const changed = "Your account or offer changed. Review the current offer before continuing.";
const verificationError = "We couldn’t verify your offer. Please retry.";
function samePrice(a: UninstallPrice, b: UninstallPrice) {
  return a.planCode === b.planCode && a.currency === b.currency && a.billingPeriod === b.billingPeriod &&
    a.ordinaryAmount === b.ordinaryAmount && a.discountedAmount === b.discountedAmount;
}
function reviewedEqual(a: UninstallOffer, b: UninstallOffer) {
  if (a.ownerUserId !== b.ownerUserId || a.kind !== b.kind) return false;
  // The opaque review token is reissued with a new expiry on every GET. Compare
  // displayed terms here; POST retains the original token for server validation
  // of its expiry and complete snapshot, including terms the browser cannot see.
  if (a.kind === "first_month" && b.kind === "first_month")
    return a.prices.length === b.prices.length && a.prices.every((price) =>
      b.prices.some((fresh) => samePrice(price, fresh)));
  if (a.kind === "renewal" && b.kind === "renewal")
    return a.renewsAt === b.renewsAt && samePrice(a.price, b.price);
  return false;
}
function validPrice(value: unknown): value is UninstallPrice {
  if (!value || typeof value !== "object") return false;
  const p = value as UninstallPrice;
  return (p.planCode === "plus" || p.planCode === "pro") && p.currency === "usd" && p.billingPeriod === "monthly" &&
    Number.isSafeInteger(p.ordinaryAmount) && p.ordinaryAmount > 0 &&
    Number.isSafeInteger(p.discountedAmount) && p.discountedAmount > 0 && p.discountedAmount < p.ordinaryAmount;
}
function validOffer(value: UninstallOffer): boolean {
  if (value.kind === "sign_in") return value.ownerUserId === null;
  if (!value.ownerUserId) return value.kind === "unavailable";
  if (value.kind === "first_month") return typeof value.revision === "string" && !!value.revision &&
    Array.isArray(value.prices) && value.prices.length === 2 && value.prices.every(validPrice) &&
    value.prices.some((p) => p.planCode === "plus") && value.prices.some((p) => p.planCode === "pro");
  if (value.kind === "renewal" || value.kind === "claimed") return validPrice(value.price) &&
    typeof value.renewsAt === "string" && Number.isFinite(Date.parse(value.renewsAt)) &&
    (value.kind === "renewal" ? typeof value.revision === "string" && !!value.revision : ["accepted", "applied", "ineligible", "reconciliation"].includes(value.state));
  return typeof value.reason === "string";
}
async function getOffer(): Promise<UninstallOffer> {
  const response = await fetch("/api/uninstall/offer", { cache: "no-store", credentials: "same-origin" });
  const value = await response.json();
  if (!response.ok || !value || !["sign_in", "first_month", "renewal", "claimed", "manage", "former", "disabled", "unavailable"].includes(value.kind) ||
    !(value.ownerUserId === null || typeof value.ownerUserId === "string") ||
    !Number.isFinite(value.validForMs) || value.validForMs <= 0 || !validOffer(value)) throw new Error("We couldn’t verify your offer. Please retry.");
  return value;
}
function checkoutDestination(value: unknown, kind: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.username || url.password) return null;
    if (kind === "checkout" && url.protocol === "https:" && url.hostname === "checkout.stripe.com") return url.href;
    if (kind === "manage_subscription" && url.origin === window.location.origin && url.pathname === "/account/billing") return url.href;
  } catch { /* never follow an unverified destination */ }
  return null;
}

export function UninstallClient({ initialPlan = "plus", stagingInstallation }: {
  initialPlan?: UninstallPlan; stagingInstallation: boolean;
}) {
 const siteHref=useSiteHref();
  const locale = useSiteLanguage();
  const tr = useTranslate();
  const [offer, setOffer] = useState<UninstallOffer | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const errorText = error === changed || error === verificationError ? tr(error) : error;
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<UninstallPlan>(initialPlan);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dialogHeight, setDialogHeight] = useState<number>();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const generation = useRef(0);
  const alive = useRef(false);
  const actionLock = useRef(false);
  const checkoutRequest = useRef<{ key: string; id: string } | null>(null);
  const fetchedAt = useRef(0);
  const currentOffer = useRef<UninstallOffer | null>(null);
  const lastOffer = useRef<UninstallOffer | null>(null);
  const applyOffer = useCallback((next: UninstallOffer | null) => {
    currentOffer.current = next; setOffer(next); fetchedAt.current = Date.now();
    if (next) lastOffer.current = next;
  }, []);
  const refresh = useCallback(async (background = false) => {
    // A timer must not invalidate an in-flight checkout/claim. The timer is
    // scheduled again when the action finishes; focus changes still invalidate it.
    if (background && actionLock.current) return;
    const token = ++generation.current;
    const previous = lastOffer.current;
    currentOffer.current = null; setChecking(true);
    if (!background) {
      if (dialogRef.current?.open) setDialogHeight(dialogRef.current.getBoundingClientRect().height);
      setLoading(true);
    }
    try {
      const next = await getOffer();
      if (!alive.current || generation.current !== token || document.visibilityState === "hidden") return;
      if (previous && !reviewedEqual(previous, next)) {
        setDialog((step) => step === "reinstall" ? step : null);
        setError("");
      }
      applyOffer(next);
      setError((message) => message === verificationError ? "" : message);
    } catch {
      if (alive.current && generation.current === token) {
        if (dialogRef.current?.open) setDialogHeight(dialogRef.current.getBoundingClientRect().height);
        applyOffer(null); setError(verificationError);
      }
    } finally {
      if (alive.current && generation.current === token) { setLoading(false); setChecking(false); }
    }
  }, [applyOffer]);
  useEffect(() => {
    alive.current = true;
    void refresh();
    const invalidate = () => {
      if (dialogRef.current?.open) setDialogHeight(dialogRef.current.getBoundingClientRect().height);
      ++generation.current; currentOffer.current = null; setLoading(true); setChecking(true);
    };
    const recheck = () => { void refresh(); };
    const visibility = () => { if (document.visibilityState === "hidden") invalidate(); else void refresh(); };
    window.addEventListener("blur", invalidate);
    window.addEventListener("focus", recheck);
    window.addEventListener("pagehide", invalidate);
    window.addEventListener("pageshow", recheck);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      alive.current = false;
      ++generation.current;
      window.removeEventListener("blur", invalidate); window.removeEventListener("focus", recheck);
      window.removeEventListener("pagehide", invalidate); window.removeEventListener("pageshow", recheck);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [applyOffer, refresh]);
  useEffect(() => {
    if (!offer || busy || loading) return;
    const ttl = Math.max(1, Math.min(offer.validForMs || UNINSTALL_OFFER_VALID_FOR_MS, UNINSTALL_OFFER_VALID_FOR_MS));
    const timer = window.setTimeout(() => { void refresh(true); }, Math.max(1, ttl - (Date.now() - fetchedAt.current)));
    return () => window.clearTimeout(timer);
  }, [offer, busy, loading, refresh]);
  useEffect(() => {
    const element = dialogRef.current;
    if (!element) return;
    if (dialog && !element.open) {
      returnFocus.current = document.activeElement as HTMLElement;
      element.showModal();
    } else if (!dialog && element.open) {
      element.close();
      const target = returnFocus.current?.isConnected ? returnFocus.current : document.getElementById("uninstall-offer-title");
      target?.focus({ preventScroll: true });
    }
    if (dialog) titleRef.current?.focus({ preventScroll: true });
  }, [dialog]);
  function selectPlan(next: UninstallPlan) {
    setPlan(next);
    const url = new URL(window.location.href);
    url.searchParams.set("plan", next);
    window.history.replaceState(null, "", url);
  }
  function open(next: Dialog) { setError(""); setDialog(next); }
  const active = (token: number) => alive.current && generation.current === token && document.visibilityState !== "hidden";
  async function transact(kind: "checkout" | "claim") {
    const review = currentOffer.current;
    if (actionLock.current || !review?.ownerUserId ||
      (kind === "checkout" ? review.kind !== "first_month" : review.kind !== "renewal")) return;
    actionLock.current = true; setBusy(true); setError("");
    const token = generation.current;
    try {
      const fresh = await getOffer();
      if (!active(token)) return;
      if (!reviewedEqual(review, fresh) || Date.now() - fetchedAt.current >= Math.min(review.validForMs, UNINSTALL_OFFER_VALID_FOR_MS)) {
        applyOffer(fresh); setDialog(null); throw new Error(changed);
      }
      const expectedOwnerUserId = review.ownerUserId;
      let body: object;
      if (review.kind === "first_month" && kind === "checkout") {
        const expectedPrice = review.prices.find((p) => p.planCode === plan);
        if (!expectedPrice) throw new Error(tr("Please review a monthly plan again."));
        const key = `${expectedOwnerUserId}:${review.revision}:${plan}`;
        if (checkoutRequest.current?.key !== key) checkoutRequest.current = { key, id: window.crypto.randomUUID() };
        body = { expectedOwnerUserId, revision: review.revision, planCode: plan, expectedPrice, requestId: checkoutRequest.current.id };
      } else if (review.kind === "renewal") body = { expectedOwnerUserId, revision: review.revision };
      else return;
      const response = await fetch(`/api/uninstall/${kind}`, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!active(token)) return;
      if (result.ownerUserId !== expectedOwnerUserId) {
        await refresh(); throw new Error(changed);
      }
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : tr("We couldn’t confirm the result. Please retry."));
      // A response from the old account must never navigate or announce success.
      const verified = await getOffer();
      if (!active(token)) return;
      if (verified.ownerUserId !== expectedOwnerUserId) {
        applyOffer(verified); setDialog(null); throw new Error(changed);
      }
      if (kind === "claim") {
        if (result.kind !== "claimed" || verified.kind !== "claimed") throw new Error(tr("We couldn’t confirm your discount. Reload the offer to check."));
        applyOffer(verified); setDialog(null);
      } else {
        const destination = checkoutDestination(result.url, result.kind);
        if (!destination) throw new Error(tr("We couldn’t verify checkout. Please retry."));
        window.location.assign(destination);
      }
    } catch (e) {
      if (alive.current && (generation.current === token || (e instanceof Error && e.message === changed)))
        setError(e instanceof Error ? e.message : tr("We couldn’t confirm the result. Please retry."));
    } finally {
      actionLock.current = false;
      if (alive.current) setBusy(false);
    }
  }
  const signedOut = offer?.kind === "sign_in";
  const first = !loading && offer?.kind === "first_month" ? offer : null;
  const renewal = !loading && offer?.kind === "renewal" ? offer : null;
  const claimed = !loading && offer?.kind === "claimed" ? offer : null;
  const selectedPrice = first?.prices.find((p) => p.planCode === plan);
  const surveyOnly = offer?.kind === "former";
  const unavailable = !loading && (!offer || offer.kind === "unavailable");
  const loginHref = `/login?next=${encodeURIComponent(`/uninstall?plan=${plan}`)}`;
  async function manage() {
    if (actionLock.current || !currentOffer.current) return;
    const review = currentOffer.current;
    const token = generation.current;
    actionLock.current = true; setBusy(true); setError("");
    try {
      const fresh = await getOffer();
      if (!active(token)) return;
      if (fresh.ownerUserId !== review?.ownerUserId) {
        applyOffer(fresh); setDialog(null); throw new Error(changed);
      }
      const path = "manageUrl" in fresh ? fresh.manageUrl : "/account/billing";
      const destination = checkoutDestination(path, "manage_subscription");
      if (!destination) throw new Error(tr("Please open your account to manage your subscription."));
      window.location.assign(destination);
    } catch {
      if (active(token)) setError(tr("We couldn’t verify your account. Reload the offer, or open your account to manage your subscription."));
    } finally { actionLock.current = false; if (alive.current) setBusy(false); }
  }
  return <div className="uninstall-page">
    <header className="uninstall-header"><Link href={siteHref("/")} className="uninstall-brand"><AnidachiLogo size={32} aria-hidden priority /><span>AniDachi</span></Link><Link href={siteHref("/")} className="uninstall-home">{tr("Home")} <span aria-hidden="true">↗</span></Link></header>
    <main id="main-content" className="uninstall-main">
      <h1 className="sr-only">{tr("AniDachi uninstall feedback")}</h1>
      <article className="uninstall-card" data-survey-only={surveyOnly}>
        {!surveyOnly ? <><section className="uninstall-offer" aria-label={tr("Your offer")} aria-busy={loading}>
          {loading ? <p role="status" className="uninstall-description">{tr("Checking your account…")}</p> : first || renewal ? <>
            <h2 id="uninstall-offer-title" tabIndex={-1} className="uninstall-value">{tr("40% off")}</h2>
            <p className="uninstall-subtitle">{first ? tr("One month of Plus or Pro") : tr("Your next month of {0}", name(renewal!.price.planCode))}</p>
            <button className="uninstall-primary" disabled={busy || checking} onClick={() => open(first ? "plans" : "renewal")}>{tr("Get 40% off")} <span aria-hidden="true">→</span></button>
            <p className="uninstall-terms">{first ? tr("One month only · then the regular monthly price") : <>{tr("One month only · then")} <span className="uninstall-nowrap">{money(renewal!.price.ordinaryAmount, locale)}{tr("/month")}</span></>}</p>
          </> : signedOut ? <>
            <h2 id="uninstall-offer-title" tabIndex={-1} className="uninstall-title">{tr("Check your offer")}</h2>
            <p className="uninstall-description">{tr("Sign in to see whether a one-time discount is available for your account.")}</p>
            <a className="uninstall-primary" href={loginHref}>{tr("Sign in to check your offer")} <span aria-hidden="true">→</span></a>
          </> : claimed ? <>
            <h2 id="uninstall-offer-title" tabIndex={-1} className="uninstall-title">{claimed.state === "accepted" ? tr("40% off your next month") : claimed.state === "applied" ? tr("Your discount was applied") : tr("Check your subscription")}</h2>
            {claimed.state === "accepted" ? <><p className="uninstall-description">{name(claimed.price.planCode)} · {money(claimed.price.discountedAmount, locale)} {tr("on")} {date(claimed.renewsAt, locale)} (UTC).<br />{tr("Then")} {money(claimed.price.ordinaryAmount, locale)} {tr("/ month, before taxes.")}</p><p className="uninstall-saved" role="status"><span aria-hidden="true">✓</span> {tr("Discount saved for your next renewal")}</p></> : claimed.state === "applied" ? <p className="uninstall-description">{tr("Your one-time discount has been applied to your invoice. View your subscription for current billing details.")}</p> : <p className="uninstall-description">{claimed.state === "reconciliation" ? tr("We’re checking your discount. Please reload the offer or open subscription management.") : tr("This discount is no longer available for the renewal. View your current subscription for details.")}</p>}
            {(claimed.state === "reconciliation" || claimed.state === "ineligible") && <button className="uninstall-secondary" onClick={() => void refresh()}>{tr("Reload offer")}</button>}
          </> : offer?.kind === "manage" ? <>
            <h2 id="uninstall-offer-title" tabIndex={-1} className="uninstall-title">{tr("Your subscription")}</h2>
            <button className="uninstall-primary uninstall-cream" disabled={busy || checking} onClick={() => void manage()}>{tr("Manage subscription")} <span aria-hidden="true">↗</span></button>
          </> : unavailable ? <>
            <h2 id="uninstall-offer-title" tabIndex={-1} className="uninstall-title">{tr("We couldn’t verify your offer")}</h2><p className="uninstall-description">{tr("Please retry before continuing with an offer.")}</p><button className="uninstall-secondary" onClick={() => void refresh()}>{tr("Retry")}</button>
          </> : <>
            <h2 id="uninstall-offer-title" tabIndex={-1} className="uninstall-title">{tr("Thanks for trying AniDachi")}</h2><a className="uninstall-text-link" href={siteHref("/pricing?billing=monthly")}>{tr("View regular plans ↗")}</a>
          </>}
          {!loading && (renewal || claimed || offer?.kind === "manage") && <div className="uninstall-subscription-help"><p>{tr("Uninstalling won’t cancel your subscription.")}</p>{offer?.kind !== "manage" && <button className="uninstall-text-link" disabled={busy || checking} onClick={() => void manage()} aria-label={tr("Manage subscription")}>{tr("Manage")} <span aria-hidden="true">↗</span></button>}</div>}
        </section><div className="uninstall-divider" /></> : null}
        {error && !dialog ? <p role="alert" className="uninstall-error">{errorText} <a href="/account/billing">{tr("Open your account")}</a></p> : null}
        <UninstallSurvey />
        <div className="uninstall-links">
          {stagingInstallation ? <button className="uninstall-text-link" onClick={() => open("reinstall")}>{tr("Reinstall staging extension")} <span aria-hidden="true">↗</span></button> : <a className="uninstall-text-link" href={CHROME_WEB_STORE_URL}>{tr("Reinstall extension")} <span aria-hidden="true">↗</span></a>}
          {surveyOnly ? <a className="uninstall-text-link" href={siteHref("/pricing?billing=monthly")}>{tr("View plans ↗")}</a> : null}
        </div>
        {!loading && !first && !(renewal || claimed || offer?.kind === "manage") ? <div className="uninstall-management"><a href="/account/billing" className="uninstall-text-link">{signedOut ? tr("Manage subscription") : tr("Open your account")} ↗</a></div> : null}
      </article>
    </main>
    <dialog ref={dialogRef} className="uninstall-dialog" style={{ minHeight: dialog !== "reinstall" && (loading || !offer) ? dialogHeight : undefined }} aria-labelledby="uninstall-dialog-title" aria-busy={dialog !== "reinstall" && checking} onCancel={() => setDialog(null)} onClose={() => setDialog(null)}>
      <button className="uninstall-dialog-close" aria-label={tr("Close dialog")} onClick={() => setDialog(null)}>×</button>
      <h2 ref={titleRef} tabIndex={-1} id="uninstall-dialog-title" className="uninstall-dialog-title">{dialog === "reinstall" ? tr("Reinstall staging extension") : dialog === "renewal" ? tr("40% off your next month") : dialog === "review" ? tr("{0}, billed monthly", name(plan)) : tr("Choose a plan")}</h2>
      {dialog === "reinstall" ? <><p className="uninstall-dialog-lead">{tr("In Chrome, open Extensions → Manage Extensions. Turn on Developer mode, choose Load unpacked, and select your existing reviewed staging extension folder.")}</p><p className="uninstall-dialog-note">{tr("If you don’t have the staging folder, ask the AniDachi team for the current reviewed build.")}</p></> : loading ? <p role="status" className="uninstall-dialog-lead">{tr("Checking your account…")}</p> : !offer ? <button className="uninstall-secondary" onClick={() => void refresh()}>{tr("Retry")}</button> : dialog === "plans" && first ? <>
        <p className="uninstall-dialog-lead">{tr("40% off the first month of your new subscription.")}</p>
        <fieldset className="uninstall-plan-grid" aria-label={tr("Monthly plan")} disabled={checking}>{(["plus", "pro"] as const).map((value) => {
          const price = first?.prices.find((p) => p.planCode === value);
          return <label className="uninstall-plan" key={value}><input type="radio" name="plan" value={value} checked={plan === value} onChange={() => selectPlan(value)} /><h3>{name(value)}</h3>{price ? <><div className="uninstall-plan-price">{money(price.discountedAmount, locale)}<small>{tr("first month")}</small></div><p className="uninstall-plan-after">{tr("Then")} {money(price.ordinaryAmount, locale)} {tr("/ month")}</p></> : <p className="uninstall-plan-after">{tr("Price confirmed after sign-in")}</p>}</label>;
        })}</fieldset>
        <button className="uninstall-primary" disabled={checking || !selectedPrice} onClick={() => open("review")}>{tr("Continue")} <span aria-hidden="true">→</span></button>
        <p className="uninstall-dialog-note">{tr("USD · Once per account. No combined discounts.")}</p>
      </> : dialog === "review" && selectedPrice ? <>
        <p className="uninstall-dialog-lead">{tr("40% off the first month of your new subscription.")}</p><PriceReview price={selectedPrice} />
        <button className="uninstall-primary" disabled={busy || checking} onClick={() => void transact("checkout")}>{busy ? tr("Checking…") : tr("Continue to checkout")} <span aria-hidden="true">→</span></button>
        <button className="uninstall-text-link" disabled={busy} onClick={() => open("plans")}>{tr("Change plan")}</button>
        <p className="uninstall-dialog-note">{tr("USD. Renews monthly until canceled. Any applicable taxes are shown at checkout.")}</p>
      </> : dialog === "renewal" && renewal ? <>
        <p className="uninstall-dialog-lead">{tr("Your existing {0} plan. Renews {1}", name(renewal.price.planCode), date(renewal.renewsAt, locale))} {tr("(UTC). Your plan and renewal date stay the same.")}</p>
        <PriceReview price={renewal.price} renewal />
        <button className="uninstall-primary" disabled={busy || checking} onClick={() => void transact("claim")}>{busy ? tr("Checking…") : tr("Apply to next renewal")} <span aria-hidden="true">→</span></button>
        <p className="uninstall-dialog-note">{tr("One renewal only. No charge now. No combined discounts. USD, before any applicable taxes.")}</p>
      </> : null}
      {error ? <p className="uninstall-error" role="alert">{errorText}</p> : null}
    </dialog>
  </div>;
}
function PriceReview({ price, renewal = false }: { price: UninstallPrice; renewal?: boolean }) {
  const locale = useSiteLanguage();
  const tr = useTranslate();
  return <div className="uninstall-review"><div className="uninstall-review-total"><span>{renewal ? tr("Next monthly renewal") : tr("First month")}</span><strong>{money(price.discountedAmount, locale)}</strong></div><div><span>{tr("Then, every month")}</span><strong>{money(price.ordinaryAmount, locale)}</strong></div></div>;
}
