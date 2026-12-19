import test from "node:test";
import assert from "node:assert/strict";
import {
	browserLanguage,
	languages,
	supportedLanguages,
	pathLanguage,
	language,
	brazilPaths,
	preferenceCookie,
	visitCookie,
} from "./site";
import { languages as extensionLanguages, resolveLocale } from "../../../extension/src/i18n/locale";
import { requestLanguageFromHeaders } from "./server";
import { catalogs, translator } from "./messages";
import { localizedHref, localizedPaths, switchPath } from "../hreflang";
import { brazilMetadata } from "./pt-metadata";
import { staticPathsToSitemapEntries } from "../sitemap-discovery";
import { emailCodeMessage } from "../anidachi-auth/email-login-mail";
import { installLinkEmail } from "../install-link-email";
import { de as germanRoom } from "../../../extension/src/i18n/de/room";
import { fr as frenchRoom } from "../../../extension/src/i18n/fr/room";
import { fr as frenchHistory } from "../../../extension/src/i18n/fr/history";
import { it as italianRoom } from "../../../extension/src/i18n/it/room";
import { it as italianHistory } from "../../../extension/src/i18n/it/history";
import { italianMetadata } from "./it-metadata";
import { ko as koreanRoom } from "../../../extension/src/i18n/ko/room";
import { ko as koreanHistory } from "../../../extension/src/i18n/ko/history";
import { koreanMetadata } from "./ko-metadata";
import { homePlatformList } from "../home-platforms";
import { frenchMetadata } from "./fr-metadata";
import { es as spanishRoom } from "../../../extension/src/i18n/es/room";
import { es as spanishHistory } from "../../../extension/src/i18n/es/history";
import { spanishMetadata } from "./es-metadata";
import { de as germanHistory } from "../../../extension/src/i18n/de/history";
import { formatMonthlyPrice, subscriptionDateLabel, subscriptionStatusLabel } from "../billing-view";
import { getLoginContext } from "../login-context";

test("French help matches the controls and localized links retain the visitor's context", () => {
	const tr = translator("fr");
	assert.ok(tr("Click the AniDachi capsule. If playback is blocked, click Resume sync.").includes(frenchRoom.resumeSync));
	assert.ok(tr("Turn on Allow recording in AniDachi, then start watching. Your progress will appear here.").includes(frenchHistory.save));
	assert.equal(switchPath("/de/preise", "?billing=monthly", "#plus", "fr"), "/fr/tarifs?billing=monthly#plus");
	assert.equal(switchPath("/extension", "?welcome=1", "#using", "fr"), "/extension?welcome=1&lang=fr#using");
	assert.equal(switchPath("/login", "?next=%2Froom%2Fa", "", "fr"), "/login?next=%2Froom%2Fa&lang=fr");
	assert.deepEqual(frenchMetadata("/extension", "Installer AniDachi", "Guide").title, { absolute: "Installer AniDachi" });
	assert.equal(frenchMetadata("/pricing", "Tarifs", "Offres").alternates?.canonical, "/fr/tarifs");
});

test("Spanish help matches the controls and localized links retain the visitor's context", () => {
	const tr = translator("es");
	assert.ok(tr("Click the AniDachi capsule. If playback is blocked, click Resume sync.").includes(spanishRoom.resumeSync));
	assert.ok(tr("Turn on Allow recording in AniDachi, then start watching. Your progress will appear here.").includes(spanishHistory.save));
	assert.equal(switchPath("/de/preise", "?billing=monthly", "#plus", "es"), "/es/precios?billing=monthly#plus");
	assert.equal(switchPath("/extension", "?welcome=1", "#using", "es"), "/extension?welcome=1&lang=es#using");
	assert.equal(switchPath("/login", "?next=%2Froom%2Fa", "", "es"), "/login?next=%2Froom%2Fa&lang=es");
	assert.deepEqual(spanishMetadata("/extension", "Instala AniDachi", "Guía").title, { absolute: "Instala AniDachi" });
	assert.equal(spanishMetadata("/pricing", "Precios", "Planes").alternates?.canonical, "/es/precios");
});

test("German help names the actual controls in the extension", () => {
	const tr = translator("de");
	assert.ok(tr("Click the AniDachi capsule. If playback is blocked, click Resume sync.").includes(germanRoom.resumeSync));
	assert.ok(tr("Turn on Allow recording in AniDachi, then start watching. Your progress will appear here.").includes(germanHistory.save));
});

test("subscription labels follow the selected language, including uncommon statuses", () => {
	const subscription = {
		id: "test", planCode: "plus", status: "past_due", currentPeriodEnd: null,
		cancelAtPeriodEnd: false, canCancel: false,
	} as const;
	const status = subscriptionStatusLabel(subscription);
	assert.equal(translator("en")(status), "Payment overdue");
	assert.equal(translator("de")(status), "Zahlung überfällig");
	assert.equal(translator("pt-BR")(status), "Pagamento em atraso");
	assert.equal(translator("de")(subscriptionDateLabel(subscription)), "Abrechnungszeitraum endet");
	assert.equal(translator("de")(subscriptionStatusLabel({ ...subscription, status: "new" })), "Status nicht verfügbar");
});

test("the website and extension agree on supported languages and personal destinations", () => {
	assert.deepEqual(Object.keys(extensionLanguages).sort(), [...supportedLanguages].sort());
	for (const locale of supportedLanguages) {
		const { name, pricing, install } = extensionLanguages[locale];
		assert.equal(name, languages[locale]);
		assert.equal(localizedPaths("/pricing")[locale], pricing);
		assert.equal(localizedPaths("/extension")[locale], install);
		assert.equal(pathLanguage(pricing), locale);
		assert.equal(pathLanguage(install), locale);
	}
});
test("browser locale detection agrees with the extension for a single language", () => {
	for (const tag of ["ko-KR", "KO_kr", "en-GB", "de-CH", "fr-CA", "es-419", "pt-BR", "PT_br", "pt-PT", "pt", "pt-AO", "it", "IT_ch", "it-IT", "sv"]) {
		assert.equal(browserLanguage(tag), resolveLocale("auto", tag), tag);
	}
});
test("visitor override, own account, remembered choice, then supported browser language", () => {
	const h = new Headers({ "accept-language": "ja,pt-BR;q=0.8,de;q=0.4" });
	assert.equal(requestLanguageFromHeaders(h), "pt-BR");
	h.set("cookie", preferenceCookie + "=en");
	assert.equal(requestLanguageFromHeaders(h), "en");
	assert.equal(requestLanguageFromHeaders(h, "de"), "de");
	h.set("cookie", preferenceCookie + "=en; " + visitCookie + "=pt-BR");
	assert.equal(requestLanguageFromHeaders(h, "de"), "pt-BR");
	assert.equal(browserLanguage("pt;q=0,de-AT"), "de");
	for (const tag of ["pt-PT", "pt", "pt-AO", "pt-PT,pt;q=0.9,en;q=0.8"]) {
		assert.equal(browserLanguage(tag), "en");
	}
	assert.equal(browserLanguage("pt-PT,es-MX;q=0.9"), "es");
	assert.equal(browserLanguage("PT_br"), "pt-BR");
	for (const tag of ["de-DE", "de-AT", "de-CH", "DE_ch"]) {
		assert.equal(browserLanguage(tag), "de");
	}
	for (const tag of ["es", "es-MX", "ES_ar", "es-419", "es-ES"]) {
		assert.equal(browserLanguage(tag), "es");
	}
	for (const tag of ["fr", "fr-CA", "fr-BE", "FR_fr", "fr-CH"]) {
		assert.equal(browserLanguage(tag), "fr");
	}
	assert.equal(browserLanguage("fr;q=0,es"), "es");
	assert.equal(browserLanguage("es;q=0,de"), "de");
	assert.equal(browserLanguage("it,ja"), "it");
	assert.equal(browserLanguage("it;q=0,de"), "de");
	assert.equal(browserLanguage("ja,nl"), "en");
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
test("public install, personal checkout return and picker links retain the right context", () => {
	assert.equal(switchPath("/extension", "", "#using", "de"), "/de/erweiterung#using");
	assert.equal(switchPath("/extension", "?welcome=1", "#using", "de"), "/extension?welcome=1&lang=de#using");
	assert.equal(localizedHref("/extension?welcome=1", "de"), "/extension?welcome=1");
	assert.equal(switchPath("/de/tools/zufallsanime", "", "#pick=t123&veto=t234", "en"), "/tools/random-anime-generator#pick=t123&veto=t234");
});
test("every Brazilian page has a self canonical and reciprocal English and sitemap links", () => {
	for (const [en, pt] of Object.entries(brazilPaths)) {
		const m = brazilMetadata(en, "Title", "Description");
		assert.equal(m.alternates?.canonical, pt);
		assert.equal(localizedPaths(en)["pt-BR"], pt);
		assert.equal(m.alternates?.languages?.en, en);
		assert.equal(m.alternates?.languages?.["x-default"], en);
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
	const slots = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort();
	const ids = [...new Set(Object.values(catalogs).flatMap(Object.keys))].sort();
	for (const [lang, catalog] of Object.entries(catalogs)) {
		assert.deepEqual(Object.keys(catalog).sort(), ids, lang);
		for (const [id, text] of Object.entries(catalog)) {
			assert.ok(text.trim(), id);
			assert.deepEqual(slots(text), slots(id), id);
		}
	}
	assert.equal(translator("de")("Edit {0}", "$& {1}").includes("$& {1}"), true);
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
	const french = emailCodeMessage("001237", "fr");
	for (const content of [french.html, french.text]) {
		assert.match(content, /001237/);
		assert.match(content, /10 minutes/);
		assert.match(content, /Ne partage jamais/);
	}
	assert.match(installLinkEmail("fr").text, /Installer AniDachi/);
	const spanish = emailCodeMessage("001237", "es");
	for (const text of [spanish.text, spanish.html]) {
		assert.match(text, /001237/);
		assert.match(text, /10 minutos/);
		assert.match(text, /Nunca compartas/);
	}
	assert.match(installLinkEmail("es").text, /Instalar AniDachi/);
	const german = emailCodeMessage("001237", "de");
	for (const content of [german.html, german.text]) {
		assert.match(content, /001237/);
		assert.match(content, /10 Minuten/);
	}
	assert.match(installLinkEmail("de").text, /chromewebstore.google.com/);
	assert.match(installLinkEmail("pt-BR").html, /Instalar o AniDachi/);
	assert.match(installLinkEmail("pt-BR").text, /chromewebstore.google.com/);
});

test("Korean choices, help, personal links and transactional emails agree", () => {
	for (const tag of ["ko", "ko-KR", "KO_kr"]) assert.equal(browserLanguage(tag), "ko");
	assert.equal(browserLanguage("ko;q=0,fr-CA"), "fr");
	assert.equal(requestLanguageFromHeaders(new Headers({ "accept-language": "fr" }), "ko"), "ko");
	assert.equal(switchPath("/fr/tarifs", "?billing=monthly", "#plus", "ko"), "/ko/pricing?billing=monthly#plus");
	assert.equal(switchPath("/extension", "?welcome=1", "#using", "ko"), "/extension?welcome=1&lang=ko#using");
	assert.equal(switchPath("/room-code", "?code=001234", "", "ko"), "/room-code?code=001234&lang=ko");
	assert.equal(koreanMetadata("/pricing", "요금제", "요금제 비교").alternates?.canonical, "/ko/pricing");
	const tr = translator("ko");
	assert.equal(tr("{0} friends", 5), "친구 5명");
	assert.equal(tr("Up to {0} friends", 5), "친구 최대 5명");
	assert.equal(tr("{0} groups", 2), "그룹 2개");
	assert.equal(translator("de")("{0} groups", 2), "2 Gruppen");
	assert.ok(tr("Click the AniDachi capsule. If playback is blocked, click Resume sync.").includes(koreanRoom.resumeSync));
	// HBO Max and Hulu aren't sold in South Korea, and Koreans search brands in Hangul.
	assert.equal(homePlatformList("ko"), "넷플릭스, 크런치롤, 유튜브, 디즈니+, Prime Video");
	assert.ok(tr("Turn on Allow recording in AniDachi, then start watching. Your progress will appear here.").includes(koreanHistory.save));
	const mail = emailCodeMessage("001237", "ko");
	for (const body of [mail.html, mail.text]) {
		assert.match(body, /001237/);
		assert.match(body, /10분/);
		assert.match(body, /절대/);
	}
	assert.match(installLinkEmail("ko").text, /AniDachi 설치/);
});

test("Italian keeps personal links, pricing, help labels and email codes in sync", () => {
	for (const tag of ["it", "it-IT", "IT_ch"]) assert.equal(browserLanguage(tag), "it");
	assert.equal(browserLanguage("it;q=0,fr-CA"), "fr");
	assert.equal(requestLanguageFromHeaders(new Headers({ "accept-language": "de" }), "it"), "it");
	assert.equal(switchPath("/ko/pricing", "?billing=yearly", "#plus", "it"), "/it/prezzi?billing=yearly#plus");
	assert.equal(switchPath("/extension", "?welcome=1", "#using", "it"), "/extension?welcome=1&lang=it#using");
	assert.equal(switchPath("/room-code", "?code=001234", "", "it"), "/room-code?code=001234&lang=it");
	assert.equal(italianMetadata("/pricing", "Prezzi", "Prezzi").alternates?.canonical, "/it/prezzi");
	const tr = translator("it");
	assert.equal(tr("{0} friend", 1), "1 amico");
	assert.equal(tr("Up to {0} friends", 5), "Fino a 5 amici");
	assert.equal(tr("{0} groups", 2), "2 gruppi");
	assert.ok(tr("Click the AniDachi capsule. If playback is blocked, click Resume sync.").includes(italianRoom.resumeSync));
	assert.ok(tr("Turn on Allow recording in AniDachi, then start watching. Your progress will appear here.").includes(italianHistory.save));
	const mail = emailCodeMessage("001237", "it");
	for (const body of [mail.html, mail.text]) {
		assert.match(body, /001237/);
		assert.match(body, /10 minuti/);
		assert.match(body, /Non condividerlo/);
	}
	assert.match(installLinkEmail("it").text, /Installa AniDachi/);
});
