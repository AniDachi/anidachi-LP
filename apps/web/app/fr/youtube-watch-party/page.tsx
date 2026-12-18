import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/watch-youtube-together";
const title = "Comment regarder YouTube ensemble";
const description = "Ouvre une vidéo YouTube dans Chrome et invite tes amis à la regarder en même temps que toi, avec chat, voix et réactions.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      platform="YouTube"
      answer="Une page vidéo classique de YouTube suffit pour commencer. Chacun lit la vidéo sur YouTube et AniDachi synchronise les lecteurs du groupe."
      player="Ouvrez tous la même page youtube.com/watch dans Chrome. Depuis un lecteur intégré, cliquez sur le lien qui ouvre la vidéo sur YouTube."
      troubleshooting="Comparez les identifiants des vidéos dans les liens. Vérifiez les restrictions d’âge, les vidéos privées et la disponibilité dans chaque pays avant de relancer la lecture."
      question="Les Shorts et les lecteurs intégrés fonctionnent-ils ?"
      detail="Utilise la page complète youtube.com/watch. Les Shorts, les aperçus et les lecteurs intégrés à un autre site ne sont pas pris en charge."
    />
  );
}
