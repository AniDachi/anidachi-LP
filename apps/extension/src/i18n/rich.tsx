// The website also loads these JSX values through its classic JSX test runner.
import * as React from "react";
import { de } from "./de/rich";
import { es } from "./es/rich";
import { it } from "./it/rich";
import { ko } from "./ko/rich";
import { fr } from "./fr/rich";
import { ptBR } from "./pt-BR/rich";
import { defineMessages } from "./locale";

const steps = {
	launcher: {
		title: (
			<>
				Welcome to <br />
				<em>AniDachi</em>
			</>
		),
		text: "Watch together with friends.\nClick the icon to get started.",
	},
	create: {
		title: (
			<>
				Your <em>room</em>
				<br />
				starts here.
			</>
		),
		text: "Start a room and invite your friends.\nYour friends join free.",
	},
	invite: {
		title: (
			<>
				Invite a <br />
				<em>friend.</em>
			</>
		),
		text: "Share the link with your friends.\nWatch, chat and react together.",
	},
	return: {
		title: <>Back to <em>video.</em></>,
		text: "When you browse the catalog, your room stays in the AniDachi capsule. While the host has a video open, guests can click Back to video to return to it.",
	},
	chat: {
		title: (
			<>
				Chat with <em>Enter.</em>
			</>
		),
		text: "Press Enter to open chat while watching.",
	},
	camera: {
		title: (
			<>
				Camera <em>&amp; mic.</em>
			</>
		),
		text: "Talk with friends while you watch.",
	},
	settings: {
		title: (
			<>
				Make it <em>yours.</em>
			</>
		),
		text: "Your reactions, your layout, your preferences.",
	},
};

const en = {
	steps,
	hostTitle: <>Welcome to <br /><em>AniDachi!</em></>,
	welcome: <>Welcome to <span>AniDachi</span></>,
	firstRoom: <>Create your first <em>room</em></>,
	pushToTalk: <>Hold <kbd>V</kbd> to talk</>,
};

export const richText = defineMessages(en, { de, es, fr, it, ko, "pt-BR": ptBR });
