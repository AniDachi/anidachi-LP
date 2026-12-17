import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/guides/watch2gether-alternatives-for-anime";
const title = "Une alternative à Watch2Gether pour regarder des animés";
const description = "Compare les façons de regarder un animé en groupe et découvre comment synchroniser un épisode dans le lecteur de Crunchyroll.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Si l’épisode est disponible uniquement sur un service par abonnement, choisissez une solution qui fonctionne dans son lecteur. Avec AniDachi, chacun ouvre Crunchyroll sur son propre compte."
      player="Ouvrez la même saison et le même épisode sur Crunchyroll. Pour une vidéo sur YouTube, utilisez la page complète youtube.com/watch."
      troubleshooting="Comparez les durées et les versions doublées ou sous-titrées. Si une personne n’a pas accès à l’épisode, cherchez une autre version disponible pour tous."
      question="Une seule personne peut-elle fournir l’épisode au groupe ?"
      detail="Chaque participant doit pouvoir lire la vidéo sur la plateforme choisie. AniDachi ne fournit pas de catalogue d’animés et ne redistribue pas les épisodes."
    />
  );
}
