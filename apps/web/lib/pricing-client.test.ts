import { dom } from "./test-helpers/account-client-dom";
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { jsx } from "react/jsx-runtime";
import { Pricing } from "../components/pricing";
import { RequestLanguage } from "../components/site-language";
let root: Root | null = null;
const originalFetch = globalThis.fetch;
const yearlyPrices = {
	plus: { unitAmount: 4990, currency: "usd" },
	pro: { unitAmount: 7990, currency: "usd" },
};
const offer = {
	ownerUserId: "owner",
	paidHostingActive: true,
	hostingModel: "paid_hosting",
	trialAvailable: true,
	action: "trial",
	validForMs: 60000,
	yearlyPrices,
	prices: {
		plus: { unitAmount: 499, currency: "usd" },
		pro: { unitAmount: 799, currency: "usd" },
	},
};
afterEach(async () => {
	await act(async () => root?.unmount());
	root = null;
	document.body.innerHTML = "";
	globalThis.fetch = originalFetch;
	dom.happyDOM.setURL("http://localhost/pricing");
});
test("an open pricing tab retires pre-cutover hosting at the server deadline", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
	let requests = 0;
	globalThis.fetch = async () =>
		Response.json({
			...offer,
			paidHostingActive: ++requests > 1,
			hostingModel: requests > 1 ? "paid_hosting" : "legacy",
			validForMs: 1000,
		});
	const el = await mount();
	assert.match(el.textContent!, /30 min/);
	await act(async () => t.mock.timers.tick(1000));
	assert.equal(requests, 1, "expiry retires display without polling");
	assert.doesNotMatch(el.textContent!, /30 min|4 people/);
});
async function mount(
	props: NonNullable<Parameters<typeof Pricing>[0]> = {},
	preflight?: (
		value: typeof offer,
		init?: RequestInit,
	) => Response | Promise<Response>,
	context?: (
		value: typeof offer,
		init?: RequestInit,
	) => Response | Promise<Response>,
	language?: "en" | "pt-BR" | "de",
) {
	const providedFetch = globalThis.fetch;
	let latestOffer = offer;
	globalThis.fetch = async (url, init) => {
		if (String(url) === "/api/billing/trial/context")
			return (
				context?.(latestOffer, init) ??
				Response.json({
					state: "ready",
					ownerUserId: latestOffer.ownerUserId,
					challenge: "a".repeat(180) + "." + "b".repeat(43),
					extensionId: null,
				})
			);
		if (String(url) === "/api/billing/trial/offer")
			return (
				preflight?.(latestOffer, init) ??
				Response.json({
					state: "ready",
					ownerUserId: latestOffer.ownerUserId,
					offer: latestOffer,
				})
			);
		const response = await providedFetch(url, init);
		if (String(url) === "/api/billing/offer" && response.ok)
			latestOffer = await response.clone().json();
		return response;
	};

	const el = document.createElement("div");
	document.body.append(el);
	root = createRoot(el);
	const children = React.createElement<NonNullable<Parameters<typeof Pricing>[0]>>(Pricing, props);
	await act(async () => root!.render(language
		? jsx(RequestLanguage, { value: language, children }) : children));
	return el;
}
test("eligible Free sees card-required trial and cannot mistake Free for hosting", async () => {
	globalThis.fetch = async () => Response.json(offer);
	const el = await mount();
	assert.equal(
		[...el.querySelectorAll("button")].filter((b) =>
			b.textContent?.includes("Continue with"),
		).length,
		2,
	);
	assert.match(el.textContent!, /Card required/);
	assert.doesNotMatch(el.textContent!, /30 min|4 people/);
});

test("cardless pricing explains no automatic payment and opens explicit trial confirmation", async () => {
	let posts = 0;
	globalThis.fetch = async (_url, init) => {
		if (init?.method === "POST") posts++;
		return Response.json({
			...offer,
			trialMode: "cardless",
			trialOfferRevision: "v1",
		});
	};
	const el = await mount();
	for (const tier of ["plus", "pro"]) {
		const card = el.querySelector(`[aria-labelledby="pricing-${tier}-title"]`)!;
		assert.match(card.textContent!, /Continue with/);
		const terms = card.querySelector(`#pricing-${tier}-terms`)!;
		assert.match(terms.textContent!, /No card required/i);
		assert.match(terms.textContent!, /No automatic charge/i);
		assert.match(terms.textContent!, /only if you enable renewal/i);
	}
	assert.doesNotMatch(
		el.textContent!,
		/then .* automatically|Cancel before your first payment/i,
	);
	await act(async () => plusButton(el).click());
	assert.equal(posts, 0);
	assert.equal(window.location.pathname, "/checkout");
	assert.equal(window.location.search, "?plan=plus&billing=monthly");
});

test("a signed-out cardless offer remains conditional on eligibility after login", async () => {
	globalThis.fetch = async () =>
		Response.json({
			...offer,
			ownerUserId: null,
			action: "sign_in",
			trialMode: "cardless",
		});
	const el = await mount();
	assert.doesNotMatch(
		el.textContent!,
		/No card required|Continue with/i,
	);
	assert.doesNotMatch(el.textContent!, /automatically/);
	await act(async () => plusButton(el).click());
	assert.equal(window.location.pathname, "/login");
	assert.equal(
		new URLSearchParams(window.location.search).get("next"),
		"/checkout?plan=plus&billing=monthly",
	);
});
test("used trial and current subscribers get paid or management actions", async () => {
	for (const action of ["subscribe", "manage"]) {
		globalThis.fetch = async () =>
			Response.json({ ...offer, action, trialAvailable: false });
		const el = await mount();
		assert.doesNotMatch(
			el.textContent!,
			/Continue with|Try 3 days free|No card required/,
		);
		assert.match(
			el.textContent!,
			action === "manage" ? /Manage subscription/ : /Subscribe to Plus/,
		);
		await act(async () => root?.unmount());
		root = null;
		el.remove();
	}
});
test("authority outage does not invent trial eligibility", async () => {
	globalThis.fetch = async () =>
		Response.json({ error: "unavailable" }, { status: 503 });
	const el = await mount();
	assert.doesNotMatch(
		el.textContent!,
		/Continue with|Try 3 days free|30 min/,
	);
	assert.match(plusButton(el).textContent!, /Choose Plus/);
	assert.equal(plusButton(el).disabled, false);
	assert.equal(el.querySelector('[role="alert"]'), null);
});

function deferred<T>() {
	let resolve!: (value: T) => void;
	const promise = new Promise<T>((done) => {
		resolve = done;
	});
	return { promise, resolve };
}
function plusButton(el: HTMLElement) {
	const button = el.querySelector<HTMLButtonElement>(
		'[aria-labelledby="pricing-plus-title"] .pricing-plans__button',
	);
	assert.ok(button, "Plus purchase button must stay rendered");
	return button;
}

test("public plans use the regional price even if the account offer is unavailable", async () => {
	const html = renderToStaticMarkup(React.createElement(Pricing));
	assert.doesNotMatch(html, /\$\d|€|R\$/);
	assert.match(html, /Yearly/);
	assert.match(html, /Loading options for Plus/);
	assert.doesNotMatch(
		html,
		/Try 3 days free|One offer per account|Card required/,
	);
	assert.doesNotMatch(html, /Renews at/);
	globalThis.fetch = async () => Response.json({ currency: "usd" }, { status: 503 });
	const el = await mount();
	assert.equal(el.querySelector('[role="alert"]'), null);
	assert.equal(plusButton(el).disabled, false);
	await act(async () => periodButton(el, "Yearly").click());
	assert.match(el.textContent!, /\$95\.88/);
	assert.match(el.textContent!, /\$179\.88/);
	assert.match(el.textContent!, /Choose Plus/);
	assert.doesNotMatch(el.textContent!, /Renews at/);
});

test("guest pricing advertises a trial only while the server offers it", async () => {
	for (const [paidHostingActive, trialAvailable, available] of [
		[false, false, false],
		[false, true, false],
		[true, false, false],
		[true, undefined, false],
		[true, true, true],
	] as const) {
		globalThis.fetch = async () =>
			Response.json({
				...offer,
				ownerUserId: null,
				action: "sign_in",
				paidHostingActive,
				trialAvailable,
			});
		const el = await mount();
		assert.match(
			plusButton(el).textContent!,
			/Choose Plus/,
		);
		assert.equal(!!el.querySelector("#pricing-trial-terms"), available);
		for (const id of plusButton(el)
			.getAttribute("aria-describedby")!
			.split(" ")) {
			assert.ok(el.querySelector(`#${id}`), `Missing terms element: ${id}`);
		}
		assert.match(el.textContent!, /\$7\.99/);
		assert.equal(plusButton(el).disabled, false);
		await act(async () => root?.unmount());
		root = null;
		el.remove();
	}
});

test("initial unknown availability cannot accept a trial or paid choice until the terms are known", async () => {
	const lookup = deferred<Response>();
	let checkouts = 0;
	const requests: Record<string, unknown>[] = [];
	globalThis.fetch = async (url, init) => {
		if (String(url) === "/api/billing/offer") return lookup.promise;
		checkouts++;
		requests.push(JSON.parse(String(init?.body)));
		return Response.json({
			url: "https://checkout.stripe.com/explicit-paid-choice",
		});
	};
	const el = await mount();
	assert.match(plusButton(el).textContent!, /Loading options for Plus/);
	assert.equal(plusButton(el).disabled, true);
	await act(async () => plusButton(el).click());
	lookup.resolve(
		Response.json({ ...offer, action: "subscribe", trialAvailable: false }),
	);
	await act(async () => {});
	assert.equal(checkouts, 0);
	assert.equal(el.querySelector('[role="alert"]'), null);
	assert.match(plusButton(el).textContent!, /Subscribe to Plus/);
	assert.doesNotMatch(el.textContent!, /Try 3 days free/);
	await act(async () => plusButton(el).click());
	assert.equal(checkouts, 1);
	assert.equal(requests[0].expectedTrialOffered, false);
});

test("availability errors appear only after purchase intent and can be retried", async () => {
	let available = false;
	let checkouts = 0;
	globalThis.fetch = async (url) => {
		if (String(url) === "/api/billing/offer")
			return available
				? Response.json({ ...offer, yearlyPrices })
				: Response.json({ currency: "usd" }, { status: 503 });
		checkouts++;
		return Response.json({ url: "https://checkout.stripe.com/recovered" });
	};
	const el = await mount();
	assert.equal(el.querySelector('[role="alert"]'), null);
	await act(async () => plusButton(el).click());
	assert.equal(checkouts, 0);
	assert.match(
		el.querySelector('[role="alert"]')?.textContent ?? "",
		/Checkout is temporarily unavailable/,
	);
	assert.match(el.textContent!, /\$7\.99/);
	available = true;
	const retry = el.querySelector<HTMLButtonElement>('[role="alert"] button');
	assert.ok(retry);
	await act(async () => retry.click());
	assert.equal(checkouts, 1);
	assert.equal(window.location.href, "https://checkout.stripe.com/recovered");
});

test("slow initial availability defers prices and one neutral pending button until explicit confirmation", async () => {
	const lookup = deferred<Response>();
	const urls: string[] = [];
	globalThis.fetch = async (url) => {
		urls.push(String(url));
		return String(url) === "/api/billing/offer"
			? lookup.promise
			: Response.json({ url: "https://checkout.stripe.com/slow-lookup" });
	};
	const el = await mount();
	assert.doesNotMatch(el.textContent!, /\$\d|€|R\$/);
	assert.equal(plusButton(el).disabled, true);
	await act(async () => {
		plusButton(el).click();
		plusButton(el).click();
	});
	assert.deepEqual(urls, ["/api/billing/offer"]);
	assert.ok(plusButton(el).disabled);
	lookup.resolve(Response.json({ ...offer, yearlyPrices }));
	await act(async () => {});
	assert.deepEqual(urls, ["/api/billing/offer"]);
	await act(async () => plusButton(el).click());
	assert.deepEqual(urls, [
		"/api/billing/offer",
		"/api/create-checkout-session",
	]);
});

test("a remote price cannot replace or charge a different published amount", async () => {
	let checkouts = 0;
	globalThis.fetch = async (url) => {
		if (String(url) !== "/api/billing/offer") {
			checkouts++;
			throw Error("unexpected checkout");
		}
		return Response.json({
			...offer,
			yearlyPrices: {
				...yearlyPrices,
				plus: { unitAmount: 9999, currency: "usd" },
			},
		});
	};
	const el = await mount({ initialPeriod: "yearly" });
	assert.match(el.textContent!, /\$95\.88/);
	assert.doesNotMatch(el.textContent!, /\$99\.99/);
	assert.equal(el.querySelector('[role="alert"]'), null);
	await act(async () => plusButton(el).click());
	assert.equal(checkouts, 0);
	assert.match(
		el.textContent!,
		/Checkout for this price is temporarily unavailable/,
	);
});

test("an expired offer refresh cannot turn a trial click into a paid subscription", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
	const refresh = deferred<Response>();
	let reads = 0;
	let checkouts = 0;
	globalThis.fetch = async (url) => {
		if (String(url) === "/api/billing/offer")
			return ++reads === 1 ? Response.json(offer) : refresh.promise;
		checkouts++;
		throw Error("unexpected checkout");
	};
	const el = await mount();
	await act(async () => t.mock.timers.tick(60_000));
	assert.match(plusButton(el).textContent!, /Continue with/);
	await act(async () => plusButton(el).click());
	refresh.resolve(Response.json({ ...offer, action: "subscribe" }));
	await act(async () => {});
	assert.equal(checkouts, 0);
	assert.match(el.textContent!, /Review the subscription terms/);
	assert.match(plusButton(el).textContent!, /Subscribe to Plus/);
});

test("cached pricing HTML never flashes a different market before the offer arrives", () => {
	for (const initialPeriod of ["monthly", "yearly"] as const) {
		const html = renderToStaticMarkup(
			React.createElement<NonNullable<Parameters<typeof Pricing>[0]>>(Pricing, { initialPeriod }),
		);
		assert.match(html, /Loading options for Plus/);
		assert.doesNotMatch(html, /\$\d|€|R\$|Pix Automático|Continue with|Try 3 days free/);
	}
});

test("shared pricing HTML carries the plans, the heading and the published allowance", () => {
	const html = renderToStaticMarkup(
		React.createElement<NonNullable<Parameters<typeof Pricing>[0]>>(Pricing, {
			headingLevel: 1,
			showPlanMatrix: true,
			publishedHostingModel: "daily_free20",
		}),
	);
	assert.equal(html.match(/<h1/g)?.length, 1);
	for (const plan of ["free", "plus", "pro"]) assert.match(html, new RegExp(`id="pricing-${plan}-title"`));
	assert.match(html, /30 free minutes every day/);
	assert.match(html, /30 min\/day/);
	assert.doesNotMatch(html, /Check availability|—\/mo|\$\d|€|R\$/);
});

test("a live hosting model still replaces the published allowance", async () => {
	globalThis.fetch = async () => Response.json(offer);
	const el = await mount({ showPlanMatrix: true, publishedHostingModel: "daily_free20" });
	assert.doesNotMatch(el.textContent!, /30 min|30 free minutes/);
	assert.match(el.textContent!, /Join only/);
});

test("country sets the price and language only formats it, including Pix in Brazil", async () => {
	const { regionalPrices } = await import("./pricing-tiers");
	for (const [language, currency] of [
		["pt-BR", "brl"], ["en", "brl"], ["pt-BR", "eur"], ["en", "eur"], ["de", "usd"],
	] as const) {
		const { monthly, yearly } = regionalPrices[currency];
		globalThis.fetch = async (path) => {
			assert.equal(String(path), "/api/billing/offer");
			return Response.json({ ...offer, prices: monthly, yearlyPrices: yearly });
		};
		const el = await mount({}, undefined, undefined, language);
		for (const plan of ["plus", "pro"] as const) {
			const amount = new Intl.NumberFormat(language, { style: "currency", currency }).format(monthly[plan].unitAmount / 100);
			assert.ok(el.textContent!.includes(amount), language + " " + amount);
		}
		assert.equal(el.textContent!.includes("Pix Automático"), currency === "brl");
		assert.equal(el.querySelectorAll(".pricing-plans__sale-price del").length, 2);
		await act(async () => root!.unmount());
		root = null;
	}
});

test("euro cards compare the offer with the regular monthly rate for the selected period", async () => {
	const { monthly, yearly } = (await import("./pricing-tiers")).regionalPrices.eur;
	globalThis.fetch = async () => Response.json({ ...offer, prices: monthly, yearlyPrices: yearly });
	for (const initialPeriod of ["monthly", "yearly"] as const) {
		const page = await mount({ initialPeriod }, undefined, undefined, "de");
		const pairs = Array.from(page.querySelectorAll(".pricing-plans__sale-price"), pair => {
			const regular = pair.querySelector("del")!;
			const label = initialPeriod === "yearly"
				? `${regular.textContent} für 12 Monate zum regulären Monatspreis`
				: `Regulär ${regular.textContent}`;
			assert.equal(regular.getAttribute("aria-label"), label);
			assert.equal(regular.title, label);
			return [regular, pair.querySelector(".pricing-plans__amount")!]
				.map(node => node.textContent!.replace(/\s/g, " "));
		});
		assert.deepEqual(pairs, initialPeriod === "monthly"
			? [["7,99 €", "4,99 €"], ["14,99 €", "7,99 €"]]
			: [["95,88 €", "49,90 €"], ["179,88 €", "79,90 €"]]);
		await act(async () => root!.unmount());
		root = null;
	}
});

test("Brazilian cards show regular and promotional totals after the regional offer", async () => {
	const { monthly, yearly } = (await import("./pricing-tiers")).regionalPrices.brl;
	globalThis.fetch = async () => Response.json({ ...offer, prices: monthly, yearlyPrices: yearly });
	for (const initialPeriod of ["monthly", "yearly"] as const) {
		const page = await mount({ initialPeriod }, undefined, undefined, "pt-BR");
		assert.equal(page.querySelector(".pricing-plans__sale")?.textContent, "OFERTA DE NATAL");
		assert.match(page.textContent!, /Pix Automático/);
		const pairs = Array.from(page.querySelectorAll(".pricing-plans__sale-price"), pair => {
			const regular = pair.querySelector("del")!;
			const label = initialPeriod === "yearly"
				? `${regular.textContent} por 12 meses pelo valor mensal normal`
				: `Preço normal ${regular.textContent}`;
			assert.equal(regular.getAttribute("aria-label"), label);
			assert.equal(regular.title, label);
			return [regular, pair.querySelector(".pricing-plans__amount")!]
				.map(node => node.textContent!.replace(/\s/g, " "));
		});
		assert.deepEqual(pairs, initialPeriod === "monthly"
			? [["R$ 49,00", "R$ 29,00"], ["R$ 89,00", "R$ 49,00"]]
			: [["R$ 588,00", "R$ 290,00"], ["R$ 1.068,00", "R$ 490,00"]]);
		await act(async () => root!.unmount());
		root = null;
	}
});

test("returning to the tab keeps prices visible while account availability is rechecked", async () => {
	const refresh = deferred<Response>();
	let reads = 0;
	globalThis.fetch = async () =>
		++reads === 1 ? Response.json(offer) : refresh.promise;
	const el = await mount();
	await act(async () => window.dispatchEvent(new Event("blur")));
	await act(async () => window.dispatchEvent(new Event("focus")));
	assert.match(el.textContent!, /\$7\.99/);
	assert.match(el.textContent!, /\$14\.99/);
	assert.match(plusButton(el).textContent!, /Continue with/);
	assert.equal(plusButton(el).disabled, false);
	refresh.resolve(
		Response.json({ ...offer, ownerUserId: "other", action: "subscribe" }),
	);
	await act(async () => {});
	assert.match(plusButton(el).textContent!, /Subscribe to Plus/);
});

test("a sent checkout survives backgrounding, keeps its label and rechecks owner before redirect", async () => {
	const checkout = deferred<Response>();
	let reads = 0,
		posts = 0;
	globalThis.fetch = async (url) => {
		if (String(url) === "/api/billing/offer") {
			reads++;
			return Response.json(offer);
		}
		posts++;
		return checkout.promise;
	};
	const el = await mount();
	const label = plusButton(el).textContent;
	await act(async () => plusButton(el).click());
	Object.defineProperty(document, "visibilityState", {
		configurable: true,
		value: "hidden",
	});
	try {
		await act(async () =>
			document.dispatchEvent(new Event("visibilitychange")),
		);
		await act(async () =>
			checkout.resolve(
				Response.json({ url: "https://checkout.stripe.com/preserved" }),
			),
		);
		assert.notEqual(
			window.location.href,
			"https://checkout.stripe.com/preserved",
		);
		assert.equal(plusButton(el).textContent, label);
		assert.equal(plusButton(el).disabled, true);
		Reflect.deleteProperty(document, "visibilityState");
		await act(async () => {
			document.dispatchEvent(new Event("visibilitychange"));
			window.dispatchEvent(new Event("focus"));
		});
		assert.equal(window.location.href, "https://checkout.stripe.com/preserved");
		assert.equal(posts, 1);
		assert.equal(reads, 2);
	} finally {
		Reflect.deleteProperty(document, "visibilityState");
	}
});

test("a known replacement owner clears the old trial display even if its marker check fails", async () => {
	let owner = "owner";
	globalThis.fetch = async () =>
		Response.json({ ...offer, trialMode: "cardless", ownerUserId: owner });
	const el = await mount({}, (value) =>
		value.ownerUserId === "owner"
			? Response.json({ state: "ready", ownerUserId: owner, offer: value })
			: Response.json(
					{ state: "unavailable", ownerUserId: owner },
					{ status: 503 },
				),
	);
	assert.match(plusButton(el).textContent!, /Continue with/);
	owner = "other";
	await act(async () => window.dispatchEvent(new Event("focus")));
	assert.doesNotMatch(plusButton(el).textContent!, /trial/);
	assert.doesNotMatch(el.textContent!, /No automatic charge/);
});

test("a clicked pending offer check survives blur and focus for the same owner", async () => {
	const lookup = deferred<Response>();
	let reads = 0,
		posts = 0;
	globalThis.fetch = async (url) => {
		if (String(url) === "/api/billing/offer")
			return ++reads === 2 ? lookup.promise : Response.json(offer);
		posts++;
		return Response.json({
			url: "https://checkout.stripe.com/retained-choice",
		});
	};
	const el = await mount();
	await act(async () => window.dispatchEvent(new Event("focus")));
	await act(async () => plusButton(el).click());
	await act(async () => {
		window.dispatchEvent(new Event("blur"));
		window.dispatchEvent(new Event("focus"));
	});
	await act(async () => lookup.resolve(Response.json(offer)));
	assert.equal(
		window.location.href,
		"https://checkout.stripe.com/retained-choice",
	);
	assert.equal(posts, 1);
	assert.equal(el.querySelector('[role="alert"]'), null);
});

test("monthly selection is present in the initial pricing render without annual prices", () => {
	const html = renderToStaticMarkup(
		React.createElement<NonNullable<Parameters<typeof Pricing>[0]>>(Pricing, {
			initialPeriod: "monthly",
		}),
	);
	assert.match(html, /Monthly/);
	assert.doesNotMatch(html, /\$\d|€|R\$|Billed.*year/);
});

test("returning after an account change supersedes the initial pending lookup", async () => {
	const old = deferred<Response>();
	let reads = 0;
	globalThis.fetch = async () =>
		++reads === 1
			? old.promise
			: Response.json({ ...offer, ownerUserId: "other", action: "subscribe" });
	const el = await mount();
	await act(async () => {
		window.dispatchEvent(new Event("blur"));
		window.dispatchEvent(new Event("focus"));
	});
	await act(async () => old.resolve(Response.json(offer)));
	assert.equal(reads, 2);
	assert.match(plusButton(el).textContent!, /Subscribe to Plus/);
	assert.doesNotMatch(el.textContent!, /Continue with/);
});

test("expired availability disables stale trial and hosting promises without erasing prices", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
	let reads = 0;
	globalThis.fetch = async () =>
		++reads === 1
			? Response.json({
					...offer,
					paidHostingActive: false,
					hostingModel: "legacy",
					validForMs: 1000,
				})
			: new Promise<Response>(() => {});
	const el = await mount();
	assert.match(el.textContent!, /30 min/);
	await act(async () => t.mock.timers.tick(1000));
	assert.match(el.textContent!, /\$7\.99/);
	assert.match(plusButton(el).textContent!, /Continue with/);
	assert.doesNotMatch(el.textContent!, /30 min/);
	assert.equal(plusButton(el).disabled, false);
});

test("purchase immediately posts the displayed offer once without a second pricing request", async () => {
	const urls: string[] = [];
	const request: { body?: Record<string, unknown> } = {};
	const checkout = deferred<Response>();
	globalThis.fetch = async (url, init) => {
		urls.push(String(url));
		if (String(url) === "/api/billing/offer") return Response.json(offer);
		assert.equal(String(url), "/api/create-checkout-session");
		request.body = JSON.parse(String(init?.body));
		return checkout.promise;
	};
	const el = await mount();
	await act(async () => {
		plusButton(el).click();
		plusButton(el).click();
	});
	assert.deepEqual(urls, [
		"/api/billing/offer",
		"/api/create-checkout-session",
	]);
	assert.equal(request.body?.expectedOwnerUserId, "owner");
	assert.equal(request.body?.expectedTrialOffered, true);
	assert.deepEqual(request.body?.expectedPrice, {
		unitAmount: 499,
		currency: "usd",
	});
	checkout.resolve(
		Response.json({
			url: "https://checkout.stripe.com/test-pricing",
			kind: "checkout",
		}),
	);
	await act(async () => {});
	assert.equal(
		window.location.href,
		"https://checkout.stripe.com/test-pricing",
	);
});

test("periodic offer expiry does not discard an in-flight checkout response", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
	const checkout = deferred<Response>();
	globalThis.fetch = async (url) =>
		String(url) === "/api/billing/offer"
			? Response.json({ ...offer, validForMs: 1000 })
			: checkout.promise;
	const el = await mount();
	await act(async () => plusButton(el).click());
	await act(async () => t.mock.timers.tick(1000));
	checkout.resolve(
		Response.json({
			url: "https://checkout.stripe.com/test-pricing",
			kind: "checkout",
		}),
	);
	await act(async () => {});
	assert.equal(
		window.location.href,
		"https://checkout.stripe.com/test-pricing",
	);
});

test("an account change while checkout is pending cannot redirect the replacement account", async () => {
	let reads = 0;
	const checkout = deferred<Response>();
	globalThis.fetch = async (url) =>
		String(url) === "/api/billing/offer"
			? Response.json({
					...offer,
					ownerUserId: ++reads === 1 ? "owner" : "other",
				})
			: checkout.promise;
	const el = await mount();
	await act(async () => plusButton(el).click());
	await act(async () => window.dispatchEvent(new Event("focus")));
	checkout.resolve(
		Response.json({
			url: "https://checkout.stripe.com/old-account",
			kind: "checkout",
		}),
	);
	await act(async () => {});
	assert.equal(window.location.origin, "http://localhost");
});

function periodButton(el: HTMLElement, period: "Monthly" | "Yearly") {
	const button = [
		...el.querySelectorAll<HTMLButtonElement>(
			'[aria-label="Billing period"] button',
		),
	].find((entry) => entry.textContent?.startsWith(period));
	assert.ok(button);
	return button;
}

test("explicit annual selection stays yearly and submits the verified full yearly amount", async () => {
	const requests: Record<string, unknown>[] = [];
	globalThis.fetch = async (url, init) => {
		if (String(url) === "/api/billing/offer")
			return Response.json({ ...offer, yearlyPrices });
		requests.push(JSON.parse(String(init?.body)));
		return Response.json({ url: "https://checkout.stripe.com/yearly" });
	};
	const el = await mount({
		showPlanMatrix: true,
		initialPeriod: "yearly",
	});
	assert.equal(periodButton(el, "Yearly").getAttribute("aria-pressed"), "true");
	assert.doesNotMatch(el.textContent!, /−20%|months free|HOLIDAY DEAL/);
	assert.equal(el.querySelector(".pricing-plans__savings"), null);
	assert.match(el.textContent!, /\$4\.16/);
	assert.match(el.textContent!, /\$6\.66/);
	assert.deepEqual(Array.from(el.querySelectorAll(".pricing-plans__sale-price del"), e => e.textContent), ["$95.88", "$179.88"]);
	assert.equal(el.querySelector(".pricing-plans__sale-price .pricing-plans__amount")?.textContent, "$49.90");
	assert.match(
		el.textContent!,
		/3 days free, then \$49\.90\/year automatically/,
	);
	assert.match(el.textContent!, /\$79\.90\/year/);
	assert.doesNotMatch(el.textContent!, /preview|coming soon/i);
	await act(async () => plusButton(el).click());
	assert.equal(requests.length, 1);
	assert.equal(requests[0].billingPeriod, "yearly");
	assert.deepEqual(requests[0].expectedPrice, yearlyPrices.plus);
	assert.equal(window.location.href, "https://checkout.stripe.com/yearly");
});

test("published amounts remain visible without granting trial during an outage", async () => {
	globalThis.fetch = async () =>
		Response.json({ error: "unavailable", currency: "usd" }, { status: 503 });
	const el = await mount({});
	assert.match(el.textContent!, /\$7\.99/);
	await act(async () => periodButton(el, "Yearly").click());
	assert.match(el.textContent!, /\$95\.88/);
	assert.doesNotMatch(el.textContent!, /Continue with/);
	assert.equal(plusButton(el).disabled, false);
});

test("default monthly pricing uses verified prices and locks the period during checkout", async () => {
	const checkout = deferred<Response>();
	const requests: Record<string, unknown>[] = [];
	globalThis.fetch = async (url, init) => {
		if (String(url) === "/api/billing/offer")
			return Response.json({ ...offer, yearlyPrices });
		requests.push(JSON.parse(String(init?.body)));
		return checkout.promise;
	};
	const el = await mount({});
	assert.equal(periodButton(el, "Monthly").getAttribute("aria-pressed"), "true");
	assert.match(el.textContent!, /Card required/);
	await act(async () => plusButton(el).click());
	assert.ok(periodButton(el, "Yearly").disabled);
	await act(async () => periodButton(el, "Yearly").click());
	assert.equal(
		periodButton(el, "Monthly").getAttribute("aria-pressed"),
		"true",
	);
	assert.equal(requests.length, 1);
	assert.equal(requests[0].billingPeriod, "monthly");
	assert.deepEqual(requests[0].expectedPrice, offer.prices.plus);
	checkout.resolve(
		Response.json({ url: "https://checkout.stripe.com/monthly" }),
	);
	await act(async () => {});
	assert.equal(window.location.href, "https://checkout.stripe.com/monthly");
});

test("monthly sign-in carries the selected plan and period into checkout", async () => {
	globalThis.fetch = async () =>
		Response.json({
			...offer,
			yearlyPrices,
			ownerUserId: null,
			action: "sign_in",
		});
	const el = await mount({});
	const signIn = plusButton(el);
	assert.match(signIn.textContent!, /Choose Plus/);
	await act(async () => signIn.click());
	const next = new URL(window.location.href).searchParams.get("next");
	assert.equal(next, "/checkout?plan=plus&billing=monthly");
	assert.equal(new URL(window.location.href).pathname, "/login");
});

test("an existing subscriber can still open account management from yearly pricing", async () => {
	globalThis.fetch = async () =>
		Response.json({ ...offer, yearlyPrices, action: "manage" });
	const el = await mount({ initialPeriod: "yearly" });
	const manage = [...el.querySelectorAll("button")].find((button) =>
		button.textContent?.includes("Manage subscription"),
	);
	assert.ok(manage);
	await act(async () => manage.click());
	assert.equal(window.location.pathname, "/account/billing");
	assert.equal(window.location.search, "?manage=1");
});

test("losing annual availability does not silently submit a monthly checkout", async () => {
	let reads = 0;
	let checkout = 0;
	globalThis.fetch = async (url) => {
		if (String(url) !== "/api/billing/offer") {
			checkout++;
			throw Error("unexpected checkout");
		}
		return Response.json({
			...offer,
			yearlyPrices: ++reads === 1 ? yearlyPrices : null,
		});
	};
	const el = await mount({ initialPeriod: "yearly" });
	await act(async () => window.dispatchEvent(new Event("focus")));
	assert.equal(periodButton(el, "Yearly").getAttribute("aria-pressed"), "true");
	assert.equal(el.querySelector('[role="alert"]'), null);
	assert.match(el.textContent!, /\$95\.88/);
	const button = el.querySelector<HTMLButtonElement>(
		'[aria-labelledby="pricing-plus-title"] .pricing-plans__button',
	)!;
	assert.equal(button.disabled, false);
	await act(async () => button.click());
	assert.match(
		el.textContent!,
		/Checkout for this price is temporarily unavailable/,
	);
	assert.equal(checkout, 0);
});

test("a session that expires after choosing Pro still returns to monthly Pro checkout", async () => {
	globalThis.fetch = async (url) =>
		String(url) === "/api/billing/offer"
			? Response.json(offer)
			: Response.json({ loginUrl: "/login?next=%2F" }, { status: 401 });
	const el = await mount();
	await act(async () => periodButton(el, "Monthly").click());
	const pro = el.querySelector<HTMLButtonElement>(
		'[aria-describedby^="pricing-pro-terms"]',
	);
	assert.ok(pro);
	await act(async () => pro.click());
	assert.equal(
		new URL(window.location.href).searchParams.get("next"),
		"/checkout?plan=pro&billing=monthly",
	);
});

test("cardless pricing waits for browser verdict, then shows purchase without a failed free-trial click", async () => {
	const verdict = deferred<Response>();
	let mutations = 0;
	globalThis.fetch = async (url) => {
		if (String(url) !== "/api/billing/offer") mutations++;
		return Response.json({ ...offer, trialMode: "cardless" });
	};
	const el = await mount({}, () => verdict.promise);
	assert.doesNotMatch(el.textContent!, /Continue with/);
	verdict.resolve(
		Response.json({
			state: "ready",
			ownerUserId: "owner",
			offer: {
				...offer,
				action: "subscribe",
				trialMode: "cardless",
				trialAvailable: false,
			},
		}),
	);
	await act(async () => {});
	assert.match(plusButton(el).textContent!, /Subscribe to Plus/);
	assert.equal(mutations, 0);
});
test("cardless pricing cannot turn a marker lookup outage into a paid offer", async () => {
	globalThis.fetch = async () =>
		Response.json({ ...offer, trialMode: "cardless" });
	const el = await mount({}, () =>
		Response.json(
			{ state: "unavailable", ownerUserId: "owner" },
			{ status: 503 },
		),
	);
	assert.doesNotMatch(
		plusButton(el).textContent!,
		/Continue with|Subscribe to Plus/,
	);
	await act(async () => plusButton(el).click());
	assert.match(el.textContent!, /temporarily unavailable/);
});

test("a replaced account response cannot start a stale browser preflight", async () => {
	const old = deferred<Response>();
	let gets = 0;
	let preflights = 0;
	globalThis.fetch = async () =>
		++gets === 1
			? old.promise
			: Response.json({
					...offer,
					ownerUserId: "new-owner",
					action: "subscribe",
					trialAvailable: false,
					trialMode: "cardless",
				});
	const el = await mount({}, (value) => {
		preflights++;
		return Response.json({
			state: "ready",
			ownerUserId: value.ownerUserId,
			offer: value,
		});
	});
	await act(async () => {
		Object.defineProperty(document, "visibilityState", {
			configurable: true,
			value: "hidden",
		});
		document.dispatchEvent(new Event("visibilitychange"));
		Reflect.deleteProperty(document, "visibilityState");
		window.dispatchEvent(new Event("focus"));
	});
	await act(async () =>
		old.resolve(Response.json({ ...offer, trialMode: "cardless" })),
	);
	assert.equal(
		preflights,
		0,
		"retired account must not prepare or check browser markers",
	);
	assert.match(plusButton(el).textContent!, /Subscribe to Plus/);
});

for (const phase of ["proof", "response"] as const)
	test(`hiding pricing during ${phase} retires eligibility and a waiting checkout click`, async () => {
		const result = deferred<Response>();
		let requests = 0;
		let contexts = 0;
		let signal: AbortSignal | null | undefined;
		let reply: ((value: unknown) => void) | undefined;
		const originalChrome = Object.getOwnPropertyDescriptor(
			globalThis,
			"chrome",
		);
		Object.defineProperty(globalThis, "chrome", {
			configurable: true,
			value: {
				runtime: {
					sendMessage(
						_id: string,
						_message: unknown,
						callback: (value: unknown) => void,
					) {
						reply = callback;
					},
				},
			},
		});
		try {
			const cardless = { ...offer, trialMode: "cardless" };
			globalThis.fetch = async () => Response.json(cardless);
			const el = await mount(
				{},
				(_value, init) => {
					requests++;
					signal = init?.signal;
					return result.promise;
				},
				(_value, init) => {
					contexts++;
					signal = init?.signal;
					return Response.json({
						state: "ready",
						ownerUserId: offer.ownerUserId,
						extensionId: phase === "proof" ? "a".repeat(32) : null,
						challenge: "a".repeat(180) + "." + "b".repeat(43),
					});
				},
			);
			assert.equal(contexts, 1);
			if (phase === "proof") assert.ok(reply);
			else assert.equal(requests, 1);
			await act(async () => plusButton(el).click());
			await act(async () => {
				{
					Object.defineProperty(document, "visibilityState", {
						configurable: true,
						value: "hidden",
					});
					document.dispatchEvent(new Event("visibilitychange"));
				}
			});
			assert.equal(
				signal?.aborted,
				true,
				"leaving pricing immediately aborts the check",
			);
			await act(async () => {
				reply?.({ unavailable: true });
				result.resolve(
					Response.json({
						state: "ready",
						ownerUserId: offer.ownerUserId,
						offer: cardless,
					}),
				);
			});
			assert.equal(requests, phase === "proof" ? 0 : 1);
			assert.doesNotMatch(
				el.textContent!,
				/Continue with|No card required/i,
			);
			assert.equal(window.location.pathname, "/pricing");
			Reflect.deleteProperty(document, "visibilityState");
			await act(async () => window.dispatchEvent(new Event("focus")));
			assert.equal(contexts, 2, "returning starts a fresh check");
		} finally {
			Reflect.deleteProperty(document, "visibilityState");
			if (originalChrome)
				Object.defineProperty(globalThis, "chrome", originalChrome);
			else Reflect.deleteProperty(globalThis, "chrome");
		}
	});

test("explicit Free20 offer paints daily hosting while retired trials stay absent", async () => {
	globalThis.fetch = async () =>
		Response.json({
			...offer,
			hostingModel: "daily_free20",
			trialAvailable: false,
			action: "subscribe",
		});
	const el = await mount({ showPlanMatrix: true });
	const free = el.querySelector('[aria-labelledby="pricing-free-title"]')!;
	assert.match(free.textContent!, /30 free minutes every day/);
	assert.match(free.textContent!, /4 cameras & 4 mics/);
	assert.doesNotMatch(
		free.textContent!,
		/Creating rooms.*require Plus|30 min|trial host/,
	);
	assert.doesNotMatch(el.textContent!, /3.day free trial|Try 3 days free/);
	assert.match(el.textContent!, /30 min\/day/);
});

test("Free20 catalog survives offer expiry but an expired checkout still needs verification", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
	let reads = 0;
	let posts = 0;
	globalThis.fetch = async (_url, init) => {
		if (init?.method === "POST") posts++;
		if (++reads > 1) throw new Error("offline");
		return Response.json({
			...offer,
			hostingModel: "daily_free20",
			trialAvailable: false,
			action: "subscribe",
			validForMs: 1000,
		});
	};
	const el = await mount({ showPlanMatrix: true });
	const free = el.querySelector('[aria-labelledby="pricing-free-title"]')!;
	const before = free.innerHTML;
	const table = el.querySelector("table")!.innerHTML;
	await act(async () => t.mock.timers.tick(1000));
	assert.equal(reads, 1, "catalog stability must not introduce polling");
	assert.equal(
		free.innerHTML,
		before,
		"public plan details survive personal offer expiry",
	);
	assert.equal(el.querySelector("table")!.innerHTML, table);
	await act(async () => plusButton(el).click());
	assert.equal(reads, 2, "checkout rechecks its expired authority");
	assert.equal(
		posts,
		0,
		"visible catalog does not authorize checkout during an outage",
	);
	assert.equal(free.innerHTML, before);
});

test("Free20 catalog stays in place during focus refresh and account replacement", async () => {
	const pending = deferred<Response>();
	let reads = 0;
	globalThis.fetch = async () =>
		++reads === 1
			? Response.json({
					...offer,
					hostingModel: "daily_free20",
					trialAvailable: false,
					action: "manage",
				})
			: pending.promise;
	const el = await mount({ showPlanMatrix: true });
	const free = el.querySelector('[aria-labelledby="pricing-free-title"]')!;
	const before = free.innerHTML;
	try {
		Object.defineProperty(document, "visibilityState", {
			value: "hidden",
			configurable: true,
		});
		await act(async () =>
			document.dispatchEvent(new Event("visibilitychange")),
		);
		assert.equal(free.innerHTML, before);
		Reflect.deleteProperty(document, "visibilityState");
		await act(async () => window.dispatchEvent(new Event("focus")));
		assert.equal(
			free.innerHTML,
			before,
			"keep the public catalog while the account check is pending",
		);
		await act(async () =>
			pending.resolve(
				Response.json({
					...offer,
					ownerUserId: "new-owner",
					hostingModel: "daily_free20",
					trialAvailable: false,
					action: "subscribe",
				}),
			),
		);
		assert.equal(free.innerHTML, before);
		assert.match(plusButton(el).textContent!, /Subscribe to Plus/);
	} finally {
		Reflect.deleteProperty(document, "visibilityState");
	}
});

test("a confirmed hosting-policy change replaces the Free20 catalog", async () => {
	let free20 = true;
	globalThis.fetch = async () =>
		Response.json({
			...offer,
			hostingModel: free20 ? "daily_free20" : "paid_hosting",
			trialAvailable: false,
			action: "subscribe",
		});
	const el = await mount();
	const free = el.querySelector('[aria-labelledby="pricing-free-title"]')!;
	assert.match(free.textContent!, /30/);
	free20 = false;
	await act(async () => window.dispatchEvent(new Event("focus")));
	assert.doesNotMatch(free.textContent!, /30/);
	assert.match(free.textContent!, /Join friends/);
});

test("German cards and limits can display the same USD checkout outside the euro area", async () => {
	globalThis.fetch = async () => Response.json({ ...offer, ownerUserId: null, action: "sign_in" });
	const page = await mount({ showPlanMatrix: true }, undefined, undefined, "de");
	assert.match(page.textContent!, /WEIHNACHTSANGEBOT/);
	assert.match(page.textContent!, /4,99\s*\$/);
	assert.match(page.textContent!, /Tarife im Überblick/);
	assert.match(page.textContent!, /Kameras gleichzeitig/);
	assert.doesNotMatch(page.textContent!, /No daily limit|Up to |Watch together|Join only|Check availability|Host’s plan|HOLIDAY DEAL/);
	assert.equal(page.querySelector('a[href^="/pricing"]'), null);
});
