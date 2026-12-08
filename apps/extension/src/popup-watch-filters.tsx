import { historyText } from "./i18n/history";
import { Funnel, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
	watchHistoryLocalDate,
	type WatchHistoryDatePreset,
	type WatchHistoryDateRangeResult,
} from "./watch-history-browse";
import { useWatchFilterPopover } from "./use-watch-filter-popover";

export type PopupHistoryConditions = {
	period: WatchHistoryDatePreset;
	fromDate: string;
	throughDate: string;
};
export const emptyHistoryConditions: PopupHistoryConditions = {
	period: "all-time",
	fromDate: "",
	throughDate: "",
};
const periods = {
	get "all-time"() { return historyText().allTime; },
	get today() { return historyText().today; },
	get "last-7-days"() { return historyText().lastWeek; },
	get "this-month"() { return historyText().month; },
	get custom() { return historyText().custom; },
};
export function PopupWatchFilters({
	ownerUserId,
	conditions,
	onChange,
	dateError,
	today,
}: {
	ownerUserId: string;
	conditions: PopupHistoryConditions;
	onChange: (value: PopupHistoryConditions) => void;
	dateError:
		| Extract<WatchHistoryDateRangeResult, { ok: false }>["error"]
		| null;
	today: Date;
}) {
	const todayDate = watchHistoryLocalDate(today);
	const [open, setOpen] = useState(false);
	const panelId = useId();
	const triggerRef = useRef<HTMLButtonElement>(null);
	const panelRef = useRef<HTMLDivElement>(null);
	const dismissFilters = useCallback(() => setOpen(false), []);
	const closeFilters = useCallback(() => {
		setOpen(false);
		triggerRef.current?.focus();
	}, []);
	useWatchFilterPopover({
		open,
		triggerRef,
		panelRef,
		dismiss: dismissFilters,
		close: closeFilters,
	});
	const filtersActive = conditions.period !== "all-time";
	useEffect(() => {
		setOpen(false);
	}, [ownerUserId]);
	return (
		<>
			<button
				ref={triggerRef}
				aria-label={historyText().filters}
				aria-haspopup="dialog"
				aria-expanded={open}
				aria-controls={panelId}
				aria-description={filtersActive ? historyText().activeFilters : undefined}
				title={filtersActive ? historyText().applied : historyText().filters}
				data-active={filtersActive}
				className="popup-watch-filter-button"
				type="button"
				onClick={() => setOpen((value) => !value)}
			>
				<Funnel aria-hidden="true" size={16} />
			</button>
			{open ? (
				<div
					ref={panelRef}
					className="popup-watch-filters"
					role="dialog"
					aria-label={historyText().filterTitle}
					id={panelId}
				>
					<div className="popup-watch-filter-heading">
						<strong>{historyText().filters}</strong>
						<div className="popup-watch-filter-actions">
							<button
								className="popup-watch-filter-reset"
								type="button"
								aria-label={historyText().resetFilters}
								disabled={!filtersActive}
								onClick={() => onChange(emptyHistoryConditions)}
							>
								{historyText().reset}
							</button>
							<button
								className="popup-watch-filter-close"
								type="button"
								aria-label={historyText().closeFilters}
								onClick={closeFilters}
							>
								<X aria-hidden="true" size={15} />
							</button>
						</div>
					</div>
					<fieldset className="popup-watch-period">
						<legend>{historyText().period}</legend>
						<div className="popup-watch-period-options">
							{Object.entries(periods).map(([key, label]) => (
								<label className="popup-watch-period-option" key={key}>
									<input
										type="radio"
										name={`${panelId}-period`}
										value={key}
										checked={conditions.period === key}
										onChange={() =>
											onChange({
												...conditions,
												period: key as WatchHistoryDatePreset,
											})
										}
									/>
									<span>{label}</span>
								</label>
							))}
						</div>
					</fieldset>
					{conditions.period === "custom" ? (
						<div className="popup-watch-filter-fields">
							<label>
								{historyText().from}
								<input
									aria-label={historyText().fromDate}
									aria-invalid={Boolean(dateError) || undefined}
									aria-describedby={
										dateError ? `${panelId}-date-error` : undefined
									}
									type="date"
									max={
										conditions.throughDate && conditions.throughDate < todayDate
											? conditions.throughDate
											: todayDate
									}
									value={conditions.fromDate}
									onChange={(event) =>
										onChange({
											...conditions,
											fromDate: event.currentTarget.value,
										})
									}
								/>
							</label>
							<label>
								{historyText().through}
								<input
									aria-label={historyText().throughDate}
									aria-invalid={Boolean(dateError) || undefined}
									aria-describedby={
										dateError ? `${panelId}-date-error` : undefined
									}
									type="date"
									min={
										conditions.fromDate && conditions.fromDate <= todayDate
											? conditions.fromDate
											: undefined
									}
									max={todayDate}
									value={conditions.throughDate}
									onChange={(event) =>
										onChange({
											...conditions,
											throughDate: event.currentTarget.value,
										})
									}
								/>
							</label>
						</div>
					) : null}
					{dateError ? (
						<p role="alert" id={`${panelId}-date-error`}>
							{dateError === "future-date"
								? historyText().futureDate
								: dateError === "reversed-range"
									? historyText().dateOrder
									: historyText().invalidDates}
						</p>
					) : null}
				</div>
			) : null}
		</>
	);
}
