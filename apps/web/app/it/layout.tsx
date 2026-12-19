import type { ReactNode } from "react";

export default function ItalianLayout({ children }: { children: ReactNode }) {
  return <div lang="it">{children}</div>;
}
