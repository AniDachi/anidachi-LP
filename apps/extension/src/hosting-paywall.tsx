import { quotaText } from "./i18n/quota";
import { useEffect, useId, useRef } from "react";
import {
	ArrowUpRight,
	Check,
	CircleAlert,
	RefreshCw,
	UsersRound,
	X,
} from "lucide-react";
import { getHostingOfferUrl, getHostingEntry } from "./hosting-offer-link";
import type { HostingDisplayState } from "./use-hosting-access";
import { overlayHotkeyBoundaryProps } from "./overlay-interaction-boundary";

export function getHostingNoticeKind(current: HostingDisplayState) {
	if (current.error && !current.access) return "error";
	if (!current.access) return "checking";
  const { hosting, serverTime } = current.access;
  if (!hosting) return "unverified";
  if (hosting.canHost) return "ready";
  if (current.mode !== "paid-hosting") return "unverified";
  if (hosting.trialEligibility === "used" && hosting.trialEndsAt &&
    Date.parse(hosting.trialEndsAt) <= Date.parse(serverTime)) return "ended";
  return getHostingEntry(current) === "check" ? "unverified" : "plans";
}

const titles = {
  get ended() { return quotaText().trialEnded; },
  get plans() { return quotaText().hostNext; },
  get ready() { return quotaText().ready; },
  get error() { return quotaText().accessFailed; },
  get unverified() { return quotaText().checkAccess; },
  get checking() { return quotaText().checkingAccess; },
};

/** Display only. The create endpoint and website remain the access/trial authority. */
export function HostingPaywall({
	state: current,
	onClose,
	onRefresh,
}: {
  state: HostingDisplayState;
  onClose(): void;
  onRefresh(): void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    const previous = (dialog?.getRootNode() as Document | ShadowRoot | undefined)?.activeElement;
    dialog?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true });
    };
  }, []);
  const kind = getHostingNoticeKind(current);
  const retry = kind === "error" || kind === "unverified";
  const checking = kind === "checking";
  const ready = kind === "ready";
	const entry = getHostingEntry(current);
  return (
    <section ref={dialogRef} role="dialog" aria-labelledby={titleId}
      aria-describedby={descriptionId} aria-busy={checking} tabIndex={-1}
      className="hosting-notice" {...overlayHotkeyBoundaryProps}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault(); event.stopPropagation(); onClose();
        }
      }}>
      <div className="hosting-notice-top">
				{retry ? (
					<CircleAlert
						className="hosting-notice-symbol neutral"
						size={23}
						strokeWidth={1.6}
						aria-hidden="true"
					/>
				) : ready ? (
					<Check
						className="hosting-notice-symbol"
						size={25}
						strokeWidth={1.6}
						aria-hidden="true"
					/>
				) : (
					<UsersRound
						className="hosting-notice-symbol"
						size={25}
						strokeWidth={1.6}
						aria-hidden="true"
					/>
				)}
				<button
					className="hosting-notice-close"
					type="button"
					aria-label={quotaText().closeOffer}
					onClick={onClose}
				>
          <X size={17} strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>
      <div role="status" aria-live="polite">
        <h2 id={titleId}>{titles[kind]}</h2>
        <div id={descriptionId} className="hosting-notice-description">
					{
						<p>
							{kind === "ended" ? quotaText().choosePlan
            : kind === "error" ? quotaText().unchanged
            : kind === "unverified" ? quotaText().refreshDescription
            : ready ? quotaText().readyDescription
            : checking ? quotaText().loadingDescription
            : quotaText().upgrade}
						</p>
					}
        </div>
      </div>
      {retry || ready || checking ? (
        <button className="hosting-notice-primary" type="button" disabled={checking}
          onClick={ready ? onClose : onRefresh} aria-label={retry ? quotaText().refresh : undefined}>
					<span>
						{ready ? quotaText().back : checking ? quotaText().busy : quotaText().tryAgain}
					</span>
					{retry && (
						<RefreshCw size={16} strokeWidth={1.8} aria-hidden="true" />
					)}
        </button>
      ) : (
				<a
					className="hosting-notice-primary"
					href={getHostingOfferUrl(entry)}
					target="_blank"
					rel="noopener noreferrer"
				>
					<span>
						{entry === "trial"
							? quotaText().tryFree
							: quotaText().plans}
					</span>
          <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
        </a>
      )}
			{!retry && !checking && !ready && (
				<p className="hosting-notice-footer">
					{entry === "trial" && <>{quotaText().noCard}</>}{quotaText().joinFree}
				</p>
			)}
    </section>
  );
}
