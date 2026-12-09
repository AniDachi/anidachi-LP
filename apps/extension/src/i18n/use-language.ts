import { useSyncExternalStore } from "react";
import { languagePreference, subscribeLanguage } from "./locale";

// Subscribe at the two UI roots. Re-render in place so changing language keeps
// the current room, media streams, input drafts and onboarding step intact.
export function useLanguage() {
	return useSyncExternalStore(subscribeLanguage, languagePreference, languagePreference);
}
