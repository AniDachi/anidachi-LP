import type { ReactNode } from "react";

// Mark the server-rendered content before SiteLanguageProvider updates the document.
export default function GermanLayout({ children }: { children: ReactNode }) {
  return <div lang="de">{children}</div>;
}
