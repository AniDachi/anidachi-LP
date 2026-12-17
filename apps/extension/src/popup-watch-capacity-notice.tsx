import { websiteForViewer } from "./i18n/website";
import { historyText } from "./i18n/history";
import { watchHistoryProviderVersion } from "./watch-history-provider-version";
import {
	WatchHistoryCapacityCompatibleSchema,
	type WatchHistoryCapacityCompatible,
} from "@anidachi/protocol";
import { useEffect, useState } from "react";
import {
	requestPopupWatchHistory,
	type PopupWatchHistoryClient,
} from "./popup-watch-history";
import { WEB_HTTP_BASE } from "./constants";

/** Optional capacity metadata never replaces the history access/error state. */
export function PopupWatchCapacityNotice({
	ownerUserId,
	accountGeneration,
	client,
	revision,
	recordingAllowed,
}: {
	ownerUserId: string;
	accountGeneration?: number;
	client: PopupWatchHistoryClient;
	revision: string;
	recordingAllowed: boolean;
}) {
	const [result, setResult] = useState<{
		client: PopupWatchHistoryClient;
		data: WatchHistoryCapacityCompatible;
	} | null>(null);
	useEffect(() => {
		let disposed = false;
		if (!accountGeneration || !recordingAllowed) return;
		void requestPopupWatchHistory(client, {
			type: "ANIDACHI_WATCH_HISTORY_V3",
			command: "capacity",
			expectedOwnerUserId: ownerUserId,
		}).then((response) => {
			if (disposed) return;
			const parsed = response.ok
				? WatchHistoryCapacityCompatibleSchema.safeParse(response.data)
				: null;
			setResult(
				parsed?.success &&
					parsed.data.ownerUserId === ownerUserId &&
					parsed.data.accountGeneration === accountGeneration
					? { client, data: parsed.data }
					: null,
			);
		});
		return () => {
			disposed = true;
		};
	}, [client, ownerUserId, accountGeneration, revision, recordingAllowed]);
	if (
		!recordingAllowed ||
		result?.client !== client ||
		result.data.ownerUserId !== ownerUserId ||
		result.data.accountGeneration !== accountGeneration
	)
		return null;
	const full = (
		Object.entries(result.data.providers) as Array<
			["youtube" | "crunchyroll" | "netflix" | "primevideo" | "disneyplus" | "hbomax", { used: number; limit: number }]
		>
	).filter(([, value]) => value.used >= value.limit);
	const unavailable = [
		...(result.data.capacityVersion < 2 ? [historyText().netflixStorage] : []),
		...(result.data.capacityVersion < 3 ? [historyText().primeStorage] : []),
		...(result.data.capacityVersion < 4 ? [historyText().disneyStorage] : []),
		...(watchHistoryProviderVersion() === 5 && result.data.capacityVersion < 5 ? [historyText().hboStorage] : []),
	];
	if (!full.length && !unavailable.length) return null;
	return (
		<aside className="popup-watch-plan-notice" role="status">
			<div>
				<strong>
					{full
						.map(
							([provider, value]) =>
								`${({ youtube: "YouTube", crunchyroll: "Crunchyroll", netflix: "Netflix", primevideo: "Prime Video", disneyplus: "Disney+", hbomax: "HBO Max" })[provider]} ${value.used}/${value.limit}`,
						)
						.join(" · ")}{" "}
					{full.length ? historyText().fullSuffix : unavailable.join(" · ")}
				</strong>
				{full.length > 0 && unavailable.length > 0 && <span>{unavailable.join(" · ")}.</span>}
				{full.length > 0 && <span>
					{historyText().fullHelp}
				</span>}
			</div>
			{full.length > 0 && <button
				type="button"
				aria-label={historyText().manageFull}
				onClick={() =>
					client.openUrl(
						websiteForViewer(new URL("/account/watch-library", WEB_HTTP_BASE)),
					)
				}
			>
				{historyText().manage}
			</button>}
		</aside>
	);
}
