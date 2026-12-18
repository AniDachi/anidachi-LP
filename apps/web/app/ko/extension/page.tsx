import { localizedPath } from "@/lib/hreflang";
import { Suspense } from "react";
import Link from "next/link";
import { ExtensionInstallHub } from "@/components/extension-install-hub";
import { BreadcrumbJsonLd, FAQPageJsonLd, HowToJsonLd } from "@/components/json-ld";
import { getExtensionArtifact, toPublicExtensionArtifact } from "@/lib/extension-artifact";
import { installRoomHowToSteps } from "@/lib/install-room-guide";
import { koreanMetadata } from "@/lib/locale/ko-metadata";
import { koExtensionHowToSteps, koExtensionInstallFaq } from "@/lib/locale/ko-extension";
import { UI_STRINGS } from "@/lib/locale/ui-strings";

const title = "같이보기 확장 프로그램: Chrome에 AniDachi 설치";
const description = "Chrome에 AniDachi를 설치하고 방을 만들어 친구를 초대하세요. 영화, 드라마, 애니메이션을 같은 장면부터 같이 볼 수 있어요.";

export const metadata = koreanMetadata("/extension", title, description);

export default function KoreanExtensionInstallPage() {
  const artifact = toPublicExtensionArtifact(getExtensionArtifact());
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "홈", url: localizedPath("/", "ko") },
          { name: "Chrome 확장 프로그램", url: "/ko/extension" },
        ]}
      />
      <FAQPageJsonLd questions={koExtensionInstallFaq} />
      <HowToJsonLd
        name="Chrome에 AniDachi를 설치하는 방법"
        description="Chrome 웹 스토어에서 공식 확장 프로그램을 설치한 뒤 로그인하세요."
        steps={koExtensionHowToSteps}
      />
      <HowToJsonLd
        name="영상을 같이 보는 방법"
        description="방을 만들고 친구를 초대한 후 영상을 재생하세요."
        steps={installRoomHowToSteps("ko")}
      />
      <main id="main-content" className="min-h-screen bg-ani-canvas">
        <nav aria-label={UI_STRINGS.ko.breadcrumb} className="border-b border-ani-line bg-ani-canvas">
          <div className="container mx-auto px-4 py-3.5 text-sm text-ani-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href={localizedPath("/", "ko")} className="hover:text-ani-text">
                  홈
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-ani-text">Chrome 확장 프로그램</li>
            </ol>
          </div>
        </nav>
        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8">
          <Suspense
            fallback={
              <div className="mx-auto max-w-4xl py-16 text-center">
                <h1 className="text-4xl font-semibold tracking-[-0.035em] text-ani-text">
                  Chrome에 AniDachi 추가
                </h1>
              </div>
            }
          >
            <ExtensionInstallHub artifact={artifact} locale="ko" />
          </Suspense>
        </div>
      </main>
    </>
  );
}
