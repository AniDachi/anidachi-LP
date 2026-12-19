import de from "./de.json";
import it from "./it.json";
import ko from "./ko.json";
import fr from "./fr.json";
import es from "./es.json";
import ptBR from "./pt-BR.json";
import type { SiteLanguage } from "./site";

// English source text is the stable ID. A missing ID in any catalog fails type checking.
export const catalogs = { de, es, fr, it, ko, "pt-BR": ptBR } satisfies Record<
	Exclude<SiteLanguage, "en">, Record<string, string>
>;
type Catalogs = typeof catalogs;
export type MessageId = { [L in keyof Catalogs]: keyof Catalogs[L] }[keyof Catalogs];
export type Translate = (id: MessageId, ...values: unknown[]) => string;

function create(lang: SiteLanguage): Translate {
	return (id, ...values) => {
		const text = lang === "en" ? id : (catalogs[lang][id] ?? id);
		return text.replace(/\{(\d+)\}/g, (_, n) => String(values[Number(n)] ?? ""));
	};
}

// Keep callback identity stable so components do not refetch on every render.
const translators = new Map<SiteLanguage, Translate>();
export function translator(language: SiteLanguage): Translate {
	let translate = translators.get(language);
	if (!translate) {
		translate = create(language);
		translators.set(language, translate);
	}
	return translate;
}
