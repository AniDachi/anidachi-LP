import { describe, expect, it, vi } from "vitest";
import { defineMessages, resolveLocale } from "../src/i18n/locale";
import { friendsText } from "../src/i18n/friends";
import { historyText } from "../src/i18n/history";
import { notificationsText } from "../src/i18n/notifications";
import { popupText } from "../src/i18n/popup";
import { settingsText } from "../src/i18n/settings";
import { roomText } from "../src/i18n/room";

describe("extension language", () => {
	const both = ["en", "pt-BR"] as const;

	it("enables Brazilian Portuguese and keeps English for unsupported languages", () => {
		expect(resolveLocale("auto", "pt-BR")).toBe("pt-BR");
		expect(resolveLocale("pt-BR", "en")).toBe("pt-BR");
	});

	it("recognizes Chrome locale spellings and respects an explicit choice", () => {
		expect(resolveLocale("auto", "PT_br", both)).toBe("pt-BR");
		expect(resolveLocale("auto", "pt-BR", both)).toBe("pt-BR");
		expect(resolveLocale("en", "pt-BR", both)).toBe("en");
		expect(resolveLocale("pt-BR", "en-US", both)).toBe("pt-BR");
		for (const language of ["pt-PT", "de", "", "en-US"]) {
			expect(resolveLocale("auto", language, both)).toBe("en");
		}
	});

	it("does not read a browser extension language in website previews", async () => {
		const getUILanguage = vi.fn(() => "pt-BR");
		vi.resetModules();
		vi.stubGlobal("chrome", { i18n: { getUILanguage } });
		try {
			expect((await import("../src/i18n/locale")).currentLocale()).toBe("en");
			expect(getUILanguage).not.toHaveBeenCalled();
		} finally {
			vi.unstubAllGlobals();
			vi.resetModules();
		}
	});

	it("loads even when the browser API is unavailable during extension preparation", async () => {
		vi.resetModules();
		vi.stubGlobal("chrome", { runtime: { id: "test" }, i18n: { getUILanguage() { throw new Error("Unavailable"); } } });
		try {
			expect((await import("../src/i18n/locale")).currentLocale()).toBe("en");
		} finally {
			vi.unstubAllGlobals();
			vi.resetModules();
		}
	});

	it("checks translated keys and parameters and keeps a runtime fallback", () => {
		const en = { join: "Join", count: (n: number) => `${n} people` };
		const messages = defineMessages(en, {
			it: { join: "Entra", count: (n) => String(n) },
			ko: { join: "참여", count: (n) => String(n) },
			fr: { join: "Rejoindre", count: (n) => String(n) },
			es: { join: "Unirme", count: (n) => String(n) },
			de: { join: "Beitreten", count: (n) => String(n) },
			"pt-BR": { join: "Entrar", count: (n) => `Pessoas: ${n}` },
		});
		expect(messages("pt-BR").count(2)).toBe("Pessoas: 2");
		expect(messages().join).toBe("Join");
		// @ts-expect-error Missing enabled domains are rejected even though runtime falls back.
		expect(defineMessages(en, {})("pt-BR")).toBe(en);
		// @ts-expect-error A shipped translation must supply every English key.
		const incomplete = defineMessages(en, { de: en, es: en, fr: en, it: en, ko: en, "pt-BR": { join: "Entrar" } });
		expect(incomplete("pt-BR").count(3)).toBe("3 people");
		// @ts-expect-error Formatters must accept the same arguments.
		defineMessages(en, { de: en, es: en, fr: en, it: en, ko: en, "pt-BR": { join: "Entrar", count: (n: string) => n } });
	});

	it("preserves names, leading zeroes, and English count and time labels", () => {
		expect(notificationsText().together("João & 李")).toBe("João & 李 invited you to watch together");
		expect(roomText().copyDigits("001 023")).toBe("Copy room code 001 023");
		expect(popupText().unread("Inbox", 1)).toBe("Inbox, 1 unread invitation");
		expect(popupText().unread("Inbox", 2)).toBe("Inbox, 2 unread invitations");
		expect(friendsText().memberCount(1)).toBe("1 member");
		expect(historyText().duration(0)).toBe("<1 min");
		expect(historyText().duration(60)).toBe("1 h");
		expect(historyText().duration(98)).toBe("1 h 38 min");
	});
});

it("describes diagnostic export modes in the selected language", () => {
	for (const locale of ["de", "es", "fr", "it", "ko", "pt-BR"] as const) {
		const copy = settingsText(locale);
		expect(copy.diagnostics("light")).not.toBe(copy.diagnostics("full"));
		for (const mode of ["light", "full"]) {
			expect(copy.saving(mode)).toContain(copy.diagnostics(mode));
			expect(copy.saving(mode)).not.toMatch(/\b(light|full)\b/i);
		}
	}
});

it("recognizes regional German, respecting manual choices and unrelated browser settings", () => {
	for (const lang of ["de", "de-DE", "de_AT", "DE-ch"]) {
		expect(resolveLocale("auto", lang)).toBe("de");
		expect(resolveLocale("en", lang)).toBe("en");
	}
	expect(resolveLocale("de", "pt-BR")).toBe("de");
	expect(resolveLocale("auto", "pt-PT")).toBe("en");
	expect(roomText("de").copyDigits("001 023")).toBe("Raumcode 001 023 kopieren");
	expect(notificationsText("de").together("João & 李")).toBe("João & 李 lädt dich zum gemeinsamen Schauen ein");
	expect(friendsText("de").memberCount(1)).toBe("1 Mitglied");
	expect(friendsText("de").memberCount(2)).toBe("2 Mitglieder");
	expect(historyText("de").duration(98)).toBe("1 Std. 38 Min.");
});

it("shares one Spanish catalog across regions without changing invite codes or names", () => {
	for (const lang of ["es", "es-ES", "es_MX", "es-419", "ES-ar"]) {
		expect(resolveLocale("auto", lang)).toBe("es");
		expect(resolveLocale("de", lang)).toBe("de");
	}
	expect(resolveLocale("es", "pt-BR")).toBe("es");
	expect(roomText("es").copyDigits("001 023")).toBe("Copiar código de sala 001 023");
	expect(notificationsText("es").together("João & 李")).toContain("João & 李");
	expect(friendsText("es").friendCount(1)).toBe("1 amigo");
	expect(friendsText("es").friendCount(2)).toBe("2 amigos");
	expect(historyText("es").duration(98)).toBe("1 h 38 min");
});

it("uses French across regions and preserves manual choices, names and leading zeroes", () => {
	for (const tag of ["fr", "fr-FR", "FR_ca", "fr-BE", "fr-CH"]) {
		expect(resolveLocale("auto", tag)).toBe("fr");
		expect(resolveLocale("es", tag)).toBe("es");
	}
	expect(resolveLocale("fr", "en-US")).toBe("fr");
	expect(roomText("fr").copyDigits("001 023")).toBe("Copier le code du salon 001 023");
	expect(notificationsText("fr").together("Zoé & 李")).toContain("Zoé & 李");
	expect(friendsText("fr").friendCount(1)).toBe("1 ami");
	expect(friendsText("fr").friendCount(2)).toBe("2 amis");
	expect(historyText("fr").duration(98)).toBe("1 h 38 min");
});

it("uses Korean consistently for regional settings, names, counters and room codes", () => {
	for (const tag of ["ko", "ko-KR", "KO_kr"]) {
		expect(resolveLocale("auto", tag)).toBe("ko");
		expect(resolveLocale("es", tag)).toBe("es");
	}
	expect(resolveLocale("ko", "en-US")).toBe("ko");
	expect(roomText("ko").copyDigits("001 023")).toBe("방 코드 001 023 복사");
	expect(notificationsText("ko").together("지민 & Zoé")).toContain("지민 & Zoé");
	expect(friendsText("ko").friendCount(2)).toBe("친구 2명");
	expect(historyText("ko").duration(98)).toBe("1시간 38분");
	expect(historyText("ko").duration(60)).toBe("1시간");
});

it("resolves Italian variants and preserves room codes, names and counts", () => {
	for (const tag of ["it", "it-IT", "IT_ch"]) expect(resolveLocale("auto", tag)).toBe("it");
	expect(resolveLocale("it", "de-DE")).toBe("it");
	expect(roomText("it").copyDigits("001 023")).toBe("Copia codice stanza 001 023");
	expect(notificationsText("it").together("Nicolò & Zoé")).toContain("Nicolò & Zoé");
	expect(friendsText("it").friendCount(1)).toBe("1 amico");
	expect(friendsText("it").friendCount(2)).toBe("2 amici");
	expect(historyText("it").duration(98)).toBe("1 h 38 min");
});
