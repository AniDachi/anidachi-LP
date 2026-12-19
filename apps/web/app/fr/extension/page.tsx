import { localizedPath } from "@/lib/hreflang";
import { Suspense } from "react";
import Link from "next/link";
import { ExtensionInstallHub } from "@/components/extension-install-hub";
import { BreadcrumbJsonLd, FAQPageJsonLd, HowToJsonLd } from "@/components/json-ld";
import { getExtensionArtifact, toPublicExtensionArtifact } from "@/lib/extension-artifact";
import { installRoomHowToSteps } from "@/lib/install-room-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";
import { frExtensionHowToSteps, frExtensionInstallFaq } from "@/lib/locale/fr-extension";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

const title = "Extension AniDachi pour Chrome";
const description = "Installe AniDachi dans Chrome, crée un salon et invite tes amis à regarder des films, des séries et des animés en synchro.";

export const metadata = frenchMetadata("/extension", title, description);

export default function FrenchExtensionInstallPage() {
  const artifact = toPublicExtensionArtifact(getExtensionArtifact());
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", url: localizedPath("/", "fr") },
          { name: "Extension Chrome", url: "/fr/extension" },
        ]}
      />
      <FAQPageJsonLd questions={frExtensionInstallFaq} />
      <HowToJsonLd
        name="Comment installer l’extension AniDachi pour Chrome"
        description="Installe l’extension officielle depuis le Chrome Web Store et connecte-toi."
        steps={frExtensionHowToSteps}
      />
      <HowToJsonLd
        name="Comment regarder des vidéos ensemble"
        description="Crée un salon, invite tes amis et lance la vidéo pour tout le monde."
        steps={installRoomHowToSteps("fr")}
      />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={UI_STRINGS.fr.breadcrumb} className="border-b border-ani-line bg-ani-canvas">
          <div className="container mx-auto px-4 py-3.5 text-sm text-ani-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href={localizedPath("/", "fr")} className="hover:text-ani-text">
                  Accueil
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-ani-text">Extension Chrome</li>
            </ol>
          </div>
        </nav>
        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8">
          <Suspense
            fallback={
              <div className="mx-auto max-w-4xl py-16 text-center">
                <h1 className="text-4xl font-semibold tracking-[-0.035em] text-ani-text">
                  Ajoute AniDachi à Chrome
                </h1>
              </div>
            }
          >
            <ExtensionInstallHub artifact={artifact} locale="fr" />
          </Suspense>
        </div>
      </main>
    </>
  );
}
