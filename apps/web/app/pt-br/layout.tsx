import type { ReactNode } from "react";
export default function BrazilLayout({ children }: { children: ReactNode }) {
	return <div lang="pt-BR">{children}</div>;
}
