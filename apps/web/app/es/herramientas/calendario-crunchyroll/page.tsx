import Link from "next/link";
import { ReleaseSchedule } from "@/components/tools/release-schedule";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { CRUNCHYROLL_WEEK } from "@/lib/tools/crunchyroll-schedule";
import { weekRangeLabel } from "@/lib/tools/schedule-time";
import { spanishMetadata } from "@/lib/locale/es-metadata";

const week = {
  ...CRUNCHYROLL_WEEK,
  slots: CRUNCHYROLL_WEEK.slots.map((slot) => ({
    ...slot, watchSlug: undefined, episode: slot.episode?.replace(/^Ep /, "Episodio "),
  })),
};
const range = weekRangeLabel(week, true, "es");
const title = "Calendario de estrenos de Crunchyroll";
const description = "Consulta los episodios previstos para la semana del " + range + " en tu zona horaria.";
export const metadata = spanishMetadata("/tools/crunchyroll-schedule", title, description);

export default function Page() {
  return (
    <main id="main-content" className="container mx-auto max-w-4xl px-4 py-12 text-ani-text">
      <ToolWebAppJsonLd name={title} description={description} url="/es/herramientas/calendario-crunchyroll" />
      <Link className="text-ani-muted underline" href="/es/herramientas">Herramientas</Link>
      <h1 className="my-6 text-4xl font-bold">{title}</h1>
      <p className="mb-6">{description} Los horarios pueden cambiar. Comprueba el catálogo de tu región antes de invitar a tus amigos.</p>
      <ReleaseSchedule week={week} locale="es" />
      <h2 className="mb-3 mt-10 text-2xl font-bold">Cómo ver el estreno juntos</h2>
      <p>Cuando el episodio esté disponible, ábrelo en Chrome y crea una sala desde la cápsula de AniDachi. Cada persona necesita acceso al episodio. <Link className="underline" href="/es/ver-crunchyroll-juntos">Ver la guía de Crunchyroll</Link>.</p>
    </main>
  );
}
