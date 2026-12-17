import { de } from "./de/prime";
import { es } from "./es/prime";
import { it } from "./it/prime";
import { ko } from "./ko/prime";
import { fr } from "./fr/prime";
import { ptBR } from "./pt-BR/prime";
import { defineMessages } from "./locale";

const en = {
	cameraPermission: "AniDachi camera permission",
	microphonePermission: "AniDachi microphone permission",
	launchTitle: "Open Prime Video · AniDachi",
	camera: "AniDachi camera",
	launchExpired: "Launch expired",
	verifyFailed: "Could not verify the invitation. Try again.",
	opening: "Opening Prime Video…",
	expired: "This launch expired. Open the invitation or Resume again.",
};

export const primeText = defineMessages(en, { de, es, fr, it, ko, "pt-BR": ptBR });
