import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/hbo-max-watch-party";
const title = "Comment regarder HBO Max ensemble";
const description = "Crée un salon pour regarder un film ou une série HBO Max à plusieurs dans Chrome, avec lecture synchronisée et chat.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      platform="HBO Max"
      answer="Chaque participant ouvre le titre sur HBO Max avec son propre accès. Tu peux mettre la lecture en pause pour le groupe et reprendre la séance au même endroit."
      player="Connectez-vous à HBO Max dans Chrome, choisissez le même film ou le même épisode et ouvrez le lecteur complet."
      troubleshooting="Vérifiez les restrictions du profil et le catalogue de chaque pays. Si une bande-annonce ou un récapitulatif est en cours, attendez le début du programme principal."
      question="Peut-on regarder ensemble depuis deux pays différents ?"
      detail="Il faut que chacun puisse lire la même version du titre dans sa région. AniDachi ne modifie pas les restrictions du service."
    />
  );
}
