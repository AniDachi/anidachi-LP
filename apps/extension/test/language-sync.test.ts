import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidElement } from "react";
import { chatText } from "../src/i18n/chat";
import { ptBR as chat } from "../src/i18n/pt-BR/chat";
import { de as deChat } from "../src/i18n/de/chat";
import { errorsText } from "../src/i18n/errors";
import { ptBR as errors } from "../src/i18n/pt-BR/errors";
import { de as deErrors } from "../src/i18n/de/errors";
import { friendsText } from "../src/i18n/friends";
import { ptBR as friends } from "../src/i18n/pt-BR/friends";
import { de as deFriends } from "../src/i18n/de/friends";
import { historyText } from "../src/i18n/history";
import { ptBR as history } from "../src/i18n/pt-BR/history";
import { de as deHistory } from "../src/i18n/de/history";
import { inboxText } from "../src/i18n/inbox";
import { ptBR as inbox } from "../src/i18n/pt-BR/inbox";
import { de as deInbox } from "../src/i18n/de/inbox";
import { mediaText } from "../src/i18n/media";
import { ptBR as media } from "../src/i18n/pt-BR/media";
import { de as deMedia } from "../src/i18n/de/media";
import { notificationsText } from "../src/i18n/notifications";
import { ptBR as notifications } from "../src/i18n/pt-BR/notifications";
import { de as deNotifications } from "../src/i18n/de/notifications";
import { popupText } from "../src/i18n/popup";
import { ptBR as popup } from "../src/i18n/pt-BR/popup";
import { de as dePopup } from "../src/i18n/de/popup";
import { primeText } from "../src/i18n/prime";
import { ptBR as prime } from "../src/i18n/pt-BR/prime";
import { de as dePrime } from "../src/i18n/de/prime";
import { quotaText } from "../src/i18n/quota";
import { ptBR as quota } from "../src/i18n/pt-BR/quota";
import { de as deQuota } from "../src/i18n/de/quota";
import { richText } from "../src/i18n/rich";
import { ptBR as rich } from "../src/i18n/pt-BR/rich";
import { de as deRich } from "../src/i18n/de/rich";
import { roomText } from "../src/i18n/room";
import { ptBR as room } from "../src/i18n/pt-BR/room";
import { de as deRoom } from "../src/i18n/de/room";
import { settingsText } from "../src/i18n/settings";
import { ptBR as settings } from "../src/i18n/pt-BR/settings";
import { de as deSettings } from "../src/i18n/de/settings";
import { tourText } from "../src/i18n/tour";
import { ptBR as tour } from "../src/i18n/pt-BR/tour";
import { de as deTour } from "../src/i18n/de/tour";

const key = "anidachi.language.v1";
type Change = (values: Record<string, { newValue?: unknown }>, area: string) => void;

async function profile(get = async () => ({})) {
	vi.resetModules();
	let notify!: Change;
	const set = vi.fn(async (_data: unknown) => {});
	const addListener = vi.fn((fn: Change) => { notify = fn; });
	vi.stubGlobal("chrome", {
		runtime: { id: "extension" },
		i18n: { getUILanguage: () => "pt_BR" },
		storage: { local: { get, set }, onChanged: { addListener } },
	});
	return {
		...await import("../src/i18n/locale"),
		...await import("../src/i18n/storage"),
		set, addListener,
		change: (value?: unknown, area = "local") => notify({ [key]: { newValue: value } }, area),
	};
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.resetModules();
});

describe("profile language", () => {
	it("honors Chrome, persisted choices, changes from other tabs and removal", async () => {
		const p = await profile(async () => ({ [key]: "en" }));
		expect(p.currentLocale()).toBe("pt-BR");
		const render = vi.fn();
		const unsubscribe = p.subscribeLanguage(render);
		await Promise.all([p.startLanguageSync(), p.startLanguageSync()]);
		expect(p.addListener).toHaveBeenCalledOnce();
		expect(p.currentLocale()).toBe("en");
		p.change("pt-BR", "sync");
		expect(p.currentLocale()).toBe("en");
		await p.saveLanguage("pt-BR");
		expect(p.set).toHaveBeenCalledWith({ [key]: "pt-BR" });
		p.change("pt-BR");
		expect(render).toHaveBeenCalledTimes(2);
		p.change();
		expect(p.languagePreference()).toBe("auto");
		expect(p.currentLocale()).toBe("pt-BR");
		unsubscribe();
		p.change("en");
		p.change("invalid");
		expect(p.languagePreference()).toBe("auto");
		expect(render).toHaveBeenCalledTimes(3);
	});

	it("translates only generic history labels and preserves provider titles", async () => {
		await profile();
		const { seasonLabel, episodeLabel } = await import("../src/i18n/history");
		expect(seasonLabel("Season 02")).toBe("Temporada 02");
		expect(seasonLabel("Specials")).toBe("Especiais");
		expect(episodeLabel("Episode 7")).toBe("Episódio 7");
		expect(episodeLabel("Episode 7: Home")).toBe("Episode 7: Home");
		expect(seasonLabel("Season of the Witch")).toBe("Season of the Witch");
	});

	it("never replaces a new selection with a delayed initial read", async () => {
		let resolve!: (data: object) => void;
		const p = await profile(() => new Promise<object>(r => { resolve = r; }));
		const ready = p.startLanguageSync();
		p.change("en");
		resolve({ [key]: "pt-BR" });
		await ready;
		expect(p.currentLocale()).toBe("en");
	});

	it("keeps a usable language after a failed read or write", async () => {
		const p = await profile(async () => { throw Error("read"); });
		await p.startLanguageSync();
		p.set.mockRejectedValueOnce(Error("write"));
		await expect(p.saveLanguage("en")).rejects.toThrow("write");
		expect(p.languagePreference()).toBe("auto");
		expect(p.currentLocale()).toBe("pt-BR");
	});

	it("can switch from Portuguese to German and back with a notice still visible", async () => {
		const p = await profile();
		await p.startLanguageSync();
		const { systemNotice } = await import("../src/i18n/feedback");
		await p.saveLanguage("de");
		expect(p.currentLocale()).toBe("de");
		expect(systemNotice("Copiado")).toBe("Kopiert");
		const { failureText } = await import("../src/i18n/feedback");
		expect(failureText(new Error(errorsText("en").loadFriends), "fallback")).toBe(deErrors.loadFriends);
		expect(failureText({ code: "ROOM_FULL" }, "fallback")).toBe(deRoom.full);
		expect(failureText(new Error("unknown"), "Erneut versuchen")).toBe("Erneut versuchen");
		p.change("pt-BR");
		expect(systemNotice("Kopiert")).toBe("Copiado");
	});

	it("renders system feedback in the chosen language while retaining diagnostics", async () => {
		const p = await profile();
		const { failureText, systemNotice } = await import("../src/i18n/feedback");
		const error = { code: "ROOM_FULL", message: "Server detail" };
		expect(failureText(error, "fallback")).toBe("Esta sala está cheia.");
		expect(failureText({ message: "unknown" }, "Tente de novo")).toBe("Tente de novo");
		expect(systemNotice(roomText("en").copied)).toBe("Copiado");
		await p.startLanguageSync();
		p.change("en");
		expect(failureText(error, "fallback")).toBe("Server detail");
		expect(systemNotice("Copiado")).toBe(roomText("en").copied);
	});
});

function checkCopy(en: unknown, translated: unknown, path: string) {
	if (isValidElement(en)) {
		expect(isValidElement(translated), path).toBe(true);
	} else if (en && typeof en === "object") {
		expect(Object.keys(translated as object).sort(), path).toEqual(Object.keys(en).sort());
		for (const [k, v] of Object.entries(en)) {
			checkCopy(v, (translated as Record<string, unknown>)[k], path + "." + k);
		}
	} else {
		expect(typeof translated, path).toBe(typeof en);
		if (typeof translated === "string" && String(en).trim()) expect(translated.trim(), path).not.toBe("");
	}
}

describe("complete extension catalogs", () => {
	for (const [name, read, raw] of [
		["chat", chatText, { "pt-BR": chat, de: deChat }],
		["errors", errorsText, { "pt-BR": errors, de: deErrors }],
		["friends", friendsText, { "pt-BR": friends, de: deFriends }],
		["history", historyText, { "pt-BR": history, de: deHistory }],
		["inbox", inboxText, { "pt-BR": inbox, de: deInbox }],
		["media", mediaText, { "pt-BR": media, de: deMedia }],
		["notifications", notificationsText, { "pt-BR": notifications, de: deNotifications }],
		["popup", popupText, { "pt-BR": popup, de: dePopup }],
		["prime", primeText, { "pt-BR": prime, de: dePrime }],
		["quota", quotaText, { "pt-BR": quota, de: deQuota }],
		["rich", richText, { "pt-BR": rich, de: deRich }],
		["room", roomText, { "pt-BR": room, de: deRoom }],
		["settings", settingsText, { "pt-BR": settings, de: deSettings }],
		["tour", tourText, { "pt-BR": tour, de: deTour }],
	] as const) {
		it(name + " supplies every message without relying on the English fallback", () => {
			for (const locale of ["pt-BR", "de"] as const) {
				checkCopy(read("en"), raw[locale], locale + "." + name);
				expect(read(locale)).toEqual(raw[locale]);
			}
		});
	}

	it("preserves names and codes and uses Brazilian singular and plural labels", () => {
		expect(notifications.together("João & 李")).toBe("João & 李 convidou você para assistir junto");
		expect(room.copyDigits("001 023")).toBe("Copiar código da sala 001 023");
		expect(popup.unread("Convites", 1)).toBe("Convites, 1 convite não lido");
		expect(popup.unread("Convites", 2)).toBe("Convites, 2 convites não lidos");
		expect(friends.memberCount(1)).toBe("1 membro");
		expect(friends.memberCount(2)).toBe("2 membros");
	});
});
