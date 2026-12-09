import { createPrimeLaunchCapture } from "../../../src/prime-launch-capture";
import type { VideoAdapter } from "../../../src/source-adapters/core/types";
import { afterEach, expect, it, vi } from "vitest";
import { PrimeNavigationSchema, resolvePrimeLaunch } from "@anidachi/protocol";
import { episodeWidgetUrl } from "../../../src/source-adapters/primevideo/catalog-episodes";
import amazon from "./amazon-movie-public.json";
import sor from "./regional-sor-public.json";
import { readPrimePage } from "../../../src/source-adapters/primevideo/metadata";
function page(data: typeof amazon | typeof sor) {
	vi.spyOn(performance, "getEntriesByType").mockReturnValue([{name:data.url} as PerformanceEntry]);
	Object.defineProperty(window, "location", {
		configurable: true,
		value: new URL(data.url),
	});
	document.head.innerHTML = `<link rel="canonical" href="${data.canonical}">`;
	document.body.innerHTML =
		'<script id="dv-web-page-hydration-data" type="application/json"></script>';
	document.getElementById("dv-web-page-hydration-data")!.textContent =
		JSON.stringify(data.hydration);
	for (const item of data.playLinks) {
		const a = document.createElement("a");
		a.setAttribute("href", item.href);
		a.dataset.testid = "episodes-playbutton";
		if (item.role) a.setAttribute("role", item.role);
		if (item.ariaDisabled) a.setAttribute("aria-disabled", item.ariaDisabled);
		if (item.disabled) a.setAttribute("disabled", "");
		document.body.append(a);
	}
}
afterEach(() => {
	vi.restoreAllMocks();
	document.head.innerHTML = "";
	document.body.innerHTML = "";
});
it("admits the observed SOR regional page and actual SDK title evidence", () => {
	page(sor);
	const result = readPrimePage(
		document,
		sor.titleInfo,
		sor.territory,
		sor.locale,
	);
	expect(result?.contentId).toBe("0T3GCJX165LY69GGRPABT1WJ7S");
	expect(result?.catalog?.completeness).toBe("partial");
	expect(result?.metadata.identity).toEqual({
		kind: "episode",
		seriesAnchorSeasonId: "0GS9E1N0I97ENRMJPEH38ZYO1J",
		providerSeasonIdentifier: "0GS9E1N0I97ENRMJPEH38ZYO1J",
		providerEpisodeIdentifier: "0T3GCJX165LY69GGRPABT1WJ7S",
	});
});
it("maps ASIN-keyed public self only with matching synthetic SDK evidence and same-origin canonical", () => {
	page(amazon);
	expect(
		readPrimePage(document, amazon.titleInfo, amazon.territory, amazon.locale),
	).toBeNull();
	const sdk = {
		titleId: "amzn1.dv.gti.3e561ae5-0185-4a0d-a821-0163dadcf753",
		title: "Hunting Season",
		type: "MOVIE",
	};
	expect(
		readPrimePage(document, sdk, amazon.territory, amazon.locale)?.contentId,
	).toBe("0IUGS56V361WRU60PCC5XH5D8Z");
	document.querySelector("link")!.remove();
	expect(
		readPrimePage(document, sdk, amazon.territory, amazon.locale),
	).toBeNull();
});

it("captures an ASIN room launch before metadata arrives, then hands off the proven SDK fingerprint", async () => {
	const { createPrimeLaunchCapture } = await import(
		"../../../src/prime-launch-capture"
	);
	const href = `${amazon.url}#anidachiRoom=amazon-room`;
	Object.defineProperty(window, "location", {
		configurable: true,
		value: new URL(href),
	});
	const capture = createPrimeLaunchCapture(href);
	page(amazon);
	const adapter = {
		provider: "primevideo",
		getFingerprint: () => `primevideo|detail/0IUGS56V361WRU60PCC5XH5D8Z`,
	} as import("../../../src/source-adapters/core/types").VideoAdapter;
	expect(
		capture
			.handoff(adapter, location.href)
			?.readRoom(location.href, adapter.getFingerprint()),
	).toBe("amazon-room");
});

it("rejects cross-origin canonical, mismatched self GTI and ambiguous movie compact mappings", () => {
	page(amazon);
	const sdk = {
		titleId: "amzn1.dv.gti.3e561ae5-0185-4a0d-a821-0163dadcf753",
		title: "Hunting Season",
		type: "MOVIE",
	};
	document
		.querySelector("link")!
		.setAttribute("href", "https://www.amazon.de/gp/video/detail/B0FX2ZCPFK");
	expect(
		readPrimePage(document, sdk, amazon.territory, amazon.locale),
	).toBeNull();
	page(amazon);
	const data = structuredClone(amazon.hydration);
	const state = data.init.preparations.body.atf.state;
	Object.assign(state.self, {
		B012345678: {
			...state.self.B0FX2ZCPFK,
			gti: "amzn1.dv.gti.another",
			link: "/gp/video/detail/B012345678",
		},
	});
	document.getElementById("dv-web-page-hydration-data")!.textContent =
		JSON.stringify(data);
	expect(
		readPrimePage(document, sdk, amazon.territory, amazon.locale),
	).toBeNull();
});

it("keeps proven ASIN playback already-current for room navigation without leaving marketplace", async () => {
	const { fixture, gtis, ids, bridgeTransport } = await import("./fixture");
	const { startPrimeBridge } = await import(
		"../../../src/source-adapters/primevideo/main-bridge"
	);
	const { primeVideoDefinition } = await import(
		"../../../src/source-adapters/primevideo/definition"
	);
	const f = fixture();
	page(amazon);
	document.body.append(f.root);
	Object.assign(f.titleInfo, {
		type: "MOVIE",
		titleId: gtis.movie,
		title: "Hunting Season",
	});
	f.context.webPlayer.currentTitleId = gtis.movie;
	const transport = bridgeTransport();
	const stop = startPrimeBridge();
	try {
		const sourceUrl = `https://www.primevideo.com/detail/${ids.movie}`;
		const result = await primeVideoDefinition.ensureSource(
			{
				provider: "primevideo",
				title: "Hunting Season",
				sourceUrl,
				canonicalUrl: sourceUrl,
				videoFingerprint: `primevideo|detail/${ids.movie}`,
			},
			{
				roomProvider: "primevideo",
				roomId: "room",
				signal: new AbortController().signal,
			},
		);
		expect(result).toEqual({ status: "already-current" });
		expect(location.href).toBe(amazon.url);
	} finally {
		stop();
		transport.mockRestore();
	}
});

it("invalidates an earlier valid ASIN mapping when another public state contradicts its safe link", () => {
	page(amazon);
	const data = structuredClone(amazon.hydration);
	Object.assign(data.init.preparations.body.btf.state.self, {
		B0FX2ZCPFK: {
			...data.init.preparations.body.atf.state.self.B0FX2ZCPFK,
			link: "https://evil.example/gp/video/detail/B0FX2ZCPFK",
		},
	});
	document.getElementById("dv-web-page-hydration-data")!.textContent =
		JSON.stringify(data);
	const sdk = {
		titleId: "amzn1.dv.gti.3e561ae5-0185-4a0d-a821-0163dadcf753",
		title: "Hunting Season",
		type: "MOVIE",
	};
	expect(
		readPrimePage(document, sdk, amazon.territory, amazon.locale),
	).toBeNull();
});

it.each([
	[true, false],
	[false, false],
	[true, true],
	[false, true],
])("drops an unresolved ASIN launch on unrelated SPA source change (observe=%s, retainHash=%s)", (observe, retainHash) => {
	const initial =
		"https://www.amazon.com/gp/video/detail/B000000001#anidachiRoom=old-movie-room";
	Object.defineProperty(window, "location", {
		configurable: true,
		value: new URL(initial),
	});
	const capture = createPrimeLaunchCapture(initial);
	page(amazon);
	if (retainHash)
		Object.defineProperty(window, "location", {
			configurable: true,
			value: new URL(`${amazon.url}#anidachiRoom=old-movie-room`),
		});
	if (observe) capture.observe(location.href);
	const adapter = {
		provider: "primevideo",
		getFingerprint: () => "primevideo|detail/0IUGS56V361WRU60PCC5XH5D8Z",
	} as VideoAdapter;
	expect(capture.handoff(adapter, location.href)).toBeNull();
});
it("retains a deferred ASIN transition only with explicit old/new alias membership", () => {
	const initial = `${amazon.canonical}#anidachiRoom=same-movie-room`;
	Object.defineProperty(window, "location", {
		configurable: true,
		value: new URL(initial),
	});
	const capture = createPrimeLaunchCapture(initial);
	page(amazon);
	Object.defineProperty(window, "location", {
		configurable: true,
		value: new URL(
			"https://www.amazon.com/gp/video/detail/0IUGS56V361WRU60PCC5XH5D8Z",
		),
	});
	const adapter = {
		provider: "primevideo",
		getFingerprint: () => "primevideo|detail/0IUGS56V361WRU60PCC5XH5D8Z",
	} as VideoAdapter;
	expect(
		capture
			.handoff(adapter, location.href)
			?.readRoom(location.href, adapter.getFingerprint()),
	).toBe("same-movie-room");
});
it.each([
	"key",
	"link",
])("rejects earlier malformed ASIN %s alias before its later valid mapping", (mode) => {
	page(amazon);
	const data = structuredClone(amazon.hydration);
	const original = data.init.preparations.body.atf.state.self.B0FX2ZCPFK;
	delete (data.init.preparations.body.atf.state.self as Record<string, unknown>)
		.B0FX2ZCPFK;
	Object.assign(data.init.preparations.body.atf.state.self, {
		[mode === "key" ? "B0FX2ZCPFK" : "B099999999"]: {
			link:
				mode === "key"
					? "https://evil.example/gp/video/detail/B0FX2ZCPFK"
					: "/gp/video/detail/B0FX2ZCPFK",
		},
	});
	Object.assign(data.init.preparations.body.btf.state.self, {
		B0FX2ZCPFK: original,
	});
	document.getElementById("dv-web-page-hydration-data")!.textContent =
		JSON.stringify(data);
	expect(
		readPrimePage(
			document,
			{ titleId: original.gti, title: "Hunting Season", type: "MOVIE" },
			amazon.territory,
			amazon.locale,
		),
	).toBeNull();
});

it('retains the exact public-record ASIN route for a canonical movie, never its address alias', () => {
 page(amazon);
 const result = readPrimePage(document, {titleId:'amzn1.dv.gti.3e561ae5-0185-4a0d-a821-0163dadcf753',title:'Hunting Season',type:'MOVIE'}, amazon.territory, amazon.locale);
 expect((result?.metadata as any)?.primeNavigation).toEqual({contentId:'0IUGS56V361WRU60PCC5XH5D8Z',routes:[{url:'https://www.amazon.com/gp/video/detail/B0FX2ZCPFK',observedAt:expect.any(String)}]});
});

it("keeps the same episode across localized playback, room launch and history", () => {
	const localized: typeof sor = JSON.parse(
		JSON.stringify(sor).replaceAll("/region/na/", "/-/pt/region/na/"),
	);
	localized.canonical = sor.canonical.replace("/detail/", "/-/pt/detail/");
	page(localized);
	const result = readPrimePage(document, sor.titleInfo, "BR", "pt_BR");
	expect(result?.contentId).toBe("0T3GCJX165LY69GGRPABT1WJ7S");
	const navigation = PrimeNavigationSchema.parse(result?.metadata.primeNavigation);
	const url = "https://www.primevideo.com/region/na/detail/" + result!.contentId;
	expect(resolvePrimeLaunch({ contentId: result!.contentId, navigation }).url).toBe(url);
	const variants = result!.catalog!.seasons.flatMap(season =>
		season.episodes.flatMap(episode => episode.watchVariants));
	expect(variants.length).toBeGreaterThan(1);
	for (const variant of variants) {
		const hint = PrimeNavigationSchema.parse(variant.primeNavigation);
		expect(hint.routes[0]!.url).toBe(variant.sourceUrl.replace("/detail/", "/region/na/detail/"));
	}
	expect(readPrimePage(document, { ...sor.titleInfo, titleId: "unknown" }, "BR", "pt_BR")).toBeNull();
});

it.each(["/-/pt_BR/region/na", "/region/na/-/de_DE", "/region/na"])(
	"loads more episodes from the original region for %s", prefix => {
		const url = new URL(episodeWidgetUrl(
			"https://www.primevideo.com" + prefix + "/detail/example", "title", "next",
		));
		expect(url.origin + url.pathname).toBe("https://www.primevideo.com/region/na/api/getDetailWidgets");
		expect(url.searchParams.get("titleID")).toBe("title");
	},
);
