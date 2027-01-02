"use client";
import {useSiteHref} from "@/components/site-language";
import { useSiteLanguage } from "./site-language";
import type { MessageId, Translate } from "@/lib/locale/messages";
import { useTranslate } from "@/components/message";

import { pricingFreeTier, pricingMatrixRows } from "@/lib/pricing-tiers";

import { InstallLink } from "@/components/install-link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	BillingOwnerChangedError,
	guardBillingNavigation,
} from "@/lib/billing-navigation";
import { ArrowRight, Check, Lock, Loader2 } from "lucide-react";
import { getPlanPolicy } from "@anidachi/protocol";
import {
	inferPageTemplateFromPath,
	trackConversion,
} from "@/lib/conversion-events";
import {
	PRICING_PLAN_MATRIX_COLUMNS,
	PRICING_TIERS,
	pricingForCurrency,
	comparisonPrice,
	type CheckoutTier,
	type PricingTierId,
} from "@/lib/pricing-tiers";
import { INSTALL_CTA_LABEL, INSTALL_HUB_PATH } from "@/lib/install-cta";
import { HomeSectionHeader } from "@/components/home-section-header";
import { ResponsiveCompareTable } from "@/components/responsive-compare-table";
import { getSeoAttributionFields } from "@/lib/seo-landing-path";
import {
	hasConfirmedTrialOffer,
	type PricingOffer,
	type PricingPrices,
} from "@/lib/pricing-offer";
import { formatMonthlyPrice, type BillingPeriod } from "@/lib/billing-view";
import {
	checkoutLoginPath,
	checkoutSessionRecoveryPath,
	checkoutReturnPath,
} from "@/lib/checkout-selection";
import { resolveBrowserTrialOffer } from "@/lib/trial-offer-client";
import {
	readOnboardingCheckout,
	rememberOnboardingCheckout,
} from "@/lib/onboarding-return-client";
import "./pricing.css";

function FeatureList({ features }: { features: string[] }) {
	return (
		<ul className="pricing-plans__features">
			{features.map((feature) => (
				<li key={feature}>
					<Check size={17} aria-hidden="true" />
					<span>{feature}</span>
				</li>
			))}
		</ul>
	);
}

// Numeric limits come from policy. Keep them as parameters in every language.
function pricingLabel(text: string, tr: Translate) {
	const limit = /^Up to (\d+)$/.exec(text);
	if (limit) return tr("Up to {0}", limit[1]);
	const minutes = /^(\d+) min\/day$/.exec(text);
	if (minutes) return tr("{0} min/day", minutes[1]);
	const host = /^Host your own room: (\d+) min\/day$/.exec(text);
	if (host) return tr("Host your own room: {0} min/day", host[1]);
	const people = /^Up to (\d+) people \(incl\. host\)$/.exec(text);
	if (people) return tr("Up to {0} people (incl. host)", people[1]);
	const media = /^Up to (\d+) cameras & (\d+) mics$/.exec(text);
	if (media) return tr("Up to {0} cameras & {1} mics", media[1], media[2]);
	if (["yes", "no", "partial", "Free"].includes(text)) return text;
	return tr(text as MessageId);
}

export function Pricing({
	headingLevel = 2,
	showPlanMatrix = false,
	initialPeriod = "monthly",
	onboarding,
	publishedHostingModel,
}: {
	/** Use 1 on the dedicated /pricing page so the page has a single H1. */
	headingLevel?: 1 | 2;
	/** Full plan-limits table — keep on `/pricing`, omit from homepage `#pricing`. */
	showPlanMatrix?: boolean;
	initialPeriod?: BillingPeriod;
	onboarding?: string;
	/** Hosting model to describe until the live offer confirms one. Display only. */
	publishedHostingModel?: PricingOffer["hostingModel"];
} = {}) {
  const tr = useTranslate();
  const locale=useSiteLanguage();
	const [period, setPeriod] = useState<BillingPeriod>(initialPeriod);
	const [checkoutError, setCheckoutError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submittingTier, setSubmittingTier] = useState<CheckoutTier | null>(
		null,
	);
	const sectionRef = useRef<HTMLElement | null>(null);
	const pricingViewFired = useRef(false);
	const [offer, setOffer] = useState<PricingOffer | null>(null);
	// The public hosting model is not an account entitlement or a checkout lease.
	// Keep its last confirmed value while personal offers refresh or expire.
	const [catalogModel, setCatalogModel] = useState<PricingOffer["hostingModel"]>(publishedHostingModel);
	const [offerFresh, setOfferFresh] = useState(false);
	const [offerLoading, setOfferLoading] = useState(true);
	const checkingOfferRef = useRef(true);
	const requestOffer = useRef<(() => Promise<PricingOffer | null>) | null>(
		null,
	);
	const offerDeadline = useRef(0);
	const offerVersion = useRef(0);
	const [reload, setReload] = useState(0);
	const checkoutLock = useRef(false);
	const departures = useRef(0);
	const lifetime = useRef<AbortController | null>(null);
	const lastAttemptedTier = useRef<CheckoutTier | null>(null);
	const [fallbackCurrency, setFallbackCurrency] = useState<string | null>(null);
	const displayPrices = pricingForCurrency(offer?.prices?.plus?.currency ?? fallbackCurrency)?.[period] ?? null;
	const showTrialTerms = hasConfirmedTrialOffer(offer);
	// The legacy allowance can end at the activation boundary carried by the
	// offer deadline. Never keep that old promise past its confirmed lifetime.
	const hostingModel =
		catalogModel === "legacy" && !offerFresh ? undefined : catalogModel;

	useEffect(() => {
		const life = new AbortController();
		lifetime.current = life;
		let expiryTimer: ReturnType<typeof setTimeout> | undefined;
		let controller: AbortController | undefined;
		let pending: Promise<PricingOffer | null> | null = null;
		let pendingDeparture = departures.current;
		let foreground = document.visibilityState !== "hidden";
		function loadOffer(resetAccount = false): Promise<PricingOffer | null> {
			if (!foreground) return Promise.resolve(null);
			if (pending && pendingDeparture === departures.current) return pending;
			const request = fetchOffer(resetAccount).finally(() => {
				if (pending === request) pending = null;
			});
			pending = request;
			pendingDeparture = departures.current;
			return request;
		}
		async function fetchOffer(
			resetAccount: boolean,
		): Promise<PricingOffer | null> {
			// A bare abort() is reported by the Next.js overlay as a crash.
			controller?.abort("pricing-offer-replaced");
			const abort = new AbortController();
			controller = abort;
			const started = Date.now();
			const version = ++offerVersion.current;
			const departure = departures.current;
			checkingOfferRef.current = true;
			setOfferLoading(true);
			if (resetAccount) {
				clearTimeout(expiryTimer);
				offerDeadline.current = 0;
				setOfferFresh(false);
			}
			try {
				const response = await fetch("/api/billing/offer", {
					cache: "no-store",
					signal: AbortSignal.any([abort.signal, AbortSignal.timeout(15_000)]),
				});
				if (!response.ok) {
					// Provider outages can still carry the public market, never checkout eligibility.
					const failure = await response.json().catch(() => null);
					if (version === offerVersion.current && !abort.signal.aborted)
						setFallbackCurrency(failure?.currency ?? null);
					throw new Error(tr("Plans unavailable"));
				}
				const accountOffer = (await response.json()) as PricingOffer;
				if (
					version !== offerVersion.current ||
					abort.signal.aborted ||
					(departure !== departures.current && !checkoutLock.current)
				)
					return null;
				setOffer((previous) =>
					previous?.ownerUserId === accountOffer.ownerUserId ? previous : null,
				);
				const checked = await resolveBrowserTrialOffer(
					accountOffer,
					abort.signal,
				);
				const next = checked.offer;
				if (version !== offerVersion.current) return null;
				if (departure !== departures.current) {
					if (!checkoutLock.current) return null;
					if (next.ownerUserId)
						await guardBillingNavigation(
							next.ownerUserId,
							abort.signal,
							true,
							() => departures.current,
						);
					if (version !== offerVersion.current || abort.signal.aborted)
						return null;
				}
				const remaining =
					Math.min(60_000, next.validForMs) - (Date.now() - started);
				if (!(remaining > 0)) throw new Error(tr("Offer expired"));
				setOffer(next);
				setCatalogModel(next.hostingModel);
				setOfferFresh(true);
				offerDeadline.current = Date.now() + remaining;
				clearTimeout(expiryTimer);
				expiryTimer = setTimeout(() => {
					offerDeadline.current = 0;
					setOfferFresh(false);
				}, remaining);
				return next;
			} catch (failure) {
				if (version === offerVersion.current) {
					if (failure instanceof BillingOwnerChangedError) setOffer(null);
					offerDeadline.current = 0;
					setOfferFresh(false);
					// A transport failure is not a confirmed change of eligibility.
				}
				// An account lookup must never turn browsing the public catalog into
				// an error. Only an explicit checkout attempt can report its failure.
				return null;
			} finally {
				if (version === offerVersion.current) {
					checkingOfferRef.current = false;
					setOfferLoading(false);
				}
			}
		}
		requestOffer.current = () => loadOffer(false);
		const pause = () => {
			foreground = false;
			++departures.current;
			if (checkoutLock.current) return;
			++offerVersion.current;
			controller?.abort("pricing-offer-hidden");
			pending = null;
			clearTimeout(expiryTimer);
			offerDeadline.current = 0;
			checkingOfferRef.current = false;
			setOfferFresh(false);
		};
		const onFocus = () => {
			foreground = document.visibilityState !== "hidden";
			if (checkoutLock.current) {
				++departures.current;
				return;
			}
			if (foreground && !checkoutLock.current) void loadOffer(true);
		};
		const onBlur = () => {
			++departures.current;
		};
		const onVisibilityChange = () => {
			if (document.visibilityState === "hidden") pause();
			else onFocus();
		};
		void loadOffer(true);
		window.addEventListener("focus", onFocus);
		window.addEventListener("blur", onBlur);
		document.addEventListener("visibilitychange", onVisibilityChange);
		return () => {
			life.abort();
			clearTimeout(expiryTimer);
			// A bare abort() is reported by the Next.js overlay as a crash.
			controller?.abort("pricing-offer-cancelled");
			requestOffer.current = null;
			// This is a request generation, not a DOM ref: retire the latest response.
			// eslint-disable-next-line react-hooks/exhaustive-deps
			++offerVersion.current;
			window.removeEventListener("focus", onFocus);
			window.removeEventListener("blur", onBlur);
			document.removeEventListener("visibilitychange", onVisibilityChange);
		};
	}, [tr, reload, locale]);

	useEffect(() => {
		const el = sectionRef.current;
		if (!el || typeof window === "undefined") return;
		if (typeof IntersectionObserver === "undefined") {
			if (!pricingViewFired.current) {
				pricingViewFired.current = true;
				const path = window.location.pathname;
				trackConversion("cta_impression", {
					page_path: path,
					page_template: inferPageTemplateFromPath(path),
					placement: "pricing_section",
					cta_variant: "pricing_tiers_visible",
				});
			}
			return;
		}
		const ob = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting && !pricingViewFired.current) {
						pricingViewFired.current = true;
						const path = window.location.pathname;
						trackConversion("cta_impression", {
							page_path: path,
							page_template: inferPageTemplateFromPath(path),
							placement: "pricing_section",
							cta_variant: "pricing_tiers_visible",
						});
						ob.disconnect();
						break;
					}
				}
			},
			{ threshold: 0.12 },
		);
		ob.observe(el);
		return () => ob.disconnect();
	}, []);

	const handleSubscribe = async (tier: CheckoutTier) => {
		if (checkoutLock.current) return;
		checkoutLock.current = true;
		let checkedDeparture = departures.current;
		const guard = async (owner: string) => {
			await guardBillingNavigation(
				owner,
				lifetime.current!.signal,
				departures.current !== checkedDeparture,
				() => departures.current,
			);
			checkedDeparture = departures.current;
		};
		lastAttemptedTier.current = tier;
		setCheckoutError(null);
		const pagePath =
			typeof window !== "undefined" ? window.location.pathname : "/";
		const pageTemplate = inferPageTemplateFromPath(pagePath);

		setIsSubmitting(true);
		setSubmittingTier(tier);
		try {
			// Reuse a fresh prefetch, or await one shared lookup after the click.
			// A focus/account change retires this attempt, including while waiting.
			const lookup =
				!offer ||
				checkingOfferRef.current ||
				offerDeadline.current <= Date.now()
					? requestOffer.current?.()
					: null;
			const version = offerVersion.current;
			const currentOffer = lookup ? await lookup : offer;
			if (version !== offerVersion.current) {
				setCheckoutError(
					tr("Your account was refreshed. Please choose your plan again."),
				);
				return;
			}
			if (!currentOffer || offerDeadline.current <= Date.now()) {
				setCheckoutError(
					tr("Checkout is temporarily unavailable. Please try again."),
				);
				return;
			}
			if (
				offer &&
				(currentOffer.ownerUserId !== offer.ownerUserId ||
					currentOffer.action !== offer.action ||
					currentOffer.trialMode !== offer.trialMode ||
					currentOffer.trialOfferRevision !== offer.trialOfferRevision)
			) {
				setCheckoutError(
					tr("Your subscription options changed. Review the subscription terms before continuing."),
				);
				return;
			}
			if (currentOffer.ownerUserId) await guard(currentOffer.ownerUserId);
			if (version !== offerVersion.current) return;
			// A Stripe cancellation returns to pricing in this tab. Retain only its
			// short-lived, same-owner navigation receipt; it never alters the offer.
			const returnToken = onboarding ?? (currentOffer.ownerUserId
				? readOnboardingCheckout(currentOffer.ownerUserId)?.token : undefined);
			if (currentOffer.action === "manage") {
				window.location.href = "/account/billing?manage=1";
				return;
			}
			if (currentOffer.action === "sign_in") {
				window.location.href = checkoutLoginPath({
					plan: tier,
					billing: period,
					onboarding: returnToken,
				}) + "&lang=" + locale;
				return;
			}
			if (!offer && currentOffer.action === "subscribe") {
				// An unconfirmed public choice is not consent to an immediate charge.
				// Show the verified paid terms and require a new, explicit choice.
				setCheckoutError(
					tr("Review the subscription terms below before continuing."),
				);
				return;
			}
			const checkoutPrice = (
				period === "yearly" ? currentOffer.yearlyPrices : currentOffer.prices
			)?.[tier];
			const displayedPrice = displayPrices?.[tier];
			if (
				!displayedPrice || !checkoutPrice ||
				checkoutPrice.unitAmount !== displayedPrice.unitAmount ||
				checkoutPrice.currency.toLowerCase() !== displayedPrice.currency
			) {
				setCheckoutError(
					tr("Checkout for this price is temporarily unavailable. Please try again later."),
				);
				return;
			}
			if (
				currentOffer.action === "trial" &&
				currentOffer.trialMode === "cardless"
			) {
				window.location.href = checkoutReturnPath({
					plan: tier,
					billing: period,
					onboarding: returnToken,
				});
				return;
			}
			trackConversion("checkout_session_started", {
				page_path: pagePath,
				page_template: pageTemplate,
				placement: "pricing_subscribe",
				plan_tier: tier,
				billing_period: period,
			});
			const attribution = getSeoAttributionFields();
			const response = await fetch("/api/create-checkout-session", {
				method: "POST",
				signal: AbortSignal.timeout(45_000),
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					planCode: tier,
					billingPeriod: period,
					requestId: crypto.randomUUID(),
					expectedOwnerUserId: currentOffer.ownerUserId,
					expectedTrialOffered: currentOffer.action === "trial",
					expectedPrice: displayedPrice,
					seoLandingPath: attribution.seo_landing_path,
					checkoutPagePath: pagePath,
					seoReferrer: attribution.seo_referrer,
					seoUtm: attribution.seo_utm,
				}),
			});

			const data = (await response.json()) as {
				url?: string;
				sessionId?: string;
				error?: string;
				loginUrl?: string;
				kind?: "checkout" | "manage_subscription";
			};
			if (currentOffer.ownerUserId) await guard(currentOffer.ownerUserId);
			if (version !== offerVersion.current) {
				setCheckoutError(
					tr("Your account was refreshed. Please choose your plan again."),
				);
				return;
			}

			if (!response.ok) {
				if (response.status === 401) {
					window.location.href = checkoutSessionRecoveryPath({
						plan: tier,
						billing: period,
						onboarding: returnToken,
					});
					return;
				}
				const message =
					data.error ?? tr("Checkout could not start. Please try again.");
				trackConversion("checkout_error", {
					page_path: pagePath,
					page_template: pageTemplate,
					placement: "pricing_subscribe",
					plan_tier: tier,
					billing_period: period,
					error_step: "api_response",
					status: response.status,
					message,
				});
				setCheckoutError(message);
				if (response.status === 409) setReload((n) => n + 1);
				return;
			}

			if (!data.url) {
				trackConversion("checkout_error", {
					page_path: pagePath,
					page_template: pageTemplate,
					placement: "pricing_subscribe",
					plan_tier: tier,
					billing_period: period,
					error_step: "missing_checkout_url",
				});
				setCheckoutError(
					tr("We could not open Stripe. Refresh the page and try again."),
				);
				return;
			}

			trackConversion("checkout_redirect_success", {
				page_path: pagePath,
				page_template: pageTemplate,
				placement: "pricing_subscribe",
				plan_tier: tier,
				billing_period: period,
			});

			if (data.kind !== "manage_subscription" && currentOffer.ownerUserId)
				rememberOnboardingCheckout(
					returnToken,
					currentOffer.ownerUserId,
					data.sessionId,
				);
			window.location.href =
				data.kind === "manage_subscription" ? "/account/billing" : data.url;
		} catch (error) {
			if (error instanceof BillingOwnerChangedError) {
				setOffer(null);
				setOfferFresh(false);
				offerDeadline.current = 0;
			}
			const message =
				error instanceof Error ? error.message : "Unexpected checkout error";
			trackConversion("checkout_error", {
				page_path: pagePath,
				page_template: inferPageTemplateFromPath(
					typeof window !== "undefined" ? window.location.pathname : "/",
				),
				placement: "pricing_subscribe",
				plan_tier: tier,
				billing_period: period,
				error_step: "client_exception",
				message,
			});
			setCheckoutError(
				tr("Network error while starting checkout. Check your connection and try again."),
			);
		} finally {
			checkoutLock.current = false;
			setIsSubmitting(false);
			setSubmittingTier(null);
		}
	};

	const isHighlighted = (tierId: PricingTierId) => tierId === "plus";

	return (
		<section
			ref={sectionRef}
			id="pricing"
			className="pricing-plans relative bg-ani-canvas py-16 lg:py-20"
		>
			<div className="container relative mx-auto px-4">
				<HomeSectionHeader
					titleAs={headingLevel === 1 ? "h1" : "h2"}
					title={tr("Watch together. Choose your plan.")}
					description={
						hostingModel === "daily_free20"
							? tr("30 free minutes every day. No daily time limit with Plus or Pro.")
							: tr("Watch together. Find the plan that fits your group.")
					}
				/>
				<div
					className="pricing-plans__period"
					role="group"
					aria-label={tr("Billing period")}
				>
					{(["monthly", "yearly"] as const).map((value) => (
						<button
							key={value}
							type="button"
							aria-pressed={period === value}
							disabled={isSubmitting}
							onClick={() => {
								if (!checkoutLock.current) setPeriod(value);
							}}
						>
							{value === "monthly" ? tr("Monthly") : tr("Yearly")}
						</button>
					))}
				</div>
				{displayPrices?.plus.currency === "brl" ? (
					<p className="pricing-plans__yearly-benefit">
						<span className="pricing-plans__sale">{tr("HOLIDAY DEAL")}</span>
						<span className="pricing-plans__payment-methods">{locale === "pt-BR" ? "Pague com cartão ou Pix Automático." : "Pix Automático"}</span>
					</p>
				) : period === "monthly" && (
					<p className="pricing-plans__yearly-benefit">
						<span className="pricing-plans__sale">{tr("HOLIDAY DEAL")}</span>
					</p>
				)}

				{checkoutError ? (
					<div
						className="mx-auto mb-8 max-w-lg rounded-[12px] border border-ani-error-text/30 bg-[var(--ani-error-bg)] px-4 py-3 text-center text-sm text-ani-error-text"
						role="alert"
					>
						{checkoutError}
						<button
							type="button"
							className="ml-2 underline underline-offset-4"
							disabled={isSubmitting}
							onClick={() =>
								lastAttemptedTier.current &&
								void handleSubscribe(lastAttemptedTier.current)
							}
						>
							{tr("Try again")}
						</button>
					</div>
				) : null}

				<div className="pricing-plans__grid">
					{PRICING_TIERS.map((baseTier) => {
						const tier =
							baseTier.id === "free"
								? pricingFreeTier(hostingModel)
								: baseTier;
						const highlighted = isHighlighted(tier.id);
						const paidTier = tier.id !== "free" ? tier.id : null;

						return (
							<article
								key={tier.id}
								aria-labelledby={`pricing-${tier.id}-title`}
								className={`pricing-plans__card ${highlighted ? "pricing-plans__card--featured" : ""}`}
							>
								<TierCardBody
										tier={tier}
									highlighted={highlighted}
									isSubmitting={isSubmitting}
									submittingTier={submittingTier}
									paidTier={paidTier}
									onSubscribe={handleSubscribe}
									offer={offer}
									hostingModel={hostingModel}
									offerLoading={!offer && offerLoading}
									prices={displayPrices}
									period={period}
									headingLevel={headingLevel === 1 ? 2 : 3}
								/>
							</article>
						);
					})}
				</div>
				<div className="pricing-plans__footer">
					{showTrialTerms ? (
						<p id="pricing-trial-terms" className="pricing-plans__trial-terms">
							{offer?.trialMode === "cardless"
								? tr("One offer per eligible account. Changing plans does not extend its duration.")
								: tr("Card required. One offer per account. Cancel before your first payment to avoid a charge.")}
						</p>
					) : null}
					<p className="pricing-plans__terms">
						<Lock size={14} aria-hidden="true" />
						<span>
							{tr("Checkout is secured by Stripe. Final total, taxes and discounts are shown before confirmation.")}
						</span>
					</p>
				</div>

				{showPlanMatrix ? (
					<div className="mx-auto max-w-4xl">
						<h3 className="mb-4 text-center text-lg font-semibold tracking-[-0.02em] text-ani-text">
							{tr("Plan limits at a glance")}
						</h3>
						<ResponsiveCompareTable
							locale={locale}
							columns={[...PRICING_PLAN_MATRIX_COLUMNS]}
							rows={pricingMatrixRows(hostingModel).map((row) => ({
								feature: pricingLabel(row.feature, tr),
								values: Object.fromEntries(Object.entries(row.values).map(([key, value]) => {
									if (row.feature === "Price" && (key === "plus" || key === "pro")) {
										return [key, displayPrices
											? tr(period === "yearly" ? "{0}/year" : "{0}/mo", formatMonthlyPrice(displayPrices[key], locale))
											: "—"];
									}
									return [key, pricingLabel(value, tr)];
								})),
							}))}
						/>
					</div>
				) : null}
			</div>
		</section>
	);
}

function TierCardBody({
	tier,
	highlighted,
	isSubmitting,
	submittingTier,
	paidTier,
	onSubscribe,
	offer,
	hostingModel,
	offerLoading,
	prices,
	period,
	headingLevel,
}: {
	tier: (typeof PRICING_TIERS)[number];
	highlighted: boolean;
	isSubmitting: boolean;
	submittingTier: CheckoutTier | null;
	paidTier: CheckoutTier | null;
	onSubscribe: (tier: CheckoutTier) => void;
	offer: PricingOffer | null;
	prices: PricingPrices | null;
	period: BillingPeriod;
	headingLevel: 2 | 3;
	hostingModel: PricingOffer["hostingModel"];
	offerLoading: boolean;
}) {
 const siteHref=useSiteHref();
  const tr = useTranslate();
  const locale=useSiteLanguage();
	const Heading = headingLevel === 2 ? "h2" : "h3";
	const policy = getPlanPolicy(tier.id);
	const features = paidTier
		? [
				tr("No daily hosting limit"),
				tr("All supported platforms"),
				tr("Synced video, chat & reactions"),
				tr("Up to {0} cameras & {1} mics", policy.maxCameras, policy.maxMicrophones),
				tr("Save, edit & resume watch progress"),
				tr("Friend groups & direct invitations"),
				...(tier.id === "pro" ? [tr("Priority support")] : []),
			]
		: tier.features.map(label => pricingLabel(label, tr));
	const yearly = period === "yearly" && !!paidTier;
	const selectedPrice = paidTier && prices ? prices[paidTier] : null;
	const reference = paidTier && selectedPrice ? comparisonPrice(period, paidTier, selectedPrice) : null;
	const regularPrice = reference ? formatMonthlyPrice(reference, locale) : null;
	const comparisonLabel = regularPrice
		? yearly
			? tr("{0} for 12 months at the regular monthly rate", regularPrice)
			: tr("Regular price {0}", regularPrice)
		: undefined;
	const annualPrice = yearly ? selectedPrice : null;
	const amount =
		yearly && annualPrice
			? { ...annualPrice, unitAmount: annualPrice.unitAmount / 12 }
			: selectedPrice;
	const price = selectedPrice ? formatMonthlyPrice(selectedPrice,locale) : paidTier || !prices ? "—" :
		new Intl.NumberFormat(locale, { style: "currency", currency: prices.plus.currency, maximumFractionDigits: 0 }).format(0);
	const trialOffered = hasConfirmedTrialOffer(offer);
	const ctaLabel =
		offer?.action === "trial"
			? tr("Continue with {0}", tier.label)
			: offer?.action === "manage"
				? tr("Manage subscription")
				: offer?.action === "subscribe"
					? tr("Subscribe to {0}", tier.label)
					: tr("Choose {0}", tier.label);
	const description = tr(tier.audience as MessageId);
	const recurringAmount = selectedPrice
		? formatMonthlyPrice(selectedPrice,locale)
		: "—";
	const unit = yearly ? tr("year") : tr("month");
	const termsSummary = !offer
		? null
		: trialOffered && offer?.trialMode === "cardless"
			? tr("No card required. No automatic charge.")
			: offer?.action === "sign_in" && trialOffered
				? tr("Then {0}/{1} automatically.", recurringAmount, unit)
				: offer?.action === "trial"
					? tr("3 days free, then {0}/{1} automatically.", recurringAmount, unit)
					: offer?.action === "manage"
						? null
						: yearly ||
							(offer.action === "sign_in" &&
								offer.trialAvailable &&
								offer.trialMode === "cardless")
							? tr("Renews at {0}/{1}.", recurringAmount, unit)
							: tr("Renews automatically at {0}/{1}. Cancel anytime.", recurringAmount, unit);
	const termsDetail =
		trialOffered && offer?.trialMode === "cardless"
			? tr("Continue for {0}/{1} only if you enable renewal.", recurringAmount, unit)
			: !offer || offer.action === "sign_in" || offer.action === "trial"
				? null
				: offer.action === "manage"
					? tr("Manage your current plan and renewal in Account → Subscription.")
					: yearly
						? tr("Cancel renewal anytime in Account → Subscription.")
						: null;

	return (
		<>
			{highlighted ? (
				<span className="pricing-plans__badge">{tr("Recommended")}</span>
			) : null}
			<div className="pricing-plans__top">
				<header className="pricing-plans__card-header">
					<Heading id={`pricing-${tier.id}-title`}>{tier.label}</Heading>
					<p className="pricing-plans__description">{description}</p>
				</header>
				<div
					className="pricing-plans__price-block"
					aria-live="polite"
					aria-atomic="true"
				>
					<div className="pricing-plans__price-line" lang={locale} data-period={period}>
						{regularPrice ? (
							<div className="pricing-plans__sale-price">
								<del aria-label={comparisonLabel} title={comparisonLabel}>{regularPrice}</del>
								<span className="pricing-plans__amount">{price}</span>
							</div>
						) : (
							<span className="pricing-plans__amount">{price}</span>
						)}
						{paidTier ? (
							<span className="pricing-plans__suffix">
								{yearly ? tr("/ year") : tr("per month")}
							</span>
						) : null}
					</div>
					{yearly || !paidTier ? (
						<p className="pricing-plans__billing">
							{yearly ? (
								<>
									<strong>{amount && formatMonthlyPrice(amount, locale)}</strong> {tr("per month, approx.")}
								</>
							) : (
								tr("No card needed.")
							)}
						</p>
					) : null}

				</div>
				{paidTier ? (
					<Button
						className="pricing-plans__button"
						variant={highlighted ? "cream" : "creamOutline"}
						size="control"
						onClick={() => onSubscribe(paidTier)}
						disabled={isSubmitting || offerLoading}
						aria-busy={
							offerLoading || (isSubmitting && submittingTier === paidTier)
						}
						aria-describedby={`pricing-${tier.id}-terms${trialOffered ? " pricing-trial-terms" : ""}`}
					>
						{offerLoading ? (
							<>
								<Loader2
									size={17}
									className="animate-spin"
									aria-hidden="true"
								/>
								<span className="sr-only">
									{tr("Loading options for")} {tier.label}
								</span>
							</>
						) : (
							<>
								{ctaLabel}
								<ArrowRight size={17} aria-hidden="true" />
							</>
						)}
					</Button>
				) : (
					<Button
						asChild
						variant="creamOutline"
						size="control"
						className="pricing-plans__button"
					>
						<InstallLink href={siteHref(INSTALL_HUB_PATH)}>
							{tr(INSTALL_CTA_LABEL)}
							<ArrowRight size={17} aria-hidden="true" />
						</InstallLink>
					</Button>
				)}
				<p
					className="pricing-plans__button-note"
					id={`pricing-${tier.id}-terms`}
				>
					{paidTier ? (
						<>
							{termsSummary ? <strong>{termsSummary}</strong> : null}
							{termsDetail ? <span>{termsDetail}</span> : null}
						</>
					) : (
						tr("Install the extension, then sign in.")
					)}
				</p>
			</div>
			<div className="pricing-plans__details">
				<p className="pricing-plans__feature-heading">
					{tier.id === "free" ? (
						hostingModel === "daily_free20" ? (
							tr("Included with Free")
						) : (
							tr("Everything you need to join")
						)
					) : (
						<>
							<strong>{tr("Up to {0} friends", policy.maxParticipants - 1)}</strong> {tr("join free")}
						</>
					)}
				</p>
				<div>
					<FeatureList features={features} />
					{tier.id === "free" &&
					hostingModel === "paid_hosting" ? (
						<p className="pricing-plans__free-note">
							{offer
								? tr("Creating rooms and saving new watch progress require Plus or Pro.")
								: tr("Create your own rooms and save watch progress with Plus or Pro.")}
						</p>
					) : null}
				</div>
			</div>
		</>
	);
}
