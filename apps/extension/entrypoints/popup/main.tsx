import "../../src/zod-csp";
import { createRoot } from "react-dom/client";
import { startLanguageSync } from "../../src/i18n/storage";
import { currentLocale, subscribeLanguage } from "../../src/i18n/locale";
import { PopupApp } from "../../src/popup-app";

const updateLanguage = () => { document.documentElement.lang = currentLocale(); };
subscribeLanguage(updateLanguage);
updateLanguage();
const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Anidachi popup root element was not found.");
}

// Give local storage the first frame to resolve a manual choice. A slow read
// must never block opening the popup or starting the account check.
const root = createRoot(rootElement);
void Promise.race([startLanguageSync(), new Promise((resolve) => setTimeout(resolve, 50))])
  .then(() => root.render(<PopupApp />));
