"use client";
import {useSiteHref} from "@/components/site-language";
import { useTranslate } from "@/components/message";


import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
	AlertCircle,
	ArrowRight,
	Check,
	CreditCard,
	Loader2,
} from "lucide-react";
import { AnidachiLogo } from "@/components/anidachi-logo";
import { Button } from "@/components/ui/button";
import styles from "./success.module.css";
import {
	type BillingOverview,
	type BillingSubscription,
	formatBillingTime,
	billingDisplayValidityMs,
} from "@/lib/billing-view";
import { INSTALL_CTA_LABEL } from "@/lib/install-cta";
import { readOnboardingCheckout } from "@/lib/onboarding-return-client";
import { OnboardingReturn } from "@/components/onboarding-return";
import { WebsiteCheckoutReturn } from "@/components/website-checkout-return";

export type SyncState = {
	status: "syncing" | "synced" | "error" | "missing" | "inactive";
	message: string;
	heading?: string;
	trialActive?: boolean;
	onboardingReady?: boolean;
};

const PLAN_LABELS: Record<string, string> = {
	free: "Free",
	plus: "Plus",
	pro: "Pro",
};

/** GA4 purchase for a completed paid checkout. Once per Stripe session; revenue lives in Amplitude. */
function reportGaPurchaseOnce(sessionId: string, plan: string, currency?: string): void {
	try {
		const key = `anidachi_ga_purchase_${sessionId}`;
		if (window.sessionStorage.getItem(key)) return;
		window.sessionStorage.setItem(key, "1");
		if (typeof window.gtag === "function")
			window.gtag("event", "purchase", {
				transaction_id: sessionId,
				currency: currency?.toUpperCase(),
				plan,
			});
	} catch {
		// Analytics only.
	}
}

export function CheckoutSessionSync({
	sessionId,
	initialPlanCode,
	children,
	ownerUserId,
	extensionId,
}: {
	sessionId?: string;
	initialPlanCode: string;
	children?: ReactNode;
	ownerUserId?: string;
	extensionId?: string | null;
}) {
  const tr = useTranslate();
	const router = useRouter();
	const [retry, setRetry] = useState(0);
	const [returnToken, setReturnToken] = useState<string | null>(null);
	useEffect(() => {
		setReturnToken(ownerUserId && sessionId ? readOnboardingCheckout(ownerUserId, sessionId)?.token ?? null : null);
	}, [ownerUserId, sessionId]);
	const [state, setState] = useState<SyncState>({
		status: sessionId ? "syncing" : "missing",
		message: sessionId
			? tr("Confirming your subscription with Stripe...")
			: tr("Your current AniDachi plan is {0}.", PLAN_LABELS[initialPlanCode] ?? initialPlanCode),
	});

	useEffect(() => {
		if (!sessionId) return;

		let cancelled = false;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const onFocus = () => setRetry((n) => n + 1);
		window.addEventListener("focus", onFocus);
		async function sync() {
			const started = Date.now();
			setState({
				status: "syncing",
				message: tr("Confirming your subscription with Stripe..."),
			});
			try {
				const response = await fetch("/api/billing/sync-checkout-session", {
					signal: AbortSignal.timeout(15_000),
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						sessionId,
						next: "/account",
						...(ownerUserId ? { expectedOwnerUserId: ownerUserId } : {}),
					}),
				});
				const payload = (await response.json().catch(() => null)) as {
					ok?: boolean;
					planCode?: string;
					error?: string;
					billing?: BillingOverview;
					checkoutSubscription?: BillingSubscription;
					checkoutComplete?: boolean;
				} | null;
				if (cancelled) return;
				if (
					ownerUserId &&
					payload?.billing &&
					payload.billing.ownerUserId !== ownerUserId
				)
					throw new Error(tr("Account changed"));

				if (
					!response.ok ||
					!payload?.ok ||
					!["free", "plus", "pro"].includes(payload.planCode ?? "")
				) {
					setState({
						status: "error",
						message:
							payload?.error ??
							tr("We could not verify your subscription. Refresh this page or check Account → Subscription."),
					});
					return;
				}

				const planLabel = PLAN_LABELS[payload.planCode ?? ""];
				const checkoutPlanLabel =
					PLAN_LABELS[payload.checkoutSubscription?.planCode ?? ""] ??
					planLabel;
				const validity = payload.billing
					? billingDisplayValidityMs({
							...payload.billing,
							subscriptions: [
								...payload.billing.subscriptions,
								...(payload.checkoutSubscription
									? [payload.checkoutSubscription]
									: []),
							],
						})
					: 60_000;
				const remaining = validity - (Date.now() - started);
				if (!(remaining > 0)) throw new Error(tr("Subscription status expired"));
				timer = setTimeout(onFocus, remaining);
				const trial = payload.checkoutSubscription?.trial;
				const onboardingReady = payload.checkoutComplete === true &&
					(payload.checkoutSubscription?.status === "active" || payload.checkoutSubscription?.status === "trialing") &&
					(payload.checkoutSubscription?.planCode === "plus" || payload.checkoutSubscription?.planCode === "pro");
				if (trial && trial.stage !== "paid") {
					const headings = {
						trial: tr("Your access is active"),
						processing: tr("First payment processing"),
						payment_required: tr("Payment needs attention"),
						ended: tr("Your access period has ended"),
					};
					setState({
						status: trial.stage === "trial" ? "synced" : "inactive",
						heading: headings[trial.stage],
						trialActive: trial.stage === "trial",
						onboardingReady: onboardingReady && trial.stage === "trial",
						message:
							trial.stage === "trial"
								? tr("Your {0} access ends {1} (your local time).", checkoutPlanLabel, formatBillingTime(trial.endsAt))
								: trial.stage === "processing"
									? tr("We are waiting for your first payment to be confirmed. Check Account → Subscription for the current access and payment status.")
									: trial.stage === "payment_required"
										? tr("Complete your payment in Account → Subscription to restore paid access.")
										: tr("Open Account → Subscription to see your current access and payment options."),
					});
					router.refresh();
					return;
				}
				const hasPaidAccess =
					payload.planCode === "plus" || payload.planCode === "pro";
				if (hasPaidAccess && sessionId) reportGaPurchaseOnce(sessionId, payload.planCode ?? "", payload.checkoutSubscription?.price?.currency);
				setState({
					status: hasPaidAccess ? "synced" : "inactive",
					onboardingReady: onboardingReady && hasPaidAccess,
					message: hasPaidAccess
						? tr("Your AniDachi account is active on {0}.", planLabel)
						: tr("Your current AniDachi plan is Free. Check Account → Subscription for details."),
				});
				router.refresh();
			} catch {
				if (!cancelled) {
					setState({
						status: "error",
						message:
							tr("Network error while confirming your subscription. Refresh this page or open Account in a minute."),
					});
				}
			}
		}

		sync();
		return () => {
			clearTimeout(timer);
			window.removeEventListener("focus", onFocus);
			cancelled = true;
		};
	}, [tr, router, sessionId, ownerUserId, retry]);

	return (
		<CheckoutSessionStatus
			state={state}
			onRetry={sessionId ? () => setRetry((n) => n + 1) : undefined}
		>
			{state.status === "synced" && state.onboardingReady && ownerUserId ?
				returnToken ? <OnboardingReturn key={`${ownerUserId}:${returnToken}`} token={returnToken} owner={ownerUserId} extensionId={extensionId} />
				: <WebsiteCheckoutReturn key={`${ownerUserId}:${sessionId}`} owner={ownerUserId} /> : null}
			{children}
		</CheckoutSessionStatus>
	);
}

/** Presentation only: this component neither verifies nor grants account access. */
export function CheckoutSessionStatus({
	state,
	children,
	onRetry,
}: {
	state: SyncState;
	children?: ReactNode;
	onRetry?: () => void;
}) {
 const siteHref=useSiteHref();
  const tr = useTranslate();
	const isSynced = state.status === "synced";
	const isError = state.status === "error";
	const isSyncing = state.status === "syncing";
	const StatusIcon = isSynced
		? Check
		: isError
			? AlertCircle
			: isSyncing
				? Loader2
				: CreditCard;
	const title =
		state.heading ??
		(isSynced
			? tr("Subscription confirmed")
			: isError
				? tr("Could not confirm your subscription")
				: isSyncing
					? tr("Checking your subscription")
					: state.status === "missing"
						? tr("Your subscription")
						: tr("Subscription status"));
	return (
		<>
			<header className={styles.header}>
				<div className={styles.mark}>
					<AnidachiLogo size={56} priority />
					<span
						className={`${styles.statusMark} ${isError ? styles.error : ""}`}
					>
						<StatusIcon
							className={
								isSyncing
									? "h-4 w-4 animate-spin motion-reduce:animate-none"
									: "h-4 w-4"
							}
							aria-hidden="true"
						/>
					</span>
				</div>
				<h1 className={styles.title}>{title}</h1>
				<div
					role={isError ? "alert" : "status"}
					aria-live={isError ? "assertive" : "polite"}
					className={`${styles.message} ${isError ? styles.error : ""}`}
				>
					<p>{state.message}</p>
				</div>
			</header>

			<div className={styles.actions}>
				{isError && onRetry ? (
					<Button
						variant="cream"
						size="touch"
						className={styles.primary}
						onClick={onRetry}
					>
						{tr("Try again")} <ArrowRight aria-hidden="true" />
					</Button>
				) : null}
				<Button
					asChild
					variant={isError && onRetry ? "outline" : "cream"}
					size="touch"
					className={styles.primary}
				>
					<Link href="/account">
						{tr("Open account")} <ArrowRight aria-hidden="true" />
					</Link>
				</Button>
				{isSynced ? (
					<Link href={siteHref("/extension")} className={styles.secondary}>
						{INSTALL_CTA_LABEL}
					</Link>
				) : null}
			</div>

			{isSynced ? (
				<p className={styles.nextStep}>
					{tr("Ready to watch? Open a title on your streaming service and create a room from the AniDachi extension.")}
				</p>
			) : null}
			{isSynced && state.trialActive ? (
				<p className={styles.trialNote}>
					{tr("Manage renewal in")}{" "}
					<Link href="/account/billing">{tr("your subscription settings")}</Link>.
				</p>
			) : null}
			{!isError && !isSyncing && !isSynced && onRetry ? (
				<button type="button" onClick={onRetry} className={styles.secondary}>
					{tr("Check status again")}
				</button>
			) : null}
			{children}
		</>
	);
}
