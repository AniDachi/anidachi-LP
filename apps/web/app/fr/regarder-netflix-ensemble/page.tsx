import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/netflix-watch-party";
const title = "Comment regarder Netflix ensemble à distance";
const description = "Regarde un film ou une série Netflix avec tes amis dans Chrome. Partage un lien pour synchroniser la lecture et discuter dans le lecteur.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Netflix"
      answer="Chaque personne regarde Netflix depuis son propre compte. AniDachi synchronise la lecture, les pauses et les déplacements dans la vidéo sans retransmettre le film."
      player="Ouvrez le même film ou le même épisode sur netflix.com. Lancez la lecture pour afficher la capsule dans le lecteur."
      troubleshooting="Vérifiez le numéro de l’épisode, le profil choisi et la disponibilité du titre dans chaque pays. Si Netflix demande de confirmer l’accès au compte, terminez cette étape avant de rejoindre le salon."
      question="Chaque personne doit-elle avoir accès à Netflix ?"
      detail="Oui. Chacun doit pouvoir lire le titre sur Netflix avec son propre accès. Une invitation au salon ne donne pas accès au catalogue."
    />
  );
}
