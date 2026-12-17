import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/watch-party-app";
const title = "Comment regarder des films ensemble à distance";
const description = "Organise une soirée cinéma en ligne dans Chrome avec une seule invitation, une lecture synchronisée et un chat dans le lecteur.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Choisis une plateforme accessible à tous. Chaque personne regarde sa propre vidéo et rejoint le même salon AniDachi par lien ou par code."
      player="Ouvrez le même titre sur la même plateforme. Vérifiez que chacun peut lancer la vidéo sur son ordinateur."
      troubleshooting="Comparez la plateforme, l’édition du film et sa durée. Si une personne ne peut pas ouvrir le titre, choisissez ensemble un autre film disponible sur vos comptes."
      question="Faut-il partager son écran ?"
      detail="Non. Les commandes de lecture sont synchronisées entre les lecteurs. Tes amis n’ont besoin ni de ton mot de passe ni d’une retransmission de ton écran."
    />
  );
}
