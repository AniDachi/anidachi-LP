import { SUPPORTED_PLATFORM_LIST } from "@/lib/product-facts";

export const extensionInstallFaq = [
  {
    question: "Where do I enter a room code?",
    answer: "Enter the six digits in the extension’s Room tab or on the AniDachi website. Follow the invitation to join. The code expires when the room closes.",
  },
  {
    question: "Which streaming services can I watch with friends?",
    answer: `AniDachi supports ${SUPPORTED_PLATFORM_LIST}. Everyone needs access to the same title on the same service.`,
  },
  {
    question: "Where can I install AniDachi?",
    answer:
      "Install AniDachi from the official Chrome Web Store listing linked on this page. Do not install AniDachi from any other site.",
  },
  {
    question: "How do I finish setup after installing?",
    answer:
      "Open AniDachi from Chrome’s Extensions menu and sign in. If a friend invited you, return to their link to join the room.",
  },
  {
    question: "How do I confirm the installation in Chrome?",
    answer:
      "Chrome may show a confirmation while adding a new extension. Review the requested permissions and choose Add extension to continue.",
  },
  {
    question: "Which browsers work?",
    answer:
      "Desktop Google Chrome 121 or newer, and Chromium Microsoft Edge. The extension runs in a desktop browser.",
  },
  {
    question: "Will the extension update itself?",
    answer:
      "Chrome Web Store installations receive updates automatically. Reload any open streaming tabs after an update if needed. Your AniDachi account stays the same.",
  },
  {
    question: "What permissions does AniDachi ask for?",
    answer:
      "AniDachi runs on supported streaming sites and connects to its own services. It does not request access to every website. See the Security page for the full permission list.",
  },
];
