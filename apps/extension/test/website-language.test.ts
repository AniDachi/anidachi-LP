import { afterEach, expect, it } from "vitest";
import { applyLanguage } from "../src/i18n/locale";
import { websiteForViewer } from "../src/i18n/website";

afterEach(() => applyLanguage("auto"));
it("keeps automatic choice neutral on shared routes", () => {
	expect(websiteForViewer(new URL("https://example.org/room/a"))).toBe(
		"https://example.org/room/a",
	);
});
it("passes an explicit preference only for personal navigation, retaining OAuth state", () => {
	applyLanguage("pt-BR");
	const original = new URL("https://example.org/extension/connect?state=a%2Bb");
	const result = new URL(websiteForViewer(original));
	expect(result.searchParams.get("state")).toBe("a+b");
	expect(result.searchParams.get("lang")).toBe("pt-BR");
	expect(websiteForViewer(new URL("https://example.org/pricing#plans"))).toBe(
		"https://example.org/pt-br/planos#plans",
	);
	applyLanguage("en");
	expect(websiteForViewer(new URL("https://example.org/account"))).toBe(
		"https://example.org/account?lang=en",
	);
});

it("keeps the selected plan and room destination on German navigation", () => {
	applyLanguage("de");
	const open = (path: string) => websiteForViewer(new URL(path, "https://example.org"));
	expect(open("/pricing?billing=yearly#plans")).toBe("https://example.org/de/preise?billing=yearly#plans");
	expect(open("/room/123?lobby=x")).toBe("https://example.org/room/123?lobby=x&lang=de");
	expect(open("/checkout?plan=plus")).toBe("https://example.org/checkout?plan=plus&lang=de");
	expect(open("/extension#using")).toBe("https://example.org/de/erweiterung#using");
	expect(open("/account")).toBe("https://example.org/account?lang=de");
	expect(open("/extension/connect?state=a%2Bb")).toBe("https://example.org/extension/connect?state=a%2Bb&lang=de");
});
