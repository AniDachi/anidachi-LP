import Link from "next/link";
import { ReleaseSchedule } from "@/components/tools/release-schedule";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { CRUNCHYROLL_WEEK } from "@/lib/tools/crunchyroll-schedule";
import { weekRangeLabel } from "@/lib/tools/schedule-time";
import { italianMetadata } from "@/lib/locale/it-metadata";

const week = {
  ...CRUNCHYROLL_WEEK,
  slots: CRUNCHYROLL_WEEK.slots.map((slot) => ({
    ...slot, watchSlug: undefined, episode: slot.episode?.replace(/^Ep /, "Episodio "),
  })),
};
const range = weekRangeLabel(week, true, "it");
const title = "Calendario delle uscite di Crunchyroll";
const description = "Scopri gli episodi in uscita nella settimana del " + range + " nel tuo fuso orario.";
export const metadata = italianMetadata("/tools/crunchyroll-schedule", title, description);

export default function Page() {
  return (
    <main id="main-content" className="container mx-auto max-w-4xl px-4 py-12 text-ani-text">
      <ToolWebAppJsonLd name={title} description={description} url="/it/strumenti/calendario-crunchyroll" />
      <Link className="text-ani-muted underline" href="/it/strumenti">Strumenti</Link>
      <h1 className="my-6 text-4xl font-bold">{title}</h1>
      <p className="mb-6">{description} Gli orari possono cambiare. Controlla il catalogo della tua zona prima di invitare gli amici.</p>
      <ReleaseSchedule week={week} locale="it" />
      <h2 className="mb-3 mt-10 text-2xl font-bold">Come guardare insieme un nuovo episodio</h2>
      <p>Quando esce l’episodio, aprilo in Chrome e crea una stanza dalla capsula AniDachi. Ogni partecipante deve avere accesso all’episodio. <Link className="underline" href="/it/guardare-crunchyroll-insieme">Vedi la guida a Crunchyroll</Link>.</p>
    </main>
  );
}
