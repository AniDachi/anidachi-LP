import catalog from "./catalog.json";
import type { SiteLanguage } from "./site";

export type MessageId = keyof typeof catalog;
export type Translate = (id: MessageId, ...values: unknown[]) => string;

function create(lang: SiteLanguage): Translate {
	return (id, ...values) => {
		const text =
			lang === "en" ? id : (catalog[id]?.[lang === "de" ? 1 : 0] ?? id);
		return text.replace(/\{(\d+)\}/g, (_, n) =>
			String(values[Number(n)] ?? ""),
		);
	};
}
const translators = {
	en: create("en"),
	de: create("de"),
	"pt-BR": create("pt-BR"),
};
export const translator = (language: SiteLanguage) => translators[language];
