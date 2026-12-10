import test from "node:test";
import assert from "node:assert/strict";
import {
	browserLanguage,
	language,
	brazilPaths,
	preferenceCookie,
	visitCookie,
} from "./site";
import { requestLanguageFromHeaders } from "./server";
import { translator } from "./messages";
import catalog from "./catalog.json";
import { localizedPaths, switchPath } from "../hreflang";
import { brazilMetadata } from "./pt-metadata";
import { staticPathsToSitemapEntries } from "../sitemap-discovery";
import { emailCodeMessage } from "../anidachi-auth/email-login-mail";
import { installLinkEmail } from "../install-link-email";
import { formatMonthlyPrice } from "../billing-view";
import { getLoginContext } from "../login-context";

test("visitor override, own account, remembered choice, then supported browser language", () => {
	const h = new Headers({ "accept-language": "es,pt-BR;q=0.8,de;q=0.4" });
	assert.equal(requestLanguageFromHeaders(h), "pt-BR");
	h.set("cookie", preferenceCookie + "=en");
	assert.equal(requestLanguageFromHeaders(h), "en");
	assert.equal(requestLanguageFromHeaders(h, "de"), "de");
	h.set("cookie", preferenceCookie + "=en; " + visitCookie + "=pt-BR");
	assert.equal(requestLanguageFromHeaders(h, "de"), "pt-BR");
	assert.equal(browserLanguage("pt;q=0,de-AT"), "de");
	assert.equal(browserLanguage("fr,ja"), "en");
	assert.equal(language("pt-br"), "pt-BR");
	assert.equal(language("__proto__"), undefined);
});
test("switch equivalent pages, preserve private context, never forward a secret to an unrelated home", () => {
	assert.equal(
		switchPath("/de/preise", "?utm_source=test", "#plus", "pt-BR"),
		"/pt-br/planos?utm_source=test#plus",
	);
	assert.equal(switchPath("/pt-br/extensao", "", "", "en"), "/extension");
	assert.equal(
		switchPath("/login", "?next=%2Froom%2Fa", "#x", "pt-BR"),
		"/login?next=%2Froom%2Fa&lang=pt-BR#x",
	);
	assert.equal(switchPath("/other", "?token=private", "#x", "pt-BR"), "/pt-br");
});
test("every Brazilian page has a self canonical and reciprocal English and sitemap links", () => {
	for (const [en, pt] of Object.entries(brazilPaths)) {
		const m = brazilMetadata(en, "Title", "Description");
		assert.equal(m.alternates?.canonical, pt);
		assert.equal(m.alternates?.languages?.en, en);
		assert.equal(m.alternates?.languages?.["x-default"], en);
		assert.equal(localizedPaths(en)["pt-BR"], pt);
		for (const item of staticPathsToSitemapEntries(
			"https://example.org",
			[pt, en],
			() => null,
		)) {
			assert.equal(
				item.alternates?.languages?.["pt-BR"],
				"https://example.org" + pt,
			);
			assert.equal(item.alternates?.languages?.en, "https://example.org" + en);
		}
	}
});
test("catalog preserves placeholders, including repeated or user supplied text", () => {
	const slots = (s: string) => [...new Set(s.match(/\{\d+\}/g) ?? [])].sort();
	for (const [id, pair] of Object.entries(catalog)) {
		assert.equal(pair.length, 2);
		for (const text of pair) {
			assert.ok(text.trim(), id);
			assert.deepEqual(slots(text), slots(id), id);
		}
	}
	const tr = translator("pt-BR");
	assert.equal(tr("Edit {0}", "$& {1}"), "Editar $& {1}");
	assert.match(getLoginContext("/account", {}, tr).headline, /conta/);
	assert.match(
		formatMonthlyPrice({ currency: "usd", unitAmount: 499 }, "pt-BR"),
		/US\$\s*4,99/,
	);
});
test("localized transactional messages retain expiry, validated code and the store destination", () => {
	const mail = emailCodeMessage("001237", "pt-BR");
	for (const text of [mail.text, mail.html]) {
		assert.match(text, /001237/);
		assert.match(text, /10 minutos/);
		assert.match(text, /Nunca compartilhe/);
	}
	assert.throws(() => emailCodeMessage("<html>", "pt-BR"));
	assert.match(emailCodeMessage("123456", "de").html, /10 Minuten/);
	assert.match(installLinkEmail("pt-BR").html, /Instalar o AniDachi/);
	assert.match(installLinkEmail("pt-BR").text, /chromewebstore.google.com/);
});
