import Link from "next/link";
import { ReleaseSchedule } from "@/components/tools/release-schedule";
import { ToolWebAppJsonLd } from "@/components/tools/tool-json-ld";
import { CRUNCHYROLL_WEEK } from "@/lib/tools/crunchyroll-schedule";
import { weekRangeLabel } from "@/lib/tools/schedule-time";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const week = {
  ...CRUNCHYROLL_WEEK,
  slots: CRUNCHYROLL_WEEK.slots.map((slot) => ({
    ...slot, watchSlug: undefined, episode: slot.episode?.replace(/^Ep /, "Épisode "),
  })),
};
const range = weekRangeLabel(week, true, "fr");
const title = "Calendrier des sorties Crunchyroll";
const description = "Découvre les épisodes prévus pour la semaine du " + range + " dans ton fuseau horaire.";
export const metadata = frenchMetadata("/tools/crunchyroll-schedule", title, description);

export default function Page() {
  return (
    <main id="main-content" className="container mx-auto max-w-4xl px-4 py-12 text-ani-text">
      <ToolWebAppJsonLd name={title} description={description} url="/fr/outils/calendrier-crunchyroll" />
      <Link className="text-ani-muted underline" href="/fr/outils">Outils</Link>
      <h1 className="my-6 text-4xl font-bold">{title}</h1>
      <p className="mb-6">{description} Les horaires peuvent changer. Vérifie le catalogue de ta région avant d’inviter tes amis.</p>
      <ReleaseSchedule week={week} locale="fr" />
      <h2 className="mb-3 mt-10 text-2xl font-bold">Comment regarder la sortie ensemble</h2>
      <p>À la sortie de l’épisode, ouvre-le dans Chrome et crée un salon depuis la capsule AniDachi. Chaque personne doit avoir accès à l’épisode. <Link className="underline" href="/fr/regarder-crunchyroll-ensemble">Voir le guide Crunchyroll</Link>.</p>
    </main>
  );
}
