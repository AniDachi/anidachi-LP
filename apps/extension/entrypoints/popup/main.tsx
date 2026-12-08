import "../../src/zod-csp";
import { createRoot } from "react-dom/client";
import { currentLocale } from "../../src/i18n/locale";
import { PopupApp } from "../../src/popup-app";

document.documentElement.lang = currentLocale();
const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Anidachi popup root element was not found.");
}

createRoot(rootElement).render(<PopupApp />);
