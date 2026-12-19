import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/discord-watch-party";
const title = "Comment regarder des vidéos ensemble avec Discord";
const description = "Garde ton salon vocal Discord et utilise AniDachi pour synchroniser les vidéos dans Chrome sans partager ton écran.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      answer="Discutez sur Discord et ouvrez chacun le même titre dans Chrome. AniDachi s’occupe de la lecture synchronisée. Le micro du salon AniDachi peut rester coupé."
      player="Choisissez la vidéo sur une plateforme compatible. Ouvrez son lecteur dans Chrome et partagez le lien du salon AniDachi dans votre canal privé Discord."
      troubleshooting="En cas d’écho, coupez le micro dans l’une des deux applications et utilisez un casque. Si la lecture est décalée, comparez les versions de la vidéo."
      question="Faut-il ajouter un bot à mon serveur Discord ?"
      detail="Non. Il suffit d’envoyer l’invitation à tes amis. Le salon vidéo fonctionne dans Chrome indépendamment de l’appel Discord."
    />
  );
}
