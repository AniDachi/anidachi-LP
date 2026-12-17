import { localizedPath } from "@/lib/hreflang";
import type { SiteLanguage } from "@/lib/locale/site";
import type { ReactNode } from "react";
import { BreadcrumbJsonLd } from "@/components/json-ld";

export function MarketingArticle({
  title,
  updated,
  locale = "en",
  path,
  children,
}: {
  title: string;
  updated: string;
  locale?: SiteLanguage;
  /** Page path, for the BreadcrumbList structured data (Home → this page). */
  path: string;
  children: ReactNode;
}) {
  const labels = {
    en: { home: "Home", updated: "Last updated" },
    ko: { home: "홈", updated: "최종 수정일" },
    it: { home: "Home", updated: "Ultimo aggiornamento" },
    fr: { home: "Accueil", updated: "Dernière mise à jour" },
    es: { home: "Inicio", updated: "Última actualización" },
    de: { home: "Startseite", updated: "Zuletzt aktualisiert" },
    "pt-BR": { home: "Início", updated: "Última atualização" },
  }[locale];
  return (
    <main id="main-content" className="marketing-article min-h-screen bg-ani-canvas">
      <BreadcrumbJsonLd items={[{ name: labels.home, url: localizedPath("/", locale) }, { name: title, url: path }]} />
      <article className="container mx-auto max-w-3xl px-4 py-14 lg:py-20">
        <h1>{title}</h1>
        <p className="marketing-article-updated">{labels.updated} · {updated}</p>
        <div className="marketing-article-body">{children}</div>
      </article>
    </main>
  );
}
