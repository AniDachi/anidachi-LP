"use client";
import { isBillingCurrency } from "@/lib/pricing-region";
import {useSiteHref} from "@/components/site-language";
import { translator } from "@/lib/locale/messages";
import type { SiteLanguage } from "@/lib/locale/site";
import {useSiteLanguage} from "@/components/site-language";
import { useTranslate } from "@/components/message";


import {
	formatBillingTime,
	formatMonthlyPrice,
	billingPeriodUnit,
	type BillingSubscription,
	type BillingPeriod,
} from "@/lib/billing-view";
import type { TrialPlanQuote } from "@/lib/anidachi-auth/trial-plan-change";

import { ArrowRight, ChevronDown, ExternalLink, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	BILLING_OWNER_HEADER,
	billingDisplayValidityMs,
	type BillingOverview,
	subscriptionDateLabel,
	subscriptionStatusLabel,
} from "@/lib/billing-view";
import { serverSnapshotRemainingMs } from "@/lib/server-snapshot-age";
import {
	BillingOwnerChangedError,
	guardBillingNavigation,
} from "@/lib/billing-navigation";
import { takeAccountPreload } from "@/lib/account-navigation-preload";
import { api, ApiError } from "@/lib/client-api";
import { EXTENSION_USING_HASH } from "@/lib/extension-using-guide";
import { INSTALL_HUB_PATH } from "@/lib/install-cta";
import { InstallLink } from "@/components/install-link";
import { checkoutReturnPath } from "@/lib/checkout-selection";
import {
	postTrialAction,
	secureTrialSetupUrl,
	trialResultMessage,
} from "@/lib/trial-client";
import type {
	RenewalSetupResult,
	TrialRenewalQuote,
	TrialRenewalPreview,
} from "@/lib/anidachi-auth/trial-renewal";
import {
	CardlessTrialControls,
	type CardlessQuoteView,
	type CardlessRenewalAction,
	type CardlessRenewalSelection,
} from "./cardless-trial-controls";
import type { ReactNode } from "react";

import {
	SubscriptionPresentation,
	BillingSummaryCard,
	EndedTrialSummary,
} from "./subscription-summary";

import { useAccountHostingStatus } from "@/lib/use-account-hosting-status";
import { useBillingTimeZone } from "./use-billing-time-zone";
import { PaidSubscriptionFacts } from "./paid-subscription-facts";

const PLAN_NAMES = { free: "Free", plus: "Plus", pro: "Pro" };

// Retain reviewed terms only while the same verified subscription is unchanged.
function cardlessRenewalContext(subscription: BillingSubscription): string {
	return JSON.stringify([
		subscription.id,
		subscription.planCode,
		subscription.status,
		subscription.cancelAtPeriodEnd,
		subscription.price?.unitAmount,
		subscription.price?.currency,
		subscription.price?.billingPeriod,
		subscription.trial?.mode,
		subscription.trial?.stage,
		subscription.trial?.endsAt,
		subscription.trial?.renewalState,
		subscription.trial?.renewalEnabled,
		subscription.trial?.pendingRenewal?.id,
	]);
}

function subscriptionPriceLabel(
	subscription: BillingSubscription,
	locale: SiteLanguage,
): string | null {
	const price = subscription.price ?? subscription.monthlyPrice;
	return price
		? `${formatMonthlyPrice(price, locale)}/${translator(locale)(billingPeriodUnit(subscription.price?.billingPeriod ?? "monthly"))}`
		: null;
}

function formatDate(value: string | null, timeZone: string, locale: SiteLanguage) {
	if (!value || !Number.isFinite(Date.parse(value))) return translator(locale)("Date unavailable");
	return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone }).format(
		new Date(value),
	);
}

type BillingClientProps = {
	ownerUserId: string;
	returnedFromPortal: boolean;
	manageRequested?: boolean;
	initial?: { overview: BillingOverview; remainingMs: number };
	trialSetupReturn?: { operationId: string; canceled: boolean };
};
export function BillingClient(props: BillingClientProps) {
	return <BillingWorkspace key={props.ownerUserId} {...props} />;
}
function BillingWorkspace({
	ownerUserId,
	returnedFromPortal,
	initial,
	trialSetupReturn,
	manageRequested = false,
}: BillingClientProps) {
  const tr = useTranslate();
	const [snapshot] = useState(() =>
		!returnedFromPortal && initial?.overview.ownerUserId === ownerUserId
			? initial
			: undefined,
	);
	const [overview, setOverview] = useState<BillingOverview | null>(
		snapshot?.overview ?? null,
	);
	const [busy, setBusy] = useState(!snapshot);
	const [trialBusy, setTrialBusy] = useState(false);
	const [renewalPreviewRevision, setRenewalPreviewRevision] = useState(0);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const version = useRef(0);
	const departures = useRef(0);
	const lifetime = useRef<AbortController | null>(null);
	const pendingRead = useRef<{
		version: number;
		departure: number;
		promise: Promise<boolean>;
	} | null>(null);
	const validUntil = useRef(0);
	const [planQuote, setPlanQuote] = useState<{
		subscriptionId: string;
		quote: TrialPlanQuote;
		requestId: string;
	} | null>(null);
	const actionLock = useRef(false);
	// Draft choices belong to this owner-keyed workspace, not the expiring display.
	const [renewalSelections, setRenewalSelections] = useState<
		Record<string, CardlessRenewalSelection>
	>({});
	const [renewalQuote, setRenewalQuote] = useState<
		| (CardlessQuoteView & {
				subscriptionId: string;
				context: string;
				expiresAtLocal: number;
		  })
		| null
	>(null);
	const serverClock = useRef({ time: Number.NaN, receivedAt: 0 });
	const trialAbort = useRef<AbortController | null>(null);
	const cancelRequestId = useRef<string | null>(null);
	const displayTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
		undefined,
	);

	const load = useCallback(
		(
			refresh: boolean,
			useNavigationRequest = false,
			afterMutation = false,
		): Promise<boolean> => {
			if (
				!refresh &&
				pendingRead.current?.version === version.current &&
				pendingRead.current.departure === departures.current
			)
				return pendingRead.current.promise;
			const departure = departures.current;
			const promise = (async () => {
				const pending =
					!refresh && useNavigationRequest
						? takeAccountPreload(ownerUserId, "/api/billing/subscription")
						: null;
				const started = pending?.started ?? Date.now();
				const current = ++version.current;
				setBusy(true);
				setPlanQuote(null);
				setError(null);
				setNotice(null);
				try {
					const result = await (pending
						? (pending.response as Promise<BillingOverview>)
						: api<BillingOverview>(
								refresh ? "/api/billing/refresh" : "/api/billing/subscription",
								{
									method: refresh ? "POST" : "GET",
									headers: { [BILLING_OWNER_HEADER]: ownerUserId },
									...(refresh ? { body: "{}" } : {}),
									cache: "no-store",
									signal: AbortSignal.timeout(15_000),
								},
							));
					if (current !== version.current) return false;
					if (departure !== departures.current) {
						if (!actionLock.current) return false;
						await guardBillingNavigation(
							ownerUserId,
							lifetime.current!.signal,
							true,
							() => departures.current,
						);
						if (current !== version.current) return false;
					}
					if (result.ownerUserId !== ownerUserId)
						throw new ApiError(
							tr("Your signed-in account changed. Reload this page."),
							"ACCOUNT_CHANGED",
							409,
						);
					const remaining =
						billingDisplayValidityMs(result) - (Date.now() - started);
					if (!(remaining > 0))
						throw new Error(tr("Subscription status expired. Please refresh."));
					const receivedAt = Date.now();
					const serverNow =
						Date.parse(result.serverTime ?? "") + (receivedAt - started);
					serverClock.current = { time: serverNow, receivedAt };
					setRenewalSelections((previous) =>
						Object.fromEntries(
							result.subscriptions
								.filter(
									(s) =>
										s.trial?.mode === "cardless" &&
										s.trial.stage === "trial" &&
										previous[s.id],
								)
								.map((s) => [s.id, previous[s.id]]),
						),
					);
					setRenewalQuote((previous) => {
						if (!previous) return null;
						const subscription = result.subscriptions.find(
							(s) => s.id === previous.subscriptionId,
						);
						return subscription?.trial?.mode === "cardless" &&
							subscription.trial.stage === "trial" &&
							!subscription.trial.pendingRenewal &&
							subscription.trial.renewalQuoteId === previous.quote.id &&
							cardlessRenewalContext(subscription) === previous.context &&
							Date.parse(previous.quote.expiresAt) > serverNow &&
							Date.parse(previous.quote.firstChargeAt) ===
								Date.parse(subscription.trial.endsAt)
							? {
									...previous,
									expiresAtLocal: Math.min(
										previous.expiresAtLocal,
										receivedAt +
											Date.parse(previous.quote.expiresAt) -
											serverNow,
									),
								}
							: null;
					});
					setOverview(result);
					validUntil.current = Date.now() + remaining;
					clearTimeout(displayTimer.current);
					displayTimer.current = setTimeout(() => {
						validUntil.current = 0;
						if (!actionLock.current && document.visibilityState !== "hidden")
							void load(false);
					}, remaining);
					if (refresh) setNotice(tr("Subscription status updated."));
					return true;
				} catch (failure) {
					if (current !== version.current) return false;
					// An acknowledged mutation invalidates the old summary even when
					// reconciliation fails. Quiet read failures keep the last good display.
					if (afterMutation) {
						validUntil.current = 0;
						setOverview(null);
						setRenewalQuote(null);
					}
					if (
						failure instanceof BillingOwnerChangedError ||
						(failure instanceof ApiError &&
							[401, 403, 409].includes(failure.status))
					) {
						validUntil.current = 0;
						setOverview(null);
						setRenewalSelections({});
						setRenewalQuote(null);
					}
					setError(
						failure instanceof Error
							? failure.message
							: tr("Could not load your subscription. Please try again."),
					);
					return false;
				} finally {
					if (current === version.current) setBusy(false);
				}
			})();
			const entry = { version: version.current, departure, promise };
			pendingRead.current = entry;
			void promise.finally(() => {
				if (pendingRead.current === entry) pendingRead.current = null;
			});
			return promise;
		},
		[tr, ownerUserId],
	);
	const retireAccountDisplay = useCallback(() => {
		validUntil.current = 0;
		setOverview(null);
		setPlanQuote(null);
		setRenewalQuote(null);
		setRenewalSelections({});
	}, []);

	useEffect(() => {
		const abort =
			lifetime.current && !lifetime.current.signal.aborted
				? lifetime.current
				: new AbortController();
		lifetime.current = abort;
		const remaining = snapshot
			? serverSnapshotRemainingMs(snapshot.remainingMs)
			: 0;
		if (remaining > 0 && snapshot) {
			serverClock.current = {
				time:
					Date.parse(snapshot.overview.serverTime ?? "") +
					billingDisplayValidityMs(snapshot.overview) -
					remaining,
				receivedAt: Date.now(),
			};
			validUntil.current = Date.now() + remaining;
			displayTimer.current = setTimeout(() => {
				validUntil.current = 0;
				if (!actionLock.current && document.visibilityState !== "hidden")
					void load(false);
			}, remaining);
		} else void load(returnedFromPortal, true);
		const onFocus = () => {
			if (!actionLock.current && document.visibilityState !== "hidden")
				void load(false);
		};
		const onBlur = () => {
			++departures.current;
		};
		const onVisibility = () => {
			if (document.visibilityState === "hidden") onBlur();
			else onFocus();
		};
		window.addEventListener("focus", onFocus);
		window.addEventListener("blur", onBlur);
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			abort.abort();
			clearTimeout(displayTimer.current);
			version.current += 1;
			window.removeEventListener("focus", onFocus);
			window.removeEventListener("blur", onBlur);
			document.removeEventListener("visibilitychange", onVisibility);
			trialAbort.current?.abort();
			trialAbort.current = null;
			actionLock.current = false;
		};
	}, [load, returnedFromPortal, snapshot]);

	useEffect(() => {
		if (!overview) return;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const checkBoundary = () => {
			const remaining =
				billingDisplayValidityMs(overview, Infinity) -
				(serverClock.current.time +
					Date.now() -
					serverClock.current.receivedAt -
					Date.parse(overview.serverTime ?? ""));
			if (!Number.isFinite(remaining)) return;
			if (remaining <= 0) {
				setOverview(null);
				setPlanQuote(null);
				setRenewalQuote(null);
			} else
				timer = setTimeout(checkBoundary, Math.min(remaining, 2_147_483_647));
		};
		// Real expiry is independent of display TTL; long dates must not overflow timers.
		checkBoundary();
		return () => clearTimeout(timer);
	}, [overview]);

	useEffect(() => {
		if (!renewalQuote) return;
		// Retire terms independently of the subscription display lease. This must
		// never invalidate or abort a setup request already sent with consent.
		const timer = setTimeout(
			() => {
				setRenewalQuote((current) =>
					current?.requestId === renewalQuote.requestId ? null : current,
				);
			},
			Math.max(0, renewalQuote.expiresAtLocal - Date.now()),
		);
		return () => clearTimeout(timer);
	}, [renewalQuote]);

	const trialAction = useCallback(
		async (
			action: CardlessRenewalAction,
			input: Record<string, unknown>,
			subscription?: BillingSubscription,
		) => {
			if (actionLock.current) return;
			actionLock.current = true;
			const current = ++version.current;
			const abort = new AbortController();
			const departure = departures.current;
			trialAbort.current = abort;
			setTrialBusy(true);
			setBusy(true);
			setError(null);
			setNotice(null);
			try {
				const body =
					action === "cancel"
						? { requestId: (cancelRequestId.current ??= crypto.randomUUID()) }
						: input;
				await guardBillingNavigation(
					ownerUserId,
					abort.signal,
					departures.current !== departure,
					() => departures.current,
				);
				if (current !== version.current) return;
				let result = await postTrialAction<
					RenewalSetupResult | (TrialRenewalQuote & { state: "quoted" })
				>(
					`renewal/${action === "confirm" ? "quote" : action}`,
					ownerUserId,
					body,
					abort.signal,
				);
				await guardBillingNavigation(
					ownerUserId,
					abort.signal,
					departures.current !== departure,
					() => departures.current,
				);
				if (current !== version.current || abort.signal.aborted) return;
				if (result.state === "quoted") {
					if (
						!subscription ||
						result.planCode !== input.planCode ||
						result.billingPeriod !== input.billingPeriod ||
						!result.id ||
						!Number.isFinite(result.amount) ||
						result.amount <= 0 ||
						!result.currency ||
						!Number.isFinite(Date.parse(result.firstChargeAt)) ||
						!Number.isFinite(Date.parse(result.expiresAt))
					)
						throw new Error(
							tr("Renewal terms could not be confirmed. Please review them again."),
						);
					const now = Date.now();
					const remaining =
						Date.parse(result.expiresAt) -
						(serverClock.current.time + now - serverClock.current.receivedAt);
					if (
						!(remaining > 0) ||
						Date.parse(result.firstChargeAt) !==
							Date.parse(subscription.trial?.endsAt ?? "")
					)
						throw new Error(tr("Renewal terms expired. Please review them again."));
					setRenewalQuote({
						expiresAtLocal: now + remaining,
						quote: result,
						requestId: crypto.randomUUID(),
						subscriptionId: subscription.id,
						context: cardlessRenewalContext(subscription),
					});
					if (action !== "confirm") return;
					if (
						result.amount !== input.amount ||
						result.currency !== input.currency ||
						Date.parse(result.firstChargeAt) !==
							Date.parse(String(input.firstChargeAt))
					) {
						setNotice(
							tr("The renewal terms changed. Review the updated price and date, then confirm again."),
						);
						return;
					}
					result = await postTrialAction<RenewalSetupResult>(
						"renewal/setup",
						ownerUserId,
						{
							quoteId: result.id,
							requestId: crypto.randomUUID(),
							...(input.savedCardSourceId
								? { savedCardSourceId: input.savedCardSourceId }
								: {}),
						},
						abort.signal,
					);
					await guardBillingNavigation(
						ownerUserId,
						abort.signal,
						departures.current !== departure,
						() => departures.current,
					);
					if (current !== version.current || abort.signal.aborted) return;
				}
				if (result.state === "setup") {
					window.location.assign(secureTrialSetupUrl(result.url));
				} else {
					setRenewalQuote(null);
					if (
						["canceled", "active", "superseded", "expired"].includes(
							result.state,
						)
					)
						cancelRequestId.current = null;
					const refreshedVersion = version.current + 1;
					const accepted = await load(true, false, true);
					if (
						accepted &&
						version.current === refreshedVersion &&
						!abort.signal.aborted
					) {
						setRenewalPreviewRevision((n) => n + 1);
						setNotice(
							result.state === "active"
								? tr("Renewal is confirmed. Your current access end date stays the same.")
								: result.state === "canceled"
									? tr("Renewal is off. Access continues until the date shown.")
									: trialResultMessage(result.state),
						);
					}
				}
			} catch (failure) {
				if (current === version.current && !abort.signal.aborted) {
					if (failure instanceof BillingOwnerChangedError)
						retireAccountDisplay();
					if (action === "quote") setRenewalQuote(null);
					setError(
						failure instanceof Error
							? failure.message
							: tr("Could not confirm renewal. Refresh its status."),
					);
				}
			} finally {
				if (trialAbort.current === abort) {
					setTrialBusy(false);
					trialAbort.current = null;
					actionLock.current = false;
					if (current === version.current) {
						setBusy(false);
						if (Date.now() >= validUntil.current) void load(false);
					}
				}
			}
		},
		[tr, load, ownerUserId, retireAccountDisplay],
	);
	const previewRenewal = useCallback(async () => {
		const signal = (lifetime.current ??= new AbortController()).signal;
		const departure = departures.current;
		try {
			const result = await postTrialAction<
				(TrialRenewalPreview & { state: "preview" }) | RenewalSetupResult
			>("renewal/preview", ownerUserId, {}, signal);
			await guardBillingNavigation(
				ownerUserId,
				signal,
				departures.current !== departure,
				() => departures.current,
			);
			if (result.state !== "preview")
				throw new Error(trialResultMessage(result.state));
			if (
				result.options.length !== 4 ||
				result.options.some(
					(o) =>
						!Number.isSafeInteger(o.amount) ||
						o.amount <= 0 ||
						!isBillingCurrency(o.currency),
				) ||
				!Number.isFinite(Date.parse(result.firstChargeAt)) ||
				!Number.isFinite(Date.parse(result.serverTime))
			)
				throw new Error(tr("Renewal terms unavailable. Please try again."));
			return result;
		} catch (e) {
			if (e instanceof BillingOwnerChangedError) retireAccountDisplay();
			throw e;
		}
	}, [tr, ownerUserId, retireAccountDisplay]);

	const trialSetupOperationId = trialSetupReturn?.operationId;
	useEffect(() => {
		if (!trialSetupOperationId) return;
		let disposed = false;
		queueMicrotask(() => {
			if (!disposed)
				void trialAction("complete", {
					operationId: trialSetupOperationId,
				});
		});
		return () => {
			disposed = true;
		};
	}, [trialAction, trialSetupOperationId]);

	async function changeTrial(
		subscriptionId: string,
		planCode: "plus" | "pro",
		confirm = false,
		billingPeriod?: BillingPeriod,
	) {
		if (actionLock.current) return;
		actionLock.current = true;
		const current = ++version.current;
		const departure = departures.current;
		setBusy(true);
		setError(null);
		try {
			await guardBillingNavigation(
				ownerUserId,
				lifetime.current!.signal,
				departure !== departures.current,
				() => departures.current,
			);
			if (current !== version.current) return;
			const result = await api<{ ownerUserId: string; quote?: TrialPlanQuote }>(
				"/api/billing/trial-plan",
				{
					method: "POST",
					headers: { [BILLING_OWNER_HEADER]: ownerUserId },
					body: JSON.stringify({
						action: confirm ? "confirm" : "quote",
						subscriptionId,
						planCode,
						billingPeriod: confirm
							? planQuote?.quote.billingPeriod
							: billingPeriod,
						...(confirm && planQuote
							? { quote: planQuote.quote, requestId: planQuote.requestId }
							: {}),
					}),
				},
			);
			await guardBillingNavigation(
				ownerUserId,
				lifetime.current!.signal,
				departure !== departures.current,
				() => departures.current,
			);
			if (current !== version.current) return;
			if (result.ownerUserId !== ownerUserId)
				throw new BillingOwnerChangedError();
			if (confirm) {
				setPlanQuote(null);
				await load(true, false, true);
			} else if (result.quote) {
				setPlanQuote({
					subscriptionId,
					quote: result.quote,
					requestId: crypto.randomUUID(),
				});
			} else
				throw new Error(tr("Could not review the plan change. Please try again."));
		} catch (failure) {
			if (current === version.current) {
				if (failure instanceof BillingOwnerChangedError) retireAccountDisplay();
				setPlanQuote(null);
				setError(
					failure instanceof Error
						? failure.message
						: tr("Plan change unavailable. Please try again."),
				);
			}
		} finally {
			actionLock.current = false;
			if (current === version.current) setBusy(false);
		}
	}

	async function openStripe(
		subscriptionId: string,
		action: "cancel" | "payment" | "restore" | "yearly",
	) {
		if (actionLock.current) return;
		actionLock.current = true;
		const current = ++version.current;
		const departure = departures.current;
		setBusy(true);
		setError(null);
		setNotice(null);
		try {
			const result = await api<{ url: string; ownerUserId: string }>(
				{
					payment: "/api/billing/payment-link",
					cancel: "/api/billing/cancellation-portal",
					restore: "/api/billing/renewal-portal",
					yearly: "/api/billing/yearly-portal",
				}[action],
				{
					method: "POST",
					headers: { [BILLING_OWNER_HEADER]: ownerUserId },
					body: JSON.stringify({ subscriptionId }),
				},
			);
			if (current !== version.current) return;
			if (result.ownerUserId !== ownerUserId)
				throw new BillingOwnerChangedError();
			await guardBillingNavigation(
				ownerUserId,
				lifetime.current!.signal,
				departure !== departures.current,
				() => departures.current,
			);
			if (current !== version.current) return;
			window.location.assign(result.url);
		} catch (failure) {
			if (current !== version.current) return;
			if (failure instanceof BillingOwnerChangedError) retireAccountDisplay();
			setError(
				failure instanceof Error
					? failure.message
					: tr("Could not open Stripe. Please try again."),
			);
			setBusy(false);
		} finally {
			actionLock.current = false;
		}
	}

	return (
		<BillingView
			ownerUserId={ownerUserId}
			manageRequested={manageRequested}
			overview={overview}
			busy={busy}
			error={error}
			notice={notice}
			planQuote={planQuote}
			load={load}
			changeTrial={changeTrial}
			openStripe={openStripe}
			setPlanQuote={setPlanQuote}
			renderTrialControls={(subscription, active, onBack) => (
				<CardlessTrialControls
					key={subscription.id}
					subscription={subscription}
					active={active}
					onBack={onBack}
					busy={trialBusy}
					onPreview={previewRenewal}
					previewRevision={renewalPreviewRevision}
					selection={
						renewalSelections[subscription.id] ?? {
							planCode: subscription.planCode === "pro" ? "pro" : "plus",
							billingPeriod: subscription.price?.billingPeriod ?? "monthly",
						}
					}
					onSelectionChange={(selection) =>
						setRenewalSelections((previous) => ({
							...previous,
							[subscription.id]: selection,
						}))
					}
					quote={
						renewalQuote?.subscriptionId === subscription.id
							? renewalQuote
							: null
					}
					onAction={(action, input) => trialAction(action, input, subscription)}
					onDismiss={() => setRenewalQuote(null)}
				/>
			)}
		/>
	);
}

/** Presentation shared with the development-only preview; no requests or effects. */
export function BillingView({
	ownerUserId,
	overview,
	busy,
	error,
	notice,
	planQuote,
	load,
	changeTrial,
	openStripe,
	setPlanQuote,
	renderTrialControls,
	manageRequested = false,
}: {
	manageRequested?: boolean;
	ownerUserId: string;
	overview: BillingOverview | null;
	busy: boolean;
	error: string | null;
	notice: string | null;
	planQuote: {
		subscriptionId: string;
		quote: TrialPlanQuote;
		requestId: string;
	} | null;
	load: (refresh: boolean) => Promise<unknown>;
	changeTrial: (
		subscriptionId: string,
		planCode: "plus" | "pro",
		confirm?: boolean,
		billingPeriod?: BillingPeriod,
	) => Promise<void>;
	openStripe: (
		subscriptionId: string,
		action: "cancel" | "payment" | "restore" | "yearly",
	) => Promise<void>;
	setPlanQuote: (quote: null) => void;
	renderTrialControls?: (
		subscription: BillingSubscription,
		active: boolean,
		onBack: () => void,
	) => ReactNode;
}) {
 const siteHref=useSiteHref();
 const displayLocale=useSiteLanguage();
  const tr = useTranslate();
	const [expanded, setExpanded] = useState<Record<string, boolean>>({});
	const owned = overview?.ownerUserId === ownerUserId ? overview : null;
	const current =
		owned?.subscriptions.filter((s) => !isPastSubscription(s)) ?? [];
	const previous = owned?.subscriptions.filter(isPastSubscription) ?? [];
	const hostingTime = useAccountHostingStatus(
		ownerUserId,
		undefined,
		owned?.planCode === "free" && current.length === 0,
	);
	const endedTrial =
		owned?.planCode === "free" &&
		current.length === 0 &&
		!owned.pendingTrialActivation
			? previous.find(
					(s) =>
						s.trial?.mode === "cardless" &&
						s.trial.stage === "ended" &&
						!s.trial.renewalEnabled &&
						!s.trial.pendingRenewal,
				)
			: undefined;
	const expansionKey = (s: BillingSubscription) =>
		`${s.id}:${s.trial?.pendingRenewal?.id ?? ""}`;
	const isExpanded = (s: BillingSubscription) =>
		expanded[expansionKey(s)] ??
		(manageRequested || Boolean(s.trial?.pendingRenewal));
	const setExpandedFor = (s: BillingSubscription, open: boolean) =>
		setExpanded((previous) =>
			previous[expansionKey(s)] === open
				? previous
				: { ...previous, [expansionKey(s)]: open },
		);
	const editing = current.some(isExpanded);
	return (
		<div className={`ac-page ac-billing ac-billing-clean${editing ? " ac-billing-editing" : ""}`} aria-busy={busy}>
			{editing && <h1 className="sr-only">{tr("Subscription")}</h1>}
			<header className="billing-header" hidden={editing}>
				<h1>{tr("Subscription")}</h1>
				<button
					type="button"
					className="ac-button ac-button-quiet"
					onClick={() => void load(true)}
					disabled={busy}
				>
					<RefreshCw
						size={15}
						className={busy ? "ac-spinning" : ""}
						aria-hidden
					/>
					{tr("Refresh status")}
				</button>
			</header>
			{error && owned && (
				<div role="alert" className="ac-notice ac-notice-error">
					<p>{error}</p>
					<a href="mailto:anidachi.app@gmail.com">{tr("Contact support")}</a>
				</div>
			)}
			{notice && (
				<p role="status" className="ac-notice">
					{notice}
				</p>
			)}
			{!owned && (
				<section
					className="billing-summary-card billing-unavailable"
					role={error ? "alert" : "status"}
				>
					<h2>
						{error
							? tr("Subscription status unavailable")
							: tr("Loading your subscription…")}
					</h2>
					<p>{error ?? tr("Your plan and billing details will appear here.")}</p>
					{error && (
						<a
							className="billing-summary-secondary-action"
							href="mailto:anidachi.app@gmail.com"
						>
							{tr("Contact support")} <ArrowRight size={16} aria-hidden />
						</a>
					)}
				</section>
			)}
			{owned && (
				<>
					{owned.pendingTrialActivation && (
						<section aria-label={tr("Access request status")}>
							<BillingSummaryCard
								status={tr("Access setup pending")}
								plan={PLAN_NAMES[owned.pendingTrialActivation.planCode]}
								primary="Your access is being prepared"
								secondary={tr("Current account access: {0}.", PLAN_NAMES[owned.planCode])}
								actionTitle="Check your access"
								actionDescription={tr("Your {0} access is being prepared. Check this request before starting another checkout.", PLAN_NAMES[owned.pendingTrialActivation.planCode])}
							>
								<Link
									className="billing-summary-button"
									href={checkoutReturnPath({
										plan: owned.pendingTrialActivation.planCode,
										billing: owned.pendingTrialActivation.billingPeriod,
									})}
								>
									{tr("Check access status")} <ArrowRight size={20} aria-hidden />
								</Link>
							</BillingSummaryCard>
						</section>
					)}
					{owned.planCode === "free" && current.length === 0 && (
						<section
							className="billing-access"
							aria-label={tr("Current hosting time")}
						>
							<h2>{tr("Hosting time")}</h2>
							<p aria-live="polite">
								{hostingTime.status
									? hostingTime.status.activeRoom
										? tr("You’re already in a room. Return to it before creating another.")
										: hostingTime.status.access.kind === "daily_free"
											? tr("{0} host minutes remaining today. Resets at 00:00 UTC.{1}", Math.ceil((hostingTime.remainingSeconds ?? 0) / 60), hostingTime.remainingSeconds === 0 ? " Join friends free, or upgrade for no daily host limit." : " Up to 4 people, including you.")
											: tr("Your hosting access has no daily time limit.")
									: hostingTime.mode === "legacy"
										? tr("Your current plan’s hosting rules apply.")
										: hostingTime.busy
											? tr("Checking current hosting time…")
											: tr("Hosting time is unavailable. Try again to check your access.")}
							</p>
							{hostingTime.mode !== "legacy" && (
								<button
									type="button"
									onClick={hostingTime.refresh}
									disabled={hostingTime.busy}
								>
									{tr("Refresh hosting time")}
								</button>
							)}
						</section>
					)}
					{endedTrial && <EndedTrialSummary hostingMode={hostingTime.mode} />}
					{!endedTrial &&
						!owned.pendingTrialActivation &&
						current.length === 0 && (
							<section className="billing-access" aria-label={tr("Current access")}>
								<BillingSummaryCard
									status={tr("Current plan")}
									plan={PLAN_NAMES[owned.planCode]}
									primary={
										owned.planCode === "free"
											? tr("Join friends for free")
											: tr("Your account access")
									}
									note={
										owned.planCode === "free"
											? tr("Your saved history stays available.")
											: tr("No recurring subscription is linked to this account.")
									}
									actionTitle={
										owned.planCode === "free"
											? tr("Watch together")
											: tr("Explore your plans")
									}
									actionDescription={
										owned.planCode === "free"
											? hostingTime.mode === "free20"
												? tr("Explore Plus and Pro for hosting without a daily time limit and personal watch history.")
												: hostingTime.mode === "legacy"
													? tr("Explore Plus and Pro for your own rooms and more.")
													: tr("Check your hosting access and explore plan options.")
											: tr("See available subscription options.")
									}
								>
									<Link href={siteHref("/pricing")} className="billing-summary-button">
										{tr("View plans")} <ArrowRight size={20} aria-hidden />
									</Link>
									<InstallLink
										href={siteHref(`${INSTALL_HUB_PATH}#${EXTENSION_USING_HASH}`)}
										className="billing-summary-secondary-action"
									>
										{tr("How to watch")} <ArrowRight size={16} aria-hidden />
									</InstallLink>
								</BillingSummaryCard>
								{owned.planCode === "free" && (
									<details className="billing-access-details">
										<summary>
											{tr("What’s included with Free")}{" "}
											<ChevronDown size={16} aria-hidden />
										</summary>
										<ul className="ac-plan-limits">
											{hostingTime.mode === "free20" ? (
												<li>
													{tr("Free includes 30 host minutes per UTC day for up to 4 people. Time counts with a guest present, including while paused; waiting alone uses no time. Resets at 00:00 UTC with no carryover. Joining friends does not spend your own hosting time.")}
												</li>
											) : hostingTime.mode !== "legacy" ? (
												<li>{tr("Refresh to check your current hosting access.")}</li>
											) : owned.hosting &&
												owned.serverTime &&
												owned.hosting.hostingActivationAt &&
												Date.parse(owned.hosting.hostingActivationAt) <=
													Date.parse(owned.serverTime) ? (
												<li>
													{tr("Join a Plus or Pro host for free. Creating your own room needs Plus or Pro.")}
												</li>
											) : owned.hosting && owned.serverTime ? (
												<>
													<li>
														{tr("Host for 30 minutes a day once a guest joins. Waiting alone does not use that time, and pausing the video does not stop it. A warning appears with five minutes left.")}
													</li>
													<li>{tr("Up to 4 people in a room, including you.")}</li>
												</>
											) : (
												<li>
													{tr("Join friends for free. Refresh to check your current hosting access.")}
												</li>
											)}
											<li>
												{tr("No new watch history. You can still view and delete anything already saved.")}
											</li>
											<li>
												{tr("Invite by link. Push invites, room names, and more than one group need Plus or Pro.")}
											</li>
										</ul>
									</details>
								)}
							</section>
						)}
					{current.map((subscription) => (
						<section
							key={subscription.id}
							className="billing-subscription billing-subscription-summary"
							aria-label={tr("{0} subscription", PLAN_NAMES[subscription.planCode])}
						>
							<SubscriptionPresentation
								key={subscription.id}
								subscription={subscription}
								busy={busy}
								open={isExpanded(subscription)}
								onOpenChange={(open) => setExpandedFor(subscription, open)}
								accountPlan={owned.planCode}
								onRefresh={() => void load(true)}
								onPayment={
									canRecoverPayment(subscription)
										? () => void openStripe(subscription.id, "payment")
										: undefined
								}
							>
								{!(
									subscription.trial?.mode === "cardless" &&
									subscription.trial.stage === "trial"
								) && <SubscriptionFacts subscription={subscription} />}
								{renderTrialControls?.(
									subscription,
									isExpanded(subscription),
									() => setExpandedFor(subscription, false),
								)}
								{canRecoverPayment(subscription) && (
									<button
										type="button"
										className="ac-button ac-button-primary"
										disabled={busy}
										onClick={() => void openStripe(subscription.id, "payment")}
									>
										{tr("Complete payment in Stripe")}
										<ExternalLink size={15} aria-hidden />
									</button>
								)}
								<div className="billing-actions">
									{subscription.promotion?.state === "active" &&
									 subscription.promotion.campaign !== "cancellation_retention" && (
										<p className="ac-muted">
											{tr("Yearly billing is available after your discount ends.")}
										</p>
									)}
									{subscription.canSwitchToYearly &&
									subscription.planCode !== "free" ? (
										<div className="ac-renewal-action billing-management-action">
											<div className="billing-action-description">
												<h3>{tr("Yearly billing")}</h3>
												{subscription.price?.currency === "brl" && (
													<p>{tr("Switching to yearly billing requires a card.")}</p>
												)}
												{subscription.canChangeTrialPlan && (
													<p>{tr("Keep your access end date. Review the yearly total before confirming.")}</p>
												)}
											</div>
											<button
												className="ac-button"
												type="button"
												disabled={busy}
												onClick={() =>
													subscription.canChangeTrialPlan
														? void changeTrial(
																subscription.id,
																subscription.planCode as "plus" | "pro",
																false,
																"yearly",
															)
														: void openStripe(subscription.id, "yearly")
												}
											>
												{tr("Switch to yearly billing")}
											</button>
										</div>
									) : null}
									{subscription.canChangeTrialPlan ? (
										<div className="ac-renewal-action">
											<button
												className="ac-button"
												type="button"
												disabled={busy}
												onClick={() =>
													void changeTrial(
														subscription.id,
														subscription.planCode === "plus" ? "pro" : "plus",
													)
												}
											>
												{tr("Switch to")}{" "}
												{subscription.planCode === "plus" ? "Pro" : "Plus"}
											</button>
											{planQuote?.subscriptionId === subscription.id ? (
												<div
													className="ac-notice"
													role="region"
													aria-label={tr("Review plan change")}
												>
													<p>
														{PLAN_NAMES[planQuote.quote.planCode]}:{" "}
														{formatMonthlyPrice(planQuote.quote,displayLocale)}/
														{tr(billingPeriodUnit(
															planQuote.quote.billingPeriod ?? "monthly",
														))}{" "}
														{tr("after your current access period. Taxes, discounts and credits may change the final total.")}
													</p>
													<p>
														{tr("Your current access ends")}{" "}
														{formatBillingTime(planQuote.quote.trialEndsAt,undefined,displayLocale)}{tr(". No extension of this period.")}{" "}
														{planQuote.quote.renewalCanceled
															? tr("Your renewal stays canceled.")
															: tr("Your subscription renews automatically on that date.")}
													</p>
													<button
														type="button"
														className="ac-button ac-button-primary"
														disabled={busy}
														onClick={() =>
															void changeTrial(
																subscription.id,
																planQuote.quote.planCode,
																true,
															)
														}
													>
														{tr("Confirm plan change")}
													</button>
													<button
														type="button"
														className="ac-button"
														disabled={busy}
														onClick={() => setPlanQuote(null)}
													>
														{tr("Keep current plan")}
													</button>
												</div>
											) : null}
										</div>
									) : null}
									{subscription.canCancel ? (
										<div className="ac-renewal-action billing-management-action">
											<div className="billing-action-description">
												<h3>{tr("Renewal")}</h3>
												{subscription.trial?.stage === "trial" ? (
													<p>{tr("Cancel before your first payment to avoid a charge. Access stays until the date shown.")}</p>
												) : subscription.status !== "active" || (subscription.trial && subscription.trial.stage !== "paid") ? (
													<p>{tr("Confirm cancellation in Stripe to stop future renewals.")}</p>
												) : null}
											</div>
											<button
												type="button"
												disabled={busy}
												onClick={() =>
													void openStripe(subscription.id, "cancel")
												}
												className="ac-button"
											>
												{tr("Cancel renewal")} <ExternalLink size={15} aria-hidden />
											</button>
										</div>
									) : null}
									{subscription.canRestoreRenewal ? (
										<div className="ac-renewal-action billing-management-action">
											<div className="billing-action-description">
												<h3>{tr("Renewal")}</h3>
											</div>
											<button
												type="button"
												className="ac-button"
												disabled={busy}
												onClick={() =>
													void openStripe(subscription.id, "restore")
												}
											>
												{tr("Restore renewal")} <ExternalLink size={15} aria-hidden />
											</button>
										</div>
									) : null}
								</div>
							</SubscriptionPresentation>
						</section>
					))}
					{previous.length > 0 && (
						<details className="billing-history">
							<summary>
								{tr("Subscription history")}{" "}
								<span>
									{previous.length}
									<ChevronDown size={16} aria-hidden />
								</span>
							</summary>
							<div className="billing-history-list">
								{previous.map((subscription) => (
									<div key={subscription.id} className="billing-history-row">
										<div>
											<h3>{PLAN_NAMES[subscription.planCode]} {tr("subscription")}</h3>
											<p>
												{subscriptionPriceLabel(subscription, displayLocale) ??
													tr("Price unavailable")}
											</p>
										</div>
										<span>{tr(subscriptionStatusLabel(subscription))}</span>
									</div>
								))}
							</div>
						</details>
					)}
					{!endedTrial && (
						<footer className="billing-footer">
							{editing && (
								<button
									type="button"
									className="ac-button ac-button-quiet"
									onClick={() => void load(true)}
									disabled={busy}
								>
									<RefreshCw size={15} aria-hidden />
									{tr("Refresh status")}
								</button>
							)}
							<Link href={siteHref("/pricing")}>
								{tr("Compare plans")}
								<ArrowRight size={15} aria-hidden />
							</Link>
							<a href="mailto:anidachi.app@gmail.com">
								{tr("Contact support")}
								<ArrowRight size={15} aria-hidden />
							</a>
						</footer>
					)}
				</>
			)}
		</div>
	);
}

function isPastSubscription(subscription: BillingSubscription) {
	if (
		subscription.trial?.mode === "cardless" &&
		subscription.trial.pendingRenewal
	)
		return false;
	return (
		subscription.status === "canceled" ||
		subscription.status === "incomplete_expired"
	);
}

function canRecoverPayment(subscription: BillingSubscription) {
	return (
		(["past_due", "unpaid", "incomplete"].includes(subscription.status) ||
			subscription.trial?.stage === "payment_required" ||
			subscription.trial?.stage === "ended") &&
		!subscription.cancelAtPeriodEnd &&
		!isPastSubscription(subscription)
	);
}

function SubscriptionFacts({
	subscription,
}: {
	subscription: BillingSubscription;
}) {
 const displayLocale=useSiteLanguage();
  const tr = useTranslate();
	const timeZone = useBillingTimeZone();
	const trial = subscription.trial;
	const inTrial = trial?.stage === "trial";
	const cardless = trial?.mode === "cardless";
	if (subscription.status === "active" && (!trial || trial.stage === "paid")) {
		return <PaidSubscriptionFacts subscription={subscription} timeZone={timeZone} />;
	}
	const showTrialDeadline = inTrial || (cardless && trial.stage !== "paid");
	const price = subscriptionPriceLabel(subscription, displayLocale);
	const paymentPeriod =
		subscription.price?.billingPeriod ??
		(subscription.monthlyPrice ? "monthly" : "subscription");
	const priceTitle =
		inTrial &&
		(cardless
			? trial.renewalState === "enabled"
			: !subscription.cancelAtPeriodEnd)
			? tr("First {0} payment", tr(paymentPeriod))
			: tr("Plan price");
	return (
		<>
			<dl className="billing-facts">
				<div>
					<dt>
						{showTrialDeadline
							? inTrial
								? tr("Access ends")
								: tr("Access ended")
							: tr(subscriptionDateLabel(subscription))}
					</dt>
					<dd>
						{showTrialDeadline
							? formatBillingTime(trial.endsAt, timeZone,displayLocale)
							: formatDate(subscription.currentPeriodEnd, timeZone, displayLocale)}
					</dd>
					{showTrialDeadline && (
						<dd className="billing-timezone">{tr("Your local time")}</dd>
					)}
				</div>
				<div>
					<dt>{priceTitle}</dt>
					<dd>{price ?? tr("Amount unavailable")}</dd>
				</div>
			</dl>
			<div className="billing-terms">
				{subscription.promotion?.state === "active" && (
					<p>
						{subscription.promotion.campaign === "cancellation_retention" ? (
							<>
								{subscription.promotion.nextPrice
									? tr("40% off your next monthly renewal only. Later renewals remain at the regular price. ")
									: ""}
								{tr("This discount applies to monthly billing only.")}
							</>
						) : subscription.promotion.campaign === "uninstall_renewal" ? (
							<>
								{tr("40% off your next eligible monthly renewal only. Later renewals remain at the regular price.")}
							</>
						) : subscription.promotion.campaign === "uninstall_first" ? (
							<>
								{tr("Your one-time first-month discount is applied. Later renewals remain at the regular price.")}
							</>
						) : (
							<>
								{tr("ANIHUNT40: 40% off until")}{" "}
								{formatBillingTime(subscription.promotion.endsAt!, timeZone,displayLocale)}{tr(". Monthly renewal continues at the regular price after that.")}
							</>
						)}
					</p>
				)}
				{inTrial && (
					<p>
						{cardless
							? trial.renewalState === "pending"
								? tr("A renewal change is being confirmed. Check the controls below for its current status.")
								: trial.renewalState === "enabled"
									? tr("Renewal is enabled. Your first payment is scheduled for the date shown.")
									: tr("No automatic charge. Access ends after 3 days unless you choose to enable renewal.")
							: subscription.cancelAtPeriodEnd
								? tr("No payment scheduled. Access continues until the date shown.")
								: tr("Renews automatically after your current access period.")}
					</p>
				)}
				{!inTrial &&
					subscription.cancelAtPeriodEnd &&
					(!cardless || trial?.stage === "paid") && (
						<p>{tr("Renewal is canceled. Access continues until the date shown.")}</p>
					)}
				{!trial &&
					subscription.status === "active" &&
					!subscription.cancelAtPeriodEnd && <p>{tr("Renews automatically.")}</p>}
				{trial?.stage === "paid" &&
					subscription.status === "active" &&
					!subscription.cancelAtPeriodEnd && <p>{tr("Renews automatically.")}</p>}
				{trial?.stage === "processing" && (
					<p className="billing-warning">
						{tr("Your payment is being confirmed. Temporary access lasts at most until")} {formatBillingTime(trial.pendingUntil, timeZone,displayLocale)} {tr("(your local time).")}
					</p>
				)}
				{trial?.stage === "payment_required" && (
					<p className="billing-warning">
						{tr("Your first payment needs attention. Complete payment in Stripe to activate this subscription.")}
					</p>
				)}
				{trial?.stage === "ended" && (
					<p className="billing-warning">
						{tr("Your access period has ended. Check your current account access before creating a room.")}
					</p>
				)}
				{["past_due", "unpaid"].includes(subscription.status) &&
					trial?.stage !== "payment_required" && (
						<p className="billing-warning">
							{tr("Your payment needs attention. Paid features may be unavailable; contact support if you need help.")}
						</p>
					)}
				{price && (
					<p className="billing-tax-note">
						{tr("Taxes, discounts and credits may change the final total.")}
					</p>
				)}
			</div>
		</>
	);
}
