import { localizedPath } from "@/lib/hreflang";
import { Suspense } from "react";
import Link from "next/link";
import { ExtensionInstallHub } from "@/components/extension-install-hub";
import { BreadcrumbJsonLd, FAQPageJsonLd, HowToJsonLd } from "@/components/json-ld";
import { getExtensionArtifact, toPublicExtensionArtifact } from "@/lib/extension-artifact";
import { installRoomHowToSteps } from "@/lib/install-room-guide";
import { spanishMetadata } from "@/lib/locale/es-metadata";
import { esExtensionHowToSteps, esExtensionInstallFaq } from "@/lib/locale/es-extension";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

const title = "Extensión de AniDachi para Chrome";
const description = "Instala AniDachi en Chrome, crea una sala e invita a tus amigos a ver películas, series y anime en sincronía.";

export const metadata = spanishMetadata("/extension", title, description);

export default function SpanishExtensionInstallPage() {
  const artifact = toPublicExtensionArtifact(getExtensionArtifact());
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Inicio", url: localizedPath("/", "es") },
          { name: "Extensión de Chrome", url: "/es/extension" },
        ]}
      />
      <FAQPageJsonLd questions={esExtensionInstallFaq} />
      <HowToJsonLd
        name="Cómo instalar la extensión de AniDachi para Chrome"
        description="Instala la extensión oficial desde Chrome Web Store e inicia sesión."
        steps={esExtensionHowToSteps}
      />
      <HowToJsonLd
        name="Cómo ver videos juntos"
        description="Crea una sala, invita a tus amigos y vean el video juntos."
        steps={installRoomHowToSteps("es")}
      />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={UI_STRINGS.es.breadcrumb} className="border-b border-ani-line bg-ani-canvas">
          <div className="container mx-auto px-4 py-3.5 text-sm text-ani-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href={localizedPath("/", "es")} className="hover:text-ani-text">
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-ani-text">Extensión de Chrome</li>
            </ol>
          </div>
        </nav>
        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8">
          <Suspense
            fallback={
              <div className="mx-auto max-w-4xl py-16 text-center">
                <h1 className="text-4xl font-semibold tracking-[-0.035em] text-ani-text">
                  Añade AniDachi a Chrome
                </h1>
              </div>
            }
          >
            <ExtensionInstallHub artifact={artifact} locale="es" />
          </Suspense>
        </div>
      </main>
    </>
  );
}
