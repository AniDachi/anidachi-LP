import Link from "next/link";
import { HubLandingLayout } from "@/components/hub-landing-layout";
import { HowToJsonLd } from "@/components/json-ld";
import { homePlatforms } from "@/lib/home-platforms";
import { localizedPath } from "@/lib/hreflang";
import { esFree } from "@/lib/locale/es-home";
import { SUPPORTED_PLATFORMS, platformGuidePath } from "@/lib/product-facts";

export function SpanishPlatformLinks({ current }: { current?: string }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {SUPPORTED_PLATFORMS.filter((platform) => platform.hubPath !== current).map((platform) => (
        <li key={platform.id}>
          <Link href={localizedPath(platformGuidePath(platform), "es")}>
            {platform.id === "hulu" ? "Hulu a través de Disney+" : platform.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SpanishWatchGuide({
  en, title, description, platform, answer, player, troubleshooting, question, detail,
}: {
  en: string;
  title: string;
  description: string;
  platform?: string;
  answer: string;
  player: string;
  troubleshooting: string;
  question: string;
  detail: string;
}) {
  const url = localizedPath(en, "es");
  const steps = [
    { name: "Preparen Chrome", text: "Cada persona debe instalar la extensión de AniDachi en Chrome para computadora e iniciar sesión en AniDachi." },
    { name: "Abran el mismo video", text: player },
    { name: "Crea una sala", text: "Abre la cápsula de AniDachi en el reproductor, crea una sala y envía el enlace o el código de seis dígitos a tus amigos." },
    { name: "Empiecen a ver juntos", text: "Cuando todos estén en la sala, inicia la reproducción. Pueden conversar por chat, usar reacciones o activar la voz y la cámara." },
  ];
  return (
    <>
      <HowToJsonLd name={title} description={description} steps={steps} />
      <HubLandingLayout
        locale="es"
        url={url}
        title={title}
        h1={title}
        description={description}
        heroLead={description}
        heroWorksOn={platform ? [platform, ...homePlatforms.filter((name) => name !== platform)] : homePlatforms}
        breadcrumbs={[{ name: "Inicio", url: "/es" }, { name: title, url }]}
        datePublished="2026-12-17"
        dateModified="2026-12-17"
        answer={answer}
        steps={{ id: "pasos", heading: "Cómo organizar la sesión", items: steps }}
        headings={[
          { id: "pasos", label: "Paso a paso", level: 2 },
          { id: "problemas", label: "Solución de problemas", level: 2 },
          { id: "plataformas", label: "Otras plataformas", level: 2 },
        ]}
        faq={[
          { question, answer: detail },
          { question: "¿Cuánto cuesta organizar una sala?", answer: esFree + " Los invitados se unen gratis." },
          { question: "¿Puedo participar desde el teléfono o la TV?", answer: "La sincronización requiere Chrome con la extensión instalada en una computadora. Las aplicaciones móviles y de TV no tienen los controles de la sala." },
        ]}
      >
        <h2 id="problemas" className="scroll-mt-24">¿Qué hago si se pierde la sincronización?</h2>
        <p>{troubleshooting}</p>
        <p>Si alguno ve un anuncio, esperen a que termine. La reproducción vuelve a sincronizarse automáticamente. Si Chrome bloquea la reproducción automática, usa la opción para reanudar la sincronización en el reproductor.</p>
        <p>Si no aparece la cápsula, comprueba que la <Link href="/es/extension">extensión</Link> esté activa y vuelve a cargar la pestaña del video. Si ya tienes una invitación, puedes <Link href="/room-code?lang=es">introducir el código de la sala</Link>.</p>
        <h2 id="plataformas" className="scroll-mt-24">También puedes ver en grupo</h2>
        <SpanishPlatformLinks current={en} />
        <p><Link href="/es/precios">Comparar planes</Link> · <Link href="/es/guias">Más guías</Link></p>
      </HubLandingLayout>
    </>
  );
}
