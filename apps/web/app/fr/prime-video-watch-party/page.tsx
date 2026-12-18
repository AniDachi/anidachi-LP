import { FrenchWatchGuide } from "@/components/french-watch-guide";
import { frenchMetadata } from "@/lib/locale/fr-metadata";

const en = "/prime-video-watch-party";
const title = "Comment regarder Prime Video entre amis";
const description = "Réunis tes amis autour d’un film ou d’une série sur Prime Video, y compris les titres en location et les chaînes accessibles à chacun.";
export const metadata = frenchMetadata(en, title, description);

export default function Page() {
  return (
    <FrenchWatchGuide
      en={en}
      title={title}
      description={description}
      platform="Prime Video"
      answer="Tous les participants ouvrent le même titre dans Prime Video. Le salon synchronise la lecture. Chaque compte doit avoir accès au film, à la location ou à la chaîne."
      player="Ouvrez le lecteur du film ou de l’épisode sur primevideo.com ou amazon.com et vérifiez que chacun peut lancer la vidéo avant d’envoyer les invitations."
      troubleshooting="Si un achat ou un abonnement est proposé à l’un de vous, comparez les éditions du film, les régions et les chaînes. Choisissez une version accessible à tous."
      question="Peut-on regarder un titre avec des publicités ?"
      detail="Oui. Les publicités peuvent commencer à des moments différents. AniDachi resynchronise la lecture du film ou de l’épisode à la fin de la coupure."
    />
  );
}
