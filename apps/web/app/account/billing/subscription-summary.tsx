"use client";
import {useSiteHref} from "@/components/site-language";
import {useSiteLanguage} from "@/components/site-language";
import { useTranslate } from "@/components/message";


import { ArrowLeft, ArrowRight, ExternalLink, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useBillingTimeZone } from "./use-billing-time-zone";
import { useEffect, useRef, type ReactNode } from "react";
import {
	billingPeriodUnit,
	formatBillingTime,
	subscriptionStatusLabel,
	formatMonthlyPrice,
	type BillingSubscription,
} from "@/lib/billing-view";

/** Shared presentation only: status and actions still come from the billing owner. */
export function BillingSummaryCard({
	status,
	plan,
	primary,
	secondary,
	note,
	actionTitle,
	actionDescription,
	children,
	hidden = false,
}: {
	status: string;
	plan: string;
	primary: ReactNode;
	secondary?: ReactNode;
	note?: ReactNode;
	actionTitle: string;
	actionDescription: ReactNode;
	children: ReactNode;
	hidden?: boolean;
}) {
  const tr = useTranslate();
	return (
		<div className="billing-summary-card" hidden={hidden}>
			<div className="billing-summary-details">
				<p className="billing-summary-status">{status}</p>
				<h2
					className={`billing-summary-plan${plan === "Free" ? " billing-summary-plan-free" : ""}`}
				>
					{plan}
					<span className="sr-only"> {tr("subscription")}</span>
				</h2>
				<p className="billing-summary-primary">{primary}</p>
				{secondary && <p className="billing-summary-secondary">{secondary}</p>}
				{note && <p className="billing-summary-note">{note}</p>}
			</div>
			<div className="billing-summary-action">
				<h3>{actionTitle}</h3>
				<p>{actionDescription}</p>
				{children}
			</div>
		</div>
	);
}

export function SubscriptionSummary({
	subscription: s,
	accountPlan,
	busy,
	onManage,
	onRefresh,
	onPayment,
	hidden = false,
}: {
	subscription: BillingSubscription;
	accountPlan: BillingSubscription["planCode"];
	busy: boolean;
	onManage: () => void;
	onRefresh: () => void;
	onPayment?: () => void;
	hidden?: boolean;
}) {
 const displayLocale=useSiteLanguage();
  const tr = useTranslate();
	const timeZone = useBillingTimeZone();
	const trial = s.trial?.stage === "trial" ? s.trial : undefined;
	const paid = s.status === "active" && (!s.trial || s.trial.stage === "paid");
	const processing = s.trial?.stage === "processing";
	const attention =
		s.trial?.stage === "payment_required" ||
		["past_due", "unpaid", "incomplete"].includes(s.status);
	const pending =
		Boolean(s.trial?.pendingRenewal) || s.trial?.renewalState === "pending";
	const off = s.cancelAtPeriodEnd;
	const names = { free: "Free", plus: "Plus", pro: "Pro" };
	const plan = names[s.planCode];
	const rawDate = trial?.endsAt ?? s.currentPeriodEnd;
	const date =
		rawDate && Number.isFinite(Date.parse(rawDate)) ? new Date(rawDate) : null;
	const dateText = date
		? new Intl.DateTimeFormat(displayLocale, { dateStyle: "long", timeZone }).format(
				date,
			)
		: tr("Date unavailable");
	const time = date
		? new Intl.DateTimeFormat(displayLocale, {
				hour: "numeric",
				minute: "2-digit",
				timeZoneName: "short",
				timeZone,
			}).format(date)
		: "";
	const native = s.promotion?.campaign === "cancellation_retention";
	const price = s.promotion
		? (s.promotion.nextPrice ??
			(native && s.promotion.state === "active" ? s.price : undefined))
		: (s.price ?? s.monthlyPrice);
	const enabled =
		trial?.mode === "cardless"
			? trial.renewalEnabled || trial.renewalState === "enabled"
			: Boolean(trial && !off);
	const status = trial
		? tr("Access active")
		: paid
			? off
				? tr("Renewal off")
				: tr("Active subscription")
			: tr(subscriptionStatusLabel(s));
	const secondary = trial
		? tr("{0} · Your local time", time)
		: paid
			? `${off ? tr("Paid until") : tr("Next payment")} · ${dateText}`
			: tr("Current account access: {0}.", names[accountPlan]);
	const note = pending
		? tr("A renewal change is being confirmed.")
		: trial
			? enabled
				? tr("Renewal is enabled. Your first payment is scheduled for the date shown.")
				: tr("No automatic charges.")
			: paid
				? off
					? tr("No further renewal payments. {0} stays active until this date.", plan)
					: tr("Renews automatically. Cancel anytime.")
				: processing
					? tr("Your first payment is being confirmed.")
					: attention
						? tr("Payment has not been completed.")
						: s.trial?.stage === "ended"
							? tr("Your access period has ended.")
							: s.status === "paused"
								? tr("This subscription is paused.")
								: tr("Refresh your status or contact support for help.");
	const actionTitle = pending
		? tr("Renewal pending")
		: trial
			? enabled
				? tr("Manage your renewal")
				: tr("Keep watching together")
			: paid
				? tr("Manage your plan")
				: processing
					? tr("Confirming your payment")
					: onPayment
						? tr("Complete your payment")
						: tr("Check your subscription");
	const actionDescription = pending
		? tr("Review the pending change and check its status.")
		: trial
			? enabled
				? tr("Review or cancel your renewal before the first payment.")
				: tr("Keep {0} after your current access period.", plan)
			: paid
				? tr("Manage renewal and billing preferences.")
				: processing
					? tr("Temporary access lasts at most until {0}. This is not yet a paid period.", formatBillingTime(s.trial!.pendingUntil, timeZone,displayLocale))
					: onPayment
						? tr("Complete payment in Stripe to activate {0}.", plan)
						: accountPlan === "free"
							? tr("You can still join friends for free.")
							: tr("Your current account access is {0}.", names[accountPlan]);
	const manageFirst = pending || Boolean(trial) || paid;
	const action = manageFirst ? onManage : (onPayment ?? onRefresh);
	const actionLabel = pending
		? tr("View renewal status")
		: trial
			? enabled
				? tr("Manage renewal")
				: trial.mode === "cardless"
					? tr("Set up renewal")
					: tr("Manage access")
			: paid
				? tr("Manage subscription")
				: onPayment
					? tr("Complete payment in Stripe")
					: tr("Refresh status");
	return (
		<BillingSummaryCard
			status={status}
			plan={plan}
			hidden={hidden}
			primary={
				trial ? (
					tr("Active until {0}", dateText)
				) : price ? (
					<>
						{formatMonthlyPrice(price,displayLocale)}
						<span>
							{" "}
							/ {tr(billingPeriodUnit(s.price?.billingPeriod ?? "monthly"))}
						</span>
					</>
				) : (
					tr("Amount unavailable")
				)
			}
			secondary={secondary}
			note={
				<>
					{note}
					{s.promotion?.state === "active" && (
						<span className="billing-summary-access">
							{native
								? s.promotion.nextPrice
									? tr("40% off your next monthly renewal only.")
									: tr("This discount applies to monthly billing only.")
								: tr("40% off your first 3 months.")}
							{(!native || s.promotion.nextPrice) &&
							(s.price ?? s.monthlyPrice) ? (
								<>
									{" "}
									{tr("Then")} {formatMonthlyPrice((s.price ?? s.monthlyPrice)!,displayLocale)} {tr("/ month.")}
								</>
							) : native ? (
								""
							) : (
								tr(" Then the regular monthly price.")
							)}
						</span>
					)}
					{s.promotion?.state === "unavailable" && (
						<span className="billing-summary-access">
							{tr("Refresh to check your discount and next payment.")}
						</span>
					)}
					{(trial || paid) && accountPlan !== s.planCode && (
						<span className="billing-summary-access">
							{tr("Current account access:")} {names[accountPlan]}.
						</span>
					)}
				</>
			}
			actionTitle={actionTitle}
			actionDescription={actionDescription}
		>
			<button
				className="billing-summary-button"
				type="button"
				disabled={busy}
				onClick={action}
				data-billing-manage={manageFirst ? "" : undefined}
			>
				{actionLabel}{" "}
				{!manageFirst && onPayment ? (
					<ExternalLink size={19} aria-hidden />
				) : !manageFirst ? (
					<RefreshCw size={19} aria-hidden />
				) : (
					<ArrowRight size={20} aria-hidden />
				)}
			</button>
			{!manageFirst && (
				<button
					className="billing-summary-secondary-action"
					data-billing-manage=""
					type="button"
					disabled={busy}
					onClick={onManage}
				>
					{tr("View billing details")} <ArrowRight size={16} aria-hidden />
				</button>
			)}
		</BillingSummaryCard>
	);
}

/** The approved card opens existing controls; it never creates a payment session. */
export function SubscriptionPresentation({
	subscription,
	busy,
	open,
	onOpenChange,
	children,
	accountPlan,
	onRefresh,
	onPayment,
}: {
	subscription: BillingSubscription;
	busy: boolean;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: ReactNode;
	accountPlan: BillingSubscription["planCode"];
	onRefresh: () => void;
	onPayment?: () => void;
}) {
  const tr = useTranslate();
	const details = useRef<HTMLDetailsElement>(null);
	const wasOpen = useRef(open);
	useEffect(() => {
		if (open) details.current?.querySelector("summary")?.focus();
		else if (wasOpen.current)
			details.current?.previousElementSibling
				?.querySelector<HTMLButtonElement>("[data-billing-manage]")
				?.focus();
		wasOpen.current = open;
	}, [open]);
	const cardless =
		subscription.trial?.mode === "cardless" &&
		(subscription.trial.stage === "trial" ||
			Boolean(subscription.trial.pendingRenewal));
	return (
		<>
			<SubscriptionSummary
				subscription={subscription}
				accountPlan={accountPlan}
				onRefresh={onRefresh}
				onPayment={onPayment}
				busy={busy}
				hidden={open}
				onManage={() => {
					if (!details.current) return;
					onOpenChange(true);
				}}
			/>
			<details
				ref={details}
				className="billing-summary-management"
				open={open}
				onToggle={(event) => onOpenChange(event.currentTarget.open)}
			>
				<summary>
					<ArrowLeft size={18} aria-hidden /> {tr("Subscription")}
				</summary>
				<div
					className={`billing-summary-management-body${cardless ? "" : " billing-paid-management"}`}
				>
					{!cardless && (
						<header className="billing-management-heading">
							<p className="billing-summary-status">
								{tr(subscriptionStatusLabel(subscription))}
							</p>
							<h2>
								{subscription.planCode === "pro"
									? "Pro"
									: subscription.planCode === "plus"
										? "Plus"
										: "Free"}{" "}
								{tr("subscription")}
							</h2>
						</header>
					)}
					{accountPlan !== subscription.planCode && (
						<p className="billing-management-access">
							{tr("Current account access:")}{" "}
							{accountPlan === "pro"
								? "Pro"
								: accountPlan === "plus"
									? "Plus"
									: "Free"}
							.
						</p>
					)}
					{children}
				</div>
			</details>
		</>
	);
}

/** Shown only when the account is Free and has no unresolved subscription. */
export function EndedTrialSummary({
	hostingMode = "unknown",
}: {
	hostingMode?: "unknown" | "legacy" | "free20";
}) {
 const siteHref=useSiteHref();
  const tr = useTranslate();
	return (
		<section className="billing-ended" aria-label={tr("Access ended")}>
			<div className="billing-ended-message">
				<h2>
					{tr("Your")} <span>{tr("access period")}</span> {tr("has ended.")}
				</h2>
				<p>
					{hostingMode === "free20"
						? tr("Free includes daily host time. Choose Plus or Pro for hosting without a daily time limit.")
						: hostingMode === "legacy"
							? tr("Choose Plus or Pro to create rooms again.")
							: tr("Check your current hosting access, or explore Plus and Pro.")}
				</p>
				<Link
					className="billing-summary-button billing-ended-button"
					href={siteHref("/pricing")}
				>
					{tr("Choose a plan")} <ArrowRight size={22} aria-hidden />
				</Link>
			</div>
			<div className="billing-ended-access">
				<p className="billing-ended-label">{tr("Current plan")}</p>
				<h3>Free</h3>
				<p className="billing-ended-note">
					{tr("You can still join friends for free.")}
				</p>
			</div>
		</section>
	);
}
