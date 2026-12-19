import { localizedPath } from "@/lib/hreflang";
import { Suspense } from "react";
import Link from "next/link";
import { ExtensionInstallHub } from "@/components/extension-install-hub";
import { BreadcrumbJsonLd, FAQPageJsonLd, HowToJsonLd } from "@/components/json-ld";
import { getExtensionArtifact, toPublicExtensionArtifact } from "@/lib/extension-artifact";
import { installRoomHowToSteps } from "@/lib/install-room-guide";
import { italianMetadata } from "@/lib/locale/it-metadata";
import { itExtensionHowToSteps, itExtensionInstallFaq } from "@/lib/locale/it-extension";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

const title = "Estensione AniDachi per Chrome";
const description = "Installa AniDachi in Chrome, crea una stanza e invita gli amici a guardare film, serie e anime in sincronia.";

export const metadata = italianMetadata("/extension", title, description);

export default function ItalianExtensionInstallPage() {
  const artifact = toPublicExtensionArtifact(getExtensionArtifact());
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: localizedPath("/", "it") },
          { name: "Estensione per Chrome", url: "/it/estensione" },
        ]}
      />
      <FAQPageJsonLd questions={itExtensionInstallFaq} />
      <HowToJsonLd
        name="Come installare l’estensione AniDachi per Chrome"
        description="Installa l’estensione ufficiale dal Chrome Web Store e accedi."
        steps={itExtensionHowToSteps}
      />
      <HowToJsonLd
        name="Come guardare video insieme"
        description="Crea una stanza, invita gli amici e avvia il video per tutti."
        steps={installRoomHowToSteps("it")}
      />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={UI_STRINGS.it.breadcrumb} className="border-b border-ani-line bg-ani-canvas">
          <div className="container mx-auto px-4 py-3.5 text-sm text-ani-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href={localizedPath("/", "it")} className="hover:text-ani-text">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-ani-text">Estensione per Chrome</li>
            </ol>
          </div>
        </nav>
        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8">
          <Suspense
            fallback={
              <div className="mx-auto max-w-4xl py-16 text-center">
                <h1 className="text-4xl font-semibold tracking-[-0.035em] text-ani-text">
                  Aggiungi AniDachi a Chrome
                </h1>
              </div>
            }
          >
            <ExtensionInstallHub artifact={artifact} locale="it" />
          </Suspense>
        </div>
      </main>
    </>
  );
}
