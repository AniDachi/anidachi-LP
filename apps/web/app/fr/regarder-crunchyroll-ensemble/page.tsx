import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/watch-crunchyroll-together";
const title = "Comment regarder des animés ensemble sur Crunchyroll";
const description = "Retrouve tes amis pour le prochain épisode sur Crunchyroll. Synchronise le lecteur et discute avec eux sans quitter la vidéo.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Crunchyroll"
      answer="Tout le monde doit pouvoir lire le même épisode sur Crunchyroll. Chaque participant conserve ses propres réglages audio et de sous-titres dans le lecteur."
      player="Ouvrez la même saison et le même épisode sur crunchyroll.com. Vérifiez la version et la durée avant de commencer."
      troubleshooting="Les versions doublées et sous-titrées peuvent être proposées séparément. Comparez le titre, le numéro et la durée de l’épisode. Si nécessaire, choisissez tous la même version."
      question="Puis-je choisir mes propres sous-titres ?"
      detail="Oui, tu peux choisir les sous-titres proposés par Crunchyroll pour cette vidéo. Le choix des langues dépend du titre et de ta région."
    />
  );
}
