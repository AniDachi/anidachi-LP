import { de } from "./de/chat";
import { es } from "./es/chat";
import { it } from "./it/chat";
import { ko } from "./ko/chat";
import { fr } from "./fr/chat";
import { ptBR } from "./pt-BR/chat";
import { defineMessages } from "./locale";

const en = {
	sample: "Hey, watch buddy! 🍿",
	add: (emoji: string) => `Add ${emoji}`,
	continueSend: "Send and continue the tour",
	clickSend: "Click Send!",
	closeHint: "Close without sending",
	reopen: "Open chat again",
	chooseEmoji: "Choose emoji",
	message: "Anidachi message",
	placeholder: "Type a quick reaction",
	send: "Send message",
	close: "Close message",
	closeMac: "Close without sending (⌥ Option + C)",
	closeOther: "Close without sending (Alt + C)",
};

export const chatText = defineMessages(en, { de, es, fr, it, ko, "pt-BR": ptBR });
